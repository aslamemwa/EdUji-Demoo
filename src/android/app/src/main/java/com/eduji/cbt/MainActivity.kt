package com.eduji.cbt

import android.app.Activity
import android.content.res.Configuration
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eduji.cbt.data.local.entity.LocalSecurityEventEntity
import com.eduji.cbt.security.KioskSecurityManager
import com.eduji.cbt.ui.auth.ClassSelectionScreen
import com.eduji.cbt.ui.auth.IdVerificationScreen
import com.eduji.cbt.ui.auth.RosterSelectionScreen
import com.eduji.cbt.ui.auth.StudentAuthViewModel
import com.eduji.cbt.ui.exam.ExamInstructionsScreen
import com.eduji.cbt.ui.exam.ExamListScreen
import com.eduji.cbt.ui.exam.ExamTakingScreen
import com.eduji.cbt.ui.exam.ExamTakingViewModel
import com.eduji.cbt.ui.exam.ProvisionalScoreScreen
import com.eduji.cbt.ui.navigation.Screen
import com.eduji.cbt.ui.portal.StudentPortalScreen
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiDanger
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface
import com.eduji.cbt.ui.theme.EdujiTheme

class MainActivity : ComponentActivity() {

    private val authViewModel: StudentAuthViewModel by viewModels()
    private val examTakingViewModel: ExamTakingViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            EdujiTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = EdujiCanvas
                ) {
                    StudentAppNavigation(
                        authViewModel = authViewModel,
                        examTakingViewModel = examTakingViewModel,
                        onEnterExamKiosk = {
                            val osState = KioskSecurityManager.startKioskMode(
                                activity = this@MainActivity,
                                requestOsLockTask = true
                            )
                            examTakingViewModel.updateLockTaskOsState(osState)
                        },
                        onExitExamKiosk = {
                            if (KioskSecurityManager.isKioskModeActive()) {
                                KioskSecurityManager.stopKioskMode(this@MainActivity)
                                examTakingViewModel.updateLockTaskOsState(
                                    KioskSecurityManager.getLockTaskOsState(this@MainActivity)
                                )
                            } else {
                                KioskSecurityManager.lifecycleTracker.setExamGuardActive(false)
                            }
                        },
                        onSyncExamGuardState = { guardActive, internalOverlayOpen ->
                            KioskSecurityManager.lifecycleTracker.setExamGuardActive(guardActive)
                            KioskSecurityManager.lifecycleTracker.setInternalOverlayOpen(internalOverlayOpen)
                        }
                    )
                }
            }
        }
    }

    override fun onUserLeaveHint() {
        super.onUserLeaveHint()
        val signal = KioskSecurityManager.lifecycleTracker.onUserLeaveHint()
        if (signal != null) {
            examTakingViewModel.recordSecurityIncident(
                eventType = signal.eventType,
                detail = signal.detail,
                showWarningImmediately = false
            )
        }
    }

    override fun onStop() {
        super.onStop()
        val signal = KioskSecurityManager.lifecycleTracker.onActivityStopped(
            isChangingConfigurations = isChangingConfigurations,
            isFinishing = isFinishing
        )
        if (signal != null) {
            examTakingViewModel.recordSecurityIncident(
                eventType = signal.eventType,
                detail = signal.detail,
                showWarningImmediately = false
            )
        }
    }

    override fun onResume() {
        super.onResume()
        if (KioskSecurityManager.isKioskModeActive()) {
            val osState = KioskSecurityManager.enforceWindowProtectionOnResume(this)
            examTakingViewModel.updateLockTaskOsState(osState)
            val (shouldShowWarning, unpinSignal) =
                KioskSecurityManager.lifecycleTracker.onActivityResumed(osState)
            if (unpinSignal != null) {
                examTakingViewModel.recordSecurityIncident(
                    eventType = unpinSignal.eventType,
                    detail = unpinSignal.detail,
                    showWarningImmediately = true
                )
            } else if (shouldShowWarning) {
                examTakingViewModel.showPendingAppSwitchWarning(
                    LocalSecurityEventEntity.TYPE_APP_SWITCHED
                )
                examTakingViewModel.flushPendingSecurityEvents()
            }
        }
    }

    override fun onMultiWindowModeChanged(isInMultiWindowMode: Boolean, newConfig: Configuration) {
        super.onMultiWindowModeChanged(isInMultiWindowMode, newConfig)
        val signal = KioskSecurityManager.lifecycleTracker.onMultiWindowModeChanged(isInMultiWindowMode)
        if (signal != null) {
            examTakingViewModel.recordSecurityIncident(
                eventType = signal.eventType,
                detail = signal.detail,
                showWarningImmediately = true
            )
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        val focusSignal = KioskSecurityManager.lifecycleTracker.onWindowFocusChanged(hasFocus)
        if (focusSignal != null) {
            examTakingViewModel.recordSecurityIncident(
                eventType = focusSignal.eventType,
                detail = focusSignal.detail,
                showWarningImmediately = true
            )
        }
        if (hasFocus && KioskSecurityManager.isKioskModeActive()) {
            KioskSecurityManager.hideSystemBars(this)
            val osState = KioskSecurityManager.getLockTaskOsState(this)
            examTakingViewModel.updateLockTaskOsState(osState)
            val unpinSignal = KioskSecurityManager.lifecycleTracker.onLockTaskOsStateObserved(osState)
            if (unpinSignal != null) {
                examTakingViewModel.recordSecurityIncident(
                    eventType = unpinSignal.eventType,
                    detail = unpinSignal.detail,
                    showWarningImmediately = true
                )
            }
        }
    }
}

