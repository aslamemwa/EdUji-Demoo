package com.eduji.cbt.ui.exam

import android.app.Application
import android.graphics.Bitmap
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.eduji.cbt.EdujiApp
import com.eduji.cbt.data.local.ArrangedQuestion
import com.eduji.cbt.data.local.ExamMediaCache
import com.eduji.cbt.data.local.ExamSheetArrangement
import com.eduji.cbt.data.local.ExamSnapshotCache
import com.eduji.cbt.data.local.LocalAttemptMeta
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.local.entity.LocalSecurityEventEntity
import com.eduji.cbt.data.remote.ApiClient
import com.eduji.cbt.data.remote.dto.AnswerItemDto
import com.eduji.cbt.data.remote.dto.ExamDetailDto
import com.eduji.cbt.data.remote.dto.ReportSecurityEventRequest
import com.eduji.cbt.data.remote.dto.SubmitAttemptRequest
import com.eduji.cbt.data.remote.dto.SubmitAttemptResponse
import com.eduji.cbt.data.sync.ExamSyncManager
import com.eduji.cbt.data.sync.SyncResult
import com.eduji.cbt.security.LockTaskOsState
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import retrofit2.Response
import java.time.Instant
import java.util.UUID

data class ExamTakingUiState(
    val isLoading: Boolean = false,
    val isOnline: Boolean = true,
    val isCheckingSync: Boolean = false,
    val errorMessage: String? = null,
    val exam: ExamDetailDto? = null,
    val attemptId: String? = null,
    val attemptNumber: Int = 1,
    val studentUid: String = "",
    val startedAt: String? = null,
    val studentName: String = "",
    val className: String = "",
    val arrangedQuestions: List<ArrangedQuestion> = emptyList(),
    val currentQuestionIndex: Int = 0,
    val answersMap: Map<String, LocalAnswerEntity> = emptyMap(),
    val isQuestionMapVisible: Boolean = false,
    val isConfirmSubmitVisible: Boolean = false,
    val isExitWarningVisible: Boolean = false,
    val isAppSwitchWarningVisible: Boolean = false,
    val lastSecurityWarningType: String? = null,
    val appSwitchCount: Int = 0,
    val lockTaskOsState: LockTaskOsState = LockTaskOsState.NONE,
    val isAccessClosedLocked: Boolean = false,
    val isExamCompletedLocked: Boolean = false,
    val isSubmitting: Boolean = false,
    val submissionError: String? = null
) {
    val isAnyInternalOverlayVisible: Boolean
        get() = isQuestionMapVisible ||
            isConfirmSubmitVisible ||
            isExitWarningVisible ||
            isAppSwitchWarningVisible

    val shouldEnforceActiveExamGuard: Boolean
        get() = !isLoading &&
            exam != null &&
            !isAccessClosedLocked &&
            !isSubmitting &&
            errorMessage == null

    val totalQuestions: Int
        get() = arrangedQuestions.size

    val currentArrangedQuestion: ArrangedQuestion?
        get() = arrangedQuestions.getOrNull(currentQuestionIndex)

    val currentAnswer: LocalAnswerEntity?
        get() = currentArrangedQuestion?.let { answersMap[it.question.id] }

    fun isQuestionAnswered(questionId: String): Boolean {
        return !answersMap[questionId]?.answerValue.isNullOrBlank()
    }

    fun isQuestionDoubtful(questionId: String): Boolean {
        return answersMap[questionId]?.isDoubtful == true
    }

    val answeredCount: Int
        get() = arrangedQuestions.count { isQuestionAnswered(it.question.id) }

    val doubtfulCount: Int
        get() = arrangedQuestions.count { isQuestionDoubtful(it.question.id) }

    val unansweredQuestionNumbers: List<Int>
        get() = arrangedQuestions
            .filter { !isQuestionAnswered(it.question.id) }
            .map { it.displayNumber }

    val requiredUnansweredQuestionNumbers: List<Int>
        get() = arrangedQuestions
            .filter { it.question.required && !isQuestionAnswered(it.question.id) }
            .map { it.displayNumber }

    val doubtfulQuestionNumbers: List<Int>
        get() = arrangedQuestions
            .filter { isQuestionDoubtful(it.question.id) }
            .map { it.displayNumber }

    val unsyncedCount: Int
        get() = answersMap.values.count {
            (!it.answerValue.isNullOrBlank() || it.isDoubtful) &&
                it.syncStatus != LocalAnswerEntity.SYNC_STATUS_SYNCED
        }

    val syncedCount: Int
        get() = answersMap.values.count {
            (!it.answerValue.isNullOrBlank() || it.isDoubtful) &&
                it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCED
        }

    val overallSyncStatus: String
        get() {
            val relevant = answersMap.values.filter {
                !it.answerValue.isNullOrBlank() || it.isDoubtful
            }
            if (relevant.isEmpty()) return LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY
            if (relevant.any { it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED }) {
                return LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED
            }
            if (relevant.any { it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNCING }) {
                return LocalAnswerEntity.SYNC_STATUS_SYNCING
            }
            if (relevant.any { it.syncStatus == LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY }) {
                return LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY
            }
            return LocalAnswerEntity.SYNC_STATUS_SYNCED
        }

    val essayQuestionCount: Int
        get() = arrangedQuestions.count { it.question.canonicalQuestionType == "ESSAY" }
}

/**
 * State & Persistence Engine untuk Layar Pengerjaan Soal CBT M03 (A06, A07, A08, A09, A10).
 *
 * Kepatuhan Regulasi Baseline:
 * - D-07: Tanpa timer hitung mundur per individu siswa.
 * - D-12 & D-42: Memisahkan `attemptNumber` percobaan reguler (#1) vs remedial (#2+) secara deterministik.
 * - D-13 & D-43: Zero typing latency & Anti-Wipe ke tabel Room SQLite `local_answers`.
 * - D-31 & A16: Pengacakan soal/opsi deterministik per attempt; ujian baru wajib divalidasi server.
 * - D-37 & D-72: Prefetch dan cache lokal gambar ilustrasi soal (`attachmentRef` & `<img src>`).
 * - D-54 & D-64: Mendukung 4 tipe soal (PG, BS, JS, Esai) & konfirmasi resmi server vs varian menunggu (A10).
 */
class ExamTakingViewModel(application: Application) : AndroidViewModel(application) {

    private val db = (application as EdujiApp).database
    private val localAnswerDao = db.localAnswerDao()
    private val sessionDao = db.studentSessionDao()
    private val localSecurityEventDao = db.localSecurityEventDao()
    private val snapshotCache = ExamSnapshotCache(application)
    private val mediaCache = ExamMediaCache(application)
    private val api get() = ApiClient.getService()
    private val syncManager = ExamSyncManager(
        localAnswerDao = localAnswerDao,
        localSecurityEventDao = localSecurityEventDao,
        api = api
    )

