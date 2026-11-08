package com.eduji.cbt.ui.auth

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.eduji.cbt.EdujiApp
import com.eduji.cbt.data.local.entity.StudentSessionEntity
import com.eduji.cbt.data.remote.ApiClient
import com.eduji.cbt.data.remote.dto.ClassGroupDto
import com.eduji.cbt.data.remote.dto.ExamListItemDto
import com.eduji.cbt.data.remote.dto.StudentRosterItemDto
import com.eduji.cbt.data.remote.dto.VerifyIdentityRequest
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.util.UUID

data class AuthUiState(
    val isLoading: Boolean = false,
    val isOnline: Boolean = true,
    val classes: List<ClassGroupDto> = emptyList(),
    val selectedGrade: Int? = null,
    val selectedClass: ClassGroupDto? = null,
    val roster: List<StudentRosterItemDto> = emptyList(),
    val selectedStudent: StudentRosterItemDto? = null,
    val studentIdInput: String = "",
    val errorMessage: String? = null,
    val currentSession: StudentSessionEntity? = null,
    val sessionToken: String? = null,
    val activeExams: List<ExamListItemDto> = emptyList(),
    val isExamsLoading: Boolean = false
)

class StudentAuthViewModel(application: Application) : AndroidViewModel(application) {

    private val db = (application as EdujiApp).database
    private val sessionDao = db.studentSessionDao()
    private val api = ApiClient.getService()

    private val _uiState = MutableStateFlow(AuthUiState())
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    init {
        checkLocalSession()
        loadClasses()
    }

    private fun checkLocalSession() {
        viewModelScope.launch {
            val session = sessionDao.getActiveSession()
            if (session != null) {
                _uiState.value = _uiState.value.copy(
                    currentSession = session,
                    sessionToken = session.sessionToken,
                    selectedClass = ClassGroupDto(
                        id = session.classGroupId,
                        name = session.classGroupName
                    )
                )
            }
        }
    }

