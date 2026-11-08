package com.eduji.cbt.ui.exam

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.SecondaryLargeButton
import com.eduji.cbt.ui.components.WarningBox
import com.eduji.cbt.ui.theme.EdujiCaution
import com.eduji.cbt.ui.theme.EdujiCautionBg
import com.eduji.cbt.ui.theme.EdujiCautionBorder
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

/**
 * Layar M03D (Prototype A09): Dialog Konfirmasi Sebelum Pengiriman Lembar Ujian.
 *
 * Kepatuhan ANDROID_WIREFRAMES.md §A09 baris 318–335:
 * - Menampilkan ringkasan `"Kamu menjawab X dari Y soal."`
 * - Menampilkan peringatan `"⚠ X soal belum dijawab: ..."` beserta tombol `[Lihat Soal]` (min 48dp).
 * - Menampilkan peringatan soal yang masih ditandai ragu-ragu.
 * - Menampilkan informasi antrean lokal: `"X jawaban masih menunggu dikirim ke server. Aplikasi akan mengirimnya dulu."`
 * - Menjaga tombol `Ya, Kirim` tetap bisa diklik saat siswa siap mengirim (mencegah pengiriman ganda saat `isSubmitting`).
 */
@Composable
fun ConfirmSubmissionDialog(
    state: ExamTakingUiState,
    onDismiss: () -> Unit,
    onJumpToFirstIncomplete: ((Int) -> Unit)? = null,
    onConfirmSubmit: () -> Unit
) {
    val unanswered = state.unansweredQuestionNumbers
    val requiredUnanswered = state.requiredUnansweredQuestionNumbers
    val doubtful = state.doubtfulQuestionNumbers
    val firstUnansweredNum = unanswered.firstOrNull()

    Dialog(
        onDismissRequest = {
            if (!state.isSubmitting) onDismiss()
        },
        properties = DialogProperties(
            dismissOnBackPress = !state.isSubmitting,
            dismissOnClickOutside = !state.isSubmitting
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
                Text(
                    text = "Kirim ujian sekarang?",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiSlateDark
                )

                Text(
                    text = "Kamu menjawab ${state.answeredCount} dari ${state.totalQuestions} soal.",
                    fontSize = 15.sp,
                    color = EdujiSlate700
                )

                if (unanswered.isNotEmpty()) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(EdujiCautionBg)
                            .border(1.dp, EdujiCautionBorder, RoundedCornerShape(10.dp))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        val reqHint = if (requiredUnanswered.isNotEmpty()) " (wajib diisi)" else ""
                        Text(
                            text = "⚠ ${unanswered.size} soal belum dijawab$reqHint: ${unanswered.joinToString(", ")}",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = EdujiCaution,
                            lineHeight = 18.sp
                        )

                        if (firstUnansweredNum != null && onJumpToFirstIncomplete != null) {
                            Box(
                                modifier = Modifier
                                    .heightIn(min = 48.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(EdujiSurface)
                                    .border(1.dp, EdujiCautionBorder, RoundedCornerShape(8.dp))
                                    .clickable(enabled = !state.isSubmitting) {
                                        onJumpToFirstIncomplete(firstUnansweredNum - 1)
                                    }
                                    .padding(horizontal = 14.dp, vertical = 10.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "Lihat Soal Nomor $firstUnansweredNum",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = EdujiCaution
                                )
                            }
                        }
                    }
                }

                if (doubtful.isNotEmpty()) {
                    WarningBox(
                        message = "Masih ada ${doubtful.size} soal ditandai ragu-ragu: ${doubtful.joinToString(", ")}."
                    )
                }

                if (state.unsyncedCount > 0) {
                    Text(
                        text = "${state.unsyncedCount} jawaban masih menunggu dikirim ke server. Aplikasi akan mengirimnya dulu.",
                        fontSize = 13.sp,
                        color = EdujiSlate700,
                        lineHeight = 18.sp
                    )
                }

                Text(
                    text = "Pengiriman dianggap berhasil setelah server mengonfirmasi.",
                    fontSize = 12.sp,
                    color = EdujiSlate500,
                    lineHeight = 17.sp
                )

                if (state.submissionError != null) {
                    WarningBox(message = state.submissionError)
                }

                Spacer(modifier = Modifier.height(4.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    SecondaryLargeButton(
                        text = "Periksa Lagi",
                        enabled = !state.isSubmitting,
                        onClick = onDismiss,
                        modifier = Modifier.weight(1f)
                    )

                    PrimaryLargeButton(
                        text = when {
                            state.isSubmitting -> "Mengirim…"
                            state.submissionError != null -> "Coba Lagi"
                            else -> "Ya, Kirim"
                        },
                        isLoading = state.isSubmitting,
                        enabled = !state.isSubmitting,
                        onClick = onConfirmSubmit,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }
    }
}
