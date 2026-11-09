package com.eduji.cbt.ui.exam

import android.graphics.Bitmap
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.eduji.cbt.data.local.ArrangedOption
import com.eduji.cbt.data.local.ArrangedQuestion
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.local.entity.LocalSecurityEventEntity
import com.eduji.cbt.data.remote.dto.SubmitAttemptResponse
import com.eduji.cbt.security.LockTaskOsState
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.SecondaryLargeButton
import com.eduji.cbt.ui.components.WarningBox
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiCaution
import com.eduji.cbt.ui.theme.EdujiCautionBg
import com.eduji.cbt.ui.theme.EdujiCautionBorder
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiPositiveBorder
import com.eduji.cbt.ui.theme.EdujiPrimary
import com.eduji.cbt.ui.theme.EdujiSlate100
import com.eduji.cbt.ui.theme.EdujiSlate200
import com.eduji.cbt.ui.theme.EdujiSlate300
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlate800
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

/**
 * Layar M03B (Prototype A07): Lembar Pengerjaan Soal CBT Offline-First.
 *
 * Fitur & Kepatuhan Baseline:
 * - D-07: Tanpa timer durasi per individu siswa & tanpa badge status ujian di layar pengerjaan.
 * - D-13 & D-43: Zero typing latency; setiap klik opsi / ketikan langsung disimpan ke SQLite `local_answers`.
 * - D-37 & D-72: Merender gambar ilustrasi soal/opsi (`attachmentRef` & `<img src>`) dari cache lokal / LAN,
 *   lengkap dengan placeholder `"Gambar belum muncul."` + `[Muat Ulang Gambar]` saat gagal (soal tetap bisa dijawab).
 * - D-48 & ANDROID_WIREFRAMES.md §0: Teks soal 18sp, tinggi opsi minimal 56dp, area sentuh minimal 48x48dp,
 *   dan 4 pill sinkronisasi kanonis (`LOCAL_ONLY`, `SYNCING`, `SYNCED`, `SYNC_FAILED`).
 */
