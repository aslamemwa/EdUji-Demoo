package org.sditalfarih.eduji.ui.navigation

import android.app.Activity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.LocalContext
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import org.sditalfarih.eduji.ui.screens.class_selection.GradeSelectionScreen
import org.sditalfarih.eduji.ui.screens.class_selection.GroupSelectionScreen
import org.sditalfarih.eduji.ui.screens.class_selection.SelectNameScreen
import org.sditalfarih.eduji.ui.screens.errors.SessionLockedScreen
import org.sditalfarih.eduji.ui.screens.exam_list.ExamListScreen
import org.sditalfarih.eduji.ui.screens.exam_taking.ExamTakingScreen
import org.sditalfarih.eduji.ui.screens.instructions.InstructionsScreen
import org.sditalfarih.eduji.ui.screens.question_map.QuestionMapScreen
import org.sditalfarih.eduji.ui.screens.splash.SplashScreen
import org.sditalfarih.eduji.ui.screens.student_id.VerifyIdScreen
import org.sditalfarih.eduji.ui.screens.submission.ConfirmSubmitDialog
import org.sditalfarih.eduji.ui.screens.submission.ReceiptScreen
import org.sditalfarih.eduji.ui.viewmodel.ExamListViewModel
import org.sditalfarih.eduji.ui.viewmodel.ExamTakingViewModel
import org.sditalfarih.eduji.ui.viewmodel.StudentAuthViewModel

@Composable
fun AppNavigation(
    navController: NavHostController = rememberNavController(),
    authViewModel: StudentAuthViewModel,
    examListViewModel: ExamListViewModel,
    examTakingViewModel: ExamTakingViewModel
) {
    val context = LocalContext.current
    val activity = context as? Activity

    val takingState by examTakingViewModel.uiState.collectAsState()

    NavHost(
        navController = navController,
        startDestination = Screen.Splash.route
    ) {
        composable(Screen.Splash.route) {
            SplashScreen(
                viewModel = authViewModel,
                onNavigateToHome = {
                    examListViewModel.loadExams()
                    navController.navigate(Screen.ExamList.route) {
                        popUpTo(Screen.Splash.route) { inclusive = true }
                    }
                },
                onNavigateToGradeSelection = {
                    navController.navigate(Screen.GradeSelection.route) {
                        popUpTo(Screen.Splash.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.GradeSelection.route) {
            GradeSelectionScreen(
                viewModel = authViewModel,
                onGradeSelected = {
                    navController.navigate(Screen.GroupSelection.route)
                }
            )
        }

        composable(Screen.GroupSelection.route) {
            GroupSelectionScreen(
                viewModel = authViewModel,
                onGroupSelected = {
                    navController.navigate(Screen.SelectName.route)
                },
                onBack = {
                    navController.popBackStack()
                }
            )
        }

        composable(Screen.SelectName.route) {
            SelectNameScreen(
                viewModel = authViewModel,
                onStudentSelected = {
                    navController.navigate(Screen.VerifyId.route)
                }
            )
        }

        composable(Screen.VerifyId.route) {
            VerifyIdScreen(
                viewModel = authViewModel,
                onSuccess = {
                    examListViewModel.loadExams()
                    navController.navigate(Screen.ExamList.route) {
                        popUpTo(Screen.GradeSelection.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.ExamList.route) {
            ExamListScreen(
                authViewModel = authViewModel,
                examListViewModel = examListViewModel,
                onSelectExam = { exam ->
                    navController.navigate(Screen.Instructions.route)
                },
                onResumeExam = { exam ->
                    val attemptId = exam.inProgressAttemptId
                    if (activity != null && !attemptId.isNullOrBlank()) {
                        examTakingViewModel.resumeExam(
                            examId = exam.examId,
                            attemptId = attemptId,
                            title = exam.title,
                            context = context,
                            activity = activity
                        )
                        navController.navigate(Screen.ExamTaking.route)
                    }
                },
                onLogout = {
                    navController.navigate(Screen.GradeSelection.route) {
                        popUpTo(Screen.ExamList.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.Instructions.route) {
            InstructionsScreen(
                examListViewModel = examListViewModel,
                onStartExam = {
                    val exam = examListViewModel.uiState.value.selectedExam
                    if (exam != null && activity != null) {
                        examTakingViewModel.startExam(exam.examId, exam.title, context, activity)
                        navController.navigate(Screen.ExamTaking.route) {
                            popUpTo(Screen.Instructions.route) { inclusive = true }
                        }
                    }
                },
                onBack = {
                    navController.popBackStack()
                }
            )
        }

        composable(Screen.ExamTaking.route) {
            ExamTakingScreen(
                viewModel = examTakingViewModel,
                onOpenQuestionMap = {
                    navController.navigate(Screen.QuestionMap.route)
                },
                onSubmitReceipt = {
                    navController.navigate(Screen.Receipt.route) {
                        popUpTo(Screen.ExamTaking.route) { inclusive = true }
                    }
                },
                onSessionConflict = {
                    navController.navigate(Screen.SessionLocked.route) {
                        popUpTo(Screen.ExamTaking.route) { inclusive = true }
                    }
                }
            )

            if (takingState.showSubmitConfirmDialog) {
                ConfirmSubmitDialog(
                    viewModel = examTakingViewModel,
                    onConfirmSubmit = {
                        if (activity != null) {
                            examTakingViewModel.submitExam(activity)
                        }
                    },
                    onDismiss = {
                        examTakingViewModel.dismissSubmitConfirmation()
                    }
                )
            }
        }

        composable(Screen.QuestionMap.route) {
            QuestionMapScreen(
                viewModel = examTakingViewModel,
                onSelectQuestion = { index ->
                    examTakingViewModel.goToQuestion(index)
                    navController.popBackStack()
                },
                onBackToExam = {
                    navController.popBackStack()
                },
                onSubmit = {
                    examTakingViewModel.promptSubmitConfirmation()
                }
            )

            if (takingState.showSubmitConfirmDialog) {
                ConfirmSubmitDialog(
                    viewModel = examTakingViewModel,
                    onConfirmSubmit = {
                        if (activity != null) {
                            examTakingViewModel.submitExam(activity)
                        }
                    },
                    onDismiss = {
                        examTakingViewModel.dismissSubmitConfirmation()
                    }
                )
            }
        }

        composable(Screen.Receipt.route) {
            ReceiptScreen(
                viewModel = examTakingViewModel,
                onBackToHome = {
                    examListViewModel.loadExams()
                    navController.navigate(Screen.ExamList.route) {
                        popUpTo(Screen.Receipt.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.SessionLocked.route) {
            SessionLockedScreen(
                onReturnHome = {
                    navController.navigate(Screen.GradeSelection.route) {
                        popUpTo(Screen.SessionLocked.route) { inclusive = true }
                    }
                }
            )
        }
    }
}
