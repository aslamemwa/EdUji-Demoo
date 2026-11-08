package com.eduji.cbt.ui.auth

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.eduji.cbt.EdujiApp
import com.eduji.cbt.data.local.ExamSnapshotCache
import com.eduji.cbt.data.local.LocalAttemptMeta
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.local.entity.StudentSessionEntity
import com.eduji.cbt.data.remote.ApiClient
import com.eduji.cbt.data.remote.dto.ClassGroupDto
import com.eduji.cbt.data.remote.dto.ExamListItemDto
import com.eduji.cbt.data.remote.dto.StudentRosterItemDto
import com.eduji.cbt.data.remote.dto.VerifyIdentityRequest
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.UUID

/**
 * Ringkasan percobaan belum selesai untuk Kartu Pemulihan A15 di Beranda Siswa (Baseline D-13/D-43).
 */
data class UnfinishedAttemptSummary(
    val meta: LocalAttemptMeta,
    val answeredCount: Int,
    val syncStatus: String
)

data class AuthUiState(
    val isSessionChecked: Boolean = false,
    val isLoading: Boolean = false,
    val isOnline: Boolean = true,
    val schoolName: String = "SDIT Al-Farih",
    val isOperationalSessionClosed: Boolean = false,
    val classes: List<ClassGroupDto> = emptyList(),
    val selectedGrade: Int? = null,
    val selectedClass: ClassGroupDto? = null,
    val roster: List<StudentRosterItemDto> = emptyList(),
    val selectedStudent: StudentRosterItemDto? = null,
    val studentIdInput: String = "",
    val errorMessage: String? = null,
    val currentSession: StudentSessionEntity? = null,
    val sessionToken: String? = null,
    val unfinishedAttempts: List<UnfinishedAttemptSummary> = emptyList(),
    val localSubmittedExamIds: Set<String> = emptySet(),
    val activeExams: List<ExamListItemDto> = emptyList(),
    val isExamsLoading: Boolean = false,
    val examsErrorMessage: String? = null,
    val lastExamsLoadedWita: String? = null
)

class StudentAuthViewModel(application: Application) : AndroidViewModel(application) {

    private val db = (application as EdujiApp).database
    private val sessionDao = db.studentSessionDao()
    private val localAnswerDao = db.localAnswerDao()
    private val snapshotCache = ExamSnapshotCache(application)
    private val api get() = ApiClient.getService()

    private val _uiState = MutableStateFlow(AuthUiState())
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    init {
        refreshLocalSession()
        loadSchoolProfile()
        loadClasses()
    }

    fun getServerUrl(): String = com.eduji.cbt.data.local.ServerPreferences.getBaseUrl(getApplication())

    fun updateServerUrl(newUrl: String) {
        val trimmed = newUrl.trim()
        if (trimmed.isNotEmpty()) {
            com.eduji.cbt.data.local.ServerPreferences.saveBaseUrl(getApplication(), trimmed)
            loadSchoolProfile()
            loadClasses()
        }
    }

    private suspend fun buildUnfinishedSummaries(studentUid: String): List<UnfinishedAttemptSummary> {
        val metas = snapshotCache.findUnfinishedAttemptsForStudent(studentUid)
        return metas.map { meta ->
            val answers = localAnswerDao.getAnswersForAttempt(meta.attemptId)
            val answeredCnt = answers.count { !it.answerValue.isNullOrBlank() }
            val relevant = answers.filter { !it.answerValue.isNullOrBlank() || it.isDoubtful }
            val syncStat = when {
                meta.pendingSubmitSync -> LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED
                relevant.any { it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED } ->
                    LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED
                relevant.any { it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCING } ->
                    LocalAnswerEntity.SYNC_STATUS_SYNCING
                relevant.isNotEmpty() && relevant.all { it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCED } ->
                    LocalAnswerEntity.SYNC_STATUS_SYNCED
                else -> LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY
            }
            UnfinishedAttemptSummary(
                meta = meta,
                answeredCount = answeredCnt,
                syncStatus = syncStat
            )
        }
    }

    fun refreshLocalSession() {
        viewModelScope.launch {
            val session = withContext(Dispatchers.IO) { sessionDao.getActiveSession() }
            if (session != null) {
                val (unfinished, submittedIds) = withContext(Dispatchers.IO) {
                    Pair(
                        buildUnfinishedSummaries(session.studentUid),
                        snapshotCache.findSubmittedExamIdsForStudent(session.studentUid)
                    )
                }
                _uiState.update {
                    it.copy(
                        isSessionChecked = true,
                        currentSession = session,
                        sessionToken = session.sessionToken,
                        unfinishedAttempts = unfinished,
                        localSubmittedExamIds = submittedIds,
                        selectedClass = ClassGroupDto(
                            id = session.classGroupId,
                            name = session.classGroupName
                        )
                    )
                }
            } else {
                _uiState.update {
                    it.copy(
                        isSessionChecked = true,
                        currentSession = null,
                        sessionToken = null,
                        unfinishedAttempts = emptyList(),
                        localSubmittedExamIds = emptySet()
                    )
                }
            }
        }
    }

