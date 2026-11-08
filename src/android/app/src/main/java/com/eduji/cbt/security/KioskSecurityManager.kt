package com.eduji.cbt.security

import android.app.Activity
import android.app.ActivityManager
import android.content.Context
import android.os.Build
import android.util.Log
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import com.eduji.cbt.data.local.entity.LocalSecurityEventEntity

/**
 * Representasi jujur status penguncian Lock-Task di level OS Android (D-21 & OQ-17):
 * - [LOCKED]: Mode Kiosk penuh pada tablet sekolah yang terkelola (Device Owner / Whitelisted).
 * - [PINNED]: Mode Screen Pinning pada perangkat pribadi siswa (BYOD).
 * - [NONE]: Layar belum disematkan OS; proteksi FLAG_SECURE, Immersive Sticky, BackHandler,
 *   dan detektor perpindahan aplikasi tetap aktif penuh.
 */
enum class LockTaskOsState {
    NONE,
    PINNED,
    LOCKED;

    val isOsLockedOrPinned: Boolean
        get() = this == LOCKED || this == PINNED
}

/**
 * Sinyal insiden keamanan observasional (D-22 & Dokumen 10 §5.B).
 */
data class SecurityIncidentSignal(
    val eventType: String,
    val detail: String,
    val showWarningDialogOnResume: Boolean
)

/**
 * Mesin pelacak siklus hidup Kiosk murni yang bebas ketergantungan framework UI sehingga
 * dapat diuji 100% deterministik pada JUnit:
 * - Mencegah false-positive saat siswa membuka Dialog / ModalBottomSheet internal Compose
 *   (seperti Peta Soal A08 atau Konfirmasi Kirim A09).
 * - Mengabaikan perputaran orientasi / perubahan konfigurasi layar (`isChangingConfigurations`).
 * - Mendeduplikasi `onUserLeaveHint` + `onStop` dalam satu siklus keluar aplikasi menjadi
 *   tepat 1 peristiwa `APP_SWITCHED`.
 */
class KioskLifecycleTracker {

    private var examGuardActive: Boolean = false
    private var internalOverlayOpen: Boolean = false
    private var hasActiveLeaveCycle: Boolean = false
    private var hasExternalFocusLoss: Boolean = false
    private var pendingWarningDialog: Boolean = false
    private var isMultiWindowReported: Boolean = false
    private var lastObservedLockState: LockTaskOsState = LockTaskOsState.NONE

    @Synchronized
    fun isExamGuardActive(): Boolean = examGuardActive

    @Synchronized
    fun isInternalOverlayOpen(): Boolean = internalOverlayOpen

    @Synchronized
    fun setExamGuardActive(active: Boolean) {
        if (examGuardActive == active) return
        examGuardActive = active
        if (!active) {
            internalOverlayOpen = false
            hasActiveLeaveCycle = false
            hasExternalFocusLoss = false
            pendingWarningDialog = false
            isMultiWindowReported = false
            lastObservedLockState = LockTaskOsState.NONE
        } else {
            hasActiveLeaveCycle = false
            hasExternalFocusLoss = false
            isMultiWindowReported = false
        }
    }

    @Synchronized
    fun setInternalOverlayOpen(open: Boolean) {
        internalOverlayOpen = open
        if (open) {
            hasExternalFocusLoss = false
        }
    }

    @Synchronized
    fun updateKnownLockState(state: LockTaskOsState) {
        lastObservedLockState = state
    }

    /**
     * Dipanggil dari `Activity.onUserLeaveHint()` saat pengguna menekan tombol Home,
     * Recent Apps, atau berpindah ke notifikasi eksternal.
     */
    @Synchronized
    fun onUserLeaveHint(): SecurityIncidentSignal? {
        if (!examGuardActive || hasActiveLeaveCycle) return null
        hasActiveLeaveCycle = true
        pendingWarningDialog = true
        return SecurityIncidentSignal(
            eventType = LocalSecurityEventEntity.TYPE_APP_SWITCHED,
            detail = "Siswa meninggalkan layar ujian atau berpindah ke aplikasi lain (navigasi sistem).",
            showWarningDialogOnResume = true
        )
    }

    /**
     * Dipanggil dari `Activity.onStop()`.
     * Mengabaikan rotasi layar (`isChangingConfigurations == true`) dan mendeduplikasi
     * insiden yang sudah dicatat lebih dulu oleh `onUserLeaveHint()`.
     * Catatan penting: Membuka `Dialog` atau `ModalBottomSheet` internal Jetpack Compose
     * TIDAK pernah memicu `onStop()`, sehingga Peta Soal A08 & Konfirmasi Kirim A09 bebas false-positive.
     */
    @Synchronized
    fun onActivityStopped(
        isChangingConfigurations: Boolean,
        isFinishing: Boolean
    ): SecurityIncidentSignal? {
        if (!examGuardActive || isChangingConfigurations || isFinishing || hasActiveLeaveCycle) {
            return null
        }
        hasActiveLeaveCycle = true
        pendingWarningDialog = true
        return SecurityIncidentSignal(
            eventType = LocalSecurityEventEntity.TYPE_APP_SWITCHED,
            detail = "Aplikasi ujian berpindah ke latar belakang karena tertutup layar/aplikasi lain.",
            showWarningDialogOnResume = true
        )
    }