@Composable
fun StudentAppNavigation(
    authViewModel: StudentAuthViewModel,
    examTakingViewModel: ExamTakingViewModel,
    onEnterExamKiosk: () -> Unit = {},
    onExitExamKiosk: () -> Unit = {},
    onSyncExamGuardState: (Boolean, Boolean) -> Unit = { _, _ -> }
) {
    val state by authViewModel.uiState.collectAsState()
    val examUiState by examTakingViewModel.uiState.collectAsState()

    // Tunggu pembacaan sesi lokal SQLite (~5ms) agar cold-start Force Stop recovery presisi
    if (!state.isSessionChecked) {
        Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            CircularProgressIndicator(color = EdujiSlateDark)
        }
        return
    }

    var currentScreen by remember(state.isSessionChecked, state.currentSession?.studentUid) {
        val session = state.currentSession
        val initialScreen: Screen = when {
            session == null -> Screen.ClassSelection
            !session.activeExamId.isNullOrBlank() -> Screen.ExamTaking(session.activeExamId)
            else -> Screen.StudentPortal
        }
        mutableStateOf(initialScreen)
    }

    val activeExamRouteId = (currentScreen as? Screen.ExamTaking)?.examId
    LaunchedEffect(activeExamRouteId) {
        if (activeExamRouteId != null) {
            onEnterExamKiosk()
        } else {
            onExitExamKiosk()
        }
    }

    LaunchedEffect(
        activeExamRouteId,
        examUiState.shouldEnforceActiveExamGuard,
        examUiState.isAnyInternalOverlayVisible
    ) {
        onSyncExamGuardState(
            activeExamRouteId != null && examUiState.shouldEnforceActiveExamGuard,
            examUiState.isAnyInternalOverlayVisible
        )
    }

    when (val screen = currentScreen) {
        is Screen.ClassSelection -> {
            var showExitAppDialog by remember { mutableStateOf(false) }
            val context = LocalContext.current
            BackHandler {
                showExitAppDialog = true
            }
            if (showExitAppDialog) {
                StudentExitAppDialog(
                    onDismiss = { showExitAppDialog = false },
                    onConfirmExit = {
                        showExitAppDialog = false
                        (context as? Activity)?.finish()
                    }
                )
            }
            ClassSelectionScreen(
                viewModel = authViewModel,
                onClassSelected = {
                    currentScreen = Screen.RosterSelection
                }
            )
        }
        is Screen.RosterSelection -> {
            BackHandler {
                currentScreen = Screen.ClassSelection
            }
            RosterSelectionScreen(
                viewModel = authViewModel,
                onBackClick = {
                    currentScreen = Screen.ClassSelection
                },
                onStudentSelected = {
                    currentScreen = Screen.IdVerification
                }
            )
        }
        is Screen.IdVerification -> {
            BackHandler {
                currentScreen = Screen.RosterSelection
            }
            IdVerificationScreen(
                viewModel = authViewModel,
                onBackClick = {
                    currentScreen = Screen.RosterSelection
                },
                onVerifiedSuccess = {
                    currentScreen = Screen.StudentPortal
                }
            )
        }
        is Screen.StudentPortal -> {
            var showExitAppDialog by remember { mutableStateOf(false) }
            val context = LocalContext.current
            BackHandler {
                showExitAppDialog = true
            }
            if (showExitAppDialog) {
                StudentExitAppDialog(
                    onDismiss = { showExitAppDialog = false },
                    onConfirmExit = {
                        showExitAppDialog = false
                        (context as? Activity)?.finish()
                    }
                )
            }
            StudentPortalScreen(
                viewModel = authViewModel,
                onOpenExamList = {
                    currentScreen = Screen.ExamList
                },
                onResumeExam = { attemptMeta ->
                    if (attemptMeta.pendingSubmitSync) {
                        currentScreen = Screen.ProvisionalScore(
                            examId = attemptMeta.examId,
                            examTitle = attemptMeta.examTitle.ifBlank { "Paket Ujian" },
                            subjectName = attemptMeta.subjectName.ifBlank { "Ujian Sekolah" },
                            className = attemptMeta.className.ifBlank {
                                state.currentSession?.classGroupName ?: "4A"
                            },
                            response = null,
                            essayCount = attemptMeta.essayCount,
                            isPendingOfflineSubmit = true
                        )
                    } else {
                        currentScreen = Screen.ExamTaking(attemptMeta.examId)
                    }
                },
                onSwitchStudent = {
                    examTakingViewModel.resetForStudentSwitch()
                    currentScreen = Screen.ClassSelection
                }
            )
        }
        is Screen.ExamList -> {
            BackHandler {
                currentScreen = Screen.StudentPortal
            }
            ExamListScreen(
                viewModel = authViewModel,
                onBackClick = {
                    currentScreen = Screen.StudentPortal
                },
                onSelectExam = { exam ->
                    currentScreen = Screen.ExamInstructions(exam.id)
                }
            )
        }
        is Screen.ExamInstructions -> {
            BackHandler {
                authViewModel.refreshLocalSession()
                currentScreen = Screen.ExamList
            }
            ExamInstructionsScreen(
                examId = screen.examId,
                viewModel = examTakingViewModel,
                onBackClick = {
                    authViewModel.refreshLocalSession()
                    currentScreen = Screen.ExamList
                },
                onStartExam = {
                    currentScreen = Screen.ExamTaking(screen.examId)
                },
                onSubmittedSuccess = { examTitle, subjectName, className, response, essayCount ->
                    authViewModel.refreshLocalSession()
                    currentScreen = Screen.ProvisionalScore(
                        examId = screen.examId,
                        examTitle = examTitle,
                        subjectName = subjectName,
                        className = className,
                        response = response,
                        essayCount = essayCount,
                        isPendingOfflineSubmit = false
                    )
                },
                onSubmittedPendingOffline = { examTitle, subjectName, className, essayCount ->
                    authViewModel.refreshLocalSession()
                    currentScreen = Screen.ProvisionalScore(
                        examId = screen.examId,
                        examTitle = examTitle,
                        subjectName = subjectName,
                        className = className,
                        response = null,
                        essayCount = essayCount,
                        isPendingOfflineSubmit = true
                    )
                }
            )
        }
        is Screen.ExamTaking -> {
            ExamTakingScreen(
                examId = screen.examId,
                viewModel = examTakingViewModel,
                onExitToPortal = {
                    authViewModel.refreshLocalSession()
                    currentScreen = Screen.StudentPortal
                },
                onSubmittedSuccess = { examTitle, subjectName, className, response, essayCount ->
                    authViewModel.refreshLocalSession()
                    currentScreen = Screen.ProvisionalScore(
                        examId = screen.examId,
                        examTitle = examTitle,
                        subjectName = subjectName,
                        className = className,
                        response = response,
                        essayCount = essayCount,
                        isPendingOfflineSubmit = false
                    )
                },
                onSubmittedPendingOffline = { examTitle, subjectName, className, essayCount ->
                    authViewModel.refreshLocalSession()
                    currentScreen = Screen.ProvisionalScore(
                        examId = screen.examId,
                        examTitle = examTitle,
                        subjectName = subjectName,
                        className = className,
                        response = null,
                        essayCount = essayCount,
                        isPendingOfflineSubmit = true
                    )
                },
                onRequestRePinScreen = onEnterExamKiosk
            )
        }
        is Screen.ProvisionalScore -> {
            BackHandler {
                authViewModel.refreshLocalSession()
                currentScreen = Screen.StudentPortal
            }
            ProvisionalScoreScreen(
                examTitle = screen.examTitle,
                subjectName = screen.subjectName,
                className = screen.className,
                response = screen.response,
                essayCount = screen.essayCount,
                isPendingOfflineSubmit = screen.isPendingOfflineSubmit,
                isRetryingSubmit = examUiState.isSubmitting,
                retryErrorMessage = examUiState.submissionError,
                onRetrySubmit = {
                    examTakingViewModel.submitExamAttempt(
                        examIdOverride = screen.examId,
                        onSubmitted = { confirmedResponse ->
                            authViewModel.refreshLocalSession()
                            currentScreen = screen.copy(
                                response = confirmedResponse,
                                isPendingOfflineSubmit = false
                            )
                        },
                        onPendingOffline = {
                            authViewModel.refreshLocalSession()
                        }
                    )
                },
                onFinishToPortal = {
                    authViewModel.refreshLocalSession()
                    currentScreen = Screen.StudentPortal
                }
            )
        }
    }
}

/**
 * Dialog konfirmasi keluar aplikasi ramah anak SD (ANDROID_WIREFRAMES.md §0 & D-48).
 */
@Composable
fun StudentExitAppDialog(
    onDismiss: () -> Unit,
    onConfirmExit: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = "Tutup Aplikasi?",
                fontWeight = FontWeight.Bold,
                fontSize = 18.sp,
                color = EdujiSlateDark
            )
        },
        text = {
            Text(
                text = "Apakah kamu ingin keluar dari aplikasi EdUji sekarang?",
                fontSize = 14.sp,
                color = EdujiSlate700
            )
        },
        confirmButton = {
            TextButton(onClick = onConfirmExit) {
                Text(
                    text = "Keluar",
                    fontWeight = FontWeight.Bold,
                    color = EdujiDanger
                )
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(
                    text = "Batal",
                    fontWeight = FontWeight.SemiBold,
                    color = EdujiSlate700
                )
            }
        },
        containerColor = EdujiSurface,
        shape = RoundedCornerShape(16.dp)
    )
}
