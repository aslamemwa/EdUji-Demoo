package org.sditalfarih.eduji.ui.screens.instructions

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.ui.components.EdujiOutlinedButton
import org.sditalfarih.eduji.ui.components.EdujiPrimaryButton
import org.sditalfarih.eduji.ui.components.EdujiTopBar
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiSurface
import org.sditalfarih.eduji.ui.theme.EdujiTextPrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary
import org.sditalfarih.eduji.ui.viewmodel.ExamListViewModel

// A06: Petunjuk Pengerjaan Ujian
@Composable
fun InstructionsScreen(
    examListViewModel: ExamListViewModel,
    onStartExam: () -> Unit,
    onBack: () -> Unit
) {
    val state by examListViewModel.uiState.collectAsState()
    val exam = state.selectedExam

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = "Petunjuk Ujian",
            subtitle = exam?.subjectName ?: "Mata Pelajaran"
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Column {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(20.dp)) {
                        Text(
                            text = exam?.title ?: "Ujian",
                            fontSize = 22.sp,
                            fontWeight = FontWeight.Bold,
                            color = EdujiTextPrimary
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Mata Pelajaran: ${exam?.subjectName ?: "-"}",
                            fontSize = 17.sp,
                            color = EdujiSagePrimary,
                            fontWeight = FontWeight.SemiBold
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Jumlah Soal: ${exam?.questionCount ?: 0} Butir",
                            fontSize = 17.sp,
                            color = EdujiTextSecondary
                        )
                    }
                }

                Spacer(modifier = Modifier.height(24.dp))

                Text(
                    text = "Perhatikan Sebelum Memulai:",
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiTextPrimary
                )

                Spacer(modifier = Modifier.height(12.dp))

                val rules = listOf(
                    "1. Bacalah doa sebelum mengerjakan soal.",
                    "2. Jawabanmu otomatis tersimpan di tablet secara aman.",
                    "3. Jangan khawatir jika jaringan terputus, kamu tetap bisa melanjutkan pengerjaan.",
                    "4. Gunakan tombol 'Ragu-ragu' jika belum yakin dengan jawabanmu.",
                    "5. Periksa kembali seluruh jawaban melalui Peta Soal sebelum mengumpulkan."
                )

                rules.forEach { rule ->
                    Text(
                        text = rule,
                        fontSize = 17.sp,
                        color = EdujiTextSecondary,
                        lineHeight = 24.sp,
                        modifier = Modifier.padding(vertical = 4.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            Column {
                EdujiPrimaryButton(
                    text = "Mulai Mengerjakan",
                    onClick = onStartExam
                )
                Spacer(modifier = Modifier.height(12.dp))
                EdujiOutlinedButton(
                    text = "Kembali ke Beranda",
                    onClick = onBack
                )
            }
        }
    }
}