@Composable
fun ExamTakingScreen(
    examId: String,
    viewModel: ExamTakingViewModel,
    onExitToPortal: () -> Unit,
    onSubmittedSuccess: (
        examTitle: String,
        subjectName: String,
        className: String,
        response: SubmitAttemptResponse,
        essayCount: Int
    ) -> Unit,
    onSubmittedPendingOffline: (
        examTitle: String,
        subjectName: String,
        className: String,
        essayCount: Int
    ) -> Unit = { _, _, _, _ -> },
    onRequestRePinScreen: () -> Unit = {}
) {
    val state by viewModel.uiState.collectAsState()

    LaunchedEffect(examId) {
        viewModel.openOrResumeExamSheet(examId)
    }

    BackHandler {
        if (state.isExitWarningVisible) {
            viewModel.setExitWarningVisible(false)
        } else {
            viewModel.setExitWarningVisible(true)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 18.dp, vertical = 14.dp)
    ) {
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
                        text = "Memuat lembar soal…",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Medium,
                        color = EdujiSlate700
                    )
                }
            }
            return@Column
        }

        val exam = state.exam
        val arrangedQ = state.currentArrangedQuestion

        // Layar A13: Akses Ditutup Saat Mengerjakan / Ujian Sudah Selesai (ANDROID_WIREFRAMES.md §A13 & §A15)
        if (state.isAccessClosedLocked && exam != null) {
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
                    viewModel.pauseAndExitExam(onExited = onExitToPortal)
                }
            )
            return@Column
        }

        if (state.errorMessage != null || exam == null || arrangedQ == null) {
            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                verticalArrangement = Arrangement.Center
            ) {
                WarningBox(
                    message = state.errorMessage
                        ?: "Paket soal belum dapat ditampilkan pada perangkat ini."
                )
                Spacer(modifier = Modifier.height(16.dp))
                PrimaryLargeButton(
                    text = "Coba Lagi",
                    onClick = { viewModel.openOrResumeExamSheet(examId) }
                )
                Spacer(modifier = Modifier.height(10.dp))
                SecondaryLargeButton(
                    text = "Kembali ke Beranda",
                    onClick = {
                        viewModel.pauseAndExitExam(onExited = onExitToPortal)
                    }
                )
            }
            return@Column
        }

        val currentAnswer = state.currentAnswer
        val isDoubtful = currentAnswer?.isDoubtful == true
        val isLastQuestion = state.currentQuestionIndex >= state.totalQuestions - 1
        val progressFraction = if (state.totalQuestions > 0) {
            (state.answeredCount.toFloat() / state.totalQuestions.toFloat()).coerceIn(0f, 1f)
        } else {
            0f
        }

        // Baris Judul Ujian Ringkas + Tombol Keluar Aman (Touch target 48x48dp — ANDROID_WIREFRAMES.md §0)
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    onClick = { viewModel.setExitWarningVisible(true) },
                    shape = CircleShape,
                    color = EdujiSurface,
                    border = BorderStroke(1.dp, EdujiBorder),
                    shadowElevation = 1.dp,
                    modifier = Modifier.size(48.dp)
                ) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier.fillMaxSize()
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Keluar ke Beranda",
                            tint = EdujiSlate800,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                }
                Spacer(modifier = Modifier.width(10.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = exam.subject ?: "Ujian Sekolah",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = EdujiSlate500
                    )
                    Text(
                        text = exam.title,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = EdujiSlateDark,
                        maxLines = 1
                    )
                }
            }

            Spacer(modifier = Modifier.width(8.dp))

            KioskLockIndicatorBadge(
                lockState = state.lockTaskOsState,
                onRequestPin = onRequestRePinScreen
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Header Nomor Soal, Bobot Poin, & Progres Terjawab (Prototype A07)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Soal ${arrangedQ.displayNumber} dari ${state.totalQuestions} · Poin ${formatQuestionPoints(arrangedQ.question.effectivePoints)}",
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiSlate800
            )
            Text(
                text = "Terjawab: ${state.answeredCount}/${state.totalQuestions}",
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                color = EdujiPositive
            )
        }

        Spacer(modifier = Modifier.height(6.dp))

        // Progress Bar Persentase Terjawab
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(8.dp)
                .clip(CircleShape)
                .background(EdujiSlate200)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(progressFraction)
                    .height(8.dp)
                    .clip(CircleShape)
                    .background(EdujiPrimary)
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Baris Pill Sinkronisasi Kanonis & Tombol Peta Soal A08 (Area sentuh min 48dp)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            SyncStatusPill(
                syncStatus = state.overallSyncStatus,
                isOnline = state.isOnline,
                hasAnyAnswer = state.answeredCount > 0 || state.doubtfulCount > 0,
                onClick = { viewModel.setQuestionMapVisible(true) }
            )

            Box(
                modifier = Modifier
                    .heightIn(min = 48.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(EdujiSurface)
                    .border(1.dp, EdujiBorder, RoundedCornerShape(10.dp))
                    .clickable { viewModel.setQuestionMapVisible(true) }
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = if (state.doubtfulCount > 0) {
                        "▦ Peta (${state.doubtfulCount} ragu)"
                    } else {
                        "▦ Peta"
                    },
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = if (state.doubtfulCount > 0) EdujiCaution else EdujiSlate800
                )
            }
        }

        // Pesan menenangkan saat sinkronisasi tertunda / offline (ANDROID_WIREFRAMES.md §A07 baris 292)
        if (state.overallSyncStatus == LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED || !state.isOnline) {
            Spacer(modifier = Modifier.height(8.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(EdujiCautionBg)
                    .border(1.dp, EdujiCautionBorder, RoundedCornerShape(8.dp))
                    .padding(horizontal = 12.dp, vertical = 8.dp)
            ) {
                Text(
                    text = "Jawabanmu aman tersimpan di perangkat ini dan akan otomatis dikirim saat sinyal kembali.",
                    fontSize = 12.sp,
                    color = EdujiCaution,
                    lineHeight = 17.sp
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Area Stimulus Soal (18sp) + Gambar + Input Jawaban 4 Tipe + Toggle Ragu-ragu
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Kartu Stimulus Butir Soal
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
                        .padding(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(EdujiSlate100)
                                .padding(horizontal = 8.dp, vertical = 3.dp)
                        ) {
                            Text(
                                text = questionTypeLabel(arrangedQ.question.canonicalQuestionType),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = EdujiSlate700
                            )
                        }

                        if (arrangedQ.question.required) {
                            Text(
                                text = "Wajib diisi",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = EdujiCaution
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    if (arrangedQ.displayText.isNotBlank()) {
                        Text(
                            text = arrangedQ.displayText,
                            style = TextStyle(
                                fontSize = 18.sp,
                                lineHeight = 28.sp,
                                fontWeight = FontWeight.Medium,
                                color = EdujiSlateDark,
                                textDirection = TextDirection.Content
                            ),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }

                    // Ilustrasi Gambar Soal bila ada (`attachmentRef` / `<img src>`) — ANDROID_WIREFRAMES.md §A07
                    if (arrangedQ.imageSources.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            arrangedQ.imageSources.forEach { imageRef ->
                                ExamIllustrationView(
                                    imageRef = imageRef,
                                    loadBitmap = { ref, force ->
                                        viewModel.loadQuestionBitmap(ref, force)
                                    }
                                )
                            }
                        }
                    }
                }
            }

            // Area Interaksi Jawaban Berdasarkan 4 Tipe Soal Resmi (D-64)
            QuestionAnswerInputSection(
                attemptId = state.attemptId ?: "",
                arrangedQuestion = arrangedQ,
                savedAnswerValue = currentAnswer?.answerValue ?: "",
                loadBitmap = { ref, force -> viewModel.loadQuestionBitmap(ref, force) },
                onSelectAnswer = { selectedVal ->
                    viewModel.saveAnswerForCurrentQuestion(selectedVal)
                }
            )

            // Tombol / Kartu Penanda "Ragu-ragu" (Kuning Peringatan — Audit ST7-02 #2)
            DoubtfulToggleCard(
                isDoubtful = isDoubtful,
                onToggle = { viewModel.toggleDoubtfulCurrentQuestion() }
            )

            Text(
                text = "Setiap pilihan atau ketikan otomatis tersimpan di perangkat ini.",
                fontSize = 12.sp,
                color = EdujiSlate500,
                modifier = Modifier.padding(top = 2.dp, bottom = 6.dp)
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Baris Navigasi Bawah: Sebelumnya & Berikutnya / Periksa & Kirim (Tinggi minimal 56dp)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            SecondaryLargeButton(
                text = "Sebelumnya",
                leadingIcon = {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp)
                    )
                },
                enabled = state.currentQuestionIndex > 0,
                onClick = { viewModel.previousQuestion() },
                modifier = Modifier.weight(1f)
            )

            PrimaryLargeButton(
                text = if (isLastQuestion) "Periksa & Kirim" else "Berikutnya",
                leadingIcon = if (isLastQuestion) {
                    {
                        Icon(
                            imageVector = Icons.Rounded.Check,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                } else null,
                trailingIcon = if (!isLastQuestion) {
                    {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                } else null,
                onClick = { viewModel.nextOrPromptSubmit() },
                modifier = Modifier.weight(1f)
            )
        }
    }

    // Overlay A08: Bottom Sheet Peta Soal & Status Sinkronisasi
    if (state.isQuestionMapVisible) {
        QuestionMapSheet(
            state = state,
            onDismiss = { viewModel.setQuestionMapVisible(false) },
            onSelectQuestion = { index -> viewModel.jumpToQuestion(index) },
            onRetrySync = { viewModel.retrySyncNow() }
        )
    }

    // Overlay A09: Dialog Konfirmasi Pengiriman
    if (state.isConfirmSubmitVisible) {
        ConfirmSubmissionDialog(
            state = state,
            onDismiss = { viewModel.setConfirmSubmitVisible(false) },
            onJumpToFirstIncomplete = { index -> viewModel.jumpToQuestion(index) },
            onConfirmSubmit = {
                val examSnapshot = state.exam ?: return@ConfirmSubmissionDialog
                val essayCnt = state.essayQuestionCount
                val cls = state.className
                viewModel.submitExamAttempt(
                    onSubmitted = { response ->
                        onSubmittedSuccess(
                            examSnapshot.title,
                            examSnapshot.subject ?: "Ujian Sekolah",
                            cls,
                            response,
                            essayCnt
                        )
                    },
                    onPendingOffline = {
                        onSubmittedPendingOffline(
                            examSnapshot.title,
                            examSnapshot.subject ?: "Ujian Sekolah",
                            cls,
                            essayCnt
                        )
                    }
                )
            }
        )
    }

    // Overlay Peringatan Keluar Ujian dengan Konfirmasi Instruksi Pengawas (ANDROID_WIREFRAMES.md §A07 baris 301 & DoD ST7-03)
    if (state.isExitWarningVisible) {
        ExitExamWarningDialog(
            onStayInExam = { viewModel.setExitWarningVisible(false) },
            onConfirmExit = {
                viewModel.confirmProctorExitExam(onExited = onExitToPortal)
            }
        )
    }

    // Overlay Peringatan Pindah Aplikasi Ramah Anak SD (ANDROID_WIREFRAMES.md §A07 baris 300 & Prototype android.js baris 461)
    if (state.isAppSwitchWarningVisible) {
        AppSwitchWarningDialog(
            warningType = state.lastSecurityWarningType,
            onContinueExam = {
                val shouldRePin = state.lastSecurityWarningType == LocalSecurityEventEntity.TYPE_KIOSK_UNPINNED
                viewModel.dismissAppSwitchWarning()
                if (shouldRePin) {
                    onRequestRePinScreen()
                }
            }
        )
    }
}

/**
 * Komponen Gambar Ilustrasi Soal / Opsi dengan Skeleton Loading dan Fallback Ramah Anak:
 * "Gambar belum muncul." + `[Muat Ulang Gambar]` (ANDROID_WIREFRAMES.md §A07 baris 296–297).
 */
@Composable
private fun ExamIllustrationView(
    imageRef: String,
    loadBitmap: suspend (String, Boolean) -> Bitmap?
) {
    var reloadNonce by remember(imageRef) { mutableIntStateOf(0) }
    var isLoading by remember(imageRef, reloadNonce) { mutableStateOf(true) }
    var bitmap by remember(imageRef) { mutableStateOf<Bitmap?>(null) }

    LaunchedEffect(imageRef, reloadNonce) {
        isLoading = true
        val loaded = loadBitmap(imageRef, reloadNonce > 0)
        bitmap = loaded
        isLoading = false
    }

    when {
        isLoading -> {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(160.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(EdujiSlate100)
                    .border(1.dp, EdujiBorder, RoundedCornerShape(10.dp)),
                contentAlignment = Alignment.Center
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(20.dp),
                        color = EdujiPrimary,
                        strokeWidth = 2.dp
                    )
                    Text(
                        text = "Memuat gambar…",
                        fontSize = 13.sp,
                        color = EdujiSlate700
                    )
                }
            }
        }

        bitmap != null -> {
            val loadedBmp = bitmap!!
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(EdujiSlate100)
                    .border(1.dp, EdujiBorder, RoundedCornerShape(10.dp))
                    .padding(6.dp),
                contentAlignment = Alignment.Center
            ) {
                Image(
                    bitmap = loadedBmp.asImageBitmap(),
                    contentDescription = "Gambar ilustrasi soal",
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 100.dp, max = 300.dp)
                        .clip(RoundedCornerShape(8.dp)),
                    contentScale = ContentScale.Fit
                )
            }
        }

        else -> {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(EdujiCautionBg)
                    .border(1.dp, EdujiCautionBorder, RoundedCornerShape(10.dp))
                    .padding(14.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = "Gambar belum muncul.",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = EdujiCaution
                )
                Text(
                    text = "Kamu tetap bisa membaca dan menjawab soal ini.",
                    fontSize = 12.sp,
                    color = EdujiSlate700
                )
                Box(
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(EdujiSurface)
                        .border(1.dp, EdujiCautionBorder, RoundedCornerShape(8.dp))
                        .clickable { reloadNonce++ }
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Muat Ulang Gambar",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = EdujiCaution
                    )
                }
            }
        }
    }
}

