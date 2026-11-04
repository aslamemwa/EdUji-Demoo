package org.sditalfarih.eduji.ui.screens.submission

import android.app.Activity
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.core.security.KioskManager
import org.sditalfarih.eduji.core.util.TimeFormatterWita
import org.sditalfarih.eduji.ui.components.EdujiPrimaryButton
import org.sditalfarih.eduji.ui.components.EdujiTopBar
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiDoubtful
import org.sditalfarih.eduji.ui.theme.EdujiSageLight
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiSurface
import org.sditalfarih.eduji.ui.theme.EdujiTextPrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary
import org.sditalfarih.eduji.ui.viewmodel.ExamTakingViewModel

// A09: Dialog Konfirmasi Pengumpulan Lembar Jawaban
@Composable
fun ConfirmSubmitDialog(
    viewModel: ExamTakingViewModel,
    onConfirmSubmit: () -> Unit,
    onDismiss: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()

    var answeredCount = 0
    var doubtfulCount = 0
    var unansweredCount = 0

    state.questions.forEach { q ->
        val ans = state.answersByQuestion[q.questionId]
        val hasAnswer = !ans?.answerValue.isNullOrBlank()
        val isDoubtful = ans?.isDoubtful ?: false

        if (isDoubtful) {
            doubtfulCount++
        } else if (hasAnswer) {
            answeredCount++
        } else {
            unansweredCount++
        }
    }

    val warningMessage = if (unansweredCount > 0 || doubtfulCount > 0) {
        val parts = mutableListOf<String>()
        if (unansweredCount > 0) parts.add("$unansweredCount soal belum dijawab")
        if (doubtfulCount > 0) parts.add("$doubtfulCount soal masih ragu-ragu")
        "Perhatian: Masih ada ${parts.joinToString(" dan ")}.\n\nApakah kamu yakin ingin tetap mengumpulkan lembar jawabanmu sekarang?"
    } else {
        "Alhamdulillah! Seluruh ${state.questions.size} soal telah kamu jawab dengan baik.\n\nApakah kamu yakin ingin mengumpulkan lembar jawaban sekarang?"
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        shape = RoundedCornerShape(20.dp),
        containerColor = EdujiSurface,
        title = {
            Text(
                text = "Kumpulkan Lembar Jawaban?",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiTextPrimary
            )
        },
        text = {
            Text(
                text = warningMessage,
                fontSize = 17.sp,
                color = if (unansweredCount > 0 || doubtfulCount > 0) EdujiDoubtful else EdujiTextPrimary,
                lineHeight = 24.sp
            )
        },
        confirmButton = {
            Button(
                onClick = onConfirmSubmit,
                colors = ButtonDefaults.buttonColors(containerColor = EdujiSagePrimary),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.height(48.dp)
            ) {
                Text("Ya, Kumpulkan", fontSize = 16.sp, fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            OutlinedButton(
                onClick = onDismiss,
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.height(48.dp)
            ) {
                Text("Periksa Lagi", fontSize = 16.sp)
            }
        }
    )
}

// A10: Tanda Terima Pengumpulan (Kiosk Mode Release, Nilai Sementara D-54, Waktu WITA)
@Composable
fun ReceiptScreen(
    viewModel: ExamTakingViewModel,
    onBackToHome: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val receipt = state.submitReceipt
    val context = LocalContext.current
    val activity = context as? Activity

    // Cegah keluar dengan Back fisik ke lembar ujian setelah berhasil submit
    BackHandler {
        onBackToHome()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = "Tanda Terima Ujian",
            subtitle = "SDIT Al-Farih"
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth()
            ) {
                Spacer(modifier = Modifier.height(20.dp))

                Box(
                    modifier = Modifier
                        .size(90.dp)
                        .clip(CircleShape)
                        .background(EdujiSageLight),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = "✓", fontSize = 48.sp, color = EdujiSagePrimary, fontWeight = FontWeight.Bold)
                }

                Spacer(modifier = Modifier.height(20.dp))

                Text(
                    text = "Alhamdulillah!",
                    fontSize = 26.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiSagePrimary
                )

                Text(
                    text = "Lembar jawabanmu berhasil tersimpan di server.",
                    fontSize = 17.sp,
                    color = EdujiTextSecondary,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)
                )

                Spacer(modifier = Modifier.height(24.dp))

                // Kartu Informasi Pengumpulan
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(20.dp)) {
                        Text(
                            text = state.examTitle,
                            fontSize = 19.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiTextPrimary
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        val witaTime = TimeFormatterWita.formatToWitaFullDateTime(receipt?.receivedAt)
                        Text(
                            text = "Waktu Terima: $witaTime",
                            fontSize = 15.sp,
                            color = EdujiTextSecondary
                        )

                        Spacer(modifier = Modifier.height(14.dp))

                        // Nilai Sementara D-54
                        if (receipt != null && receipt.provisionalScore > 0) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(EdujiSageLight, RoundedCornerShape(8.dp))
                                    .padding(12.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "Skor Sementara (Objektif):",
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = EdujiTextPrimary
                                    )
                                    Text(
                                        text = "${receipt.provisionalScore}",
                                        fontSize = 20.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = EdujiSagePrimary
                                    )
                                }
                            }
                        }

                        // Catatan Soal Esai
                        if (receipt != null && receipt.unreviewedEssayCount > 0) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "ℹ Terdapat ${receipt.unreviewedEssayCount} soal esai yang akan dinilai oleh Guru.",
                                fontSize = 14.sp,
                                color = EdujiTextSecondary
                            )
                        }
                    }
                }
            }

            // Tombol Selesai
            EdujiPrimaryButton(
                text = "Kembali ke Beranda",
                onClick = {
                    if (activity != null) {
                        KioskManager.exitKioskMode(activity)
                    }
                    onBackToHome()
                }
            )
        }
    }
}