    /**
     * Dipanggil saat sistem mendeteksi perubahan mode Multi-Window / Split-Screen / Floating.
     */
    @Synchronized
    fun onMultiWindowModeChanged(isInMultiWindowMode: Boolean): SecurityIncidentSignal? {
        if (!examGuardActive) {
            isMultiWindowReported = false
            return null
        }
        if (isInMultiWindowMode && !isMultiWindowReported) {
            isMultiWindowReported = true
            pendingWarningDialog = true
            return SecurityIncidentSignal(
                eventType = LocalSecurityEventEntity.TYPE_MULTI_WINDOW_DETECTED,
                detail = "Perangkat mencoba mengaktifkan mode layar terbelah (split-screen / jendela mengambang).",
                showWarningDialogOnResume = true
            )
        }
        if (!isInMultiWindowMode) {
            isMultiWindowReported = false
        }
        return null
    }

    /**
     * Memantau transisi status penguncian OS; bila sebelumnya terkunci/tersemat (`PINNED`/`LOCKED`)
     * lalu dilepas menjadi `NONE` saat ujian masih berlangsung, catat `KIOSK_UNPINNED`.
     */
    @Synchronized
    fun onLockTaskOsStateObserved(currentState: LockTaskOsState): SecurityIncidentSignal? {
        if (!examGuardActive) {
            lastObservedLockState = currentState
            return null
        }
        val previous = lastObservedLockState
        lastObservedLockState = currentState
        if (previous.isOsLockedOrPinned && currentState == LockTaskOsState.NONE) {
            pendingWarningDialog = true
            return SecurityIncidentSignal(
                eventType = LocalSecurityEventEntity.TYPE_KIOSK_UNPINNED,
                detail = "Penguncian layar ujian (Screen Pinning) dilepas saat pengerjaan masih berlangsung.",
                showWarningDialogOnResume = true
            )
        }
        return null
    }

    /**
     * Dipanggil dari `Activity.onResume()` saat siswa kembali ke layar ujian.
     * Mengembalikan pasangan `(tampilkanDialogPeringatan, sinyalUnpinBaruBilaAda)`.
     */
    @Synchronized
    fun onActivityResumed(currentLockState: LockTaskOsState): Pair<Boolean, SecurityIncidentSignal?> {
        hasActiveLeaveCycle = false
        val unpinSignal = onLockTaskOsStateObserved(currentLockState)
        val shouldShowWarning = pendingWarningDialog
        pendingWarningDialog = false
        return Pair(shouldShowWarning, unpinSignal)
    }

    /**
     * Memantau perubahan fokus window Activity.
     * Mencegah false-positive saat dialog/bottom-sheet internal terbuka (`internalOverlayOpen == true`),
     * namun mendeteksi kehilangan fokus akibat jendela eksternal (notifikasi sistem, panggilan darurat, dsb.)
     * sesuai PROSEDUR_AUDIT_DAN_CHECKLIST_PER_SUBSTAGE.md §6.3.
     */
    @Synchronized
    fun onWindowFocusChanged(hasFocus: Boolean): SecurityIncidentSignal? {
        if (!examGuardActive || internalOverlayOpen) {
            hasExternalFocusLoss = false
            return null
        }
        if (!hasFocus) {
            hasExternalFocusLoss = true
            return null
        }
        if (hasExternalFocusLoss) {
            hasExternalFocusLoss = false
            if (!hasActiveLeaveCycle) {
                pendingWarningDialog = true
                return SecurityIncidentSignal(
                    eventType = LocalSecurityEventEntity.TYPE_APP_SWITCHED,
                    detail = "Layar ujian kehilangan fokus akibat jendela eksternal atau notifikasi sistem.",
                    showWarningDialogOnResume = true
                )
            }
        }
        return null
    }
}

/**
 * KioskSecurityManager menegakkan pengamanan layar ujian Android pada perangkat siswa.
 *
 * Kepatuhan Baseline (D-01, D-21, D-22, OQ-17, SECURITY_OFFLINE_DESIGN.md §5, Dokumen 08 §1):
 * 1. Native Lock-Task Mode (`startLockTask`): Mengunci Home, Recent Apps, & Back keluar aplikasi
 *    (Kiosk penuh pada Device Owner atau Screen Pinning pada BYOD tanpa klaim berlebihan).
 * 2. `FLAG_SECURE`: Memblokir tangkapan layar (screenshot), perekaman layar, dan cuplikan Recent Apps.
 * 3. `FLAG_KEEP_SCREEN_ON`: Menjaga layar tetap menyala selama siswa membaca dan menjawab soal.
 * 4. Immersive Sticky System Bars: Menyembunyikan Status Bar dan Navigation Bar sistem.
 * 5. Observational Lifecycle Tracking: Mencatat `APP_SWITCHED` tanpa mendiskualifikasi siswa.
 */
