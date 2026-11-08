package com.eduji.cbt.ui.auth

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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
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
import com.eduji.cbt.data.remote.dto.StudentRosterItemDto
import com.eduji.cbt.ui.components.NetworkStatusBanner
import com.eduji.cbt.ui.components.PrimaryLargeButton
import com.eduji.cbt.ui.components.StudentHeader
import com.eduji.cbt.ui.components.WarningBox
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiSlate200
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlate800
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

@Composable
fun RosterSelectionScreen(
    viewModel: StudentAuthViewModel,
    onBackClick: () -> Unit,
    onStudentSelected: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val className = state.selectedClass?.name ?: "Kelas"
    val schoolTitle = state.schoolName.ifBlank { "SDIT Al-Farih" }

    // Deteksi nama kembar pada rombel yang sama (Baseline D-58 / Prototype A03B)
    val names = state.roster.map { it.displayName }
    val hasDuplicateNames = names.size != names.distinct().size

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        StudentHeader(
            title = "Siapa namamu?",
            subtitle = "KELAS $className · ${schoolTitle.uppercase()}",
            onBackClick = onBackClick
        )

        NetworkStatusBanner(isOnline = state.isOnline)

        Spacer(modifier = Modifier.height(12.dp))

        if (hasDuplicateNames) {
            WarningBox(
                message = "Ada siswa dengan nama yang sama di kelas ini. Pilih namamu, lalu gunakan ID Siswa unikmu pada langkah berikutnya (D-58)."
            )
            Spacer(modifier = Modifier.height(10.dp))
        }

        if (state.errorMessage != null) {
            WarningBox(message = state.errorMessage!!)
            Spacer(modifier = Modifier.height(10.dp))
        }

        Text(
            text = "Pilih namamu dari daftar berikut:",
            fontSize = 14.sp,
            color = EdujiSlate700,
            modifier = Modifier.padding(bottom = 8.dp)
        )

        if (state.isLoading) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator(color = EdujiSlateDark)
            }
        } else if (state.roster.isEmpty()) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "Belum ada data siswa terdaftar untuk Kelas $className.",
                    fontSize = 14.sp,
                    color = EdujiSlate500
                )
            }
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(state.roster) { student ->
                    val isSelected = state.selectedStudent?.id == student.id
                    StudentRosterItemCard(
                        student = student,
                        isSelected = isSelected,
                        onClick = { viewModel.selectStudent(student) }
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        PrimaryLargeButton(
            text = "Lanjut Masukkan ID Siswa →",
            onClick = onStudentSelected,
            enabled = state.selectedStudent != null
        )
    }
}

@Composable
private fun StudentRosterItemCard(
    student: StudentRosterItemDto,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    val bg = if (isSelected) EdujiSlateDark else EdujiSurface
    val textCol = if (isSelected) Color.White else EdujiSlate800
    val borderCol = if (isSelected) EdujiSlateDark else EdujiBorder

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .border(1.dp, borderCol, RoundedCornerShape(10.dp))
            .clickable { onClick() },
        shape = RoundedCornerShape(10.dp),
        colors = CardDefaults.cardColors(containerColor = bg),
        elevation = CardDefaults.cardElevation(defaultElevation = if (isSelected) 2.dp else 0.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = student.displayName,
                fontSize = 15.sp,
                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                color = textCol
            )
            if (isSelected) {
                Text(
                    text = "✓ Terpilih",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White
                )
            }
        }
    }
}
