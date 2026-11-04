package org.sditalfarih.eduji.ui.screens.exam_taking

import android.app.Activity
import androidx.activity.compose.BackHandler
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import org.sditalfarih.eduji.core.database.entity.LocalOptionEntity
import org.sditalfarih.eduji.core.database.entity.LocalQuestionEntity
import org.sditalfarih.eduji.ui.components.EdujiTopBar
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiDoubtful
import org.sditalfarih.eduji.ui.theme.EdujiSageLight
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiSurface
import org.sditalfarih.eduji.ui.theme.EdujiTextPrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary
import org.sditalfarih.eduji.ui.viewmodel.ExamTakingViewModel
import java.io.File

// A07: Lembar Pengerjaan Ujian Siswa (Kiosk Mode, Offline Autosave, NO Countdown Timer)
@Composable
fun ExamTakingScreen(
    viewModel: ExamTakingViewModel,
    onOpenQuestionMap: () -> Unit,
    onSubmitReceipt: () -> Unit,
    onSessionConflict: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val context = LocalContext.current
    val activity = context as? Activity

    // Intersepsi tombol Back fisik: arahkan ke Peta Soal, jangan keluar dari Kiosk
    BackHandler {
        onOpenQuestionMap()
    }

    if (state.isSessionConflict) {
        onSessionConflict()
        return
    }

    if (state.isSubmitSuccess) {
        onSubmitReceipt()
        return
    }

    if (state.isLoading || state.questions.isEmpty()) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(EdujiBackground),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                CircularProgressIndicator(color = EdujiSagePrimary)
                Spacer(modifier = Modifier.height(16.dp))
                Text("Menyiapkan lembar ujianmu...", fontSize = 18.sp, color = EdujiTextSecondary)
            }
        }
        return
    }

    val currentQ = state.questions[state.currentQuestionIndex]
    val options = state.optionsByQuestion[currentQ.questionId] ?: emptyList()
    val currentAnswer = state.answersByQuestion[currentQ.questionId]
    val isDoubtful = currentAnswer?.isDoubtful ?: false
    val savedAnswerValue = currentAnswer?.answerValue ?: ""

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        // TopBar dengan Header Lembar Soal & Sync Pill (TANPA TIMER!)
        EdujiTopBar(
            title = state.examTitle,
            subtitle = "Soal ${state.currentQuestionIndex + 1} dari ${state.questions.size}",
            syncStatus = state.overallSyncStatus
        )

        // Konten Soal Scrollable
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 16.dp)
        ) {
            // Nomor Soal & Tombol Ragu-ragu
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .background(EdujiSageLight, RoundedCornerShape(8.dp))
                        .padding(horizontal = 14.dp, vertical = 6.dp)
                ) {
                    Text(
                        text = "Nomor ${state.currentQuestionIndex + 1}",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = EdujiSagePrimary
                    )
                }

                // Checkbox Ragu-ragu
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .clickable { viewModel.toggleDoubtful(currentQ.questionId) }
                        .padding(4.dp)
                ) {
                    Checkbox(
                        checked = isDoubtful,
                        onCheckedChange = { viewModel.toggleDoubtful(currentQ.questionId) },
                        colors = CheckboxDefaults.colors(
                            checkedColor = EdujiDoubtful,
                            checkmarkColor = EdujiSurface
                        )
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = "Ragu-ragu",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Medium,
                        color = if (isDoubtful) EdujiDoubtful else EdujiTextSecondary
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Gambar Soal (Prefetched Offline Image dengan SHA-256 verifikasi D-72)
            if (currentQ.attachmentRef != null) {
                val localPath = state.mediaFilePathByRef[currentQ.attachmentRef]
                val imageModel = if (localPath != null) File(localPath) else currentQ.attachmentRef

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(220.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFFE2E8F0)),
                    contentAlignment = Alignment.Center
                ) {
                    AsyncImage(
                        model = imageModel,
                        contentDescription = "Gambar Soal",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier.fillMaxSize()
                    )
                }
                Spacer(modifier = Modifier.height(16.dp))
            }

            // Teks Pertanyaan (20 sp per D-48)
            Text(
                text = currentQ.content,
                fontSize = 20.sp,
                fontWeight = FontWeight.Medium,
                color = EdujiTextPrimary,
                lineHeight = 28.sp
            )

            Spacer(modifier = Modifier.height(24.dp))

            // Komponen Jawaban berdasarkan Tipe Soal
            when (currentQ.questionType.uppercase()) {
                "MULTIPLE_CHOICE", "PILIHAN_GANDA" -> {
                    MultipleChoiceSection(
                        options = options,
                        selectedOption = savedAnswerValue,
                        onSelect = { viewModel.selectOption(currentQ.questionId, it) }
                    )
                }
                "TRUE_FALSE", "BENAR_SALAH" -> {
                    TrueFalseSection(
                        selectedValue = savedAnswerValue,
                        onSelect = { viewModel.selectOption(currentQ.questionId, it) }
                    )
                }
                "SHORT_ANSWER", "ISIAN_SINGKAT" -> {
                    ShortAnswerSection(
                        value = savedAnswerValue,
                        onValueChange = { viewModel.onTextAnswerChanged(currentQ.questionId, it) }
                    )
                }
                "ESSAY", "URAIAN" -> {
                    EssaySection(
                        value = savedAnswerValue,
                        onValueChange = { viewModel.onTextAnswerChanged(currentQ.questionId, it) }
                    )
                }
                else -> {
                    // Fallback to options if present
                    MultipleChoiceSection(
                        options = options,
                        selectedOption = savedAnswerValue,
                        onSelect = { viewModel.selectOption(currentQ.questionId, it) }
                    )
                }
            }
        }

        // Navigasi Bawah (Sebelumnya, Peta Soal, Berikutnya/Kumpulkan)
        ExamBottomNavigationBar(
            hasPrevious = state.currentQuestionIndex > 0,
            isLastQuestion = state.currentQuestionIndex == state.questions.size - 1,
            onPrevious = { viewModel.previousQuestion() },
            onOpenMap = onOpenQuestionMap,
            onNext = { viewModel.nextQuestion() },
            onSubmit = { viewModel.promptSubmitConfirmation() }
        )
    }
}

