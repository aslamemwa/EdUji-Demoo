package org.sditalfarih.eduji.ui.screens.class_selection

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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.sditalfarih.eduji.ui.components.EdujiTopBar
import org.sditalfarih.eduji.ui.theme.EdujiBackground
import org.sditalfarih.eduji.ui.theme.EdujiSageLight
import org.sditalfarih.eduji.ui.theme.EdujiSagePrimary
import org.sditalfarih.eduji.ui.theme.EdujiSurface
import org.sditalfarih.eduji.ui.theme.EdujiTextPrimary
import org.sditalfarih.eduji.ui.theme.EdujiTextSecondary
import org.sditalfarih.eduji.ui.viewmodel.StudentAuthViewModel

// A02: Pilih Tingkat Kelas (3, 4, 5, 6)
@Composable
fun GradeSelectionScreen(
    viewModel: StudentAuthViewModel,
    onGradeSelected: (Int) -> Unit
) {
    val grades = listOf(3, 4, 5, 6)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = "Selamat Datang di EdUji",
            subtitle = "SDIT Al-Farih"
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = "Pilih Tingkat Kelas Kamu",
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiTextPrimary
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Sentuh angka kelasmu di bawah ini:",
                fontSize = 18.sp,
                color = EdujiTextSecondary
            )

            Spacer(modifier = Modifier.height(32.dp))

            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                contentPadding = PaddingValues(8.dp),
                horizontalArrangement = Arrangement.spacedBy(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                items(grades) { grade ->
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(130.dp)
                            .clickable {
                                viewModel.selectGrade(grade)
                                onGradeSelected(grade)
                            },
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                    ) {
                        Box(
                            modifier = Modifier.fillMaxSize(),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    text = "Kelas",
                                    fontSize = 18.sp,
                                    color = EdujiTextSecondary
                                )
                                Text(
                                    text = "$grade",
                                    fontSize = 42.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = EdujiSagePrimary
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

// A03: Pilih Rombel (Misal 3A atau 3B)
@Composable
fun GroupSelectionScreen(
    viewModel: StudentAuthViewModel,
    onGroupSelected: () -> Unit,
    onBack: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    val grade = state.selectedGrade ?: 3
    val filteredGroups = state.classes.filter { it.gradeLevel == grade }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = "Pilih Rombongan Belajar",
            subtitle = "Tingkat Kelas $grade"
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = "Pilih Rombel Kelas $grade",
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiTextPrimary
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Apakah kamu di kelas A atau B?",
                fontSize = 18.sp,
                color = EdujiTextSecondary
            )

            Spacer(modifier = Modifier.height(32.dp))

            if (state.isLoading) {
                CircularProgressIndicator(color = EdujiSagePrimary)
            } else {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    filteredGroups.forEach { group ->
                        Card(
                            modifier = Modifier
                                .weight(1f)
                                .height(140.dp)
                                .clickable {
                                    viewModel.selectClassGroup(group)
                                    onGroupSelected()
                                },
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                        ) {
                            Box(
                                modifier = Modifier.fillMaxSize(),
                                contentAlignment = Alignment.Center
                            ) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(
                                        text = "Rombel",
                                        fontSize = 16.sp,
                                        color = EdujiTextSecondary
                                    )
                                    Text(
                                        text = group.name,
                                        fontSize = 36.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = EdujiSagePrimary
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

// A03B: Pilih Nama dari Daftar Siswa
@Composable
fun SelectNameScreen(
    viewModel: StudentAuthViewModel,
    onStudentSelected: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    var searchQuery by remember { mutableStateOf("") }

    val filteredRoster = state.roster.filter {
        it.fullName.contains(searchQuery, ignoreCase = true)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EdujiBackground)
    ) {
        EdujiTopBar(
            title = "Pilih Nama Siswa",
            subtitle = "Kelas ${state.selectedClassGroup?.name ?: ""}"
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(20.dp)
        ) {
            Text(
                text = "Cari dan Sentuh Namamu",
                fontSize = 22.sp,
                fontWeight = FontWeight.Bold,
                color = EdujiTextPrimary
            )
            Spacer(modifier = Modifier.height(12.dp))

            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                label = { Text("Ketik nama untuk menyaring...", fontSize = 16.sp) },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            Spacer(modifier = Modifier.height(16.dp))

            if (state.isLoading) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator(color = EdujiSagePrimary)
                }
            } else if (filteredRoster.isEmpty()) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Nama tidak ditemukan di rombel ini.",
                        fontSize = 18.sp,
                        color = EdujiTextSecondary
                    )
                }
            } else {
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxSize()
                ) {
                    items(filteredRoster) { item ->
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(64.dp)
                                .clickable {
                                    viewModel.selectStudent(item)
                                    onStudentSelected()
                                },
                            shape = RoundedCornerShape(12.dp),
                            colors = CardDefaults.cardColors(containerColor = EdujiSurface),
                            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(horizontal = 16.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(EdujiSageLight),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = item.fullName.take(1),
                                        fontWeight = FontWeight.Bold,
                                        color = EdujiSagePrimary,
                                        fontSize = 18.sp
                                    )
                                }
                                Spacer(modifier = Modifier.size(16.dp))
                                Text(
                                    text = item.fullName,
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = EdujiTextPrimary
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
