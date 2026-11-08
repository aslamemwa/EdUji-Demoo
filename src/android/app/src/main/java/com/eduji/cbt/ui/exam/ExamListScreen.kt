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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eduji.cbt.data.remote.dto.ExamListItemDto
import com.eduji.cbt.ui.auth.StudentAuthViewModel
import com.eduji.cbt.ui.components.NetworkStatusBanner
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.SecondaryLargeButton
import com.eduji.cbt.ui.components.StudentHeader
import com.eduji.cbt.ui.components.WarningBox
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiCaution
import com.eduji.cbt.ui.theme.EdujiCautionBg
import com.eduji.cbt.ui.theme.EdujiCautionBorder
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiPositiveBorder
import com.eduji.cbt.ui.theme.EdujiSlate100
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

/**
 * Layar Daftar Ujian (A04), Sesi Ditutup (A11), & Ujian Remedial yang Diizinkan (A12).
 *
 * Kepatuhan Baseline:
 * - D-03 & D-61: `schoolName` diambil dinamis dari konfigurasi profil sekolah.
 * - D-07: Tidak menampilkan timer hitung mundur durasi per individu siswa.
 * - D-31 & A16: Saat offline, ujian baru tidak dapat dimulai tanpa validasi server; percobaan lokal yang belum selesai tetap bisa dilanjutkan.
 * - D-46 & D-69: Menghormati evaluasi 4-variabel (OperationalSession, ExamClassAccess, RemedialGrant, ExamAttempt).
 * - D-48 & Baseline §5.10: Label badge kanonis (`Belum Dibuka`, `Sedang Dibuka`, `Akses Ditutup`, `Selesai`) dan pesan statis resmi.
 */
