package org.sditalfarih.eduji.ui.screens.question_map

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.ui.components.EdujiOutlinedButton
import org.sditalfarih.eduji.ui.components.EdujiPrimaryButton
import org.sditalfarih.eduji.ui.components.EdujiTopBar
import org.sditalfarih.eduji.ui.theme.EdujiAnswered
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiDoubtful
import org.sditalfarih.eduji.ui.theme.EdujiSurface
import org.sditalfarih.eduji.ui.theme.EdujiTextPrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary
import org.sditalfarih.eduji.ui.theme.EdujiUnanswered
import org.sditalfarih.eduji.ui.theme.EdujiUnansweredText
import org.sditalfarih.eduji.ui.viewmodel.ExamTakingViewModel

// A08: Peta Soal (Navigasi Seluruh Soal dengan Indikator Warna Status)
@Composable
fun QuestionMapScreen(
    viewModel: ExamTakingViewModel,
    onSelectQuestion: (Int) -> Unit,
    onBackToExam: () -> Unit,
    onSubmit: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val totalCount = state.questions.size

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

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = "Peta Soal",
            subtitle = state.examTitle,
            syncStatus = state.overallSyncStatus
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(20.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Column {
                // Legenda & Ringkasan Status
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceAround
                ) {
                    LegendItem(color = EdujiAnswered, label = "Terjawab ($answeredCount)")
                    LegendItem(color = EdujiDoubtful, label = "Ragu-ragu ($doubtfulCount)")
                    LegendItem(color = EdujiUnanswered, label = "Kosong ($unansweredCount)")
                }

                Spacer(modifier = Modifier.height(24.dp))

                // Kisi-kisi Nomor Soal (Grid 5 Kolom)
                LazyVerticalGrid(
                    columns = GridCells.Fixed(5),
                    contentPadding = PaddingValues(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.weight(1f, fill = false)
                ) {
                    itemsIndexed(state.questions) { index, q ->
                        val ans = state.answersByQuestion[q.questionId]
                        val hasAnswer = !ans?.answerValue.isNullOrBlank()
                        val isDoubtful = ans?.isDoubtful ?: false

                        val (bgColor, textColor) = when {
                            isDoubtful -> Pair(EdujiDoubtful, EdujiSurface)
                            hasAnswer -> Pair(EdujiAnswered, EdujiSurface)
                            else -> Pair(EdujiUnanswered, EdujiUnansweredText)
                        }

                        val isCurrent = index == state.currentQuestionIndex

                        Box(
                            modifier = Modifier
                                .size(56.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(bgColor)
                                .clickable {
                                    onSelectQuestion(index)
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "${index + 1}",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                color = textColor
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Tombol Aksi Bawah
            Column {
                EdujiPrimaryButton(
                    text = "Kembali ke Lembar Soal",
                    onClick = onBackToExam
                )
                Spacer(modifier = Modifier.height(10.dp))
                EdujiOutlinedButton(
                    text = "Kumpulkan Ujian Sekarang",
                    onClick = onSubmit
                )
            }
        }
    }
}

@Composable
private fun LegendItem(color: Color, label: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(16.dp)
                .clip(CircleShape)
                .background(color)
        )
        Spacer(modifier = Modifier.width(6.dp))
        Text(
            text = label,
            fontSize = 14.sp,
            fontWeight = FontWeight.Medium,
            color = EdujiTextPrimary
        )
    }
}
