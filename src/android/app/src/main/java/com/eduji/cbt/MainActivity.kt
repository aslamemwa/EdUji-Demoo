package com.eduji.cbt

import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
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
import com.eduji.cbt.ui.theme.EdujiSlateDark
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
                        examTakingViewModel = examTakingViewModel
                    )
                }
            }
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        // If Kiosk Mode is active during exam, loss of focus indicates user switched app or floating window
        if (!hasFocus && KioskSecurityManager.isKioskModeActive()) {
            Toast.makeText(
                this,
                getString(R.string.kiosk_warning_app_switched),
                Toast.LENGTH_LONG
            ).show()
        }
    }
}

@Composable
fun StudentAppNavigation(
    authViewModel: StudentAuthViewModel,
    examTakingViewModel: ExamTakingViewModel
) {
    val state by authViewModel.uiState.collectAsState()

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

    when (val screen = currentScreen) {
        is Screen.ClassSelection -> {
            ClassSelectionScreen(
                viewModel = authViewModel,
                onClassSelected = {
                    currentScreen = Screen.RosterSelection
                }
            )
        }
        is Screen.RosterSelection -> {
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
                }
            )
        }
        is Screen.ProvisionalScore -> {
            val examUiState by examTakingViewModel.uiState.collectAsState()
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
