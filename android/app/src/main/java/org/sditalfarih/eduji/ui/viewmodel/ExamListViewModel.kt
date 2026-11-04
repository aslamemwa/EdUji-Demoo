package org.sditalfarih.eduji.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.sditalfarih.eduji.core.model.ExamCardDto
import org.sditalfarih.eduji.data.repository.ExamRepository
import org.sditalfarih.eduji.data.repository.StudentRepository

data class ExamListUiState(
    val isLoading: Boolean = false,
    val exams: List<ExamCardDto> = emptyList(),
    val selectedExam: ExamCardDto? = null,
    val inProgressAttemptExam: ExamCardDto? = null,
    val errorMessage: String? = null
)

class ExamListViewModel(
    private val examRepository: ExamRepository,
    private val studentRepository: StudentRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(ExamListUiState())
    val uiState: StateFlow<ExamListUiState> = _uiState.asStateFlow()

    init {
        loadExams()
    }

    fun loadExams() {
        viewModelScope.launch {
            val session = studentRepository.getActiveSession()
            if (session == null) {
                _uiState.value = _uiState.value.copy(errorMessage = "Sesi siswa tidak ditemukan.")
                return@launch
            }

            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = examRepository.getAvailableExams(session.identityToken)

            result.onSuccess { data ->
                val inProgress = data.exams.firstOrNull {
                    it.hasInProgressAttempt && !it.inProgressAttemptId.isNullOrBlank()
                }
                _uiState.value = _uiState.value.copy(
                    exams = data.exams,
                    inProgressAttemptExam = inProgress,
                    isLoading = false
                )
            }.onFailure { err ->
                _uiState.value = _uiState.value.copy(
                    errorMessage = err.message,
                    isLoading = false
                )
            }
        }
    }

    fun selectExam(exam: ExamCardDto) {
        _uiState.value = _uiState.value.copy(selectedExam = exam)
    }
}
