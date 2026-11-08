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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eduji.cbt.data.remote.dto.SubmitAttemptResponse
import com.eduji.cbt.ui.components.NetworkStatusBanner
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.SecondaryLargeButton
import com.eduji.cbt.ui.components.StudentHeader
import com.eduji.cbt.ui.components.WarningBox
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiPositiveBorder
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlate800
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

/**
 * Layar M03A (Prototype A06 & A16): Petunjuk Sebelum Mulai Ujian.
 * Menampilkan informasi paket soal secara ramah anak tanpa timer per individu (D-07).
 */
@Composable
fun ExamInstructionsScreen(
    examId: String,
    viewModel: ExamTakingViewModel,
    onBackClick: () -> Unit,
    onStartExam: () -> Unit,
    onSubmittedSuccess: (
        examTitle: String,
        subjectName: String,
        className: String,
        response: SubmitAttemptResponse,
        essayCount: Int
    ) -> Unit = { _, _, _, _, _ -> },
    onSubmittedPendingOffline: (
        examTitle: String,
        subjectName: String,
        className: String,
        essayCount: Int
    ) -> Unit = { _, _, _, _ -> }
) {
    val state by viewModel.uiState.collectAsState()

    LaunchedEffect(examId) {
        viewModel.loadExamInstructions(examId)
    }

    val exam = state.exam
    val questionCount = if (state.totalQuestions > 0) state.totalQuestions else (exam?.questionsCount ?: 0)
    val totalPointsText = exam?.totalPoints?.let { pts ->
        if (pts % 1.0 == 0.0) pts.toInt().toString() else pts.toString()
    } ?: "0"
    val isRemedialAttempt = state.attemptNumber > 1 || exam?.hasActiveRemedial == true

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        StudentHeader(
            title = "Sebelum mulai",
            subtitle = exam?.title ?: "MEMUAT DETAIL UJIAN",
            onBackClick = onBackClick
        )

        NetworkStatusBanner(isOnline = state.isOnline)

        Spacer(modifier = Modifier.height(14.dp))

        if (state.isLoading) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    CircularProgressIndicator(color = EdujiSlateDark)
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Memuat ujian…",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Medium,
                        color = EdujiSlate700
                    )
                }
            }
        } else if (state.isAccessClosedLocked && exam != null) {
            // Layar A13 & A15 (ANDROID_WIREFRAMES.md §A13 & §A15): Akses ditutup saat ada jawaban lokal
            AccessClosedLockContent(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                isExamCompleted = state.isExamCompletedLocked,
                syncStatus = state.overallSyncStatus,
                isOnline = state.isOnline,
                hasAnyAnswer = state.answeredCount > 0 || state.doubtfulCount > 0,
                isSubmitting = state.isSubmitting,
                submissionError = state.submissionError,
                onSendNow = {
                    val essayCnt = state.essayQuestionCount
                    val cls = state.className
                    viewModel.submitExamAttempt(
                        examIdOverride = examId,
                        onSubmitted = { response ->
                            onSubmittedSuccess(
                                exam.title,
                                exam.subject ?: "Ujian Sekolah",
                                cls,
                                response,
                                essayCnt
                            )
                        },
                        onPendingOffline = {
                            onSubmittedPendingOffline(
                                exam.title,
                                exam.subject ?: "Ujian Sekolah",
                                cls,
                                essayCnt
                            )
                        }
                    )
                },
                onClose = {
                    viewModel.pauseAndExitExam(onExited = onBackClick)
                }
            )
        } else if (state.errorMessage != null || exam == null) {
            // Layar A16: Gagal memeriksa ujian baru ke server / akses ditutup / percobaan sudah dikirim
            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                verticalArrangement = Arrangement.Center
            ) {
                WarningBox(
                    message = state.errorMessage
                        ?: "Belum bisa memulai ujian saat ini. Silakan periksa koneksi ke server sekolah."
                )
                Spacer(modifier = Modifier.height(16.dp))
                PrimaryLargeButton(
                    text = "Coba Lagi",
                    onClick = { viewModel.loadExamInstructions(examId) }
                )
                Spacer(modifier = Modifier.height(10.dp))
                SecondaryLargeButton(
                    text = "Kembali ke Daftar Ujian",
                    onClick = onBackClick
                )
            }
        } else {
            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Kartu Ringkasan Paket Ujian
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
                        if (isRemedialAttempt) {
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(6.dp))
                                    .background(EdujiPositiveBg)
                                    .border(1.dp, EdujiPositiveBorder, RoundedCornerShape(6.dp))
                                    .padding(horizontal = 8.dp, vertical = 3.dp)
                            ) {
                                Text(
                                    text = "✔ Ujian Ulang (Percobaan ke-${state.attemptNumber})",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = EdujiPositive
                                )
                            }
                            Spacer(modifier = Modifier.height(8.dp))
                        }

                        Text(
                            text = exam.title,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "${exam.subject ?: "Mata Pelajaran"} · $questionCount soal · Total $totalPointsText poin",
                            fontSize = 14.sp,
                            color = EdujiSlate500
                        )
                        if (!exam.teacherName.isNullOrBlank()) {
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "Guru Pengampu: ${exam.teacherName}",
                                fontSize = 12.sp,
                                color = EdujiSlate500
                            )
                        }

                        if (state.answeredCount > 0) {
                            Spacer(modifier = Modifier.height(10.dp))
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(EdujiPositiveBg)
                                    .border(1.dp, EdujiPositiveBorder, RoundedCornerShape(8.dp))
                                    .padding(horizontal = 12.dp, vertical = 8.dp)
                            ) {
                                Text(
                                    text = "✔ Kamu sudah menjawab ${state.answeredCount} dari $questionCount soal di perangkat ini. Jawabanmu tetap tersimpan.",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = EdujiPositive,
                                    lineHeight = 17.sp
                                )
                            }
                        }
                    }
                }

                // Kartu Petunjuk Pengerjaan Ramah Anak (Prototype A06 & D-07)
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                    elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, EdujiBorder, RoundedCornerShape(12.dp))
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "Sebelum mulai",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark
                        )
                        InstructionBullet("Jawabanmu tersimpan otomatis di perangkat ini.")
                        InstructionBullet("Jawabanmu dikirim ke server saat ada sinyal.")
                        InstructionBullet("Jawaban baru dianggap terkirim setelah ada tanda berhasil.")
                        InstructionBullet("Kamu bisa kembali ke soal sebelumnya.")
                        InstructionBullet("Tidak ada batas waktu per orang. Kerjakan dengan tenang.")
                        InstructionBullet("Jangan pindah ke aplikasi lain selama ujian.")
                    }
                }

                // Kotak perhatian keamanan sebelum mulai (Prototype Stage 3 android.js baris 382 & OQ-17)
                WarningBox(
                    message = "Penting: Jangan pindah ke aplikasi atau layar lain selama ujian berlangsung. Layar ujian akan dikunci agar kamu fokus mengerjakan."
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            PrimaryLargeButton(
                text = when {
                    state.answeredCount > 0 -> "Lanjutkan Ujian"
                    isRemedialAttempt -> "Mulai Ujian Ulang"
                    else -> "Mulai Ujian"
                },
                enabled = questionCount > 0,
                onClick = onStartExam
            )
        }
    }
}

@Composable
private fun InstructionBullet(text: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Text(
            text = "•",
            fontSize = 15.sp,
            fontWeight = FontWeight.Bold,
            color = EdujiSlate800
        )
        Text(
            text = text,
            fontSize = 14.sp,
            color = EdujiSlate700,
            lineHeight = 20.sp
        )
    }
}