@Composable
private fun QuestionAnswerInputSection(
    attemptId: String,
    arrangedQuestion: ArrangedQuestion,
    savedAnswerValue: String,
    loadBitmap: suspend (String, Boolean) -> Bitmap?,
    onSelectAnswer: (String) -> Unit
) {
    when (arrangedQuestion.question.canonicalQuestionType) {
        "MULTIPLE_CHOICE" -> {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                arrangedQuestion.arrangedOptions.forEach { opt ->
                    MultipleChoiceOptionCard(
                        option = opt,
                        isSelected = savedAnswerValue.equals(opt.originalKey, ignoreCase = true),
                        loadBitmap = loadBitmap,
                        onClick = { onSelectAnswer(opt.originalKey) }
                    )
                }
            }
        }

        "TRUE_FALSE" -> {
            val isTrueSelected = savedAnswerValue.equals("TRUE", ignoreCase = true) ||
                savedAnswerValue.equals("Benar", ignoreCase = true)
            val isFalseSelected = savedAnswerValue.equals("FALSE", ignoreCase = true) ||
                savedAnswerValue.equals("Salah", ignoreCase = true)

            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                TrueFalseOptionCard(
                    title = "Benar",
                    subtitle = "Pernyataan pada soal di atas benar",
                    isSelected = isTrueSelected,
                    selectedBg = Color(0xFFEFF6FF),
                    selectedBorder = EdujiPrimary,
                    selectedFg = EdujiPrimary,
                    onClick = { onSelectAnswer("TRUE") }
                )
                TrueFalseOptionCard(
                    title = "Salah",
                    subtitle = "Pernyataan pada soal di atas tidak benar",
                    isSelected = isFalseSelected,
                    selectedBg = Color(0xFFEFF6FF),
                    selectedBorder = EdujiPrimary,
                    selectedFg = EdujiPrimary,
                    onClick = { onSelectAnswer("FALSE") }
                )
            }
        }

        "SHORT_ANSWER" -> {
            var localText by remember(attemptId, arrangedQuestion.question.id) {
                mutableStateOf(savedAnswerValue)
            }
            LaunchedEffect(attemptId, arrangedQuestion.question.id, savedAnswerValue) {
                if (localText.isEmpty() && savedAnswerValue.isNotEmpty()) {
                    localText = savedAnswerValue
                }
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
                        .padding(14.dp)
                ) {
                    Text(
                        text = "JAWABAN SINGKAT",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = EdujiSlate500,
                        letterSpacing = 0.5.sp
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    OutlinedTextField(
                        value = localText,
                        onValueChange = { updated ->
                            localText = updated
                            onSelectAnswer(updated)
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 56.dp),
                        singleLine = true,
                        placeholder = {
                            Text(
                                text = "Ketik jawabanmu",
                                color = EdujiSlate500,
                                fontFamily = FontFamily.Monospace
                            )
                        },
                        textStyle = TextStyle(
                            fontFamily = FontFamily.Monospace,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = EdujiSlateDark,
                            textDirection = TextDirection.Content
                        ),
                        shape = RoundedCornerShape(10.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = EdujiPrimary,
                            unfocusedBorderColor = EdujiBorder,
                            focusedContainerColor = EdujiCanvas,
                            unfocusedContainerColor = EdujiCanvas
                        ),
                        keyboardOptions = KeyboardOptions(
                            capitalization = KeyboardCapitalization.None,
                            imeAction = ImeAction.Done
                        )
                    )
                }
            }
        }

        else -> {
            // ESSAY (Uraian Esai Manual Guru — D-50)
            var localEssay by remember(attemptId, arrangedQuestion.question.id) {
                mutableStateOf(savedAnswerValue)
            }
            LaunchedEffect(attemptId, arrangedQuestion.question.id, savedAnswerValue) {
                if (localEssay.isEmpty() && savedAnswerValue.isNotEmpty()) {
                    localEssay = savedAnswerValue
                }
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
                        .padding(14.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "JAWABAN URAIAN / ESAI",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlate500,
                            letterSpacing = 0.5.sp
                        )
                        Text(
                            text = "${localEssay.trim().length} karakter",
                            fontSize = 11.sp,
                            color = EdujiSlate500
                        )
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    OutlinedTextField(
                        value = localEssay,
                        onValueChange = { updated ->
                            localEssay = updated
                            onSelectAnswer(updated)
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 140.dp),
                        minLines = 5,
                        maxLines = 12,
                        placeholder = {
                            Text(
                                text = "Tulis jawabanmu",
                                color = EdujiSlate500
                            )
                        },
                        textStyle = TextStyle(
                            fontSize = 16.sp,
                            lineHeight = 24.sp,
                            color = EdujiSlateDark,
                            textDirection = TextDirection.Content
                        ),
                        shape = RoundedCornerShape(10.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = EdujiPrimary,
                            unfocusedBorderColor = EdujiBorder,
                            focusedContainerColor = EdujiCanvas,
                            unfocusedContainerColor = EdujiCanvas
                        ),
                        keyboardOptions = KeyboardOptions(
                            capitalization = KeyboardCapitalization.Sentences,
                            imeAction = ImeAction.Default
                        )
                    )
                }
            }
        }
    }
}