    private val persistenceMutex = Mutex()
    private val securityEventMutex = Mutex()

    private val _uiState = MutableStateFlow(ExamTakingUiState())
    val uiState: StateFlow<ExamTakingUiState> = _uiState.asStateFlow()

    suspend fun loadQuestionBitmap(rawRef: String, forceRefresh: Boolean = false): Bitmap? {
        return mediaCache.loadBitmap(rawRef, forceRefresh)
    }

    /**
     * Membersihkan state in-memory saat tombol `Ganti Siswa ↩` ditekan pada perangkat bersama sekolah,
     * tanpa pernah menyentuh atau menghapus jawaban lokal di Room SQLite (D-13 / D-43).
     */
    fun resetForStudentSwitch() {
        _uiState.value = ExamTakingUiState()
    }

    private fun extractApiErrorMessage(response: Response<*>): String? {
        return runCatching {
            val rawErr = response.errorBody()?.string()?.trim()
            if (rawErr.isNullOrEmpty()) return@runCatching null
            val root = Json.parseToJsonElement(rawErr).jsonObject
            when (val msgEl = root["message"]) {
                is JsonPrimitive -> msgEl.content.takeIf { it.isNotBlank() }
                is JsonArray -> msgEl.firstOrNull()?.let { (it as? JsonPrimitive)?.content }?.takeIf { it.isNotBlank() }
                else -> null
            }
        }.getOrNull()
    }

