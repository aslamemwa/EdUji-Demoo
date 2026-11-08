package com.eduji.cbt.ui.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eduji.cbt.data.remote.dto.ClassGroupDto
import com.eduji.cbt.ui.components.NetworkStatusBanner
import com.eduji.cbt.ui.components.StudentHeader
import com.eduji.cbt.ui.components.WarningBox
import com.eduji.cbt.ui.theme.EdujiBorder
import com.eduji.cbt.ui.theme.EdujiCanvas
import com.eduji.cbt.ui.theme.EdujiPositive
import com.eduji.cbt.ui.theme.EdujiPositiveBg
import com.eduji.cbt.ui.theme.EdujiPositiveBorder
import com.eduji.cbt.ui.theme.EdujiSlate200
import com.eduji.cbt.ui.theme.EdujiSlate500
import com.eduji.cbt.ui.theme.EdujiSlate700
import com.eduji.cbt.ui.theme.EdujiSlate800
import com.eduji.cbt.ui.theme.EdujiSlateDark
import com.eduji.cbt.ui.theme.EdujiSurface

@Composable
fun ClassSelectionScreen(
    viewModel: StudentAuthViewModel,
    onClassSelected: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val grades = listOf(3, 4, 5, 6)
    val schoolTitle = state.schoolName.ifBlank { "SDIT Al-Farih" }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiCanvas)
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        StudentHeader(
            title = if (state.selectedGrade == null) "Kamu kelas berapa?" else "Kelompokmu yang mana?",
            subtitle = if (state.selectedGrade == null) schoolTitle else "Kelas ${state.selectedGrade} · $schoolTitle",
            onBackClick = if (state.selectedGrade != null) {
                { viewModel.selectGrade(null) }
            } else null
        )

        NetworkStatusBanner(isOnline = state.isOnline)

        Spacer(modifier = Modifier.height(14.dp))

        if (state.errorMessage != null) {
            WarningBox(message = state.errorMessage!!)
            Spacer(modifier = Modifier.height(12.dp))
        }

        if (state.isLoading) {
            Box(modifier = Modifier.fillMaxWidth().height(200.dp), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = EdujiSlateDark)
            }
        } else if (state.selectedGrade == null) {
            // STEP 1: Pilih Tingkat Kelas (A02 Prototype)
            Text(
                text = "Pilih tingkat kelasmu untuk memulai ujian:",
                fontSize = 14.sp,
                color = EdujiSlate700,
                modifier = Modifier.padding(bottom = 12.dp)
            )

            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                contentPadding = PaddingValues(bottom = 24.dp)
            ) {
                items(grades) { grade ->
                    ClassGradeCard(
                        grade = grade,
                        onClick = { viewModel.selectGrade(grade) }
                    )
                }
            }
        } else {
            // STEP 2: Pilih Kelompok Rombel (A03 Prototype: Kelompok A / B)
            val filteredClasses = state.classes.filter {
                it.gradeLevel == state.selectedGrade || it.name.startsWith(state.selectedGrade.toString())
            }

            if (filteredClasses.isEmpty()) {
                WarningBox(
                    message = "Belum ada rombel untuk Kelas ${state.selectedGrade}. Hubungi Bapak/Ibu Guru."
                )
            } else {
                Text(
                    text = "Kelompok belajar (rombel) mana yang kamu ikuti?",
                    fontSize = 14.sp,
                    color = EdujiSlate700,
                    modifier = Modifier.padding(bottom = 12.dp)
                )

                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    filteredClasses.forEach { classGroup ->
                        RombelSelectionCard(
                            classGroup = classGroup,
                            schoolName = schoolTitle,
                            onClick = {
                                viewModel.selectClass(classGroup)
                                onClassSelected()
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun ClassGradeCard(
    grade: Int,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .height(100.dp)
            .clickable { onClick() },
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = EdujiSurface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "Kelas",
                fontSize = 13.sp,
                color = EdujiSlate500,
                fontWeight = FontWeight.Medium
            )
            Text(
                text = "$grade",
                fontSize = 32.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiSlateDark
            )
        }
    }
}

@Composable
private fun RombelSelectionCard(
    classGroup: ClassGroupDto,
    schoolName: String,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() },
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = EdujiSurface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column {
                Text(
                    text = "Kelas ${classGroup.name}",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = EdujiSlateDark
                )
                Text(
                    text = "Rombongan Belajar $schoolName",
                    fontSize = 12.sp,
                    color = EdujiSlate500
                )
            }
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .background(EdujiPositiveBg)
                    .border(1.dp, EdujiPositiveBorder, RoundedCornerShape(8.dp))
                    .padding(horizontal = 12.dp, vertical = 6.dp)
            ) {
                Text(
                    text = "Pilih →",
                    color = EdujiPositive,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}
