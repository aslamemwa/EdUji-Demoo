package org.sditalfarih.eduji.core.security

import android.app.Activity
import android.app.admin.DevicePolicyManager
import android.content.Context
import android.os.Build
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

/**
 * Manajer Kiosk Mode dan Lock Task untuk aplikasi ujian siswa EdUji.
 *
 * CATATAN KEAMANAN & ARSITEKTUR (ST4-13 Poin 17):
 * 1. Full Kiosk Lockdown:
 *    Hanya berlaku jika aplikasi diatur sebagai Device Owner / Profile Owner (MDM/DPC)
 *    melalui DevicePolicyManager.setLockTaskPackages(). Pada mode ini, OS Android menonaktifkan
 *    total tombol navigasi Home/Recents, notifikasi, dan power menu tanpa dialog konfirmasi.
 * 2. App Pinning (Screen Pinning - Best Effort):
 *    Jika perangkat belum diprovisi sebagai Device Owner (BYOD / unmanaged tablet),
 *    pemanggilan startLockTask() menjalankan App Pinning standar Android. Pada kondisi ini,
 *    pengguna dapat membuka pin dengan kombinasi tombol sistem (Back + Recents/Home) sesuai
 *    perilaku bawaan Android OS.
 * 3. Deteksi Kehilangan Fokus & Keamanan:
 *    Untuk lingkungan ujian yang tidak memiliki Device Owner, sistem mengandalkan pemantauan
 *    kehilangan fokus jendela (window blur / onStop) dan pelaporan rekaman Security Events ke server.
 */
object KioskManager {

    /**
     * Memeriksa apakah aplikasi terdaftar sebagai Device Owner di perangkat ini.
     */
    fun isDeviceOwner(context: Context): Boolean {
        val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
        return dpm?.isDeviceOwnerApp(context.packageName) == true
    }

    /**
     * Memeriksa apakah paket aplikasi diizinkan masuk ke mode LockTask tanpa dialog konfirmasi.
     */
    fun isLockTaskPermitted(context: Context): Boolean {
        val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            dpm?.isLockTaskPermitted(context.packageName) == true
        } else {
            false
        }
    }

    /**
     * Memulai Kiosk Mode / Lock Task Mode.
     * Mengunci task aplikasi dan menyembunyikan bilah status/navigasi sistem.
     */
    fun enterKioskMode(activity: Activity) {
        try {
            activity.startLockTask()
        } catch (e: Exception) {
            // Toleran jika perangkat bukan device owner / emulator standar
            e.printStackTrace()
        }

        try {
            val window = activity.window
            WindowCompat.setDecorFitsSystemWindows(window, false)
            val controller = WindowCompat.getInsetsController(window, window.decorView)
            controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            controller.hide(WindowInsetsCompat.Type.systemBars())
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    /**
     * Menghentikan Kiosk Mode / Lock Task Mode dan memunculkan kembali bilah sistem.
     */
    fun exitKioskMode(activity: Activity) {
        try {
            activity.stopLockTask()
        } catch (e: Exception) {
            e.printStackTrace()
        }

        try {
            val window = activity.window
            val controller = WindowCompat.getInsetsController(window, window.decorView)
            controller.show(WindowInsetsCompat.Type.systemBars())
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }
}
