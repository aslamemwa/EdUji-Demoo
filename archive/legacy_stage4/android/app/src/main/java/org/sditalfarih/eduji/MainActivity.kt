package org.sditalfarih.eduji

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import org.sditalfarih.eduji.ui.navigation.AppNavigation
import org.sditalfarih.eduji.ui.theme.EdujiTheme
import org.sditalfarih.eduji.ui.viewmodel.ExamListViewModel
import org.sditalfarih.eduji.ui.viewmodel.ExamTakingViewModel
import org.sditalfarih.eduji.ui.viewmodel.StudentAuthViewModel

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val app = application as EdujiApplication

        val authViewModel = ViewModelProvider(this, object : ViewModelProvider.Factory {
            override fun <T : ViewModel> create(modelClass: Class<T>): T {
                @Suppress("UNCHECKED_CAST")
                return StudentAuthViewModel(app.studentRepository) as T
            }
        })[StudentAuthViewModel::class.java]

        val examListViewModel = ViewModelProvider(this, object : ViewModelProvider.Factory {
            override fun <T : ViewModel> create(modelClass: Class<T>): T {
                @Suppress("UNCHECKED_CAST")
                return ExamListViewModel(app.examRepository, app.studentRepository) as T
            }
        })[ExamListViewModel::class.java]

        val examTakingViewModel = ViewModelProvider(this, object : ViewModelProvider.Factory {
            override fun <T : ViewModel> create(modelClass: Class<T>): T {
                @Suppress("UNCHECKED_CAST")
                return ExamTakingViewModel(app.examRepository, app.answerSyncRepository, app.studentRepository) as T
            }
        })[ExamTakingViewModel::class.java]

        setContent {
            EdujiTheme {
                AppNavigation(
                    authViewModel = authViewModel,
                    examListViewModel = examListViewModel,
                    examTakingViewModel = examTakingViewModel
                )
            }
        }
    }
}