    /**
     * Memuat detail paket ujian untuk layar petunjuk A06 (ExamInstructionsScreen).
     * Ujian baru wajib divalidasi server (D-31 / A16). Fallback ke cache lokal hanya diizinkan
     * apabila siswa ini memang sedang memiliki percobaan `IN_PROGRESS` di perangkat ini (D-43),
     * sedangkan bila akses kelas ditutup server (`ACCESS_CLOSED` / `COMPLETED`) saat masih ada
     * jawaban lokal, ditampilkan layar A13 agar jawaban tetap aman dan dapat dikirim (ANDROID_WIREFRAMES.md §A13 & §A15).
     */
    fun loadExamInstructions(examId: String) {
        viewModelScope.launch {
            _uiState.update { prev ->
                val isSameExam = prev.exam?.id == examId
                prev.copy(
                    isLoading = true,
                    errorMessage = null,
                    submissionError = null,
                    exam = if (isSameExam) prev.exam else null,
                    arrangedQuestions = if (isSameExam) prev.arrangedQuestions else emptyList(),
                    answersMap = if (isSameExam) prev.answersMap else emptyMap(),
                    isAccessClosedLocked = false,
                    isExamCompletedLocked = false,
                    isQuestionMapVisible = false,
                    isConfirmSubmitVisible = false,
                    isExitWarningVisible = false
                )
            }

            val session = withContext(Dispatchers.IO) { sessionDao.getActiveSession() }
            if (session == null) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        exam = null,
                        arrangedQuestions = emptyList(),
                        answersMap = emptyMap(),
                        errorMessage = "Sesi siswa tidak ditemukan. Silakan masuk kembali."
                    )
                }
                return@launch
            }

            if (_uiState.value.studentUid.isNotEmpty() && _uiState.value.studentUid != session.studentUid) {
                _uiState.update {
                    it.copy(
                        exam = null,
                        attemptId = null,
                        arrangedQuestions = emptyList(),
                        answersMap = emptyMap()
                    )
                }
            }

            val existingUnfinished = withContext(Dispatchers.IO) {
                snapshotCache.findLatestUnfinishedAttemptForExam(session.studentUid, examId)
            }
            val cachedSnapshot = withContext(Dispatchers.IO) {
                snapshotCache.getExamSnapshot(examId)
            }

            try {
                val bearer = session.sessionToken?.takeIf { it.isNotBlank() }?.let { "Bearer $it" } ?: ""
                val response = withContext(Dispatchers.IO) {
                    api.getExamById(examId = examId, bearerToken = bearer)
                }
                val remoteExam = response.body()?.data

                if (response.isSuccessful && remoteExam != null) {
                    val resolvedAttemptNumber = (
                        existingUnfinished?.attemptNumber ?: remoteExam.allowedAttemptNumber
                    ).coerceAtLeast(1)
                    val attemptId = ExamSheetArrangement.buildDeterministicAttemptId(
                        studentUid = session.studentUid,
                        examId = examId,
                        attemptNumber = resolvedAttemptNumber
                    )
                    val savedAnswers = withContext(Dispatchers.IO) {
                        localAnswerDao.getAnswersForAttempt(attemptId).associateBy { it.questionId }
                    }
                    withContext(Dispatchers.IO) {
                        snapshotCache.saveExamSnapshot(remoteExam)
                    }
                    viewModelScope.launch(Dispatchers.IO) {
                        mediaCache.prefetchExamMedia(remoteExam)
                    }

                    val arranged = ExamSheetArrangement.arrangeQuestions(remoteExam, attemptId)
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            isOnline = true,
                            errorMessage = null,
                            isAccessClosedLocked = false,
                            isExamCompletedLocked = false,
                            exam = remoteExam,
                            attemptId = attemptId,
                            attemptNumber = resolvedAttemptNumber,
                            studentUid = session.studentUid,
                            startedAt = existingUnfinished?.startedAt ?: it.startedAt,
                            studentName = session.fullName,
                            className = session.classGroupName,
                            arrangedQuestions = arranged,
                            answersMap = savedAnswers
                        )
                    }
                } else {
                    val serverMsg = response.body()?.message ?: extractApiErrorMessage(response)
                    val isOperationalClosed403 = response.code() == 403 &&
                        serverMsg?.contains("Hari ini ujian sudah ditutup", ignoreCase = true) == true
                    val isAccessClosed403 = response.code() == 403 &&
                        serverMsg?.contains("Akses ujian ditutup", ignoreCase = true) == true
                    val isCompleted403 = response.code() == 403 &&
                        serverMsg?.contains("Ujian sudah selesai", ignoreCase = true) == true
                    val isAlreadySubmitted403 = response.code() == 403 &&
                        serverMsg?.contains("sudah pernah mengirimkan", ignoreCase = true) == true

                    if (isAlreadySubmitted403 && existingUnfinished != null) {
                        // Server mengonfirmasi percobaan ini sudah pernah SUBMITTED -> tandai meta lokal selesai tanpa menimpa server (D-12/A15)
                        withContext(Dispatchers.IO) {
                            snapshotCache.saveAttemptMeta(
                                existingUnfinished.copy(
                                    pendingSubmitSync = false,
                                    isSubmitted = true
                                )
                            )
                            sessionDao.updateActiveAttempt(session.studentUid, null, null)
                        }
                    }

                    if (existingUnfinished != null && (isAccessClosed403 || isCompleted403)) {
                        // Layar A13 & A15: Akses kelas ditutup saat siswa punya pengerjaan lokal -> kunci soal baru, jamin jawaban aman & izinkan kirim!
                        val resolvedAttemptNumber = existingUnfinished.attemptNumber.coerceAtLeast(1)
                        val attemptId = existingUnfinished.attemptId
                        val savedAnswers = withContext(Dispatchers.IO) {
                            localAnswerDao.getAnswersForAttempt(attemptId).associateBy { it.questionId }
                        }
                        val fallbackExam = cachedSnapshot ?: ExamDetailDto(
                            id = examId,
                            title = existingUnfinished.examTitle.ifBlank { "Paket Ujian" },
                            subject = existingUnfinished.subjectName.ifBlank { "Ujian Sekolah" }
                        )
                        val arranged = ExamSheetArrangement.arrangeQuestions(fallbackExam, attemptId)
                        _uiState.update {
                            it.copy(
                                isLoading = false,
                                isOnline = true,
                                errorMessage = null,
                                isAccessClosedLocked = true,
                                isExamCompletedLocked = isCompleted403,
                                exam = fallbackExam,
                                attemptId = attemptId,
                                attemptNumber = resolvedAttemptNumber,
                                studentUid = session.studentUid,
                                startedAt = existingUnfinished.startedAt,
                                studentName = session.fullName,
                                className = session.classGroupName,
                                arrangedQuestions = arranged,
                                answersMap = savedAnswers
                            )
                        }
                    } else if (
                        cachedSnapshot != null &&
                        existingUnfinished != null &&
                        (isOperationalClosed403 || response.code() >= 500)
                    ) {
                        // D-43 & A14: Jam penguncian sesi harian / gangguan 5xx server tidak memutus percobaan yang sedang berlangsung
                        val resolvedAttemptNumber = existingUnfinished.attemptNumber.coerceAtLeast(1)
                        val attemptId = existingUnfinished.attemptId
                        val savedAnswers = withContext(Dispatchers.IO) {
                            localAnswerDao.getAnswersForAttempt(attemptId).associateBy { it.questionId }
                        }
                        val arranged = ExamSheetArrangement.arrangeQuestions(cachedSnapshot, attemptId)
                        _uiState.update {
                            it.copy(
                                isLoading = false,
                                isOnline = true,
                                errorMessage = null,
                                isAccessClosedLocked = false,
                                isExamCompletedLocked = false,
                                exam = cachedSnapshot,
                                attemptId = attemptId,
                                attemptNumber = resolvedAttemptNumber,
                                studentUid = session.studentUid,
                                startedAt = existingUnfinished.startedAt,
                                studentName = session.fullName,
                                className = session.classGroupName,
                                arrangedQuestions = arranged,
                                answersMap = savedAnswers
                            )
                        }
                    } else {
                        val errMsg = when (response.code()) {
                            403 -> serverMsg
                                ?: "Akses paket ujian untuk kelasmu belum dibuka, sudah ditutup oleh sekolah, atau percobaanmu sudah pernah dikirim."
                            401 -> "Sesi belajarmu telah berakhir. Silakan verifikasi identitas kembali."
                            else -> serverMsg ?: "Server sedang sibuk (Kode ${response.code()}). Coba lagi sebentar ya."
                        }
                        _uiState.update {
                            it.copy(
                                isLoading = false,
                                isOnline = true,
                                exam = null,
                                arrangedQuestions = emptyList(),
                                errorMessage = errMsg
                            )
                        }
                    }
                }
            } catch (_: Exception) {
                if (cachedSnapshot != null && existingUnfinished != null) {
                    // D-43: Siswa ini memang sedang mengerjakan ujian ini di perangkat ini -> izinkan lanjut offline
                    val resolvedAttemptNumber = existingUnfinished.attemptNumber.coerceAtLeast(1)
                    val attemptId = existingUnfinished.attemptId
                    val savedAnswers = withContext(Dispatchers.IO) {
                        localAnswerDao.getAnswersForAttempt(attemptId).associateBy { it.questionId }
                    }
                    val arranged = ExamSheetArrangement.arrangeQuestions(cachedSnapshot, attemptId)
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            isOnline = false,
                            errorMessage = null,
                            isAccessClosedLocked = false,
                            isExamCompletedLocked = false,
                            exam = cachedSnapshot,
                            attemptId = attemptId,
                            attemptNumber = resolvedAttemptNumber,
                            studentUid = session.studentUid,
                            startedAt = existingUnfinished.startedAt,
                            studentName = session.fullName,
                            className = session.classGroupName,
                            arrangedQuestions = arranged,
                            answersMap = savedAnswers
                        )
                    }
                } else {
                    // Layar A16 (D-31 / OQ-04): Mulai baru wajib ditolak bila server tak dapat memvalidasi
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            isOnline = false,
                            exam = null,
                            arrangedQuestions = emptyList(),
                            errorMessage = "Belum bisa memulai ujian.\nAplikasi belum bisa memeriksa ke server. Ujian baru belum bisa dimulai tanpa pemeriksaan itu. Kalau kamu sedang mengerjakan ujian, jawabanmu tetap aman."
                        )
                    }
                }
            }
        }
    }

    /**
     * Memulai atau memulihkan lembar pengerjaan soal A07 (ExamTakingScreen).
     * Menghidrasi snapshot lokal + tabel `local_answers` terlebih dahulu (< 10 ms) agar
     * pemulihan pasca Force Stop saat Wi-Fi mati berlangsung instan tanpa menunggu network timeout.
     */
    fun openOrResumeExamSheet(examId: String) {
        viewModelScope.launch {
            if (_uiState.value.exam?.id != examId) {
                _uiState.update {
                    it.copy(
                        isLoading = true,
                        errorMessage = null,
                        exam = null,
                        arrangedQuestions = emptyList(),
                        answersMap = emptyMap(),
                        isAccessClosedLocked = false,
                        isExamCompletedLocked = false
                    )
                }
            }

            val session = withContext(Dispatchers.IO) { sessionDao.getActiveSession() }
            if (session == null) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        exam = null,
                        arrangedQuestions = emptyList(),
                        answersMap = emptyMap(),
                        errorMessage = "Sesi siswa tidak ditemukan. Silakan masuk kembali."
                    )
                }
                return@launch
            }

            val existingUnfinished = withContext(Dispatchers.IO) {
                snapshotCache.findLatestUnfinishedAttemptForExam(session.studentUid, examId)
            }
            val currentExamInMemory = _uiState.value.exam?.takeIf {
                it.id == examId && _uiState.value.studentUid == session.studentUid
            }
            val cachedExam = currentExamInMemory ?: withContext(Dispatchers.IO) {
                snapshotCache.getExamSnapshot(examId)
            }

            val resolvedAttemptNumber = (
                existingUnfinished?.attemptNumber
                    ?: currentExamInMemory?.allowedAttemptNumber
                    ?: 1
            ).coerceAtLeast(1)

            val attemptId = existingUnfinished?.attemptId
                ?: ExamSheetArrangement.buildDeterministicAttemptId(
                    studentUid = session.studentUid,
                    examId = examId,
                    attemptNumber = resolvedAttemptNumber
                )

            // Catat sebagai ujian aktif di sesi lokal agar tahan Force Stop / Restart (Audit ST7-02)
            withContext(Dispatchers.IO) {
                sessionDao.updateActiveAttempt(
                    studentUid = session.studentUid,
                    attemptId = attemptId,
                    examId = examId
                )
            }

            val savedAnswers = withContext(Dispatchers.IO) {
                localAnswerDao.getAnswersForAttempt(attemptId).associateBy { it.questionId }
            }

            val existingMeta = existingUnfinished ?: withContext(Dispatchers.IO) {
                snapshotCache.getAttemptMeta(attemptId)
            }
            val nowIso = Instant.now().toString()
            val bearer = session.sessionToken?.takeIf { it.isNotBlank() }?.let { "Bearer $it" } ?: ""

            if (cachedExam != null) {
                val arranged = ExamSheetArrangement.arrangeQuestions(cachedExam, attemptId)
                val restoredIndex = (existingMeta?.lastQuestionIndex ?: 0)
                    .coerceIn(0, (arranged.size - 1).coerceAtLeast(0))
                val essayCnt = arranged.count { it.question.canonicalQuestionType == "ESSAY" }

                val updatedMeta = LocalAttemptMeta(
                    attemptId = attemptId,
                    examId = examId,
                    studentUid = session.studentUid,
                    attemptNumber = resolvedAttemptNumber,
                    examTitle = cachedExam.title,
                    subjectName = cachedExam.subject ?: "Ujian Sekolah",
                    className = session.classGroupName,
                    essayCount = essayCnt,
                    startedAt = existingMeta?.startedAt ?: nowIso,
                    lastQuestionIndex = restoredIndex,
                    pendingSubmitSync = existingMeta?.pendingSubmitSync ?: false,
                    isSubmitted = false
                )
                withContext(Dispatchers.IO) {
                    snapshotCache.saveExamSnapshot(cachedExam)
                    snapshotCache.saveAttemptMeta(updatedMeta)
                }
                val persistedSwitchCnt = withContext(Dispatchers.IO) {
                    localSecurityEventDao.countAppSwitchesForAttempt(attemptId)
                }
                viewModelScope.launch(Dispatchers.IO) {
                    mediaCache.prefetchExamMedia(cachedExam)
                }

                _uiState.update {
                    it.copy(
                        isLoading = false,
                        errorMessage = null,
                        exam = cachedExam,
                        attemptId = attemptId,
                        attemptNumber = resolvedAttemptNumber,
                        studentUid = session.studentUid,
                        startedAt = updatedMeta.startedAt,
                        studentName = session.fullName,
                        className = session.classGroupName,
                        arrangedQuestions = arranged,
                        currentQuestionIndex = restoredIndex,
                        answersMap = savedAnswers,
                        appSwitchCount = persistedSwitchCnt,
                        isQuestionMapVisible = false,
                        isConfirmSubmitVisible = false,
                        isExitWarningVisible = false
                    )
                }

                probeConnectivityAndAccessSilently(examId = examId, bearerToken = bearer)
                flushPendingSecurityEvents()
                return@launch
            }

            // Jika belum ada di cache lokal, tarik dari server
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val response = withContext(Dispatchers.IO) {
                    api.getExamById(examId = examId, bearerToken = bearer)
                }
                val remoteExam = response.body()?.data
                if (response.isSuccessful && remoteExam != null) {
                    val remoteAttemptNum = (
                        existingMeta?.attemptNumber ?: remoteExam.allowedAttemptNumber
                    ).coerceAtLeast(1)
                    val remoteAttemptId = ExamSheetArrangement.buildDeterministicAttemptId(
                        studentUid = session.studentUid,
                        examId = examId,
                        attemptNumber = remoteAttemptNum
                    )
                    val remoteSavedAnswers = withContext(Dispatchers.IO) {
                        localAnswerDao.getAnswersForAttempt(remoteAttemptId).associateBy { it.questionId }
                    }
                    val arranged = ExamSheetArrangement.arrangeQuestions(remoteExam, remoteAttemptId)
                    val restoredIndex = (existingMeta?.lastQuestionIndex ?: 0)
                        .coerceIn(0, (arranged.size - 1).coerceAtLeast(0))
                    val essayCnt = arranged.count { it.question.canonicalQuestionType == "ESSAY" }

                    val updatedMeta = LocalAttemptMeta(
                        attemptId = remoteAttemptId,
                        examId = examId,
                        studentUid = session.studentUid,
                        attemptNumber = remoteAttemptNum,
                        examTitle = remoteExam.title,
                        subjectName = remoteExam.subject ?: "Ujian Sekolah",
                        className = session.classGroupName,
                        essayCount = essayCnt,
                        startedAt = existingMeta?.startedAt ?: nowIso,
                        lastQuestionIndex = restoredIndex,
                        pendingSubmitSync = false,
                        isSubmitted = false
                    )
                    withContext(Dispatchers.IO) {
                        sessionDao.updateActiveAttempt(
                            studentUid = session.studentUid,
                            attemptId = remoteAttemptId,
                            examId = examId
                        )
                        snapshotCache.saveExamSnapshot(remoteExam)
                        snapshotCache.saveAttemptMeta(updatedMeta)
                    }
                    val remoteSwitchCnt = withContext(Dispatchers.IO) {
                        localSecurityEventDao.countAppSwitchesForAttempt(remoteAttemptId)
                    }
                    viewModelScope.launch(Dispatchers.IO) {
                        mediaCache.prefetchExamMedia(remoteExam)
                    }

                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            isOnline = true,
                            errorMessage = null,
                            isAccessClosedLocked = false,
                            isExamCompletedLocked = false,
                            exam = remoteExam,
                            attemptId = remoteAttemptId,
                            attemptNumber = remoteAttemptNum,
                            studentUid = session.studentUid,
                            startedAt = updatedMeta.startedAt,
                            studentName = session.fullName,
                            className = session.classGroupName,
                            arrangedQuestions = arranged,
                            currentQuestionIndex = restoredIndex,
                            answersMap = remoteSavedAnswers,
                            appSwitchCount = remoteSwitchCnt
                        )
                    }
                    flushPendingSecurityEvents()
                } else {
                    val serverMsg = response.body()?.message ?: extractApiErrorMessage(response)
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            errorMessage = serverMsg
                                ?: "Gagal memuat butir soal ujian (Kode ${response.code()})."
                        )
                    }
                }
            } catch (_: Exception) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        isOnline = false,
                        errorMessage = "Tidak ada sinyal jaringan dan data soal belum tersimpan di perangkat ini. Nyalakan Wi-Fi lalu tekan Coba Lagi."
                    )
                }
            }
        }
    }

    private fun probeConnectivityAndAccessSilently(examId: String, bearerToken: String) {
        viewModelScope.launch(Dispatchers.IO) {
            try {
                val response = api.getExamById(examId = examId, bearerToken = bearerToken)
                if (response.isSuccessful) {
                    _uiState.update {
                        if (it.exam?.id == examId) {
                            it.copy(
                                isOnline = true,
                                isAccessClosedLocked = false,
                                isExamCompletedLocked = false
                            )
                        } else {
                            it.copy(isOnline = true)
                        }
                    }
                } else {
                    val serverMsg = extractApiErrorMessage(response)
                    val isAccessClosed = response.code() == 403 &&
                        serverMsg?.contains("Akses ujian ditutup", ignoreCase = true) == true
                    val isCompleted = response.code() == 403 &&
                        serverMsg?.contains("Ujian sudah selesai", ignoreCase = true) == true

                    _uiState.update {
                        if (it.exam?.id == examId && (isAccessClosed || isCompleted)) {
                            it.copy(
                                isOnline = true,
                                isAccessClosedLocked = true,
                                isExamCompletedLocked = isCompleted
                            )
                        } else {
                            it.copy(isOnline = response.code() in 400..499)
                        }
                    }
                }
            } catch (_: Exception) {
                _uiState.update { it.copy(isOnline = false) }
            }
        }
    }

    /**
     * Memeriksa kembali sinyal server dan menyinkronkan jawaban tertunda saat siswa mengetuk `[Kirim Ulang Sekarang]`
     * pada Peta Soal A08 (ST7-04, API_DESIGN.md §3.3).
     */
    fun retrySyncNow() {
        if (_uiState.value.isCheckingSync) return
        viewModelScope.launch {
            _uiState.update { it.copy(isCheckingSync = true) }
            val state = _uiState.value
            val examId = state.exam?.id
            val attemptId = state.attemptId
            val session = withContext(Dispatchers.IO) { sessionDao.getActiveSession() }

            if (examId != null && attemptId != null && session != null) {
                val bearer = session.sessionToken?.takeIf { it.isNotBlank() }?.let { "Bearer $it" } ?: ""
                val devSessionId = session.deviceSessionId.ifBlank { UUID.randomUUID().toString() }

                val syncResult = syncManager.syncPendingBatch(
                    examId = examId,
                    attemptId = attemptId,
                    studentId = session.studentId,
                    attemptNumber = state.attemptNumber,
                    deviceSessionId = devSessionId,
                    bearerToken = bearer,
                    onStatusChange = { questionIds, status ->
                        _uiState.update { currentState ->
                            val updatedMap = currentState.answersMap.toMutableMap()
                            for (qid in questionIds) {
                                val existing = updatedMap[qid]
                                if (existing != null) {
                                    updatedMap[qid] = existing.copy(syncStatus = status)
                                }
                            }
                            currentState.copy(
                                answersMap = updatedMap,
                                isOnline = (status != LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED)
                            )
                        }
                    }
                )

                val isReachable = when (syncResult) {
                    is SyncResult.Success -> true
                    is SyncResult.Idle -> {
                        withContext(Dispatchers.IO) {
                            runCatching {
                                val resp = api.getSchoolProfile()
                                resp.isSuccessful || resp.code() in 400..499
                            }.getOrDefault(false)
                        }
                    }
                    is SyncResult.Offline -> false
                    is SyncResult.Error -> true
                }
                val currentExam = _uiState.value.exam
                if (isReachable && currentExam != null) {
                    viewModelScope.launch(Dispatchers.IO) {
                        mediaCache.prefetchExamMedia(currentExam)
                    }
                }
                _uiState.update {
                    it.copy(
                        isOnline = isReachable,
                        isCheckingSync = false
                    )
                }
            } else {
                _uiState.update { it.copy(isCheckingSync = false) }
            }
            flushPendingSecurityEvents()
        }
    }

    /**
     * Menyimpan pilihan opsi (PG / Benar-Salah) atau ketikan teks (JS / Esai) secara instan:
     * 1. Update state in-memory sinkron (< 0.1 ms, zero typing latency).
     * 2. Upsert berurutan ke Room SQLite `local_answers` dengan `syncStatus = LOCAL_ONLY` (< 5 ms).
     */
    fun saveAnswerForCurrentQuestion(newValue: String?) {
        val currentState = _uiState.value
        val arrangedQ = currentState.currentArrangedQuestion ?: return
        val examId = currentState.exam?.id ?: return
        val attemptId = currentState.attemptId ?: return

        saveAnswer(
            examId = examId,
            attemptId = attemptId,
            questionId = arrangedQ.question.id,
            canonicalQuestionType = arrangedQ.question.canonicalQuestionType,
            newValue = newValue
        )
    }

    fun saveAnswer(
        examId: String,
        attemptId: String,
        questionId: String,
        canonicalQuestionType: String,
        newValue: String?
    ) {
        val nowIso = Instant.now().toString()
        val normalizedToStore = newValue?.takeIf { it.isNotEmpty() }

        var entityToPersist: LocalAnswerEntity? = null

        _uiState.update { state ->
            val existing = state.answersMap[questionId]
            val resolvedStudentUid = existing?.studentUid?.ifBlank { state.studentUid } ?: state.studentUid
            val updatedEntity = LocalAnswerEntity(
                attemptId = attemptId,
                questionId = questionId,
                examId = examId,
                studentUid = resolvedStudentUid,
                questionType = canonicalQuestionType,
                answerValue = normalizedToStore,
                isDoubtful = existing?.isDoubtful ?: false,
                baseRevision = existing?.baseRevision ?: 1,
                localMutationSeq = (existing?.localMutationSeq ?: 0) + 1,
                clientRecordedAt = nowIso,
                syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY,
                lastSyncAttemptAt = existing?.lastSyncAttemptAt
            )
            entityToPersist = updatedEntity
            state.copy(
                answersMap = state.answersMap + (questionId to updatedEntity),
                submissionError = null
            )
        }

        val snapshotEntity = entityToPersist ?: return
        viewModelScope.launch(Dispatchers.IO) {
            persistenceMutex.withLock {
                val resolvedUid = snapshotEntity.studentUid.ifBlank {
                    sessionDao.getActiveSession()?.studentUid ?: ""
                }
                val finalEntity = if (resolvedUid != snapshotEntity.studentUid) {
                    snapshotEntity.copy(studentUid = resolvedUid)
                } else {
                    snapshotEntity
                }
                val latestInState = _uiState.value.answersMap[questionId]
                if (latestInState == null || finalEntity.localMutationSeq >= latestInState.localMutationSeq) {
                    localAnswerDao.upsertAnswer(finalEntity)
                }
                val meta = snapshotCache.getAttemptMeta(attemptId)
                if (meta != null && meta.pendingSubmitSync) {
                    snapshotCache.saveAttemptMeta(meta.copy(pendingSubmitSync = false))
                }
            }
            triggerDebouncedSync()
        }
    }

    /**
     * Toggle penanda "Ragu-ragu" (isDoubtful) pada soal aktif dan langsung menyimpannya ke Room SQLite,
     * baik ketika soal sudah dijawab maupun ketika soal masih kosong (Audit ST7-02 #2).
     */
    fun toggleDoubtfulCurrentQuestion() {
        val currentState = _uiState.value
        val arrangedQ = currentState.currentArrangedQuestion ?: return
        val examId = currentState.exam?.id ?: return
        val attemptId = currentState.attemptId ?: return
        val questionId = arrangedQ.question.id
        val nowIso = Instant.now().toString()

        var entityToPersist: LocalAnswerEntity? = null

        _uiState.update { state ->
            val existing = state.answersMap[questionId]
            val resolvedStudentUid = existing?.studentUid?.ifBlank { state.studentUid } ?: state.studentUid
            val newDoubtful = !(existing?.isDoubtful ?: false)
            val updatedEntity = LocalAnswerEntity(
                attemptId = attemptId,
                questionId = questionId,
                examId = examId,
                studentUid = resolvedStudentUid,
                questionType = arrangedQ.question.canonicalQuestionType,
                answerValue = existing?.answerValue,
                isDoubtful = newDoubtful,
                baseRevision = existing?.baseRevision ?: 1,
                localMutationSeq = (existing?.localMutationSeq ?: 0) + 1,
                clientRecordedAt = existing?.clientRecordedAt ?: nowIso,
                syncStatus = existing?.syncStatus ?: LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY,
                lastSyncAttemptAt = existing?.lastSyncAttemptAt
            )
            entityToPersist = updatedEntity
            state.copy(
                answersMap = state.answersMap + (questionId to updatedEntity)
            )
        }

        val snapshotEntity = entityToPersist ?: return
        viewModelScope.launch(Dispatchers.IO) {
            persistenceMutex.withLock {
                val resolvedUid = snapshotEntity.studentUid.ifBlank {
                    sessionDao.getActiveSession()?.studentUid ?: ""
                }
                localAnswerDao.upsertAnswer(
                    if (resolvedUid != snapshotEntity.studentUid) {
                        snapshotEntity.copy(studentUid = resolvedUid)
                    } else {
                        snapshotEntity
                    }
                )
            }
            triggerDebouncedSync()
        }
    }

    fun previousQuestion() {
        val prevIdx = (_uiState.value.currentQuestionIndex - 1).coerceAtLeast(0)
        jumpToQuestion(prevIdx)
    }

    fun nextOrPromptSubmit() {
        val state = _uiState.value
        if (state.currentQuestionIndex >= state.totalQuestions - 1) {
            _uiState.update {
                it.copy(
                    isConfirmSubmitVisible = true,
                    submissionError = null
                )
            }
        } else {
            jumpToQuestion(state.currentQuestionIndex + 1)
        }
    }

    fun jumpToQuestion(index: Int) {
        val state = _uiState.value
        if (state.arrangedQuestions.isEmpty()) return
        val safeIdx = index.coerceIn(0, state.arrangedQuestions.lastIndex)
        _uiState.update {
            it.copy(
                currentQuestionIndex = safeIdx,
                isQuestionMapVisible = false,
                isConfirmSubmitVisible = false
            )
        }
        persistCurrentQuestionIndex(safeIdx)
    }

    private fun persistCurrentQuestionIndex(index: Int) {
        val attemptId = _uiState.value.attemptId ?: return
        viewModelScope.launch(Dispatchers.IO) {
            val existing = snapshotCache.getAttemptMeta(attemptId) ?: return@launch
            snapshotCache.saveAttemptMeta(existing.copy(lastQuestionIndex = index))
        }
    }

    fun setQuestionMapVisible(visible: Boolean) {
        _uiState.update { it.copy(isQuestionMapVisible = visible) }
    }

    fun setConfirmSubmitVisible(visible: Boolean) {
        _uiState.update {
            it.copy(
                isConfirmSubmitVisible = visible,
                submissionError = if (!visible) null else it.submissionError
            )
        }
    }

    fun setExitWarningVisible(visible: Boolean) {
        _uiState.update { it.copy(isExitWarningVisible = visible) }
    }

    fun updateLockTaskOsState(osState: LockTaskOsState) {
        _uiState.update { it.copy(lockTaskOsState = osState) }
    }

    fun showPendingAppSwitchWarning(warningType: String? = null) {
        _uiState.update {
            it.copy(
                isAppSwitchWarningVisible = true,
                lastSecurityWarningType = warningType ?: it.lastSecurityWarningType
            )
        }
    }

    fun dismissAppSwitchWarning() {
        _uiState.update { it.copy(isAppSwitchWarningVisible = false) }
    }

    /**
     * Mencatat peristiwa keamanan Kiosk (`APP_SWITCHED`, `MULTI_WINDOW_DETECTED`, `KIOSK_UNPINNED`,
     * `EXAM_EXIT_CONFIRMED`) detik itu juga ke Room SQLite `local_security_events` agar tahan
     * terhadap kondisi offline maupun Force Stop, lalu mencoba mengirimkannya ke backend secara
     * idempoten tanpa mendiskualifikasi siswa (D-13, D-22, D-43, SECURITY_OFFLINE_DESIGN.md §5.1).
     */
    fun recordSecurityIncident(
        eventType: String,
        detail: String,
        showWarningImmediately: Boolean = false
    ) {
        val eventId = UUID.randomUUID().toString()
        val occurredAtIso = Instant.now().toString()
        val snapshotState = _uiState.value

        _uiState.update { current ->
            val incrementedSwitchCount = if (eventType == LocalSecurityEventEntity.TYPE_APP_SWITCHED) {
                current.appSwitchCount + 1
            } else {
                current.appSwitchCount
            }
            current.copy(
                appSwitchCount = incrementedSwitchCount,
                lastSecurityWarningType = eventType,
                isAppSwitchWarningVisible = if (showWarningImmediately) true else current.isAppSwitchWarningVisible
            )
        }

        viewModelScope.launch(Dispatchers.IO) {
            securityEventMutex.withLock {
                val session = sessionDao.getActiveSession() ?: return@withLock
                val resolvedExamId = snapshotState.exam?.id
                    ?: session.activeExamId
                    ?: return@withLock
                val resolvedAttemptNumber = snapshotState.attemptNumber.coerceAtLeast(1)
                val resolvedAttemptId = snapshotState.attemptId
                    ?: session.activeAttemptId
                    ?: ExamSheetArrangement.buildDeterministicAttemptId(
                        studentUid = session.studentUid,
                        examId = resolvedExamId,
                        attemptNumber = resolvedAttemptNumber
                    )

                val entity = LocalSecurityEventEntity(
                    eventId = eventId,
                    examId = resolvedExamId,
                    attemptId = resolvedAttemptId,
                    attemptNumber = resolvedAttemptNumber,
                    studentUid = session.studentUid,
                    studentId = session.studentId,
                    eventType = eventType,
                    detail = detail,
                    occurredAt = occurredAtIso,
                    syncStatus = LocalSecurityEventEntity.SYNC_STATUS_LOCAL_ONLY
                )
                localSecurityEventDao.insertSecurityEvent(entity)
            }
            flushPendingSecurityEvents()
        }
    }

    /**
     * Mengirimkan seluruh antrean `local_security_events` yang belum tersinkron ke endpoint
     * `POST /api/v1/exams/{id}/security-events` secara idempoten (aman diulang saat sinyal pulih).
     */
    fun flushPendingSecurityEvents() {
        viewModelScope.launch(Dispatchers.IO) {
            securityEventMutex.withLock {
                val session = sessionDao.getActiveSession() ?: return@withLock
                val rawToken = session.sessionToken?.takeIf { it.isNotBlank() } ?: return@withLock
                val bearer = "Bearer $rawToken"

                val pendingEvents = localSecurityEventDao.getPendingEventsForStudent(session.studentUid)
                if (pendingEvents.isEmpty()) return@withLock

                for (evt in pendingEvents) {
                    try {
                        val response = api.reportSecurityEvent(
                            examId = evt.examId,
                            bearerToken = bearer,
                            request = ReportSecurityEventRequest(
                                eventId = evt.eventId,
                                studentId = evt.studentId,
                                attemptNumber = evt.attemptNumber,
                                eventType = evt.eventType,
                                detail = evt.detail,
                                occurredAt = evt.occurredAt
                            )
                        )
                        if (response.isSuccessful) {
                            localSecurityEventDao.updateEventSyncStatus(
                                eventId = evt.eventId,
                                status = LocalSecurityEventEntity.SYNC_STATUS_SYNCED,
                                syncedAt = Instant.now().toString()
                            )
                        } else {
                            localSecurityEventDao.updateEventSyncStatus(
                                eventId = evt.eventId,
                                status = LocalSecurityEventEntity.SYNC_STATUS_SYNC_FAILED,
                                syncedAt = null
                            )
                            break
                        }
                    } catch (_: Exception) {
                        localSecurityEventDao.updateEventSyncStatus(
                            eventId = evt.eventId,
                            status = LocalSecurityEventEntity.SYNC_STATUS_SYNC_FAILED,
                            syncedAt = null
                        )
                        break
                    }
                }
            }
        }
    }

    /**
     * Keluar sementara ke Beranda Siswa setelah konfirmasi eksplisit instruksi Guru Pengawas
     * (DoD ST7-03 & D-13/D-43: jawaban lokal tidak pernah dihapus).
     */
    fun confirmProctorExitExam(onExited: () -> Unit) {
        recordSecurityIncident(
            eventType = LocalSecurityEventEntity.TYPE_EXAM_EXIT_CONFIRMED,
            detail = "Siswa keluar sementara dari layar pengerjaan ke Beranda Siswa atas konfirmasi instruksi Guru Pengawas.",
            showWarningImmediately = false
        )
        pauseAndExitExam(onExited = onExited)
    }

    /**
     * Keluar sementara dari layar pengerjaan ke Beranda Siswa tanpa menghapus jawaban lokal (D-13/D-43).
     */
    fun pauseAndExitExam(onExited: () -> Unit) {
        viewModelScope.launch {
            withContext(Dispatchers.IO) {
                persistenceMutex.withLock {
                    val session = sessionDao.getActiveSession()
                    if (session != null) {
                        sessionDao.updateActiveAttempt(
                            studentUid = session.studentUid,
                            attemptId = null,
                            examId = null
                        )
                    }
                }
            }
            _uiState.update { it.copy(isExitWarningVisible = false) }
            onExited()
        }
    }

    /**
     * Mengirimkan lembar jawaban resmi ke backend `POST /api/v1/exams/{id}/submit-attempt` (A09 -> A10).
     * - Sesuai Baseline §5.7: Tidak pernah mengklaim pengiriman berhasil sebelum HTTP 200 server diterima.
     * - Sesuai ANDROID_WIREFRAMES.md §A09 baris 332 & §A10 baris 351–360: Jika offline saat kirim,
     *   jawaban tetap aman di Room SQLite dan layar berpindah ke A10 Varian "Menunggu".
     */
    fun submitExamAttempt(
        examIdOverride: String? = null,
        onSubmitted: (SubmitAttemptResponse) -> Unit,
        onPendingOffline: () -> Unit = {}
    ) {
        val state = _uiState.value
        if (state.isSubmitting) return

        syncManager.cancelPendingDebounce()
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmitting = true, submissionError = null) }

            val session = withContext(Dispatchers.IO) { sessionDao.getActiveSession() }
            if (session == null) {
                _uiState.update {
                    it.copy(
                        isSubmitting = false,
                        submissionError = "Sesi siswa tidak ditemukan. Jawabanmu tetap aman di perangkat ini."
                    )
                }
                return@launch
            }

            val targetExamId = examIdOverride ?: state.exam?.id
            if (targetExamId.isNullOrBlank()) {
                _uiState.update {
                    it.copy(
                        isSubmitting = false,
                        submissionError = "Identitas paket ujian tidak ditemukan."
                    )
                }
                return@launch
            }

            val meta = withContext(Dispatchers.IO) {
                snapshotCache.findLatestUnfinishedAttemptForExam(session.studentUid, targetExamId)
            }
            val targetAttemptNumber = (
                meta?.attemptNumber ?: state.attemptNumber
            ).coerceAtLeast(1)
            val targetAttemptId = meta?.attemptId
                ?: state.attemptId?.takeIf { state.exam?.id == targetExamId }
                ?: ExamSheetArrangement.buildDeterministicAttemptId(
                    studentUid = session.studentUid,
                    examId = targetExamId,
                    attemptNumber = targetAttemptNumber
                )

            val persistedAnswers = withContext(Dispatchers.IO) {
                persistenceMutex.withLock {
                    localAnswerDao.getAnswersForAttempt(targetAttemptId)
                }
            }

            val nowIso = Instant.now().toString()
            val answerItems = persistedAnswers
                .filter { !it.answerValue.isNullOrBlank() }
                .map { ans ->
                    AnswerItemDto(
                        questionId = ans.questionId,
                        answerValue = ans.answerValue,
                        clientRecordedAt = ans.clientRecordedAt
                    )
                }

            val requestBody = SubmitAttemptRequest(
                studentId = session.studentId,
                classGroupId = session.classGroupId,
                attemptNumber = targetAttemptNumber,
                startedAt = meta?.startedAt ?: state.startedAt ?: nowIso,
                submittedAt = nowIso,
                answers = answerItems
            )

            try {
                val bearer = session.sessionToken?.takeIf { it.isNotBlank() }?.let { "Bearer $it" } ?: ""
                val response = withContext(Dispatchers.IO) {
                    api.submitAttempt(
                        examId = targetExamId,
                        bearerToken = bearer,
                        request = requestBody
                    )
                }
                val submitData = response.body()?.data

                if (response.isSuccessful && submitData != null) {
                    val syncedAt = Instant.now().toString()
                    withContext(Dispatchers.IO) {
                        val allIds = persistedAnswers.map { it.questionId }
                        if (allIds.isNotEmpty()) {
                            localAnswerDao.updateSyncStatus(
                                attemptId = targetAttemptId,
                                questionIds = allIds,
                                status = LocalAnswerEntity.SYNC_STATUS_SYNCED,
                                syncTime = syncedAt
                            )
                        }
                        val existingMeta = snapshotCache.getAttemptMeta(targetAttemptId)
                        if (existingMeta != null) {
                            snapshotCache.saveAttemptMeta(
                                existingMeta.copy(
                                    pendingSubmitSync = false,
                                    isSubmitted = true
                                )
                            )
                        }
                        sessionDao.updateActiveAttempt(
                            studentUid = session.studentUid,
                            attemptId = null,
                            examId = null
                        )
                    }

                    flushPendingSecurityEvents()

                    _uiState.update { stateAfter ->
                        val syncedMap = stateAfter.answersMap.mapValues { (_, entity) ->
                            entity.copy(
                                syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNCED,
                                lastSyncAttemptAt = syncedAt
                            )
                        }
                        stateAfter.copy(
                            isSubmitting = false,
                            isOnline = true,
                            isConfirmSubmitVisible = false,
                            isAccessClosedLocked = false,
                            isExamCompletedLocked = false,
                            submissionError = null,
                            answersMap = syncedMap
                        )
                    }

                    onSubmitted(submitData)
                } else {
                    val serverErr = extractApiErrorMessage(response)
                    val msg = when (response.code()) {
                        401 -> "Token sesi siswa kedaluwarsa. Jawabanmu tetap aman di perangkat ini; hubungi Bapak/Ibu Guru."
                        else -> serverErr ?: "Belum berhasil terkirim (Kode ${response.code()}). Jawabanmu aman."
                    }
                    _uiState.update {
                        it.copy(
                            isSubmitting = false,
                            submissionError = msg
                        )
                    }
                }
            } catch (_: Exception) {
                // Offline saat kirim -> tandai SYNC_FAILED + pendingSubmitSync = true & arahkan ke A10 Varian Menunggu
                val failedAt = Instant.now().toString()
                withContext(Dispatchers.IO) {
                    val pendingIds = persistedAnswers
                        .filter { it.syncStatus != LocalAnswerEntity.SYNC_STATUS_SYNCED }
                        .map { it.questionId }
                    if (pendingIds.isNotEmpty()) {
                        localAnswerDao.updateSyncStatus(
                            attemptId = targetAttemptId,
                            questionIds = pendingIds,
                            status = LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED,
                            syncTime = failedAt
                        )
                    }
                    val existingMeta = snapshotCache.getAttemptMeta(targetAttemptId)
                    if (existingMeta != null) {
                        snapshotCache.saveAttemptMeta(
                            existingMeta.copy(
                                pendingSubmitSync = true,
                                isSubmitted = false
                            )
                        )
                    }
                    sessionDao.updateActiveAttempt(
                        studentUid = session.studentUid,
                        attemptId = null,
                        examId = null
                    )
                }
                _uiState.update { stateAfter ->
                    val updatedMap = stateAfter.answersMap.mapValues { (_, entity) ->
                        if (entity.syncStatus != LocalAnswerEntity.SYNC_STATUS_SYNCED) {
                            entity.copy(
                                syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED,
                                lastSyncAttemptAt = failedAt
                            )
                        } else {
                            entity
                        }
                    }
                    stateAfter.copy(
                        isSubmitting = false,
                        isOnline = false,
                        isConfirmSubmitVisible = false,
                        answersMap = updatedMap,
                        submissionError = "Belum ada sinyal. Jawabanmu aman di perangkat ini. Pengiriman akan dicoba lagi otomatis."
                    )
                }
                onPendingOffline()
            }
        }
    }

    private fun triggerDebouncedSync() {
        val state = _uiState.value
        val examId = state.exam?.id ?: return
        val attemptId = state.attemptId ?: return
        if (state.studentUid.isBlank()) return
        val attemptNumber = state.attemptNumber

        viewModelScope.launch(Dispatchers.IO) {
            val session = sessionDao.getActiveSession() ?: return@launch
            val deviceSessionId = session.deviceSessionId.ifBlank { UUID.randomUUID().toString() }
            val token = session.sessionToken?.takeIf { it.isNotBlank() } ?: return@launch
            val bearer = "Bearer $token"
            val studentId = session.studentId

            syncManager.scheduleDebouncedSync(
                scope = viewModelScope,
                examId = examId,
                attemptId = attemptId,
                studentId = studentId,
                attemptNumber = attemptNumber,
                deviceSessionId = deviceSessionId,
                bearerToken = bearer,
                onStatusChange = { questionIds, status ->
                    _uiState.update { currentState ->
                        val updatedMap = currentState.answersMap.toMutableMap()
                        for (qid in questionIds) {
                            val existing = updatedMap[qid]
                            if (existing != null) {
                                updatedMap[qid] = existing.copy(syncStatus = status)
                            }
                        }
                        currentState.copy(
                            answersMap = updatedMap,
                            isOnline = (status != LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED)
                        )
                    }
                }
            )
        }
    }

    override fun onCleared() {
        super.onCleared()
        syncManager.cancelPendingDebounce()
    }
}
