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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCaution
import com.eduji.cbt.ui.theme.EdujiCautionBg
import com.eduji.cbt.ui.theme.EdujiCautionBorder
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiPositiveBorder
import com.eduji.cbt.ui.theme.EdujiPrimary
import com.eduji.cbt.ui.theme.EdujiSlate100
import com.eduji.cbt.ui.theme.EdujiSlate200
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlate800
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

/**
 * Layar M03C (Prototype A08): Bottom Sheet Peta Soal & Status Sinkronisasi Jawaban.
 *
 * Kepatuhan ANDROID_WIREFRAMES.md §A08 & Audit ST7-02:
 * - Dua daftar terpisah: status isi soal (Hijau = Dijawab, Kuning = Ragu, Abu = Kosong, Biru = Aktif)
 *   dan status pengiriman jawaban (`Tersinkron ke Server`, `Tersimpan di Perangkat`, `Menyinkronkan…`, `Belum Terkirim`).
 * - Menyediakan tombol `[Kirim Ulang Sekarang]` (menampilkan `"Menunggu sinyal"` saat offline).
 * - Seluruh area sentuh minimal 48x48dp.
 */
@Composable
fun QuestionMapSheet(
    state: ExamTakingUiState,
    onDismiss: () -> Unit,
    onSelectQuestion: (Int) -> Unit,
    onRetrySync: () -> Unit = {}
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val unansweredCount = (state.totalQuestions - state.answeredCount).coerceAtLeast(0)

    val localOnlyCount = state.answersMap.values.count {
        (!it.answerValue.isNullOrBlank() || it.isDoubtful) &&
            it.syncStatus == LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY
    }
    val syncingCount = state.answersMap.values.count {
        (!it.answerValue.isNullOrBlank() || it.isDoubtful) &&
            it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCING
    }
    val syncedCount = state.answersMap.values.count {
        (!it.answerValue.isNullOrBlank() || it.isDoubtful) &&
            it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCED
    }
    val failedCount = state.answersMap.values.count {
        (!it.answerValue.isNullOrBlank() || it.isDoubtful) &&
            it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = EdujiSurface,
        shape = RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 24.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Peta Soal",
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiSlateDark
                )
                Box(
                    modifier = Modifier
                        .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(EdujiSlate100)
                        .border(1.dp, EdujiBorder, RoundedCornerShape(10.dp))
                        .clickable { onDismiss() }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Tutup",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = EdujiSlate800
                    )
                }
            }

            Spacer(modifier = Modifier.height(6.dp))

            Text(
                text = if (state.doubtfulCount > 0) {
                    "Sudah dijawab ${state.answeredCount} · Ragu-ragu ${state.doubtfulCount} · Belum dijawab $unansweredCount"
                } else {
                    "Sudah dijawab ${state.answeredCount} · Belum dijawab $unansweredCount"
                },
                fontSize = 13.sp,
                color = EdujiSlate500
            )

            Spacer(modifier = Modifier.height(12.dp))

            // Grid Nomor Soal (1 s.d. N) — setiap sel minimal 48dp tinggi
            LazyVerticalGrid(
                columns = GridCells.Fixed(5),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 280.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                itemsIndexed(state.arrangedQuestions) { idx, item ->
                    val qId = item.question.id
                    val isCurrent = idx == state.currentQuestionIndex
                    val isAnswered = state.isQuestionAnswered(qId)
                    val isDoubtful = state.isQuestionDoubtful(qId)

                    val bgColor: Color
                    val textColor: Color
                    val cellBorderColor: Color
                    val labelSuffix: String

                    when {
                        isDoubtful -> {
                            bgColor = EdujiCautionBg
                            textColor = EdujiCaution
                            cellBorderColor = if (isCurrent) EdujiPrimary else EdujiCautionBorder
                            labelSuffix = "?"
                        }
                        isAnswered -> {
                            bgColor = EdujiPositiveBg
                            textColor = EdujiPositive
                            cellBorderColor = if (isCurrent) EdujiPrimary else EdujiPositiveBorder
                            labelSuffix = "✓"
                        }
                        else -> {
                            bgColor = EdujiSlate100
                            textColor = EdujiSlate700
                            cellBorderColor = if (isCurrent) EdujiPrimary else EdujiBorder
                            labelSuffix = if (isCurrent) "●" else ""
                        }
                    }

                    Box(
                        modifier = Modifier
                            .height(48.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(bgColor)
                            .border(
                                width = if (isCurrent) 2.5.dp else 1.dp,
                                color = cellBorderColor,
                                shape = RoundedCornerShape(10.dp)
                            )
                            .clickable { onSelectQuestion(idx) },
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "${item.displayNumber}$labelSuffix",
                            fontSize = 14.sp,
                            fontWeight = if (isCurrent || isAnswered || isDoubtful) FontWeight.Bold else FontWeight.Medium,
                            color = textColor
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Legenda Warna Peta Soal
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                LegendChip(bg = EdujiPositiveBg, border = EdujiPositiveBorder, label = "✓ Dijawab")
                LegendChip(bg = EdujiCautionBg, border = EdujiCautionBorder, label = "? Ragu")
                LegendChip(bg = EdujiSlate100, border = EdujiBorder, label = "Kosong = Belum")
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Bagian 2 Terpisah: Status pengiriman jawaban (ANDROID_WIREFRAMES.md §A08 baris 310–316)
            Text(
                text = "Status pengiriman jawaban",
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiSlateDark
            )

            Spacer(modifier = Modifier.height(6.dp))

            if (syncedCount == 0 && localOnlyCount == 0 && syncingCount == 0 && failedCount == 0) {
                Text(
                    text = "Belum ada jawaban yang diisi pada sesi ini.",
                    fontSize = 12.sp,
                    color = EdujiSlate500
                )
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (syncedCount > 0) {
                        SyncCountRow(
                            badgeText = "☁✓ Tersinkron ke Server",
                            count = syncedCount,
                            bg = EdujiPositiveBg,
                            border = EdujiPositiveBorder,
                            fg = EdujiPositive
                        )
                    }
                    if (localOnlyCount > 0) {
                        SyncCountRow(
                            badgeText = "📱 Tersimpan di Perangkat",
                            count = localOnlyCount,
                            bg = EdujiCautionBg,
                            border = EdujiCautionBorder,
                            fg = EdujiCaution
                        )
                    }
                    if (syncingCount > 0) {
                        SyncCountRow(
                            badgeText = "⟳ Menyinkronkan…",
                            count = syncingCount,
                            bg = EdujiCautionBg,
                            border = EdujiCautionBorder,
                            fg = EdujiCaution
                        )
                    }
                    if (failedCount > 0) {
                        SyncCountRow(
                            badgeText = "☁! Belum Terkirim",
                            count = failedCount,
                            bg = EdujiCautionBg,
                            border = EdujiCautionBorder,
                            fg = EdujiCaution
                        )
                    }
                }

                if (failedCount > 0 || localOnlyCount > 0 || !state.isOnline) {
                    Spacer(modifier = Modifier.height(8.dp))
                    val retryLabel = when {
                        state.isCheckingSync -> "Memeriksa sinyal…"
                        !state.isOnline -> "Menunggu sinyal (Ketuk untuk periksa)"
                        failedCount > 0 -> "Kirim Ulang Sekarang"
                        else -> "Sinkronkan Sekarang"
                    }
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 48.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (state.isOnline) EdujiSurface else EdujiSlate200)
                            .border(1.dp, EdujiBorder, RoundedCornerShape(10.dp))
                            .clickable(enabled = !state.isCheckingSync) { onRetrySync() }
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = retryLabel,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = EdujiSlate800
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "Jawaban di perangkat belum dianggap terkirim resmi sampai server mengonfirmasi.",
                fontSize = 12.sp,
                color = EdujiSlate500,
                lineHeight = 16.sp
            )
        }
    }
}

@Composable
private fun LegendChip(
    bg: Color,
    border: Color,
    label: String
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Box(
            modifier = Modifier
                .size(12.dp)
                .clip(RoundedCornerShape(3.dp))
                .background(bg)
                .border(1.dp, border, RoundedCornerShape(3.dp))
        )
        Text(
            text = label,
            fontSize = 11.sp,
            color = EdujiSlate700
        )
    }
}

@Composable
private fun SyncCountRow(
    badgeText: String,
    count: Int,
    bg: Color,
    border: Color,
    fg: Color
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(999.dp))
                .background(bg)
                .border(1.dp, border, RoundedCornerShape(999.dp))
                .padding(horizontal = 10.dp, vertical = 4.dp)
        ) {
            Text(
                text = badgeText,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = fg
            )
        }
        Text(
            text = "$count jawaban",
            fontSize = 13.sp,
            color = EdujiSlate700
        )
    }
}
