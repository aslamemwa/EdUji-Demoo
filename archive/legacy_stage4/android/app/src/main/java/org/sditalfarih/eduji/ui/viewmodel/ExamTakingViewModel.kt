package org.sditalfarih.eduji.ui.viewmodel

import android.app.Activity
import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import org.sditalfarih.eduji.core.database.entity.LocalAnswerEntity
import org.sditalfarih.eduji.core.database.entity.LocalOptionEntity
import org.sditalfarih.eduji.core.database.entity.LocalQuestionEntity
import org.sditalfarih.eduji.core.model.SubmitResponseData
import org.sditalfarih.eduji.core.security.KioskManager
import org.sditalfarih.eduji.data.repository.AnswerSyncRepository
import org.sditalfarih.eduji.data.repository.ExamRepository
import org.sditalfarih.eduji.data.repository.SessionConflictException
import org.sditalfarih.eduji.data.repository.StudentRepository
import java.util.UUID

data class ExamTakingUiState(
    val isLoading: Boolean = false,
    val attemptId: String? = null,
    val examId: String? = null,
    val examTitle: String = "Ujian CBT",
    val questions: List<LocalQuestionEntity> = emptyList(),
    val currentQuestionIndex: Int = 0,
    val optionsByQuestion: Map<String, List<LocalOptionEntity>> = emptyMap(),
    val answersByQuestion: Map<String, LocalAnswerEntity> = emptyMap(),
    val mediaFilePathByRef: Map<String, String> = emptyMap(),
    val overallSyncStatus: String = "SYNCED", // SYNCED, SYNCING, LOCAL_ONLY, CONFLICT
    val isSessionConflict: Boolean = false,
    val isSubmitSuccess: Boolean = false,
    val submitReceipt: SubmitResponseData? = null,
    val errorMessage: String? = null,
    val showSubmitConfirmDialog: Boolean = false
)

