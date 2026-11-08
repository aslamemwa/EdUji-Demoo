package com.eduji.cbt

import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.eduji.cbt.R
import com.eduji.cbt.security.KioskSecurityManager
import com.eduji.cbt.ui.auth.ClassSelectionScreen
import com.eduji.cbt.ui.auth.IdVerificationScreen
import com.eduji.cbt.ui.auth.RosterSelectionScreen
import com.eduji.cbt.ui.auth.StudentAuthViewModel
import com.eduji.cbt.ui.exam.ExamListScreen
import com.eduji.cbt.ui.navigation.Screen
import com.eduji.cbt.ui.portal.StudentPortalScreen
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiTheme

class MainActivity : ComponentActivity() {

    private val authViewModel: StudentAuthViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            EdujiTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = EdujiCanvas
                ) {
                    StudentAppNavigation(
                        viewModel = authViewModel,
                        onExamCommence = { exam ->
                            Toast.makeText(
                                this,
                                "Ujian '${exam.title}' dipilih. Memasuki ST7-02 (Lembar Soal CBT).",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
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
    viewModel: StudentAuthViewModel,
    onExamCommence: (com.eduji.cbt.data.remote.dto.ExamListItemDto) -> Unit
) {
    val state by viewModel.uiState.collectAsState()

    var currentScreen by remember(state.currentSession) {
        mutableStateOf<Screen>(
            if (state.currentSession != null) Screen.StudentPortal else Screen.ClassSelection
        )
    }

    when (currentScreen) {
        is Screen.ClassSelection -> {
            ClassSelectionScreen(
                viewModel = viewModel,
                onClassSelected = {
                    currentScreen = Screen.RosterSelection
                }
            )
        }
        is Screen.RosterSelection -> {
            RosterSelectionScreen(
                viewModel = viewModel,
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
                viewModel = viewModel,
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
                viewModel = viewModel,
                onOpenExamList = {
                    currentScreen = Screen.ExamList
                },
                onSwitchStudent = {
                    currentScreen = Screen.ClassSelection
                }
            )
        }
        is Screen.ExamList -> {
            ExamListScreen(
                viewModel = viewModel,
                onBackClick = {
                    currentScreen = Screen.StudentPortal
                },
                onSelectExam = onExamCommence
            )
        }
    }
}
