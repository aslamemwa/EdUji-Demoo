package com.eduji.cbt.security

import android.app.Activity
import android.os.Build
import android.util.Log
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager

/**
 * KioskSecurityManager enforces anti-cheat constraints on student devices.
 *
 * Rules (Baseline D-01, D-22, OQ-17 & Dokumen 08):
 * 1. Native Lock-Task Mode: Disables Home button, Recent Apps, and Back navigation.
 * 2. FLAG_SECURE: Blocks screenshots and screen recordings completely.
 * 3. FLAG_KEEP_SCREEN_ON: Prevents device from sleeping during exams.
 * 4. Window Focus Loss Detection: Detects split-screen or floating apps.
 */
object KioskSecurityManager {

    private const val TAG = "KioskSecurity"

    @Volatile
    private var isKioskActive: Boolean = false

    fun isKioskModeActive(): Boolean = isKioskActive

    /**
     * Activates full lockdown mode when exam commences (Layar M03 / A07)
     */
    fun startKioskMode(activity: Activity) {
        try {
            // 1. Prevent screenshots and screen recording (D-01)
            activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)

            // 2. Keep screen awake throughout the exam session
            activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

            // 3. Hide system bars (immersive full screen)
            hideSystemBars(activity)

            // 4. Invoke native Android Lock-Task (Screen Pinning / Kiosk)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                activity.startLockTask()
            }

            isKioskActive = true
            Log.i(TAG, "Kiosk Lock-Task Mode successfully activated.")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to start Lock-Task mode: ${e.message}", e)
        }
    }

    /**
     * Deactivates lockdown mode after exam is officially submitted (Layar M05 / A10)
     */
    fun stopKioskMode(activity: Activity) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                activity.stopLockTask()
            }

            // Restore normal screen flags
            activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
            activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

            showSystemBars(activity)

            isKioskActive = false
            Log.i(TAG, "Kiosk Lock-Task Mode deactivated.")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to stop Lock-Task mode: ${e.message}", e)
        }
    }

    /**
     * Hides status bar and navigation bar for full immersion
     */
    fun hideSystemBars(activity: Activity) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            activity.window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                controller.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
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
     * Restores system bars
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