/**
 * Kartu Pilihan Ganda sesuai ANDROID_WIREFRAMES.md §A07 baris 276–281 & `android.css` `.opt`:
 * - Tinggi minimal 56dp
 * - Badge huruf bundar (`CircleShape`, 2dp border); saat terpilih: terisi penuh + huruf + ikon centang `✓` + bingkai tebal
 */
@Composable
private fun MultipleChoiceOptionCard(
    option: ArrangedOption,
    isSelected: Boolean,
    loadBitmap: suspend (String, Boolean) -> Bitmap?,
    onClick: () -> Unit
) {
    val cardBg = if (isSelected) Color(0xFFEFF6FF) else EdujiSurface
    val borderColor = if (isSelected) EdujiPrimary else EdujiBorder
    val borderWidth = if (isSelected) 2.dp else 1.5.dp
    val badgeBg = if (isSelected) EdujiPrimary else EdujiSurface
    val badgeBorder = if (isSelected) EdujiPrimary else EdujiSlate300
    val badgeFg = if (isSelected) Color.White else EdujiSlate800

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 56.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(cardBg)
            .border(borderWidth, borderColor, RoundedCornerShape(12.dp))
            .clickable { onClick() }
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(badgeBg)
                    .border(2.dp, badgeBorder, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = option.displayBadge,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    color = badgeFg
                )
            }

            Text(
                text = option.content.ifBlank { "Pilihan ${option.displayBadge}" },
                style = TextStyle(
                    fontSize = 17.sp,
                    lineHeight = 24.sp,
                    fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Normal,
                    color = EdujiSlateDark,
                    textDirection = TextDirection.Content
                ),
                modifier = Modifier.weight(1f)
            )

            if (isSelected) {
                Text(
                    text = "✓",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = EdujiPrimary
                )
            }
        }

        if (option.imageSources.isNotEmpty()) {
            option.imageSources.forEach { optImg ->
                ExamIllustrationView(
                    imageRef = optImg,
                    loadBitmap = loadBitmap
                )
            }
        }
    }
}

