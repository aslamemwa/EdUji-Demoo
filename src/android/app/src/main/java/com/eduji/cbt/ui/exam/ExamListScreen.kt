package com.eduji.cbt.ui.exam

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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import com.eduji.cbt.data.remote.dto.ExamListItemDto
import com.eduji.cbt.ui.auth.StudentAuthViewModel
import com.eduji.cbt.ui.components.NetworkStatusBanner
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.StudentHeader
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiPositiveBorder
import com.eduji.cbt.ui.theme.EdujiSlate200
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlate800
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

@Composable
fun ExamListScreen(
    viewModel: StudentAuthViewModel,
    onBackClick: () -> Unit,
    onSelectExam: (ExamListItemDto) -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val session = state.currentSession
    val className = session?.classGroupName ?: state.selectedClass?.name ?: "4A"

    LaunchedEffect(Unit) {
        viewModel.loadActiveExams()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        StudentHeader(
            title = "Pilih ujianmu",
            subtitle = "KELAS $className · SDIT AL-FARIH",
            onBackClick = onBackClick
        )

        // Sesi Operasional Sekolah Banner (Prototype A04)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(8.dp))
                .background(EdujiPositiveBg)
                .border(1.dp, EdujiPositiveBorder, RoundedCornerShape(8.dp))
                .padding(horizontal = 12.dp, vertical = 6.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(text = "●", color = EdujiPositive, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                Text(
                    text = "Sesi Operasional Sekolah Aktif",
                    color = EdujiPositive,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        NetworkStatusBanner(isOnline = state.isOnline)

        Spacer(modifier = Modifier.height(14.dp))

        if (state.isExamsLoading) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator(color = EdujiSlateDark)
            }
        } else if (state.activeExams.isEmpty()) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(vertical = 24.dp),
                contentAlignment = Alignment.Center
            ) {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                    elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Text(text = "📭", fontSize = 40.sp)
                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = "Belum Ada Ujian Siap",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Belum ada paket ujian yang dibuka untuk Kelas $className saat ini. Silakan tunggu instruksi dari Bapak/Ibu Guru.",
                            fontSize = 13.sp,
                            color = EdujiSlate500,
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                            lineHeight = 18.sp
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        PrimaryLargeButton(
                            text = "Muat Ulang Daftar Ujian 🔄",
                            onClick = { viewModel.loadActiveExams() }
                        )
                    }
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(state.activeExams) { exam ->
                    ExamCard(
                        exam = exam,
                        className = className,
                        onSelectClick = { onSelectExam(exam) }
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        Text(
            text = "Status Sedang Berlangsung diatur oleh jadwal sekolah. Jawabanmu akan tersimpan aman di perangkat ini saat kamu mulai mengerjakan.",
            fontSize = 12.sp,
            color = EdujiSlate500,
            lineHeight = 16.sp,
            modifier = Modifier.padding(bottom = 4.dp)
        )
    }
}

@Composable
private fun ExamCard(
    exam: ExamListItemDto,
    className: String,
    onSelectClick: () -> Unit
) {
    val isOpen = exam.isAccessOpen(className)
    val statusText = exam.getAccessStatusText(className)

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = EdujiSurface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Text(
                text = exam.title,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiSlateDark
            )
            Text(
                text = "${exam.subject ?: "Mata Pelajaran"} · ${exam.questionsCount ?: 15} butir soal",
                fontSize = 13.sp,
                color = EdujiSlate500,
                modifier = Modifier.padding(top = 2.dp, bottom = 10.dp)
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                if (isOpen) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .background(EdujiPositiveBg)
                            .border(1.dp, EdujiPositiveBorder, RoundedCornerShape(6.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "● Sedang Berlangsung",
                            color = EdujiPositive,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                } else {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .background(EdujiCanvas)
                            .border(1.dp, EdujiBorder, RoundedCornerShape(6.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "🔒 $statusText",
                            color = EdujiSlate500,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }

                Text(
                    text = "${exam.durationMinutes ?: 60} Menit",
                    fontSize = 12.sp,
                    color = EdujiSlate700,
                    fontWeight = FontWeight.Medium
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            PrimaryLargeButton(
                text = if (isOpen) "Pilih Ujian Ini" else "Ujian Belum Dibuka",
                onClick = onSelectClick,
                enabled = isOpen
            )
        }
    }
}