    /**
     * Memuat konfigurasi dinamis `schoolName` & `isOperationalSessionClosed` dari backend (D-03, D-61, D-69).
     */
    fun loadSchoolProfile() {
        viewModelScope.launch(Dispatchers.IO) {
            try {
                val resp = api.getSchoolProfile()
                val profile = resp.body()?.data
                if (resp.isSuccessful && profile != null) {
                    _uiState.update {
                        it.copy(
                            schoolName = profile.schoolName.ifBlank { "SDIT Al-Farih" },
                            isOperationalSessionClosed = profile.isOperationalClosed,
                            isOnline = true
                        )
                    }
                }
            } catch (_: Exception) {
                // Pertahankan nilai schoolName terakhir bila perangkat sedang offline
            }
        }
    }

    fun loadClasses() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val response = withContext(Dispatchers.IO) { api.getClasses() }
                val list = response.body()?.data
                if (response.isSuccessful && list != null && list.isNotEmpty()) {
                    _uiState.update {
                        it.copy(
                            classes = list,
                            isLoading = false,
                            isOnline = true
                        )
                    }
                } else {
                    fallbackDefaultClasses()
                }
            } catch (_: Exception) {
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
        _uiState.update {
            it.copy(
                classes = defaults,
                isLoading = false,
                isOnline = false
            )
        }
    }

    fun selectGrade(grade: Int?) {
        _uiState.update { it.copy(selectedGrade = grade) }
    }

    fun selectClass(classGroup: ClassGroupDto) {
        _uiState.update {
            it.copy(
                selectedClass = classGroup,
                selectedStudent = null,
                studentIdInput = "",
                errorMessage = null
            )
        }
        loadRoster(classGroup.id)
    }

    fun loadRoster(classGroupId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val response = withContext(Dispatchers.IO) { api.getRoster(classGroupId) }
                val rosterData = response.body()?.data?.roster
                if (response.isSuccessful && rosterData != null) {
                    _uiState.update {
                        it.copy(
                            roster = rosterData.filter { s -> s.isActive },
                            isLoading = false,
                            isOnline = true
                        )
                    }
                } else {
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            errorMessage = "Belum ada nama siswa untuk kelas ini. Tanyakan ke Bapak/Ibu Guru."
                        )
                    }
                }
            } catch (_: Exception) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        isOnline = false,
                        errorMessage = "Tidak dapat memuat roster siswa karena belum ada sinyal ke server sekolah."
                    )
                }
            }
        }
    }

    fun selectStudent(student: StudentRosterItemDto) {
        _uiState.update {
            it.copy(
                selectedStudent = student,
                errorMessage = null
            )
        }
    }

    fun updateStudentIdInput(idInput: String) {
        _uiState.update {
            it.copy(
                studentIdInput = idInput.trim(),
                errorMessage = null
            )
        }
    }

    fun verifyIdentity(onSuccess: () -> Unit) {
        val state = _uiState.value
        val cl = state.selectedClass
        val st = state.selectedStudent
        val sid = state.studentIdInput

        if (cl == null) {
            _uiState.update { it.copy(errorMessage = "Pilih kelasmu terlebih dahulu.") }
            return
        }
        if (st == null) {
            _uiState.update { it.copy(errorMessage = "Pilih namamu dari daftar roster.") }
            return
        }
        if (sid.isBlank()) {
            _uiState.update { it.copy(errorMessage = "Masukkan ID Siswamu (misal: SD-1001).") }
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val req = VerifyIdentityRequest(
                    classGroupId = cl.id,
                    studentId = sid,
                    fullName = st.displayName
                )
                val response = withContext(Dispatchers.IO) { api.verifyIdentity(req) }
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
                        lastVerifiedAt = Instant.now().toString()
                    )

                    // Simpan sesi ke database Room SQLite lokal (Anti-Wipe D-13/D-43)
                    val (unfinished, submittedIds) = withContext(Dispatchers.IO) {
                        sessionDao.clearActiveSessions()
                        sessionDao.saveSession(sessionEntity)
                        Pair(
                            buildUnfinishedSummaries(authData.student.id),
                            snapshotCache.findSubmittedExamIdsForStudent(authData.student.id)
                        )
                    }

                    _uiState.update {
                        it.copy(
                            isSessionChecked = true,
                            isLoading = false,
                            isOnline = true,
                            currentSession = sessionEntity,
                            sessionToken = authData.sessionToken,
                            unfinishedAttempts = unfinished,
                            localSubmittedExamIds = submittedIds,
                            errorMessage = null
                        )
                    }
                    onSuccess()
                } else {
                    val code = response.code()
                    val errorMsg = if (code == 429) {
                        "Terlalu banyak percobaan identitas salah. Tunggu 60 detik (D-73)."
                    } else {
                        "ID Siswa belum sesuai untuk nama ${st.displayName}. Periksa kembali kartu pengenal/catatan ID milikmu atau hubungi pengawas ujian ya."
                    }
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            errorMessage = errorMsg
                        )
                    }
                }
            } catch (_: Exception) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        isOnline = false,
                        errorMessage = "Belum bisa memeriksa ke server karena tidak ada sinyal. Periksa koneksi Wi-Fi sekolah lalu coba lagi."
                    )
                }
            }
        }
    }

    fun loadActiveExams() {
        val state = _uiState.value
        val session = state.currentSession ?: return
        val token = state.sessionToken ?: ""

        viewModelScope.launch {
            _uiState.update { it.copy(isExamsLoading = true, examsErrorMessage = null) }

            val (unfinished, submittedIds) = withContext(Dispatchers.IO) {
                Pair(
                    buildUnfinishedSummaries(session.studentUid),
                    snapshotCache.findSubmittedExamIdsForStudent(session.studentUid)
                )
            }

            try {
                val profileResp = withContext(Dispatchers.IO) {
                    runCatching { api.getSchoolProfile() }.getOrNull()
                }
                val profileData = profileResp?.body()?.data

                val authHeader = if (token.isNotBlank()) "Bearer $token" else ""
                val response = withContext(Dispatchers.IO) {
                    api.getActiveExams(
                        classId = session.classGroupId,
                        status = "ACTIVE",
                        bearerToken = authHeader
                    )
                }
                val exams = response.body()?.data
                if (response.isSuccessful && exams != null) {
                    val witaNow = formatCurrentWitaClock()
                    val sessionClosed = profileData?.isOperationalClosed
                        ?: exams.any { it.isOperationalSessionClosed }
                    _uiState.update {
                        it.copy(
                            schoolName = profileData?.schoolName?.ifBlank { it.schoolName } ?: it.schoolName,
                            isOperationalSessionClosed = sessionClosed,
                            activeExams = exams,
                            unfinishedAttempts = unfinished,
                            localSubmittedExamIds = submittedIds,
                            isExamsLoading = false,
                            examsErrorMessage = null,
                            lastExamsLoadedWita = witaNow,
                            isOnline = true
                        )
                    }
                } else {
                    _uiState.update {
                        it.copy(
                            unfinishedAttempts = unfinished,
                            localSubmittedExamIds = submittedIds,
                            isExamsLoading = false,
                            examsErrorMessage = "Daftar ujian belum bisa dimuat."
                        )
                    }
                }
            } catch (_: Exception) {
                _uiState.update {
                    it.copy(
                        unfinishedAttempts = unfinished,
                        localSubmittedExamIds = submittedIds,
                        isExamsLoading = false,
                        isOnline = false
                    )
                }
            }
        }
    }

    fun switchStudent(onComplete: () -> Unit) {
        viewModelScope.launch {
            // Anti-Wipe D-13/D-43: Hanya menonaktifkan bendera sesi aktif, TIDAK PERNAH menghapus local_answers
            withContext(Dispatchers.IO) {
                sessionDao.clearActiveSessions()
            }
            _uiState.update {
                it.copy(
                    isSessionChecked = true,
                    currentSession = null,
                    sessionToken = null,
                    unfinishedAttempts = emptyList(),
                    localSubmittedExamIds = emptySet(),
                    selectedGrade = null,
                    selectedClass = null,
                    selectedStudent = null,
                    studentIdInput = "",
                    errorMessage = null,
                    examsErrorMessage = null,
                    activeExams = emptyList()
                )
            }
            onComplete()
        }
    }

    private fun formatCurrentWitaClock(): String {
        return runCatching {
            DateTimeFormatter.ofPattern("HH:mm")
                .withZone(ZoneId.of("Asia/Makassar"))
                .format(Instant.now()) + " WITA"
        }.getOrDefault("baru saja")
    }
}