@Composable
private fun TrueFalseOptionCard(
    title: String,
    subtitle: String,
    isSelected: Boolean,
    selectedBg: Color,
    selectedBorder: Color,
    selectedFg: Color,
    onClick: () -> Unit
) {
    val bg = if (isSelected) selectedBg else EdujiSurface
    val border = if (isSelected) selectedBorder else EdujiBorder
    val borderWidth = if (isSelected) 2.dp else 1.5.dp
    val badgeBg = if (isSelected) selectedBorder else EdujiSurface
    val badgeBorder = if (isSelected) selectedBorder else EdujiSlate300
    val badgeFg = if (isSelected) Color.White else EdujiSlate700

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 56.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(bg)
            .border(borderWidth, border, RoundedCornerShape(12.dp))
            .clickable { onClick() }
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(CircleShape)
                .background(badgeBg)
                .border(2.dp, badgeBorder, CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = if (isSelected) "●" else "",
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = badgeFg
            )
        }

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold,
                color = if (isSelected) selectedFg else EdujiSlateDark
            )
            Text(
                text = subtitle,
                fontSize = 12.sp,
                color = EdujiSlate500
            )
        }

        if (isSelected) {
            Text(
                text = "✓",
                fontSize = 18.sp,
                fontWeight = FontWeight.ExtraBold,
                color = selectedFg
            )
        }
    }
}