class ExamTakingViewModel(
    private val examRepository: ExamRepository,
    private val answerSyncRepository: AnswerSyncRepository,
    private val studentRepository: StudentRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(ExamTakingUiState())
    val uiState: StateFlow<ExamTakingUiState> = _uiState.asStateFlow()

    private var deviceSessionId: String = UUID.randomUUID().toString()
    private var identityToken: String = ""
    private var attemptToken: String = ""
    private var autosaveDebounceJob: Job? = null
    private var answersObserveJob: Job? = null

    fun startExam(examId: String, title: String, context: Context, activity: Activity) {
        viewModelScope.launch {
            val session = studentRepository.getActiveSession()
            if (session == null) {
                _uiState.value = _uiState.value.copy(errorMessage = "Sesi siswa tidak ditemukan.")
                return@launch
            }
            identityToken = session.identityToken

            _uiState.value = _uiState.value.copy(isLoading = true, examId = examId, examTitle = title)

            val result = examRepository.startAttempt(
                examId = examId,
                identityToken = identityToken,
                deviceSessionId = deviceSessionId,
                context = context
            )

            result.onSuccess { data ->
                val attemptId = data.attemptId
                attemptToken = data.attemptToken
                _uiState.value = _uiState.value.copy(
                    attemptId = attemptId,
                    isLoading = false
                )

                // Aktifkan Kiosk Lockdown
                KioskManager.enterKioskMode(activity)

                // Muat opsi dan media
                loadQuestionsAndOptions(examId, attemptId)
            }.onFailure { err ->
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = err.message
                )
            }
        }
    }

    fun resumeExam(
        examId: String,
        attemptId: String,
        title: String,
        context: Context,
        activity: Activity
    ) {
        viewModelScope.launch {
            val session = studentRepository.getActiveSession()
            if (session == null) {
                _uiState.value = _uiState.value.copy(errorMessage = "Sesi siswa tidak ditemukan.")
                return@launch
            }
            identityToken = session.identityToken

            _uiState.value = _uiState.value.copy(
                isLoading = true,
                examId = examId,
                attemptId = attemptId,
                examTitle = title
            )

            val result = examRepository.resumeAttempt(
                attemptId = attemptId,
                examId = examId,
                identityToken = identityToken,
                deviceSessionId = deviceSessionId,
                context = context
            )

            result.onSuccess { data ->
                val confirmedAttemptId = data.attemptId
                attemptToken = data.attemptToken
                _uiState.value = _uiState.value.copy(
                    attemptId = confirmedAttemptId,
                    isLoading = false
                )
                KioskManager.enterKioskMode(activity)
                // Pulihkan jawaban yang sudah tercatat di server
                answerSyncRepository.restoreAnswersFromResume(confirmedAttemptId, data.questions)
                // Muat paket soal menggunakan examId sesungguhnya
                loadQuestionsAndOptions(examId, confirmedAttemptId)
            }.onFailure { err ->
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = err.message
                )
            }
        }
    }

    private fun loadQuestionsAndOptions(examId: String, attemptId: String) {
        viewModelScope.launch {
            examRepository.getQuestionsForExam(examId).collectLatest { qList ->
                val optMap = mutableMapOf<String, List<LocalOptionEntity>>()
                val mediaMap = mutableMapOf<String, String>()

                for (q in qList) {
                    val opts = examRepository.getOptionsForQuestion(q.questionId)
                    optMap[q.questionId] = opts

                    if (q.attachmentRef != null) {
                        val media = examRepository.getMediaByRef(q.attachmentRef)
                        if (media != null && media.isVerified) {
                            mediaMap[q.attachmentRef] = media.localFilePath
                        }
                    }
                }

                _uiState.value = _uiState.value.copy(
                    questions = qList,
                    optionsByQuestion = optMap,
                    mediaFilePathByRef = mediaMap
                )
            }
        }

        observeAnswers(attemptId)
    }

    private fun observeAnswers(attemptId: String) {
        answersObserveJob?.cancel()
        answersObserveJob = viewModelScope.launch {
            answerSyncRepository.getAnswersFlow(attemptId).collectLatest { answers ->
                val map = answers.associateBy { it.questionId }
                val hasConflict = answers.any { it.syncStatus == "CONFLICT" }
                val hasSyncFailed = answers.any { it.syncStatus == "SYNC_FAILED" }
                val hasSyncing = answers.any { it.syncStatus == "SYNCING" }
                val hasLocalOnly = answers.any { it.syncStatus == "LOCAL_ONLY" }

                val overall = when {
                    hasConflict -> "CONFLICT"
                    hasSyncFailed -> "SYNC_FAILED"
                    hasSyncing -> "SYNCING"
                    hasLocalOnly -> "LOCAL_ONLY"
                    else -> "SYNCED"
                }

                _uiState.value = _uiState.value.copy(
                    answersByQuestion = map,
                    overallSyncStatus = overall
                )
            }
        }
    }

    fun selectOption(questionId: String, optionLabel: String) {
        val attemptId = _uiState.value.attemptId ?: return
        viewModelScope.launch {
            answerSyncRepository.saveAnswerLocally(
                questionId = questionId,
                attemptId = attemptId,
                answerValue = optionLabel
            )
            triggerSync()
        }
    }

    fun onTextAnswerChanged(questionId: String, text: String) {
        val attemptId = _uiState.value.attemptId ?: return
        viewModelScope.launch {
            answerSyncRepository.saveAnswerLocally(
                questionId = questionId,
                attemptId = attemptId,
                answerValue = text
            )

            // Debounce 3 detik untuk autosave isian/esai
            autosaveDebounceJob?.cancel()
            autosaveDebounceJob = viewModelScope.launch {
                delay(3000)
                triggerSync()
            }
        }
    }

    fun toggleDoubtful(questionId: String) {
        val attemptId = _uiState.value.attemptId ?: return
        val currentDoubtful = _uiState.value.answersByQuestion[questionId]?.isDoubtful ?: false
        viewModelScope.launch {
            answerSyncRepository.toggleDoubtful(
                questionId = questionId,
                attemptId = attemptId,
                isDoubtful = !currentDoubtful
            )
        }
    }

    fun nextQuestion() {
        autosaveDebounceJob?.cancel()
        triggerSync()
        val curr = _uiState.value.currentQuestionIndex
        if (curr < _uiState.value.questions.size - 1) {
            _uiState.value = _uiState.value.copy(currentQuestionIndex = curr + 1)
        }
    }

    fun previousQuestion() {
        autosaveDebounceJob?.cancel()
        triggerSync()
        val curr = _uiState.value.currentQuestionIndex
        if (curr > 0) {
            _uiState.value = _uiState.value.copy(currentQuestionIndex = curr - 1)
        }
    }

    fun goToQuestion(index: Int) {
        autosaveDebounceJob?.cancel()
        triggerSync()
        if (index in 0 until _uiState.value.questions.size) {
            _uiState.value = _uiState.value.copy(currentQuestionIndex = index)
        }
    }

    fun promptSubmitConfirmation() {
        _uiState.value = _uiState.value.copy(showSubmitConfirmDialog = true)
    }

    fun dismissSubmitConfirmation() {
        _uiState.value = _uiState.value.copy(showSubmitConfirmDialog = false)
    }

    fun submitExam(activity: Activity) {
        val attemptId = _uiState.value.attemptId ?: return
        _uiState.value = _uiState.value.copy(isLoading = true, showSubmitConfirmDialog = false, errorMessage = null)

        viewModelScope.launch {
            if (attemptToken.isBlank()) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = "Token pengerjaan tidak sah. Silakan muat ulang ujian."
                )
                return@launch
            }

            // 1. Sinkronkan sisa jawaban lokal sebelum pengumpulan (Submit Guard)
            val syncResult = answerSyncRepository.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
            if (syncResult.isFailure) {
                val err = syncResult.exceptionOrNull()
                if (err is SessionConflictException) {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        isSessionConflict = true
                    )
                } else {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        errorMessage = "Pengumpulan lembar jawaban dibatalkan: Gagal menyinkronkan jawaban ke server (${err?.message}). Periksa jaringan lalu coba lagi."
                    )
                }
                // Hentikan pengumpulan jika autosave pra-submit gagal agar jawaban lokal tidak hilang/rusak
                return@launch
            }

            // 2. Periksa apakah masih ada jawaban yang berselisih (CONFLICT)
            val unsynced = answerSyncRepository.getUnsyncedAnswers(attemptId)
            if (unsynced.any { it.syncStatus == "CONFLICT" }) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = "Terdapat konflik pada jawaban pengerjaan. Silakan periksa kembali jawabanmu sebelum mengumpulkan."
                )
                return@launch
            }

            // 3. Kirim pengumpulan akhir ujian dengan menyertakan sisa jawaban jika ada
            val result = answerSyncRepository.submitAttempt(
                attemptId = attemptId,
                attemptToken = attemptToken,
                deviceSessionId = deviceSessionId,
                fallbackAnswers = unsynced
            )

            result.onSuccess { receipt ->
                // Lepaskan Kiosk Lockdown saat pengumpulan selesai
                KioskManager.exitKioskMode(activity)

                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isSubmitSuccess = true,
                    submitReceipt = receipt
                )
            }.onFailure { err ->
                if (err is SessionConflictException) {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        isSessionConflict = true
                    )
                } else {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        errorMessage = err.message ?: "Gagal mengumpulkan lembar jawaban."
                    )
                }
            }
        }
    }

    private fun triggerSync() {
        val attemptId = _uiState.value.attemptId ?: return
        if (attemptToken.isBlank()) return

        viewModelScope.launch {
            val result = answerSyncRepository.syncDirtyAnswers(
                attemptId = attemptId,
                attemptToken = attemptToken,
                deviceSessionId = deviceSessionId
            )
            result.onFailure { err ->
                if (err is SessionConflictException) {
                    _uiState.value = _uiState.value.copy(isSessionConflict = true)
                }
            }
        }
    }
}
