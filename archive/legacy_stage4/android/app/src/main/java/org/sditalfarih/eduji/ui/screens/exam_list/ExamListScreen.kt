package org.sditalfarih.eduji.ui.screens.exam_list

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.core.model.ExamCardDto
import org.sditalfarih.eduji.ui.components.EdujiTopBar
import org.sditalfarih.eduji.ui.components.ExamStatusBadge
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiSurface
import org.sditalfarih.eduji.ui.theme.EdujiTextPrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary
import org.sditalfarih.eduji.ui.viewmodel.ExamListViewModel
import org.sditalfarih.eduji.ui.viewmodel.StudentAuthViewModel

// A04: Daftar Ujian Siswa
@Composable
fun ExamListScreen(
    authViewModel: StudentAuthViewModel,
    examListViewModel: ExamListViewModel,
    onSelectExam: (ExamCardDto) -> Unit,
    onResumeExam: (ExamCardDto) -> Unit,
    onLogout: () -> Unit
) {
    val authState by authViewModel.uiState.collectAsState()
    val examState by examListViewModel.uiState.collectAsState()

    val studentName = authState.activeSession?.fullName ?: "Siswa"
    val className = authState.activeSession?.className ?: ""

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = studentName,
            subtitle = "Kelas $className • SDIT Al-Farih"
        )

        // Banner Pemulihan Sesi (A15 Crash Recovery)
        if (examState.inProgressAttemptExam != null) {
            val inProgress = examState.inProgressAttemptExam!!
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFFEBF8FF))
                    .padding(16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Ujian Sedang Berjalan",
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF2B6CB0),
                            fontSize = 16.sp
                        )
                        Text(
                            text = inProgress.title,
                            fontSize = 14.sp,
                            color = EdujiTextPrimary
                        )
                    }
                    OutlinedButton(
                        onClick = { onResumeExam(inProgress) },
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFF2B6CB0))
                    ) {
                        Text("Lanjutkan", fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(20.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Daftar Ujian Tersedia",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiTextPrimary
                )

                OutlinedButton(
                    onClick = {
                        authViewModel.logout(onLogout)
                    },
                    modifier = Modifier.height(40.dp)
                ) {
                    Text("Keluar", fontSize = 14.sp)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            if (examState.isLoading) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator(color = EdujiSagePrimary)
                }
            } else if (examState.exams.isEmpty()) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Belum ada jadwal ujian untuk kelasmu hari ini.",
                        fontSize = 18.sp,
                        color = EdujiTextSecondary
                    )
                }
            } else {
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                    modifier = Modifier.fillMaxSize()
                ) {
                    items(examState.exams) { exam ->
                        val isInProgress = exam.hasInProgressAttempt && !exam.inProgressAttemptId.isNullOrBlank()
                        val isAvailable = exam.canStart || exam.accessStatus.equals("OPEN", ignoreCase = true)
                        val badgeStatus = if (isInProgress) "IN_PROGRESS" else if (isAvailable) "READY" else exam.accessStatus

                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable(enabled = isAvailable || isInProgress) {
                                    if (isInProgress) {
                                        onResumeExam(exam)
                                    } else {
                                        examListViewModel.selectExam(exam)
                                        onSelectExam(exam)
                                    }
                                },
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                        ) {
                            Column(
                                modifier = Modifier
                                .fillMaxWidth()
                                .padding(20.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = exam.subjectName,
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = EdujiSagePrimary
                                    )
                                    ExamStatusBadge(status = badgeStatus)
                                }

                                Spacer(modifier = Modifier.height(8.dp))

                                Text(
                                    text = exam.title,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = EdujiTextPrimary
                                )

                                Spacer(modifier = Modifier.height(12.dp))

                                Text(
                                    text = "📝 ${exam.questionCount} Soal",
                                    fontSize = 16.sp,
                                    color = EdujiTextSecondary
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
