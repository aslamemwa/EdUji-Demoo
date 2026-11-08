package com.eduji.cbt

import com.eduji.cbt.data.local.entity.LocalSecurityEventEntity
import com.eduji.cbt.security.KioskLifecycleTracker
import com.eduji.cbt.security.LockTaskOsState
import com.eduji.cbt.ui.exam.ExamTakingUiState
import com.eduji.cbt.data.remote.dto.ExamDetailDto
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests untuk Kiosk / Lock-Task Security Engine (ST7-03):
 * - Deduplikasi 1 insiden `APP_SWITCHED` per siklus keluar aplikasi (`onUserLeaveHint` + `onStop`).
 * - Bebas false-positive saat membuka Dialog / ModalBottomSheet internal (Peta Soal A08 / Konfirmasi A09)
 *   maupun saat terjadi rotasi konfigurasi layar.
 * - Deteksi observasional `MULTI_WINDOW_DETECTED` dan `KIOSK_UNPINNED` (D-21, D-22, OQ-17).
 */
class KioskSecurityPolicyTest {

    @Test
    fun testAppSwitchDeduplication_UserLeavePlusOnStopEmitsSingleEventAndWarnsOnResume() {
        val tracker = KioskLifecycleTracker()
        tracker.setExamGuardActive(true)
        tracker.updateKnownLockState(LockTaskOsState.PINNED)

        // 1. Siswa menekan tombol Home / berpindah aplikasi -> onUserLeaveHint terpanggil
        val leaveSignal = tracker.onUserLeaveHint()
        assertNotNull(leaveSignal)
        assertEquals(LocalSecurityEventEntity.TYPE_APP_SWITCHED, leaveSignal!!.eventType)
        assertTrue(leaveSignal.showWarningDialogOnResume)

        // 2. Sesaat kemudian OS memanggil onStop -> TIDAK boleh menduplikasi APP_SWITCHED kedua!
        val stopSignal = tracker.onActivityStopped(
            isChangingConfigurations = false,
            isFinishing = false
        )
        assertNull(stopSignal)

        // 3. Siswa kembali ke aplikasi ujian -> dialog peringatan tampil tepat 1 kali
        val (shouldShowFirstResume, unpinOnFirstResume) = tracker.onActivityResumed(LockTaskOsState.PINNED)
        assertTrue(shouldShowFirstResume)
        assertNull(unpinOnFirstResume)

        // 4. Resume berikutnya tanpa keluar aplikasi tidak memunculkan dialog berulang
        val (shouldShowSecondResume, _) = tracker.onActivityResumed(LockTaskOsState.PINNED)
        assertFalse(shouldShowSecondResume)
    }

    @Test
    fun testInternalDialogAndConfigurationChange_ZeroFalsePositive() {
        val tracker = KioskLifecycleTracker()
        tracker.setExamGuardActive(true)

        // Membuka Peta Soal A08 / Konfirmasi Kirim A09 mengubah fokus window ke sub-window Compose
        tracker.setInternalOverlayOpen(true)
        assertNull(tracker.onWindowFocusChanged(hasFocus = false))
        assertNull(tracker.onWindowFocusChanged(hasFocus = true))
        tracker.setInternalOverlayOpen(false)

        // Rotasi layar (isChangingConfigurations = true) tidak boleh dianggap pindah aplikasi
        val rotationSignal = tracker.onActivityStopped(
            isChangingConfigurations = true,
            isFinishing = false
        )
        assertNull(rotationSignal)

        val (shouldWarnAfterRotation, _) = tracker.onActivityResumed(LockTaskOsState.NONE)
        assertFalse(shouldWarnAfterRotation)
    }

    @Test
    fun testMultiWindowAndUnpinDetection_ObservationalEvents() {
        val tracker = KioskLifecycleTracker()
        tracker.setExamGuardActive(true)
        tracker.updateKnownLockState(LockTaskOsState.PINNED)

        // Percobaan split-screen / floating window tercatat tepat sekali per masuk mode multi-window
        val mwSignal1 = tracker.onMultiWindowModeChanged(true)
        assertNotNull(mwSignal1)
        assertEquals(LocalSecurityEventEntity.TYPE_MULTI_WINDOW_DETECTED, mwSignal1!!.eventType)
        assertNull(tracker.onMultiWindowModeChanged(true))
        assertNull(tracker.onMultiWindowModeChanged(false))

        // Bersihkan warning dari multi-window sebelumnya
        tracker.onActivityResumed(LockTaskOsState.PINNED)

        // Siswa melepas Screen Pinning (PINNED -> NONE) saat ujian masih berlangsung
        val unpinSignal = tracker.onLockTaskOsStateObserved(LockTaskOsState.NONE)
        assertNotNull(unpinSignal)
        assertEquals(LocalSecurityEventEntity.TYPE_KIOSK_UNPINNED, unpinSignal!!.eventType)
    }

    @Test
    fun testInactiveGuardOutsideExam_IgnoresBackgroundEvents() {
        val tracker = KioskLifecycleTracker()
        tracker.setExamGuardActive(false)

        assertNull(tracker.onUserLeaveHint())
        assertNull(tracker.onActivityStopped(isChangingConfigurations = false, isFinishing = false))
        assertNull(tracker.onMultiWindowModeChanged(true))

        val uiStateLoading = ExamTakingUiState(isLoading = true)
        assertFalse(uiStateLoading.shouldEnforceActiveExamGuard)

        val uiStateActive = ExamTakingUiState(
            isLoading = false,
            exam = ExamDetailDto(id = "ex-1", title = "Matematika"),
            isAccessClosedLocked = false,
            isSubmitting = false
        )
        assertTrue(uiStateActive.shouldEnforceActiveExamGuard)
        assertFalse(uiStateActive.isAnyInternalOverlayVisible)

        val uiStateWithMap = uiStateActive.copy(isQuestionMapVisible = true)
        assertTrue(uiStateWithMap.isAnyInternalOverlayVisible)

        val uiStateLockedA13 = uiStateActive.copy(isAccessClosedLocked = true)
        assertFalse(uiStateLockedA13.shouldEnforceActiveExamGuard)
    }

    @Test
    fun testExternalWindowFocusLoss_TriggersWarningWithoutFalsePositiveOnInternalOverlay() {
        val tracker = KioskLifecycleTracker()
        tracker.setExamGuardActive(true)

        // 1. Kehilangan fokus akibat jendela eksternal (internalOverlayOpen = false)
        assertNull(tracker.onWindowFocusChanged(hasFocus = false))

        // Saat fokus kembali, terdeteksi sinyal APP_SWITCHED akibat jendela eksternal
        val focusSignal = tracker.onWindowFocusChanged(hasFocus = true)
        assertNotNull(focusSignal)
        assertEquals(LocalSecurityEventEntity.TYPE_APP_SWITCHED, focusSignal!!.eventType)
        assertTrue(focusSignal.detail.contains("kehilangan fokus"))

        // 2. Fokus berikutnya normal tidak memunculkan sinyal berulang
        assertNull(tracker.onWindowFocusChanged(hasFocus = true))

        // 3. Saat internalOverlayOpen = true (misal buka Peta Soal), kehilangan fokus TIDAK memicu sinyal
        tracker.setInternalOverlayOpen(true)
        assertNull(tracker.onWindowFocusChanged(hasFocus = false))
        assertNull(tracker.onWindowFocusChanged(hasFocus = true))
    }
}