    fun loadClasses() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            try {
                val response = api.getClasses()
                val list = response.body()?.data
                if (response.isSuccessful && list != null && list.isNotEmpty()) {
                    _uiState.value = _uiState.value.copy(
                        classes = list,
                        isLoading = false,
                        isOnline = true
                    )
                } else {
                    fallbackDefaultClasses()
                }
            } catch (e: Exception) {
                fallbackDefaultClasses()
            }
        }
    }

    private fun fallbackDefaultClasses() {
        // SDIT Al-Farih 8 Baku Rombel (D-70): 3A, 3B, 4A, 4B, 5A, 5B, 6A, 6B
        val defaults = listOf(
            ClassGroupDto("cls-3a", "3A", 3),
            ClassGroupDto("cls-3b", "3B", 3),
            ClassGroupDto("cls-4a", "4A", 4),
            ClassGroupDto("cls-4b", "4B", 4),
            ClassGroupDto("cls-5a", "5A", 5),
            ClassGroupDto("cls-5b", "5B", 5),
            ClassGroupDto("cls-6a", "6A", 6),
            ClassGroupDto("cls-6b", "6B", 6)
        )
        _uiState.value = _uiState.value.copy(
            classes = defaults,
            isLoading = false,
            isOnline = false
        )
    }

    fun selectGrade(grade: Int?) {
        _uiState.value = _uiState.value.copy(selectedGrade = grade)
    }

    fun selectClass(classGroup: ClassGroupDto) {
        _uiState.value = _uiState.value.copy(
            selectedClass = classGroup,
            selectedStudent = null,
            studentIdInput = "",
            errorMessage = null
        )
        loadRoster(classGroup.id)
    }

    fun loadRoster(classGroupId: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            try {
                val response = api.getRoster(classGroupId)
                val rosterData = response.body()?.data?.roster
                if (response.isSuccessful && rosterData != null) {
                    _uiState.value = _uiState.value.copy(
                        roster = rosterData.filter { it.isActive },
                        isLoading = false,
                        isOnline = true
                    )
                } else {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        errorMessage = "Belum ada daftar nama siswa untuk kelas ini."
                    )
                }
            } catch (e: Exception) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isOnline = false,
                    errorMessage = "Tidak dapat memuat roster siswa (offline). Periksa koneksi ke server lokal."
                )
            }
        }
    }

    fun selectStudent(student: StudentRosterItemDto) {
        _uiState.value = _uiState.value.copy(
            selectedStudent = student,
            errorMessage = null
        )
    }

    fun updateStudentIdInput(idInput: String) {
        _uiState.value = _uiState.value.copy(
            studentIdInput = idInput.trim(),
            errorMessage = null
        )
    }

    fun verifyIdentity(onSuccess: () -> Unit) {
        val state = _uiState.value
        val cl = state.selectedClass
        val st = state.selectedStudent
        val sid = state.studentIdInput

        if (cl == null) {
            _uiState.value = state.copy(errorMessage = "Pilih kelasmu terlebih dahulu.")
            return
        }
        if (st == null) {
            _uiState.value = state.copy(errorMessage = "Pilih namamu dari daftar roster.")
            return
        }
        if (sid.isBlank()) {
            _uiState.value = state.copy(errorMessage = "Masukkan ID Siswamu (misal: SD-1001).")
            return
        }

        viewModelScope.launch {
            _uiState.value = state.copy(isLoading = true, errorMessage = null)
            try {
                val req = VerifyIdentityRequest(
                    classGroupId = cl.id,
                    studentId = sid,
                    fullName = st.displayName
                )
                val response = api.verifyIdentity(req)
                val authData = response.body()?.data
                if (response.isSuccessful && authData != null) {
                    val deviceSessionId = UUID.randomUUID().toString()

                    val sessionEntity = StudentSessionEntity(
                        studentUid = authData.student.id,
                        studentId = authData.student.studentId,
                        fullName = authData.student.fullName,
                        classGroupId = authData.student.classGroupId,
                        classGroupName = authData.student.className,
                        deviceSessionId = deviceSessionId,
                        sessionToken = authData.sessionToken,
                        isActiveSession = true,
                        lastVerifiedAt = java.time.Instant.now().toString()
                    )

                    // Simpan sesi ke database Room SQLite lokal (Anti-Wipe D-13/D-43)
                    sessionDao.clearActiveSessions()
                    sessionDao.saveSession(sessionEntity)

                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        currentSession = sessionEntity,
                        sessionToken = authData.sessionToken,
                        errorMessage = null
                    )
                    onSuccess()
                } else {
                    val code = response.code()
                    val errorMsg = if (code == 429) {
                        "Terlalu banyak percobaan identitas salah. Tunggu 60 detik (D-73)."
                    } else {
                        "Nama dan ID Siswa tidak cocok. Periksa kembali atau tanyakan ke Guru."
                    }
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        errorMessage = errorMsg
                    )
                }
            } catch (e: Exception) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = "Gagal menghubungi server lokal: ${e.localizedMessage ?: "Koneksi terputus"}"
                )
            }
        }
    }

    fun loadActiveExams() {
        val state = _uiState.value
        val session = state.currentSession ?: return
        val token = state.sessionToken ?: ""

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isExamsLoading = true)
            try {
                val authHeader = if (token.isNotBlank()) "Bearer $token" else ""
                val response = api.getActiveExams(
                    classId = session.classGroupId,
                    status = "ACTIVE",
                    bearerToken = authHeader
                )
                val exams = response.body()?.data
                if (response.isSuccessful && exams != null) {
                    _uiState.value = _uiState.value.copy(
                        activeExams = exams,
                        isExamsLoading = false,
                        isOnline = true
                    )
                } else {
                    _uiState.value = _uiState.value.copy(isExamsLoading = false)
                }
            } catch (e: Exception) {
                _uiState.value = _uiState.value.copy(
                    isExamsLoading = false,
                    isOnline = false
                )
            }
        }
    }

    fun switchStudent(onComplete: () -> Unit) {
        viewModelScope.launch {
            sessionDao.clearActiveSessions()
            _uiState.value = _uiState.value.copy(
                currentSession = null,
                sessionToken = null,
                selectedGrade = null,
                selectedClass = null,
                selectedStudent = null,
                studentIdInput = "",
                errorMessage = null,
                activeExams = emptyList()
            )
            onComplete()
        }
    }
}
