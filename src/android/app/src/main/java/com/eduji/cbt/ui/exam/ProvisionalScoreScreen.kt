package com.eduji.cbt.ui.exam

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eduji.cbt.data.remote.dto.SubmitAttemptResponse
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.SecondaryLargeButton
import com.eduji.cbt.ui.components.WarningBox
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
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/**
 * Layar Hasil Pengiriman Resmi & Skor Sementara (Prototype A10 & Baseline D-47, D-54, D-63).
 *
 * Mendukung 2 varian wajib sesuai ANDROID_WIREFRAMES.md §A10 baris 340–378:
 * 1. **Varian Konfirmasi** (setelah server mengembalikan HTTP 200):
 *    - `"Jawabanmu berhasil dikirim"`
 *    - `"Diterima server: {waktu server WITA}"`
 *    - `"Terima kasih sudah mengerjakan dengan baik."`
 *    - Pesan resmi `LATE` bila diterima setelah akses ditutup (tanpa menjanjikan nilai).
 *    - Kartu `"Nilai Sementara (otomatis)"` yang tegas dibedakan dari `"Nilai Akhir"` (D-47 & D-54).
 * 2. **Varian Menunggu** (saat siswa menekan kirim ketika offline — belum ada konfirmasi server):
 *    - `"Jawabanmu belum tersinkron"`
 *    - `"Jawabanmu aman di perangkat ini. Belum dihitung terkirim. Aplikasi mencoba lagi otomatis saat ada sinyal."`
 *    - Pill `( ☁! Belum Terkirim )` + tombol `[Kirim Ulang Sekarang]`
 *    - `"Jangan hapus data aplikasi dulu."`
 */