@Composable
fun ExamListScreen(
    viewModel: StudentAuthViewModel,
    onBackClick: () -> Unit,
    onSelectExam: (ExamListItemDto) -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val session = state.currentSession
    val className = session?.classGroupName ?: state.selectedClass?.name ?: "4A"
    val schoolTitle = state.schoolName.ifBlank { "SDIT Al-Farih" }
    val unfinishedIds = state.unfinishedAttempts.map { it.meta.examId }.toSet()

    LaunchedEffect(Unit) {
        viewModel.loadActiveExams()
    }

    val isSessionClosed = state.isOperationalSessionClosed ||
        (state.activeExams.isNotEmpty() && state.activeExams.all { it.isOperationalSessionClosed })

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        StudentHeader(
            title = if (isSessionClosed) "Hari ini ujian sudah ditutup" else "Pilih ujianmu",
            subtitle = "KELAS $className · ${schoolTitle.uppercase()}",
            onBackClick = onBackClick
        )

        // Banner Sesi Operasional (Prototype A04 / A11)
        val bannerBg = if (isSessionClosed) EdujiCautionBg else EdujiPositiveBg
        val bannerBorder = if (isSessionClosed) EdujiCautionBorder else EdujiPositiveBorder
        val bannerFg = if (isSessionClosed) EdujiCaution else EdujiPositive
        val bannerLabel = if (isSessionClosed) {
            "🌙 Sesi ujian sekolah sudah selesai untuk hari ini"
        } else {
            "● Sesi Operasional Aktif"
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(8.dp))
                .background(bannerBg)
                .border(1.dp, bannerBorder, RoundedCornerShape(8.dp))
                .padding(horizontal = 12.dp, vertical = 6.dp)
        ) {
            Text(
                text = bannerLabel,
                color = bannerFg,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        if (!state.isOnline && state.lastExamsLoadedWita != null) {
            WarningBox(
                message = "Tidak ada sinyal. Daftar ujian terakhir dimuat ${state.lastExamsLoadedWita}. Ujian baru belum bisa dimulai tanpa pemeriksaan server."
            )
        } else {
            NetworkStatusBanner(isOnline = state.isOnline)
        }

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
        } else if (state.examsErrorMessage != null && state.activeExams.isEmpty()) {
            // Error state A04: "Daftar ujian belum bisa dimuat." [Coba Lagi]
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    WarningBox(message = state.examsErrorMessage!!)
                    Spacer(modifier = Modifier.height(14.dp))
                    PrimaryLargeButton(
                        text = "Coba Lagi",
                        onClick = { viewModel.loadActiveExams() }
                    )
                }
            }
        } else if (isSessionClosed) {
            // Layar A11 (Sesi Ditutup) + A12 (Ujian Remedial yang Diizinkan di Luar Jam)
            val allowedWhenClosed = state.activeExams.filter { exam ->
                exam.isRemedialReady ||
                    exam.studentAttemptState == "IN_PROGRESS" ||
                    unfinishedIds.contains(exam.id)
            }

            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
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
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(text = "🌙", fontSize = 38.sp)
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "Hari ini ujian sudah ditutup",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                color = EdujiSlateDark,
                                textAlign = TextAlign.Center
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "Sesi ujian sekolah sudah selesai untuk hari ini.\nTidak ada ujian reguler baru yang bisa dimulai sekarang.",
                                fontSize = 13.sp,
                                color = EdujiSlate700,
                                textAlign = TextAlign.Center,
                                lineHeight = 19.sp
                            )
                            Spacer(modifier = Modifier.height(16.dp))
                            SecondaryLargeButton(
                                text = "Kembali",
                                onClick = onBackClick
                            )
                        }
                    }
                }

                if (allowedWhenClosed.isNotEmpty()) {
                    item {
                        Text(
                            text = "Ujian ulang untukmu",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark,
                            modifier = Modifier.padding(top = 6.dp)
                        )
                        Text(
                            text = "Kamu punya izin ujian yang masih berlaku:",
                            fontSize = 13.sp,
                            color = EdujiSlate500
                        )
                    }
                    items(allowedWhenClosed) { exam ->
                        ExamCard(
                            exam = exam,
                            className = className,
                            isOnline = state.isOnline,
                            hasLocalUnfinished = unfinishedIds.contains(exam.id),
                            hasLocalSubmitted = state.localSubmittedExamIds.contains(exam.id),
                            onSelectClick = { onSelectExam(exam) }
                        )
                    }
                }
            }
        } else if (state.activeExams.isEmpty()) {
            // Empty state A04: "Belum ada ujian untuk Kelas {X} saat ini."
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
                            text = "Belum ada ujian untuk Kelas $className saat ini.",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark,
                            textAlign = TextAlign.Center
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Silakan tunggu arahan dari Bapak/Ibu Guru, lalu muat ulang daftar ini.",
                            fontSize = 13.sp,
                            color = EdujiSlate500,
                            textAlign = TextAlign.Center,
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
            val regularExams = state.activeExams.filter { !it.isRemedialReady }
            val remedialExams = state.activeExams.filter { it.isRemedialReady }

            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                if (remedialExams.isNotEmpty()) {
                    item {
                        Text(
                            text = "Ujian ulang untukmu",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlateDark
                        )
                        Text(
                            text = "Kamu punya izin ujian ulang:",
                            fontSize = 13.sp,
                            color = EdujiSlate500
                        )
                    }
                    items(remedialExams) { exam ->
                        ExamCard(
                            exam = exam,
                            className = className,
                            isOnline = state.isOnline,
                            hasLocalUnfinished = unfinishedIds.contains(exam.id),
                            hasLocalSubmitted = state.localSubmittedExamIds.contains(exam.id),
                            onSelectClick = { onSelectExam(exam) }
                        )
                    }
                }

                items(regularExams) { exam ->
                    ExamCard(
                        exam = exam,
                        className = className,
                        isOnline = state.isOnline,
                        hasLocalUnfinished = unfinishedIds.contains(exam.id),
                        hasLocalSubmitted = state.localSubmittedExamIds.contains(exam.id),
                        onSelectClick = { onSelectExam(exam) }
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        Text(
            text = "Status Sedang Dibuka diatur oleh jadwal sekolah. Jawabanmu tersimpan aman di perangkat ini saat kamu mulai mengerjakan.",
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
    isOnline: Boolean,
    hasLocalUnfinished: Boolean,
    hasLocalSubmitted: Boolean,
    onSelectClick: () -> Unit
) {
    val isSubmittedDone = exam.isAlreadySubmittedWithoutRemedial ||
        (hasLocalSubmitted && !exam.hasActiveRemedial)
    val isRemedial = exam.isRemedialReady
    val isInProgress = hasLocalUnfinished || exam.studentAttemptState == "IN_PROGRESS"

    // A04 & A16: Ujian baru tidak boleh dimulai saat offline; ujian IN_PROGRESS di perangkat tetap bisa dilanjutkan
    val canStartNow = when {
        isSubmittedDone -> false
        isInProgress -> true
        !isOnline -> false
        else -> exam.isAccessOpen(className)
    }

    val badgeLabel = when {
        isSubmittedDone -> "Sudah Dikerjakan"
        isRemedial -> "✔ Izin Aktif"
        else -> exam.getAccessStatusText(className)
    }

    val staticNote = when {
        isSubmittedDone -> "Kamu sudah pernah mengirimkan ujian ini."
        !isOnline && !isInProgress && exam.isAccessOpen(className) ->
            "Perlu sinyal ke server untuk memulai ujian baru."
        else -> exam.getStaticStatusMessage(className)
    }

    val isPositiveBadge = (badgeLabel == "Sedang Dibuka" || isRemedial) && !isSubmittedDone
    val badgeIcon = when {
        isRemedial -> ""
        isSubmittedDone -> "✔ "
        badgeLabel == "Sedang Dibuka" -> "● "
        badgeLabel == "Belum Dibuka" -> "○ "
        badgeLabel == "Akses Ditutup" -> "◐ "
        badgeLabel == "Selesai" -> "● "
        else -> ""
    }

    val buttonLabel = when {
        isSubmittedDone -> "Sudah Dikerjakan"
        isInProgress -> "Lanjutkan Ujian"
        isRemedial -> "Mulai Ujian Ulang"
        canStartNow -> "Pilih Ujian Ini"
        !isOnline && exam.isAccessOpen(className) -> "Menunggu Sinyal Server"
        else -> badgeLabel
    }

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
                text = "${exam.subject ?: "Mata Pelajaran"} · ${exam.questionsCount ?: 0} soal",
                fontSize = 13.sp,
                color = EdujiSlate500,
                modifier = Modifier.padding(top = 2.dp, bottom = 10.dp)
            )

            // Badge ujian persegi bulat sesuai D-48 & ANDROID_WIREFRAMES.md §0
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .background(if (isPositiveBadge) EdujiPositiveBg else EdujiSlate100)
                    .border(
                        1.dp,
                        if (isPositiveBadge) EdujiPositiveBorder else EdujiBorder,
                        RoundedCornerShape(6.dp)
                    )
                    .padding(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text(
                    text = "$badgeIcon$badgeLabel",
                    color = if (isPositiveBadge) EdujiPositive else EdujiSlate700,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }

            if (!staticNote.isNullOrBlank()) {
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = staticNote,
                    fontSize = 13.sp,
                    color = if (isRemedial) EdujiPositive else EdujiSlate700,
                    lineHeight = 18.sp
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            PrimaryLargeButton(
                text = buttonLabel,
                onClick = onSelectClick,
                enabled = canStartNow
            )
        }
    }
}