// 1. Pilihan Ganda
@Composable
private fun MultipleChoiceSection(
    options: List<LocalOptionEntity>,
    selectedOption: String,
    onSelect: (String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        options.forEach { opt ->
            val isSelected = opt.optionLabel.equals(selectedOption, ignoreCase = true)
            val borderColor = if (isSelected) EdujiSagePrimary else Color(0xFFE2E8F0)
            val bgColor = if (isSelected) EdujiSageLight else EdujiSurface

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(60.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .border(2.dp, borderColor, RoundedCornerShape(12.dp))
                    .background(bgColor)
                    .clickable { onSelect(opt.optionLabel) }
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(if (isSelected) EdujiSagePrimary else Color(0xFFEDF2F7)),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = opt.optionLabel,
                        fontWeight = FontWeight.Bold,
                        fontSize = 17.sp,
                        color = if (isSelected) EdujiSurface else EdujiTextPrimary
                    )
                }
                Spacer(modifier = Modifier.width(16.dp))
                Text(
                    text = opt.content,
                    fontSize = 18.sp,
                    color = EdujiTextPrimary,
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}

// 2. Benar / Salah
@Composable
private fun TrueFalseSection(
    selectedValue: String,
    onSelect: (String) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        listOf("BENAR", "SALAH").forEach { opt ->
            val isSelected = opt.equals(selectedValue, ignoreCase = true)
            val borderColor = if (isSelected) EdujiSagePrimary else Color(0xFFE2E8F0)
            val bgColor = if (isSelected) EdujiSageLight else EdujiSurface

            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(68.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .border(2.dp, borderColor, RoundedCornerShape(12.dp))
                    .background(bgColor)
                    .clickable { onSelect(opt) },
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = opt,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (isSelected) EdujiSagePrimary else EdujiTextPrimary
                )
            }
        }
    }
}

// 3. Isian Singkat
@Composable
private fun ShortAnswerSection(
    value: String,
    onValueChange: (String) -> Unit
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        label = { Text("Tuliskan jawaban singkatmu di sini...", fontSize = 16.sp) },
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        singleLine = true
    )
}

// 4. Uraian / Esai
@Composable
private fun EssaySection(
    value: String,
    onValueChange: (String) -> Unit
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        label = { Text("Tuliskan uraian lengkap jawabanmu di sini...", fontSize = 16.sp) },
        modifier = Modifier
            .fillMaxWidth()
            .height(180.dp),
        shape = RoundedCornerShape(12.dp),
        maxLines = 8
    )
}

// Bar Navigasi Bawah
@Composable
private fun ExamBottomNavigationBar(
    hasPrevious: Boolean,
    isLastQuestion: Boolean,
    onPrevious: () -> Unit,
    onOpenMap: () -> Unit,
    onNext: () -> Unit,
    onSubmit: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(EdujiSurface)
            .padding(horizontal = 16.dp, vertical = 12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            OutlinedButton(
                onClick = onPrevious,
                enabled = hasPrevious,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(52.dp)
            ) {
                Text("◀ Sebelumnya", fontSize = 16.sp)
            }

            OutlinedButton(
                onClick = onOpenMap,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(52.dp)
            ) {
                Text("📋 Peta Soal", fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
            }

            if (isLastQuestion) {
                Button(
                    onClick = onSubmit,
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = EdujiSagePrimary),
                    modifier = Modifier.height(52.dp)
                ) {
                    Text("Kumpulkan ✓", fontSize = 16.sp, fontWeight = FontWeight.Bold)
                }
            } else {
                Button(
                    onClick = onNext,
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = EdujiSagePrimary),
                    modifier = Modifier.height(52.dp)
                ) {
                    Text("Berikutnya ▶", fontSize = 16.sp)
                }
            }
        }
    }
}
