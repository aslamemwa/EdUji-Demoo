package com.eduji.cbt.ui.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eduji.cbt.ui.components.NetworkStatusBanner
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.StudentHeader
import com.eduji.cbt.ui.components.WarningBox
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiSlate200
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlate800
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

@Composable
fun IdVerificationScreen(
    viewModel: StudentAuthViewModel,
    onBackClick: () -> Unit,
    onVerifiedSuccess: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val studentName = state.selectedStudent?.displayName ?: "Siswa"
    val className = state.selectedClass?.name ?: "Kelas"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        StudentHeader(
            title = "Masukkan ID Siswa",
            subtitle = "VERIFIKASI IDENTITAS (D-58)",
            onBackClick = onBackClick
        )

        NetworkStatusBanner(isOnline = state.isOnline)

        Spacer(modifier = Modifier.height(16.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(containerColor = EdujiSurface),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp)
            ) {
                Text(
                    text = "Hai $studentName,",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiSlateDark
                )
                Text(
                    text = "Masukkan SATU ID Siswamu untuk memastikan ini benar kamu di Kelas $className.",
                    fontSize = 13.sp,
                    color = EdujiSlate500,
                    modifier = Modifier.padding(top = 4.dp, bottom = 16.dp)
                )

                Text(
                    text = "ID SISWA PERMANEN (D-58)",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = EdujiSlate700,
                    letterSpacing = 0.5.sp
                )

                Spacer(modifier = Modifier.height(6.dp))

                OutlinedTextField(
                    value = state.studentIdInput,
                    onValueChange = { viewModel.updateStudentIdInput(it) },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = {
                        Text(
                            text = "mis. SD-1001",
                            color = EdujiSlate500,
                            fontFamily = FontFamily.Monospace
                        )
                    },
                    singleLine = true,
                    textStyle = androidx.compose.ui.text.TextStyle(
                        fontFamily = FontFamily.Monospace,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = EdujiSlateDark
                    ),
                    shape = RoundedCornerShape(8.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = EdujiSlateDark,
                        unfocusedBorderColor = EdujiBorder,
                        focusedContainerColor = EdujiCanvas,
                        unfocusedContainerColor = EdujiCanvas
                    ),
                    keyboardOptions = KeyboardOptions(
                        capitalization = KeyboardCapitalization.Characters,
                        imeAction = ImeAction.Done
                    ),
                    keyboardActions = KeyboardActions(
                        onDone = {
                            viewModel.verifyIdentity(onSuccess = onVerifiedSuccess)
                        }
                    )
                )

                Spacer(modifier = Modifier.height(16.dp))

                if (state.errorMessage != null) {
                    WarningBox(message = state.errorMessage!!)
                    Spacer(modifier = Modifier.height(14.dp))
                }

                PrimaryLargeButton(
                    text = "Verifikasi & Masuk",
                    onClick = {
                        viewModel.verifyIdentity(onSuccess = onVerifiedSuccess)
                    },
                    isLoading = state.isLoading,
                    enabled = state.studentIdInput.isNotBlank()
                )

                Spacer(modifier = Modifier.height(14.dp))

                Text(
                    text = "ID Siswa diberikan oleh sekolah dan bukan kata sandi rahasia. Kamu tetap bisa mengikuti ujian meski meminjam HP teman atau keluarga.",
                    fontSize = 12.sp,
                    color = EdujiSlate500,
                    textAlign = TextAlign.Center,
                    lineHeight = 16.sp,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}