@Composable
fun ProvisionalScoreScreen(
    examTitle: String,
    subjectName: String,
    className: String,
    response: SubmitAttemptResponse?,
    essayCount: Int,
    isPendingOfflineSubmit: Boolean = false,
    isRetryingSubmit: Boolean = false,
    retryErrorMessage: String? = null,
    onRetrySubmit: () -> Unit = {},
    onFinishToPortal: () -> Unit
) {
    if (isPendingOfflineSubmit || response == null) {
        PendingSyncSubmissionView(
            examTitle = examTitle,
            subjectName = subjectName,
            className = className,
            isRetryingSubmit = isRetryingSubmit,
            retryErrorMessage = retryErrorMessage,
            onRetrySubmit = onRetrySubmit,
            onFinishToPortal = onFinishToPortal
        )
        return
    }

    val isLate = response.arrivalStatus == "LATE" || response.hasLateAnswers
    val needsTeacherReview = response.gradingState == "NEEDS_REVIEW" || essayCount > 0
    val provScore = response.provisionalScore
    val totalPts = response.totalExamPoints
    val serverTimeWita = formatServerTimestampWita(response.submittedAt)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 20.dp, vertical = 20.dp)
    ) {
        Column(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Spacer(modifier = Modifier.height(8.dp))

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(999.dp))
                    .background(EdujiPositiveBg)
                    .border(1.5.dp, EdujiPositiveBorder, RoundedCornerShape(999.dp))
                    .padding(horizontal = 20.dp, vertical = 10.dp)
            ) {
                Text(
                    text = "✔ Terkonfirmasi Server",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiPositive
                )
            }

            Text(
                text = "Jawabanmu berhasil dikirim",
                fontSize = 22.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiSlateDark,
                textAlign = TextAlign.Center
            )

            Text(
                text = "$examTitle · $subjectName · Kelas $className",
                fontSize = 14.sp,
                color = EdujiSlate700,
                textAlign = TextAlign.Center
            )

            Text(
                text = "Diterima server: $serverTimeWita",
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                color = EdujiPositive,
                textAlign = TextAlign.Center
            )

            Text(
                text = "Terima kasih sudah mengerjakan dengan baik.",
                fontSize = 14.sp,
                color = EdujiSlate700,
                textAlign = TextAlign.Center
            )

            // Pesan terlambat resmi sesuai ANDROID_WIREFRAMES.md §A10 baris 378 & D-63
            if (isLate) {
                WarningBox(
                    message = "Jawabanmu diterima setelah akses ditutup. Jawaban yang memerlukan pemeriksaan manual akan diperiksa oleh Guru."
                )
            }

            // Kartu Nilai Sementara Otomatis (Baseline D-47 & D-54 — varian H-2)
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .background(EdujiCautionBg)
                            .border(1.dp, EdujiCautionBorder, RoundedCornerShape(6.dp))
                            .padding(horizontal = 10.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "Nilai Sementara (otomatis)",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiCaution
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    if (provScore != null && totalPts != null && totalPts > 0.0) {
                        Text(
                            text = "${formatScoreNumber(provScore)} / ${formatScoreNumber(totalPts)}",
                            fontSize = 32.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = EdujiSlateDark
                        )
                    } else if (provScore != null) {
                        Text(
                            text = formatScoreNumber(provScore),
                            fontSize = 32.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = EdujiSlateDark
                        )
                    } else {
                        Text(
                            text = "Hasilmu belum tersedia.",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiSlate700
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    if (needsTeacherReview) {
                        val essayNote = if (essayCount > 0) {
                            "Terdapat $essayCount soal uraian/esai yang belum diperiksa Bapak/Ibu Guru."
                        } else {
                            "Masih sementara. Guru belum selesai memeriksa."
                        }
                        Text(
                            text = essayNote,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium,
                            color = EdujiCaution,
                            textAlign = TextAlign.Center,
                            lineHeight = 19.sp
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                    }

                    Text(
                        text = "Nilai di atas masih bersifat sementara dan dapat berubah setelah pemeriksaan selesai. Nilai Akhir resmi ditetapkan oleh Bapak/Ibu Guru.",
                        fontSize = 12.sp,
                        color = EdujiSlate500,
                        textAlign = TextAlign.Center,
                        lineHeight = 18.sp
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        PrimaryLargeButton(
            text = "Selesai",
            onClick = onFinishToPortal
        )
    }
}

@Composable
private fun PendingSyncSubmissionView(
    examTitle: String,
    subjectName: String,
    className: String,
    isRetryingSubmit: Boolean,
    retryErrorMessage: String?,
    onRetrySubmit: () -> Unit,
    onFinishToPortal: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 20.dp, vertical = 20.dp)
    ) {
        Column(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Spacer(modifier = Modifier.height(16.dp))

            Text(
                text = "⏳",
                fontSize = 44.sp
            )

            Text(
                text = "Jawabanmu belum tersinkron",
                fontSize = 22.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiSlateDark,
                textAlign = TextAlign.Center
            )

            Text(
                text = "$examTitle · $subjectName · Kelas $className",
                fontSize = 13.sp,
                color = EdujiSlate500,
                textAlign = TextAlign.Center
            )

            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(EdujiCautionBg)
                            .border(1.dp, EdujiCautionBorder, RoundedCornerShape(999.dp))
                            .padding(horizontal = 14.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = "☁! Belum Terkirim",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = EdujiCaution
                        )
                    }

                    Text(
                        text = "Jawabanmu aman di perangkat ini. Belum dihitung terkirim.\nAplikasi mencoba lagi otomatis saat ada sinyal.",
                        fontSize = 14.sp,
                        color = EdujiSlate700,
                        textAlign = TextAlign.Center,
                        lineHeight = 20.sp
                    )

                    Text(
                        text = "Jangan hapus data aplikasi dulu.",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = EdujiCaution,
                        textAlign = TextAlign.Center
                    )
                }
            }

            if (!retryErrorMessage.isNullOrBlank()) {
                WarningBox(message = retryErrorMessage)
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        PrimaryLargeButton(
            text = if (isRetryingSubmit) "Mengirim…" else "Kirim Ulang Sekarang",
            isLoading = isRetryingSubmit,
            enabled = !isRetryingSubmit,
            onClick = onRetrySubmit
        )

        Spacer(modifier = Modifier.height(10.dp))

        SecondaryLargeButton(
            text = "Kembali ke Beranda",
            enabled = !isRetryingSubmit,
            onClick = onFinishToPortal
        )
    }
}

private fun formatScoreNumber(value: Double): String {
    return if (value % 1.0 == 0.0) value.toInt().toString() else String.format("%.2f", value)
}

private fun formatServerTimestampWita(rawIso: String?): String {
    if (rawIso.isNullOrBlank()) return "Terkonfirmasi"
    return runCatching {
        val instant = Instant.parse(rawIso)
        DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm")
            .withZone(ZoneId.of("Asia/Makassar"))
            .format(instant) + " WITA"
    }.getOrDefault(rawIso)
}