@Composable
private fun DoubtfulToggleCard(
    isDoubtful: Boolean,
    onToggle: () -> Unit
) {
    val bg = if (isDoubtful) EdujiCautionBg else EdujiSurface
    val border = if (isDoubtful) EdujiCaution else EdujiBorder
    val fg = if (isDoubtful) EdujiCaution else EdujiSlate700

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(bg)
            .border(if (isDoubtful) 1.5.dp else 1.dp, border, RoundedCornerShape(10.dp))
            .clickable { onToggle() }
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(
            modifier = Modifier
                .size(26.dp)
                .clip(RoundedCornerShape(6.dp))
                .background(if (isDoubtful) EdujiCaution else EdujiSlate100)
                .border(1.dp, if (isDoubtful) EdujiCaution else EdujiBorder, RoundedCornerShape(6.dp)),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = if (isDoubtful) "✓" else "?",
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                color = if (isDoubtful) Color.White else EdujiSlate700
            )
        }

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = if (isDoubtful) "Ditandai Ragu-ragu" else "Ragu-ragu dengan jawaban ini?",
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                color = fg
            )
            Text(
                text = if (isDoubtful) {
                    "Nomor soal ini berwarna kuning di Peta Soal agar mudah kamu periksa kembali."
                } else {
                    "Ketuk untuk memberi tanda kuning di Peta Soal."
                },
                fontSize = 11.sp,
                color = if (isDoubtful) EdujiCaution else EdujiSlate500
            )
        }
    }
}

/**
 * Pill Sinkronisasi Kanonis 4 Bentuk (ANDROID_WIREFRAMES.md §A07 baris 285–292 & D-48):
 * - `LOCAL_ONLY`  -> ( 📱 Tersimpan di Perangkat )
 * - `SYNCING`     -> ( ⟳ Menyinkronkan… )
 * - `SYNCED`      -> ( ☁✓ Tersinkron ke Server )
 * - `SYNC_FAILED` -> ( ☁! Belum Terkirim )
 */
@Composable
private fun SyncStatusPill(
    syncStatus: String,
    isOnline: Boolean,
    hasAnyAnswer: Boolean,
    onClick: () -> Unit
) {
    val bg: Color
    val border: Color
    val fg: Color
    val label: String

    when {
        syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCED && hasAnyAnswer -> {
            bg = EdujiPositiveBg
            border = EdujiPositiveBorder
            fg = EdujiPositive
            label = "☁✓ Tersinkron ke Server"
        }
        syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCING -> {
            bg = EdujiCautionBg
            border = EdujiCautionBorder
            fg = EdujiCaution
            label = "⟳ Menyinkronkan…"
        }
        syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED || (!isOnline && hasAnyAnswer) -> {
            bg = EdujiCautionBg
            border = EdujiCautionBorder
            fg = EdujiCaution
            label = "☁! Belum Terkirim"
        }
        else -> {
            bg = EdujiCautionBg
            border = EdujiCautionBorder
            fg = EdujiCaution
            label = "📱 Tersimpan di Perangkat"
        }
    }

    Box(
        modifier = Modifier
            .heightIn(min = 48.dp)
            .clip(RoundedCornerShape(999.dp))
            .background(bg)
            .border(1.dp, border, RoundedCornerShape(999.dp))
            .clickable { onClick() }
            .padding(horizontal = 14.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold,
            color = fg
        )
    }
}

