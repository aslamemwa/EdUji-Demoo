package com.eduji.cbt.ui.portal

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import com.eduji.cbt.data.local.LocalAttemptMeta
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.ui.auth.StudentAuthViewModel
import com.eduji.cbt.ui.components.NetworkStatusBanner
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.SecondaryLargeButton
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiCaution
import com.eduji.cbt.ui.theme.EdujiCautionBg
import com.eduji.cbt.ui.theme.EdujiCautionBorder
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiPositiveBorder
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

@Composable
fun StudentPortalScreen(
    viewModel: StudentAuthViewModel,
    onOpenExamList: () -> Unit,
    onResumeExam: (LocalAttemptMeta) -> Unit = {},
    onSwitchStudent: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val session = state.currentSession
    val studentName = session?.fullName ?: state.selectedStudent?.displayName ?: "Siswa"
    val className = session?.classGroupName ?: state.selectedClass?.name ?: "4A"

    LaunchedEffect(Unit) {
        viewModel.refreshLocalSession()
        viewModel.loadSchoolProfile()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        // Kartu Profil Siswa Terautentikasi (Prototype A00)
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(containerColor = EdujiSurface),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Selamat belajar,",
                        fontSize = 12.sp,
                        color = EdujiSlate500
                    )
                    Text(
                        text = studentName,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = EdujiSlateDark
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .background(EdujiPositiveBg)
                            .border(1.dp, EdujiPositiveBorder, RoundedCornerShape(6.dp))
                            .padding(horizontal = 8.dp, vertical = 2.dp)
                    ) {
                        Text(
                            text = "● Kelas $className",
                            color = EdujiPositive,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }

                Box(
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(EdujiCanvas)
                        .border(1.dp, EdujiBorder, RoundedCornerShape(10.dp))
                        .clickable { viewModel.switchStudent(onSwitchStudent) }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Ganti Siswa ↩",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = EdujiSlate700
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        NetworkStatusBanner(isOnline = state.isOnline)

        // Kartu Pemulihan Ujian Belum Selesai (Prototype A15 & Baseline §5.6 / D-13 / D-43)
        if (state.unfinishedAttempts.isNotEmpty()) {
            Spacer(modifier = Modifier.height(16.dp))

            Text(
                text = "LANJUTKAN PENGERJAAN",
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiCaution,
                letterSpacing = 0.5.sp
            )

            Spacer(modifier = Modifier.height(8.dp))

            state.unfinishedAttempts.forEach { summary ->
                val attempt = summary.meta
                val pillLabel = when (summary.syncStatus) {
                    LocalAnswerEntity.SYNC_STATUS_SYNCED -> "☁✓ Tersinkron ke Server"
                    LocalAnswerEntity.SYNC_STATUS_SYNCING -> "⟳ Menyinkronkan…"
                    LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED -> "☁! Belum Terkirim"
                    else -> "📱 Tersimpan di Perangkat"
                }
                val isSyncedPill = summary.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCED

                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 10.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = EdujiCautionBg),
                    elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, EdujiCautionBorder, RoundedCornerShape(12.dp))
                            .padding(16.dp)
                    ) {
                        Text(
                            text = "Ujian ${attempt.examTitle.ifBlank { "Paket Ujian Aktif" }} belum selesai",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark
                        )

                        Spacer(modifier = Modifier.height(4.dp))

                        Text(
                            text = if (attempt.pendingSubmitSync) {
                                "Jawabanmu aman di perangkat ini dan sedang menunggu sinyal untuk dikirim ke server."
                            } else {
                                "Kamu masih mengerjakan ujian ini."
                            },
                            fontSize = 13.sp,
                            color = EdujiSlate700,
                            lineHeight = 18.sp
                        )

                        Spacer(modifier = Modifier.height(4.dp))

                        Text(
                            text = "Jawaban di perangkat ini: ${summary.answeredCount} soal.",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = EdujiSlateDark
                        )

                        Spacer(modifier = Modifier.height(8.dp))

                        // Pill sinkronisasi kanonis pada kartu A15 (ANDROID_WIREFRAMES.md §A15)
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(999.dp))
                                .background(if (isSyncedPill) EdujiPositiveBg else EdujiSurface)
                                .border(
                                    1.dp,
                                    if (isSyncedPill) EdujiPositiveBorder else EdujiCautionBorder,
                                    RoundedCornerShape(999.dp)
                                )
                                .padding(horizontal = 12.dp, vertical = 5.dp)
                        ) {
                            Text(
                                text = pillLabel,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (isSyncedPill) EdujiPositive else EdujiCaution
                            )
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        PrimaryLargeButton(
                            text = if (attempt.pendingSubmitSync) {
                                "Lihat Status & Kirim Ulang"
                            } else {
                                "Lanjutkan Ujian"
                            },
                            onClick = { onResumeExam(attempt) }
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(18.dp))

        Text(
            text = "PILIH LAYANAN",
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            color = EdujiSlate500,
            letterSpacing = 0.5.sp
        )

        Spacer(modifier = Modifier.height(10.dp))

        // Layanan 1: Ujian Sekolah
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
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(text = "📝", fontSize = 28.sp)
                    Column {
                        Text(
                            text = "Ujian Sekolah",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark
                        )
                        Text(
                            text = "Kerjakan ujian yang dibuka untuk kelasmu.",
                            fontSize = 13.sp,
                            color = EdujiSlate500
                        )
                    }
                }
                Spacer(modifier = Modifier.height(14.dp))
                PrimaryLargeButton(
                    text = "Buka Daftar Ujian →",
                    onClick = onOpenExamList
                )
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Layanan 2: Lihat Hasil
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
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(text = "📊", fontSize = 28.sp)
                    Column {
                        Text(
                            text = "Lihat Hasil",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark
                        )
                        Text(
                            text = "Lihat riwayat ujian dan nilai yang sudah diumumkan.",
                            fontSize = 13.sp,
                            color = EdujiSlate500
                        )
                    }
                }
                Spacer(modifier = Modifier.height(14.dp))
                SecondaryLargeButton(
                    text = "Lihat Hasil Ujian →",
                    onClick = { /* Riwayat hasil A17 akan dibuka di ST7-05 */ }
                )
            }
        }
    }
}