object KioskSecurityManager {

    private const val TAG = "KioskSecurity"

    val lifecycleTracker = KioskLifecycleTracker()

    @Volatile
    private var isKioskActive: Boolean = false

    fun isKioskModeActive(): Boolean = isKioskActive

    /**
     * Membaca status riil Lock-Task dari `ActivityManager` (API 23+, aman pada minSdk 26).
     */
    fun getLockTaskOsState(activity: Activity): LockTaskOsState {
        return runCatching {
            val am = activity.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
            when (am?.lockTaskModeState) {
                ActivityManager.LOCK_TASK_MODE_LOCKED -> LockTaskOsState.LOCKED
                ActivityManager.LOCK_TASK_MODE_PINNED -> LockTaskOsState.PINNED
                else -> LockTaskOsState.NONE
            }
        }.getOrDefault(LockTaskOsState.NONE)
    }

    /**
     * Mengaktifkan mode Kiosk saat siswa memasuki lembar pengerjaan soal aktif (Layar M03 / A07).
     */
    fun startKioskMode(activity: Activity, requestOsLockTask: Boolean = true): LockTaskOsState {
        try {
            // 1. Blokir tangkapan layar, perekaman layar, & sensor pratinjau Recent Apps (D-01)
            activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)

            // 2. Jaga layar tetap menyala selama pengerjaan soal
            activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

            // 3. Sembunyikan Status Bar & Navigation Bar (Immersive Sticky)
            hideSystemBars(activity)

            isKioskActive = true

            // 4. Panggil Android Lock-Task bila belum berada dalam mode LOCKED/PINNED
            var osState = getLockTaskOsState(activity)
            if (requestOsLockTask && osState == LockTaskOsState.NONE) {
                runCatching {
                    activity.startLockTask()
                }.onFailure { err ->
                    Log.w(TAG, "Permintaan startLockTask ditolak/ditunda OS: ${err.message}")
                }
                osState = getLockTaskOsState(activity)
            }

            lifecycleTracker.updateKnownLockState(osState)
            Log.i(TAG, "Kiosk Lock-Task Mode diaktifkan (OS state = $osState).")
            return osState
        } catch (e: Exception) {
            Log.e(TAG, "Gagal mengaktifkan Kiosk mode: ${e.message}", e)
            return getLockTaskOsState(activity)
        }
    }

    /**
     * Memastikan ulang flag proteksi jendela & penyembunyian System Bars saat Activity kembali fokus
     * tanpa memicu ulang dialog konfirmasi Screen Pinning berulang-ulang pada perangkat BYOD.
     */
    fun enforceWindowProtectionOnResume(activity: Activity): LockTaskOsState {
        if (!isKioskActive) return getLockTaskOsState(activity)
        runCatching {
            activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
            activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            hideSystemBars(activity)
        }
        return getLockTaskOsState(activity)
    }

    /**
     * Menonaktifkan mode Kiosk setelah ujian resmi dikumpulkan (A10) atau keluar terkonfirmasi ke Beranda.
     */
    fun stopKioskMode(activity: Activity) {
        try {
            isKioskActive = false
            lifecycleTracker.setExamGuardActive(false)

            // Hanya panggil stopLockTask() apabila OS benar-benar sedang dalam state LOCKED / PINNED
            if (getLockTaskOsState(activity) != LockTaskOsState.NONE) {
                runCatching {
                    activity.stopLockTask()
                }.onFailure { err ->
                    Log.w(TAG, "Gagal melepas stopLockTask: ${err.message}")
                }
            }

            activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
            activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

            showSystemBars(activity)
            Log.i(TAG, "Kiosk Lock-Task Mode dinonaktifkan.")
        } catch (e: Exception) {
            Log.e(TAG, "Gagal menonaktifkan Kiosk mode: ${e.message}", e)
        }
    }

    /**
     * Menyembunyikan Status Bar dan Navigation Bar secara Immersive Sticky.
     */
    fun hideSystemBars(activity: Activity) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            activity.window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                controller.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            activity.window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            )
        }
    }

    /**
     * Memulihkan tampilan Status Bar dan Navigation Bar normal di luar layar ujian.
     */
    private fun showSystemBars(activity: Activity) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            activity.window.insetsController?.show(
                WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars()
            )
        } else {
            @Suppress("DEPRECATION")
            activity.window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_VISIBLE
        }
    }
}