@Composable
private fun KioskLockIndicatorBadge(
    lockState: LockTaskOsState,
    onRequestPin: () -> Unit
) {
    val isLockedOrPinned = lockState.isOsLockedOrPinned
    val bg = if (isLockedOrPinned) EdujiPositiveBg else EdujiSlate100
    val border = if (isLockedOrPinned) EdujiPositiveBorder else EdujiBorder
    val fg = if (isLockedOrPinned) EdujiPositive else EdujiSlate700
    val label = if (isLockedOrPinned) "🔒 Terkunci" else "🔒 Kunci Layar"

    Box(
        modifier = Modifier
            .heightIn(min = 48.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(bg)
            .border(1.dp, border, RoundedCornerShape(10.dp))
            .clickable(enabled = !isLockedOrPinned) { onRequestPin() }
            .padding(horizontal = 10.dp, vertical = 8.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold,
            color = fg
        )
    }
}

/**
 * Dialog Peringatan Keluar Ujian (Prototype Stage 3 android.js baris 460 + DoD ST7-03):
 * Mencegah siswa keluar tidak sengaja maupun keluar tanpa instruksi Bapak/Ibu Guru Pengawas,
 * sembari menjamin jawaban lokal tetap aman 100% di perangkat (D-13, D-43).
 */
@Composable
private fun ExitExamWarningDialog(
    onStayInExam: () -> Unit,
    onConfirmExit: () -> Unit
) {
    var hasProctorInstruction by remember { mutableStateOf(false) }

    Dialog(onDismissRequest = onStayInExam) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = EdujiSurface),
            elevation = CardDefaults.cardElevation(defaultElevation = 6.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                WarningBox(
                    message = "Peringatan: Kamu menekan tombol keluar dari layar ujian."
                )

                Text(
                    text = "Keluar dari ujian?",
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiSlateDark
                )

                Text(
                    text = "Jawabanmu tetap tersimpan di perangkat ini dan tidak dihapus. Sebaiknya selesaikan ujian terlebih dahulu.",
                    fontSize = 14.sp,
                    color = EdujiSlate700,
                    lineHeight = 20.sp
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 48.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (hasProctorInstruction) EdujiCautionBg else EdujiSlate100)
                        .border(
                            width = 1.dp,
                            color = if (hasProctorInstruction) EdujiCautionBorder else EdujiBorder,
                            shape = RoundedCornerShape(10.dp)
                        )
                        .clickable { hasProctorInstruction = !hasProctorInstruction }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(24.dp)
                            .clip(RoundedCornerShape(6.dp))
                            .background(if (hasProctorInstruction) EdujiCaution else EdujiSurface)
                            .border(
                                width = 1.5.dp,
                                color = if (hasProctorInstruction) EdujiCaution else EdujiSlate300,
                                shape = RoundedCornerShape(6.dp)
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = if (hasProctorInstruction) "✓" else "",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }

                    Text(
                        text = "Saya sudah mendapat instruksi dari Bapak/Ibu Guru Pengawas untuk keluar sementara.",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                        color = EdujiSlate800,
                        lineHeight = 17.sp,
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(2.dp))

                PrimaryLargeButton(
                    text = "Tetap di Ujian",
                    onClick = onStayInExam
                )

                SecondaryLargeButton(
                    text = "Keluar ke Beranda",
                    enabled = hasProctorInstruction,
                    onClick = onConfirmExit
                )
            }
        }
    }
}

/**
 * Dialog Peringatan Pindah Aplikasi Ramah Anak SD (ANDROID_WIREFRAMES.md §A07 baris 300,
 * Prototype Stage 3 android.js baris 461, Baseline §5.11, & D-22):
 * - Tidak pernah menggunakan kata "curang" atau mendiskualifikasi siswa.
 * - Menjamin jawaban tetap aman di perangkat dan tidak hilang.
 */
