package com.eduji.cbt.data.sync

import com.eduji.cbt.data.local.dao.LocalAnswerDao
import com.eduji.cbt.data.local.dao.LocalSecurityEventDao
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.remote.EdujiApiService
import com.eduji.cbt.data.remote.dto.AutosaveBatchRequest
import com.eduji.cbt.data.remote.dto.AutosaveBatchResponse
import com.eduji.cbt.data.remote.dto.AutosaveItemDto
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.time.Instant
import java.util.UUID
import kotlin.random.Random

/**
 * Hasil dari satu putaran eksekusi autosave batch.
 */
sealed class SyncResult {
    data class Success(val syncedCount: Int, val serverRecordedAt: String) : SyncResult()
    data class Offline(val message: String, val pendingCount: Int) : SyncResult()
    data class Error(val message: String, val code: Int? = null) : SyncResult()
    object Idle : SyncResult()
}

/**
 * Engine sinkronisasi batch offline-first (ST7-04).
 *
 * Mengimplementasikan:
 * - D-13 & D-43: Anti-Wipe & Zero Typing Latency. Jawaban selalu tersimpan di SQLite Room sebelum disinkronkan.
 * - SECURITY_OFFLINE_DESIGN.md §3.3: Jittered debounce (2-3 detik + jitter 500-1500 ms) agar 300 siswa
 *   tidak membebani router Wi-Fi sekolah serentak.
 * - API_DESIGN.md §3.3: Header `Idempotency-Key` (<UUID>), payload efisien (< 5 KB per batch),
 *   dan resolusi server-authoritative revision.
 */
