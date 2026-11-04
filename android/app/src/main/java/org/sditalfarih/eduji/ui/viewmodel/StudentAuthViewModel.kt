package org.sditalfarih.eduji.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.sditalfarih.eduji.core.database.entity.StudentSessionEntity
import org.sditalfarih.eduji.core.model.ClassGroupDto
import org.sditalfarih.eduji.core.model.SchoolProfileDto
import org.sditalfarih.eduji.core.model.StudentRosterItemDto
import org.sditalfarih.eduji.data.repository.RateLimitException
import org.sditalfarih.eduji.data.repository.StudentRepository

data class AuthUiState(
    val isLoading: Boolean = false,
    val schoolProfile: SchoolProfileDto? = null,
    val activeSession: StudentSessionEntity? = null,
    val classes: List<ClassGroupDto> = emptyList(),
    val selectedGrade: Int? = null,
    val selectedClassGroup: ClassGroupDto? = null,
    val roster: List<StudentRosterItemDto> = emptyList(),
    val selectedStudent: StudentRosterItemDto? = null,
    val studentIdInput: String = "",
    val errorMessage: String? = null,
    val failedAttempts: Int = 0,
    val lockoutRemainingSeconds: Int = 0,
    val isVerifiedSuccess: Boolean = false
)

class StudentAuthViewModel(
    private val studentRepository: StudentRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(AuthUiState())
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    private var countdownJob: Job? = null

    init {
        checkActiveSession()
        loadSchoolProfile()
        loadClasses()
    }

    fun checkActiveSession() {
        viewModelScope.launch {
            val session = studentRepository.getActiveSession()
            _uiState.value = _uiState.value.copy(activeSession = session)
        }
    }

    fun loadSchoolProfile() {
        viewModelScope.launch {
            val result = studentRepository.getSchoolProfile()
            result.onSuccess { profile ->
                _uiState.value = _uiState.value.copy(schoolProfile = profile)
            }
        }
    }

    fun loadClasses() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = studentRepository.getClasses()
            result.onSuccess { list ->
                _uiState.value = _uiState.value.copy(classes = list, isLoading = false)
            }.onFailure { err ->
                _uiState.value = _uiState.value.copy(errorMessage = err.message, isLoading = false)
            }
        }
    }

    fun selectGrade(grade: Int) {
        _uiState.value = _uiState.value.copy(
            selectedGrade = grade,
            selectedClassGroup = null,
            roster = emptyList(),
            selectedStudent = null,
            studentIdInput = "",
            errorMessage = null
        )
    }

    fun selectClassGroup(classGroup: ClassGroupDto) {
        _uiState.value = _uiState.value.copy(
            selectedClassGroup = classGroup,
            selectedStudent = null,
            studentIdInput = "",
            errorMessage = null
        )
        loadRoster(classGroup.id)
    }

    fun loadRoster(classGroupId: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = studentRepository.getRoster(classGroupId)
            result.onSuccess { list ->
                _uiState.value = _uiState.value.copy(roster = list, isLoading = false)
            }.onFailure { err ->
                _uiState.value = _uiState.value.copy(errorMessage = err.message, isLoading = false)
            }
        }
    }

    fun selectStudent(student: StudentRosterItemDto) {
        _uiState.value = _uiState.value.copy(
            selectedStudent = student,
            studentIdInput = "",
            errorMessage = null
        )
    }

    fun onStudentIdChanged(input: String) {
        if (_uiState.value.lockoutRemainingSeconds > 0) return
        _uiState.value = _uiState.value.copy(studentIdInput = input, errorMessage = null)
    }

    fun verifyIdentity(onSuccess: () -> Unit) {
        val state = _uiState.value
        if (state.lockoutRemainingSeconds > 0) return

        val classGroup = state.selectedClassGroup
        val student = state.selectedStudent
        val studentId = state.studentIdInput.trim()

        if (classGroup == null || student == null) {
            _uiState.value = state.copy(errorMessage = "Pilih kelas dan nama siswa terlebih dahulu.")
            return
        }

        if (studentId.isBlank()) {
            _uiState.value = state.copy(errorMessage = "Masukkan ID Siswa milikmu.")
            return
        }

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = studentRepository.verifyIdentity(
                classGroupId = classGroup.id,
                studentId = studentId,
                fullName = student.fullName
            )

            result.onSuccess { verifiedData ->
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isVerifiedSuccess = true,
                    failedAttempts = 0,
                    errorMessage = null
                )
                checkActiveSession()
                onSuccess()
            }.onFailure { err ->
                when (err) {
                    is RateLimitException -> {
                        startLockoutTimer(err.retryAfterSeconds)
                        _uiState.value = _uiState.value.copy(
                            isLoading = false,
                            failedAttempts = 5,
                            errorMessage = err.message
                        )
                    }
                    is java.io.IOException -> {
                        // Gangguan koneksi jaringan/server: JANGAN hitung sebagai kesalahan kredensial (Poin 11)
                        _uiState.value = _uiState.value.copy(
                            isLoading = false,
                            errorMessage = "Koneksi ke server sekolah terputus. Periksa jaringan Wi-Fi lalu coba lagi."
                        )
                    }
                    else -> {
                        val newFails = state.failedAttempts + 1
                        if (newFails >= 5) {
                            startLockoutTimer(120)
                            _uiState.value = _uiState.value.copy(
                                isLoading = false,
                                failedAttempts = newFails,
                                errorMessage = "Terlalu banyak kesalahan ID Siswa (5x). Tunggu 2 menit sebelum mencoba lagi."
                            )
                        } else {
                            _uiState.value = _uiState.value.copy(
                                isLoading = false,
                                failedAttempts = newFails,
                                errorMessage = "${err.message} (Percobaan $newFails/5)"
                            )
                        }
                    }
                }
            }
        }
    }

    private fun startLockoutTimer(seconds: Int) {
        countdownJob?.cancel()
        countdownJob = viewModelScope.launch {
            var remaining = seconds
            while (remaining > 0) {
                _uiState.value = _uiState.value.copy(lockoutRemainingSeconds = remaining)
                delay(1000)
                remaining--
            }
            _uiState.value = _uiState.value.copy(
                lockoutRemainingSeconds = 0,
                failedAttempts = 0,
                errorMessage = null
            )
        }
    }

    fun logout(onLoggedOut: () -> Unit) {
        viewModelScope.launch {
            studentRepository.clearSession()
            _uiState.value = AuthUiState(
                schoolProfile = _uiState.value.schoolProfile,
                classes = _uiState.value.classes
            )
            onLoggedOut()
        }
    }
}
