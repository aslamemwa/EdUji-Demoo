package org.sditalfarih.eduji.ui.screens.splash

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiSageLight
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary
import org.sditalfarih.eduji.ui.viewmodel.StudentAuthViewModel

@Composable
fun SplashScreen(
    viewModel: StudentAuthViewModel,
    onNavigateToHome: () -> Unit,
    onNavigateToGradeSelection: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()

    LaunchedEffect(state.activeSession) {
        delay(1200) // Animasi splash tenang
        if (state.activeSession != null) {
            onNavigateToHome()
        } else {
            onNavigateToGradeSelection()
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier
                    .size(110.dp)
                    .clip(CircleShape)
                    .background(EdujiSageLight),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "📖",
                    fontSize = 54.sp
                )
            }

            Spacer(modifier = Modifier.height(24.dp))

            Text(
                text = "EdUji",
                fontSize = 32.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiSagePrimary
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = state.schoolProfile?.schoolName ?: "SDIT Al-Farih",
                fontSize = 20.sp,
                fontWeight = FontWeight.Medium,
                color = EdujiTextSecondary
            )

            Spacer(modifier = Modifier.height(40.dp))

            CircularProgressIndicator(
                color = EdujiSagePrimary,
                modifier = Modifier.size(36.dp),
                strokeWidth = 3.dp
            )
        }
    }
}