class ExamSyncManager(
    private val localAnswerDao: LocalAnswerDao,
    private val localSecurityEventDao: LocalSecurityEventDao? = null,
    private val api: EdujiApiService,
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO,
    private val baseDebounceMs: Long = 2000L,
    private val jitterRangeMs: LongRange = 500L..1500L
) {
    private val syncMutex = Mutex()
    private var debounceJob: Job? = null

    private val _syncEvents = MutableSharedFlow<SyncResult>(extraBufferCapacity = 16)
    val syncEvents: SharedFlow<SyncResult> = _syncEvents.asSharedFlow()

    /**
     * Meminta sinkronisasi dengan jeda debounce dan variasi jitter acak.
     * Jika ada modifikasi baru sebelum timer berakhir, timer di-reset secara transparan.
     */
    fun scheduleDebouncedSync(
        scope: CoroutineScope,
        examId: String,
        attemptId: String,
        studentId: String,
        attemptNumber: Int,
        deviceSessionId: String,
        bearerToken: String,
        onStatusChange: ((questionIds: List<String>, status: String) -> Unit)? = null
    ) {
        debounceJob?.cancel()
        val jitterMs = if (jitterRangeMs.first < jitterRangeMs.last) {
            Random.nextLong(jitterRangeMs.first, jitterRangeMs.last)
        } else {
            jitterRangeMs.first
        }
        val totalDelayMs = baseDebounceMs + jitterMs

        debounceJob = scope.launch(ioDispatcher) {
            try {
                delay(totalDelayMs)
                syncPendingBatch(
                    examId = examId,
                    attemptId = attemptId,
                    studentId = studentId,
                    attemptNumber = attemptNumber,
                    deviceSessionId = deviceSessionId,
                    bearerToken = bearerToken,
                    onStatusChange = onStatusChange
                )
            } catch (_: CancellationException) {
                // Di-reset oleh ketikan baru siswa, abaikan pembatalan
            }
        }
    }

    /**
     * Mengeksekusi sinkronisasi batch tertunda secara langsung (mis. tombol Kirim Ulang Sekarang).
     */
    suspend fun syncPendingBatch(
        examId: String,
        attemptId: String,
        studentId: String,
        attemptNumber: Int,
        deviceSessionId: String,
        bearerToken: String,
        onStatusChange: ((questionIds: List<String>, status: String) -> Unit)? = null
    ): SyncResult = withContext(ioDispatcher) {
        syncMutex.withLock {
            val pendingAnswers = localAnswerDao.getPendingSyncAnswers(attemptId)
            if (pendingAnswers.isEmpty()) {
                _syncEvents.tryEmit(SyncResult.Idle)
                return@withContext SyncResult.Idle
            }

            val questionIds = pendingAnswers.map { it.questionId }
            val nowIso = Instant.now().toString()

            // 1. Tandai sementara di in-memory UI sebagai SYNCING
            onStatusChange?.invoke(questionIds, LocalAnswerEntity.SYNC_STATUS_SYNCING)

            // 2. Kemas payload batch (< 5 KB)
            val answerDtos = pendingAnswers.map { entity ->
                AutosaveItemDto(
                    questionId = entity.questionId,
                    answerValue = entity.answerValue,
                    baseRevision = entity.baseRevision,
                    localMutationSeq = entity.localMutationSeq,
                    clientRecordedAt = entity.clientRecordedAt
                )
            }

            val request = AutosaveBatchRequest(
                deviceSessionId = deviceSessionId,
                studentId = studentId,
                attemptNumber = attemptNumber,
                answers = answerDtos
            )

            val idempotencyKey = UUID.randomUUID().toString()

            try {
                val response = api.autosaveBatch(
                    examId = examId,
                    bearerToken = bearerToken,
                    idempotencyKey = idempotencyKey,
                    request = request
                )

                if (response.isSuccessful && response.body()?.data?.success == true) {
                    val respData = response.body()!!.data!!
                    val serverRecordedAt = respData.serverRecordedAt ?: nowIso
                    val revMap = respData.updatedRevisions.associateBy { it.questionId }
                    val syncedQuestionIds = mutableListOf<String>()

                    // Update Room SQLite status secara granular berbasis localMutationSeq
                    for (batchItem in pendingAnswers) {
                        val qid = batchItem.questionId
                        val currentInDb = localAnswerDao.getAnswer(attemptId, qid) ?: continue
                        val newRev = revMap[qid]?.newRevision ?: (batchItem.baseRevision + 1)

                        if (currentInDb.localMutationSeq <= batchItem.localMutationSeq) {
                            // Tidak ada ketikan baru saat transmisi jaringan -> tandai SYNCED
                            localAnswerDao.upsertAnswer(
                                currentInDb.copy(
                                    baseRevision = newRev,
                                    syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNCED,
                                    lastSyncAttemptAt = serverRecordedAt
                                )
                            )
                            syncedQuestionIds.add(qid)
                        } else {
                            // Siswa telah mengetik mutasi baru saat pengiriman -> perbarui baseRevision saja, status tetap LOCAL_ONLY
                            localAnswerDao.upsertAnswer(
                                currentInDb.copy(
                                    baseRevision = newRev,
                                    lastSyncAttemptAt = serverRecordedAt
                                )
                            )
                        }
                    }

                    if (syncedQuestionIds.isNotEmpty()) {
                        onStatusChange?.invoke(syncedQuestionIds, LocalAnswerEntity.SYNC_STATUS_SYNCED)
                    }

                    val result = SyncResult.Success(respData.syncedCount, serverRecordedAt)
                    _syncEvents.tryEmit(result)
                    return@withContext result
                } else {
                    val code = response.code()
                    val errMsg = response.errorBody()?.string() ?: "Autosave gagal (Kode $code)"
                    val failedQuestionIds = mutableListOf<String>()

                    // HTTP Error (mis. 403, 500): Jangan hapus jawaban! Tandai SYNC_FAILED jika belum ada ketikan baru
                    for (batchItem in pendingAnswers) {
                        val qid = batchItem.questionId
                        val currentInDb = localAnswerDao.getAnswer(attemptId, qid) ?: continue
                        if (currentInDb.localMutationSeq <= batchItem.localMutationSeq) {
                            localAnswerDao.upsertAnswer(
                                currentInDb.copy(
                                    syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED,
                                    lastSyncAttemptAt = nowIso
                                )
                            )
                            failedQuestionIds.add(qid)
                        }
                    }

                    if (failedQuestionIds.isNotEmpty()) {
                        onStatusChange?.invoke(failedQuestionIds, LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED)
                    }

                    val result = SyncResult.Error(errMsg, code)
                    _syncEvents.tryEmit(result)
                    return@withContext result
                }
            } catch (netEx: Exception) {
                // Jaringan putus / timeout / RTO:
                // Anti-Wipe (D-13 / D-43): Jawaban lokal di Room SQLite 100% UTUH!
                val failedQuestionIds = mutableListOf<String>()
                for (batchItem in pendingAnswers) {
                    val qid = batchItem.questionId
                    val currentInDb = localAnswerDao.getAnswer(attemptId, qid) ?: continue
                    if (currentInDb.localMutationSeq <= batchItem.localMutationSeq) {
                        localAnswerDao.upsertAnswer(
                            currentInDb.copy(
                                syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED,
                                lastSyncAttemptAt = nowIso
                            )
                        )
                        failedQuestionIds.add(qid)
                    }
                }

                if (failedQuestionIds.isNotEmpty()) {
                    onStatusChange?.invoke(failedQuestionIds, LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED)
                }

                val result = SyncResult.Offline(
                    message = "Jaringan tidak tersedia. Jawaban tetap tersimpan aman di perangkat ini.",
                    pendingCount = pendingAnswers.size
                )
                _syncEvents.tryEmit(result)
                return@withContext result
            }
        }
    }

    /**
     * Membatalkan job debounce yang sedang berjalan (mis. saat layar ditutup atau submit).
     */
    fun cancelPendingDebounce() {
        debounceJob?.cancel()
        debounceJob = null
    }
}