@Composable
private fun AppSwitchWarningDialog(
    warningType: String?,
    onContinueExam: () -> Unit
) {
    val bannerMessage = when (warningType) {
        LocalSecurityEventEntity.TYPE_MULTI_WINDOW_DETECTED ->
            "Peringatan: Mode layar terbelah atau jendela mengambang tidak diizinkan selama ujian."
        LocalSecurityEventEntity.TYPE_KIOSK_UNPINNED ->
            "Peringatan: Penguncian layar ujian terlepas saat kamu masih mengerjakan soal."
        else ->
            "Peringatan: Kamu terdeteksi keluar dari layar ujian atau membuka aplikasi lain."
    }

    val titleText = when (warningType) {
        LocalSecurityEventEntity.TYPE_MULTI_WINDOW_DETECTED -> "Gunakan layar penuh untuk ujian"
        LocalSecurityEventEntity.TYPE_KIOSK_UNPINNED -> "Kunci kembali layar ujianmu"
        else -> "Kamu sempat membuka aplikasi lain"
    }

    Dialog(
        onDismissRequest = {},
        properties = DialogProperties(
            dismissOnBackPress = false,
            dismissOnClickOutside = false
        )
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = EdujiSurface),
            elevation = CardDefaults.cardElevation(defaultElevation = 6.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                WarningBox(message = bannerMessage)

                Text(
                    text = titleText,
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiSlateDark
                )

                Text(
                    text = "Kerjakan ujian di sini saja ya. Jawabanmu tetap aman dan tidak hilang.",
                    fontSize = 14.sp,
                    color = EdujiSlate700,
                    lineHeight = 20.sp
                )

                Text(
                    text = "Catatan aktivitas layar ini disimpan untuk Bapak/Ibu Guru Pengawas.",
                    fontSize = 12.sp,
                    color = EdujiSlate500,
                    lineHeight = 17.sp
                )

                Spacer(modifier = Modifier.height(4.dp))

                PrimaryLargeButton(
                    text = "Lanjut Kerjakan",
                    onClick = onContinueExam
                )
            }
        }
    }
}

/**
 * Layar A13 (ANDROID_WIREFRAMES.md §A13 & §A15): Akses Ditutup Saat Mengerjakan / Ujian Sudah Selesai.
 * Soal baru tidak bisa dibuka, namun seluruh jawaban yang sudah ada di perangkat dijamin aman,
 * tidak pernah dihapus, dan dapat langsung dikirim ke server untuk pemeriksaan Bapak/Ibu Guru.
 */
@Composable
fun AccessClosedLockContent(
    modifier: Modifier = Modifier,
    isExamCompleted: Boolean,
    syncStatus: String,
    isOnline: Boolean,
    hasAnyAnswer: Boolean,
    isSubmitting: Boolean,
    submissionError: String?,
    onSendNow: () -> Unit,
    onClose: () -> Unit
) {
    Column(
        modifier = modifier.verticalScroll(rememberScrollState()),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Spacer(modifier = Modifier.height(12.dp))

        Text(
            text = "🔒",
            fontSize = 42.sp
        )

        Text(
            text = if (isExamCompleted) "Ujian sudah selesai." else "Akses ujian ditutup",
            fontSize = 21.sp,
            fontWeight = FontWeight.Bold,
            color = EdujiSlateDark,
            textAlign = TextAlign.Center
        )

        Text(
            text = if (isExamCompleted) {
                "Ujian ini sudah selesai pada jadwal sekolah."
            } else {
                "Akses ujian ini ditutup oleh sekolah."
            },
            fontSize = 14.sp,
            color = EdujiSlate700,
            textAlign = TextAlign.Center
        )

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(containerColor = EdujiPositiveBg),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, EdujiPositiveBorder, RoundedCornerShape(12.dp))
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(
                    text = "✔ Jawabanmu aman. Tidak ada yang dihapus.",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiPositive
                )
                Text(
                    text = "Jawaban yang sudah ada di perangkat akan dikirim ke server dan diperiksa Bapak/Ibu Guru.",
                    fontSize = 13.sp,
                    color = EdujiSlate700,
                    lineHeight = 19.sp
                )
            }
        }

        SyncStatusPill(
            syncStatus = syncStatus,
            isOnline = isOnline,
            hasAnyAnswer = hasAnyAnswer,
            onClick = {}
        )

        if (!submissionError.isNullOrBlank()) {
            WarningBox(message = submissionError)
        }

        PrimaryLargeButton(
            text = if (isSubmitting) "Mengirim…" else "Kirim ke Server Sekarang",
            isLoading = isSubmitting,
            enabled = !isSubmitting,
            onClick = onSendNow
        )

        Text(
            text = "Jawabanmu belum dihitung terkirim sampai server mengonfirmasi.",
            fontSize = 12.sp,
            color = EdujiSlate500,
            textAlign = TextAlign.Center,
            lineHeight = 17.sp
        )

        SecondaryLargeButton(
            text = "Tutup",
            enabled = !isSubmitting,
            onClick = onClose
        )
    }
}

private fun questionTypeLabel(canonicalType: String): String {
    return when (canonicalType) {
        "MULTIPLE_CHOICE" -> "Pilihan Ganda"
        "TRUE_FALSE" -> "Benar / Salah"
        "SHORT_ANSWER" -> "Jawaban Singkat"
        "ESSAY" -> "Uraian Esai"
        else -> "Soal Ujian"
    }
}

private fun formatQuestionPoints(points: Double): String {
    return if (points % 1.0 == 0.0) points.toInt().toString() else points.toString()
}
