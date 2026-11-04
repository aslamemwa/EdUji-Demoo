package org.sditalfarih.eduji.ui.screens.student_id

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.ui.components.EdujiPrimaryButton
import org.sditalfarih.eduji.ui.components.EdujiTopBar
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiError
import org.sditalfarih.eduji.ui.theme.EdujiSageLight
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiSurface
import org.sditalfarih.eduji.ui.theme.EdujiTextPrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary
import org.sditalfarih.eduji.ui.viewmodel.StudentAuthViewModel

// A05: Verifikasi ID Siswa (SATU ID Permanen, D-58)
@Composable
fun VerifyIdScreen(
    viewModel: StudentAuthViewModel,
    onSuccess: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val isLockedOut = state.lockoutRemainingSeconds > 0

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = "Verifikasi ID Siswa",
            subtitle = "SDIT Al-Farih"
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = state.selectedStudent?.fullName ?: "Nama Siswa",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold,
                        color = EdujiTextPrimary,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Kelas ${state.selectedClassGroup?.name ?: ""}",
                        fontSize = 17.sp,
                        color = EdujiTextSecondary
                    )
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            Text(
                text = "Masukkan Nomor ID Siswa",
                fontSize = 20.sp,
                fontWeight = FontWeight.SemiBold,
                color = EdujiTextPrimary
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Nomor ID yang tertera pada kartu pengenalmu:",
                fontSize = 16.sp,
                color = EdujiTextSecondary
            )

            Spacer(modifier = Modifier.height(16.dp))

            OutlinedTextField(
                value = state.studentIdInput,
                onValueChange = { viewModel.onStudentIdChanged(it) },
                enabled = !isLockedOut && !state.isLoading,
                label = { Text("Nomor ID Siswa", fontSize = 16.sp) },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            if (state.errorMessage != null) {
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = state.errorMessage ?: "",
                    color = EdujiError,
                    fontSize = 15.sp,
                    textAlign = TextAlign.Center
                )
            }

            if (isLockedOut) {
                Spacer(modifier = Modifier.height(12.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFFFED7D7), RoundedCornerShape(8.dp))
                        .padding(12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Tunggu ${state.lockoutRemainingSeconds} detik untuk mencoba kembali.",
                        color = EdujiError,
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                }
            }

            Spacer(modifier = Modifier.height(28.dp))

            if (state.isLoading) {
                CircularProgressIndicator(color = EdujiSagePrimary)
            } else {
                EdujiPrimaryButton(
                    text = "Lanjut Masuk",
                    enabled = !isLockedOut && state.studentIdInput.isNotBlank(),
                    onClick = {
                        viewModel.verifyIdentity(onSuccess = onSuccess)
                    }
                )
            }
        }
    }
}
