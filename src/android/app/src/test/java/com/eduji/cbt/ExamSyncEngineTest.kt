package com.eduji.cbt

import com.eduji.cbt.data.local.dao.LocalAnswerDao
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.remote.EdujiApiService
import com.eduji.cbt.data.remote.dto.ApiResponse
import com.eduji.cbt.data.remote.dto.AutosaveBatchRequest
import com.eduji.cbt.data.remote.dto.AutosaveBatchResponse
import com.eduji.cbt.data.remote.dto.AutosaveItemDto
import com.eduji.cbt.data.remote.dto.AutosaveUpdatedRevisionDto
import com.eduji.cbt.data.remote.dto.ClassGroupDto
import com.eduji.cbt.data.remote.dto.ExamDetailDto
import com.eduji.cbt.data.remote.dto.ExamListItemDto
import com.eduji.cbt.data.remote.dto.ReportSecurityEventRequest
import com.eduji.cbt.data.remote.dto.ReportSecurityEventResponse
import com.eduji.cbt.data.remote.dto.RosterResponseData
import com.eduji.cbt.data.remote.dto.SchoolProfileDto
import com.eduji.cbt.data.remote.dto.StudentProfileDto
import com.eduji.cbt.data.remote.dto.SubmitAttemptRequest
import com.eduji.cbt.data.remote.dto.SubmitAttemptResponse
import com.eduji.cbt.data.remote.dto.VerifyIdentityData
import com.eduji.cbt.data.remote.dto.VerifyIdentityRequest
import com.eduji.cbt.data.sync.ExamSyncManager
import com.eduji.cbt.data.sync.SyncResult
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response
import java.io.IOException
import java.time.Instant

/**
 * Unit test komprehensif untuk Offline-First Batch Sync Engine (ST7-04).
 * Memverifikasi:
 * 1. Debounce and Jitter coalescing (SECURITY_OFFLINE_DESIGN.md §3.3)
 * 2. Transisi 4 Status Kanonikal: LOCAL_ONLY -> SYNCING -> SYNCED / SYNC_FAILED
 * 3. Jaminan Anti-Wipe (D-13 & D-43): Jawaban lokal tidak pernah hilang/dihapus saat koneksi putus
 * 4. Efisiensi ukuran payload batching (< 5 KB)
 * 5. Server-Authoritative revision update (F-01)
 */
class ExamSyncEngineTest {

    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    // Fake in-memory DAO untuk menguji penyimpanan lokal
    private class FakeLocalAnswerDao : LocalAnswerDao {
        val database = mutableMapOf<String, LocalAnswerEntity>()

        private fun key(attemptId: String, questionId: String) = "$attemptId:$questionId"

        override suspend fun upsertAnswer(answer: LocalAnswerEntity) {
            database[key(answer.attemptId, answer.questionId)] = answer
        }

        override suspend fun upsertAnswers(answers: List<LocalAnswerEntity>) {
            answers.forEach { upsertAnswer(it) }
        }

        override fun observeAnswersForAttempt(attemptId: String): Flow<List<LocalAnswerEntity>> {
            return flowOf(database.values.filter { it.attemptId == attemptId })
        }

        override suspend fun getAnswersForAttempt(attemptId: String): List<LocalAnswerEntity> {
            return database.values.filter { it.attemptId == attemptId }
        }

        override suspend fun getAnswer(attemptId: String, questionId: String): LocalAnswerEntity? {
            return database[key(attemptId, questionId)]
        }

        override suspend fun getPendingSyncAnswers(attemptId: String): List<LocalAnswerEntity> {
            return database.values.filter {
                it.attemptId == attemptId &&
                    (it.syncStatus == LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY ||
                     it.syncStatus == LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED)
            }
        }

        override suspend fun getUnsyncedCount(attemptId: String): Int {
            return getPendingSyncAnswers(attemptId).size
        }

        override suspend fun getAnsweredCount(attemptId: String): Int {
            return database.values.count {
                it.attemptId == attemptId && !it.answerValue.isNullOrBlank()
            }
        }

        override suspend fun updateSyncStatus(
            attemptId: String,
            questionIds: List<String>,
            status: String,
            syncTime: String
        ) {
            questionIds.forEach { qid ->
                val k = key(attemptId, qid)
                val existing = database[k]
                if (existing != null) {
                    database[k] = existing.copy(
                        syncStatus = status,
                        lastSyncAttemptAt = syncTime
                    )
                }
            }
        }

        override suspend fun updateDoubtfulStatus(
            attemptId: String,
            questionId: String,
            isDoubtful: Boolean
        ) {
            val k = key(attemptId, questionId)
            val existing = database[k]
            if (existing != null) {
                database[k] = existing.copy(isDoubtful = isDoubtful)
            }
        }

        override suspend fun deleteAnswersForAttempt(attemptId: String) {
            val toRemove = database.keys.filter { it.startsWith("$attemptId:") }
            toRemove.forEach { database.remove(it) }
        }
    }

    // Fake API service yang dapat dikonfigurasi untuk simulasi online/offline/error
    private class FakeEdujiApiService : EdujiApiService {
        var shouldSucceed = true
        var shouldThrowNetworkError = false
        var lastCapturedRequest: AutosaveBatchRequest? = null
        var lastCapturedIdempotencyKey: String? = null
        var callCount = 0
        var onAutosaveInFlight: (suspend () -> Unit)? = null

        override suspend fun autosaveBatch(
            examId: String,
            bearerToken: String,
            idempotencyKey: String?,
            request: AutosaveBatchRequest
        ): Response<ApiResponse<AutosaveBatchResponse>> {
            callCount++
            lastCapturedRequest = request
            lastCapturedIdempotencyKey = idempotencyKey
            onAutosaveInFlight?.invoke()

            if (shouldThrowNetworkError) {
                throw IOException("Simulasi: Tidak ada sinyal Wi-Fi di ruang ujian.")
            }

            if (!shouldSucceed) {
                val errBody = """{"success":false,"statusCode":500,"message":"Server error"}"""
                    .toResponseBody("application/json".toMediaType())
                return Response.error(500, errBody)
            }

            val revisions = request.answers.map {
                AutosaveUpdatedRevisionDto(
                    questionId = it.questionId,
                    newRevision = it.baseRevision + 1,
                    localMutationSeq = it.localMutationSeq
                )
            }

            val resp = ApiResponse(
                success = true,
                statusCode = 200,
                message = "Autosave berhasil.",
                data = AutosaveBatchResponse(
                    success = true,
                    syncedCount = request.answers.size,
                    serverRecordedAt = Instant.now().toString(),
                    updatedRevisions = revisions,
                    attemptState = "IN_PROGRESS"
                )
            )
            return Response.success(resp)
        }

        // Stub methods yang tidak dipanggil oleh ExamSyncManager
        override suspend fun getSchoolProfile() = Response.success(ApiResponse(data = SchoolProfileDto()))
        override suspend fun getClasses() = Response.success(ApiResponse(data = emptyList<ClassGroupDto>()))
        override suspend fun getRoster(classGroupId: String) = Response.success(ApiResponse(data = RosterResponseData()))
        override suspend fun verifyIdentity(request: VerifyIdentityRequest) = Response.success(ApiResponse(data = VerifyIdentityData(sessionToken = "tok", student = StudentProfileDto(id = "stu", studentId = "SD-1", fullName = "Ahmad", classGroupId = "cg-1", className = "4A"))))
        override suspend fun getActiveExams(classId: String, status: String, bearerToken: String) = Response.success(ApiResponse(data = emptyList<ExamListItemDto>()))
        override suspend fun getExamById(examId: String, bearerToken: String) = Response.success(ApiResponse(data = ExamDetailDto(id = examId, title = "Ujian Matematika")))
        override suspend fun submitAttempt(examId: String, bearerToken: String, request: SubmitAttemptRequest) = Response.success(ApiResponse(data = SubmitAttemptResponse(id = "att", examId = examId, studentId = "SD-1", studentName = "Ahmad", attemptNumber = 1, state = "SUBMITTED", arrivalStatus = "ON_TIME", provisionalScore = 80.0, gradingState = "FULLY_GRADED")))
        override suspend fun reportSecurityEvent(examId: String, bearerToken: String, request: ReportSecurityEventRequest) = Response.success(ApiResponse(data = ReportSecurityEventResponse(id = "evt", examId = examId, eventType = "APP_SWITCHED", occurredAt = "now", duplicate = false)))
    }

    @Test
    fun testSyncPendingBatch_SuccessTransitionsToSynced() = runBlocking {
        val fakeDao = FakeLocalAnswerDao()
        val fakeApi = FakeEdujiApiService()
        val syncManager = ExamSyncManager(
            localAnswerDao = fakeDao,
            api = fakeApi,
            ioDispatcher = Dispatchers.Unconfined
        )

        val attemptId = "att-test-01"
        fakeDao.upsertAnswer(
            LocalAnswerEntity(
                attemptId = attemptId,
                questionId = "q-01",
                examId = "ex-01",
                studentUid = "stu-01",
                questionType = "MULTIPLE_CHOICE",
                answerValue = "A",
                syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY,
                clientRecordedAt = Instant.now().toString()
            )
        )
        fakeDao.upsertAnswer(
            LocalAnswerEntity(
                attemptId = attemptId,
                questionId = "q-02",
                examId = "ex-01",
                studentUid = "stu-01",
                questionType = "SHORT_ANSWER",
                answerValue = "Makassar",
                syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY,
                clientRecordedAt = Instant.now().toString()
            )
        )

        assertEquals(2, fakeDao.getUnsyncedCount(attemptId))

        var statusCallbackCount = 0
        val result = syncManager.syncPendingBatch(
            examId = "ex-01",
            attemptId = attemptId,
            studentId = "SD-01",
            attemptNumber = 1,
            deviceSessionId = "dev-session-01",
            bearerToken = "Bearer token",
            onStatusChange = { qids, status ->
                statusCallbackCount++
                if (status == LocalAnswerEntity.SYNC_STATUS_SYNCED) {
                    assertEquals(2, qids.size)
                }
            }
        )

        assertTrue(result is SyncResult.Success)
        val successRes = result as SyncResult.Success
        assertEquals(2, successRes.syncedCount)
        assertEquals(0, fakeDao.getUnsyncedCount(attemptId))

        val answer1 = fakeDao.getAnswer(attemptId, "q-01")
        val answer2 = fakeDao.getAnswer(attemptId, "q-02")
        assertNotNull(answer1)
        assertNotNull(answer2)
        assertEquals(LocalAnswerEntity.SYNC_STATUS_SYNCED, answer1!!.syncStatus)
        assertEquals(LocalAnswerEntity.SYNC_STATUS_SYNCED, answer2!!.syncStatus)
        assertEquals(2, answer1.baseRevision) // 1 + 1 dari revisi server
        assertNotNull(fakeApi.lastCapturedIdempotencyKey)
    }

    @Test
    fun testSyncPendingBatch_NetworkFailureRetainsLocalAnswersIntact_AntiWipe() = runBlocking {
        val fakeDao = FakeLocalAnswerDao()
        val fakeApi = FakeEdujiApiService().apply { shouldThrowNetworkError = true }
        val syncManager = ExamSyncManager(
            localAnswerDao = fakeDao,
            api = fakeApi,
            ioDispatcher = Dispatchers.Unconfined
        )

        val attemptId = "att-test-02"
        val originalValue = "Jawaban Siswa yang Sangat Penting"
        fakeDao.upsertAnswer(
            LocalAnswerEntity(
                attemptId = attemptId,
                questionId = "q-essay-01",
                examId = "ex-01",
                studentUid = "stu-01",
                questionType = "ESSAY",
                answerValue = originalValue,
                syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY,
                clientRecordedAt = Instant.now().toString()
            )
        )

        val result = syncManager.syncPendingBatch(
            examId = "ex-01",
            attemptId = attemptId,
            studentId = "SD-01",
            attemptNumber = 1,
            deviceSessionId = "dev-session-01",
            bearerToken = "Bearer token"
        )

        // Verifikasi hasil offline
        assertTrue(result is SyncResult.Offline)

        // Verifikasi kepatuhan D-13 & D-43: Jawaban di Room SQLite TIDAK PERNAH DIHAPUS
        val persistedAnswer = fakeDao.getAnswer(attemptId, "q-essay-01")
        assertNotNull("Jawaban di Room tidak boleh hilang!", persistedAnswer)
        assertEquals("Nilai jawaban harus utuh 100%!", originalValue, persistedAnswer!!.answerValue)
        assertEquals(
            "Status harus ditandai SYNC_FAILED agar siap dikirim ulang",
            LocalAnswerEntity.SYNC_STATUS_SYNC_FAILED,
            persistedAnswer.syncStatus
        )
        assertEquals(1, fakeDao.getUnsyncedCount(attemptId))
    }

    @Test
    fun testDebounceCoalescing_RapidTypingExecutesSingleBatch() = runBlocking {
        val fakeDao = FakeLocalAnswerDao()
        val fakeApi = FakeEdujiApiService()
        val syncManager = ExamSyncManager(
            localAnswerDao = fakeDao,
            api = fakeApi,
            ioDispatcher = Dispatchers.Unconfined,
            baseDebounceMs = 50L,
            jitterRangeMs = 0L..10L
        )

        val attemptId = "att-debounce-test"
        fakeDao.upsertAnswer(
            LocalAnswerEntity(
                attemptId = attemptId,
                questionId = "q-deb-01",
                examId = "ex-01",
                studentUid = "stu-01",
                questionType = "SHORT_ANSWER",
                answerValue = "Halo",
                syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY,
                clientRecordedAt = Instant.now().toString()
            )
        )

        // Simulasi 5 ketikan beruntun cepat
        val scope = CoroutineScope(Dispatchers.Unconfined)
        repeat(5) {
            syncManager.scheduleDebouncedSync(
                scope = scope,
                examId = "ex-01",
                attemptId = attemptId,
                studentId = "SD-01",
                attemptNumber = 1,
                deviceSessionId = "dev-session-01",
                bearerToken = "Bearer token"
            )
        }

        // Tunggu hingga jeda debounce dan eksekusi penyimpanan ke Room selesai
        Thread.sleep(300)

        // Verifikasi bahwa hanya 1 panggilan API batch yang dieksekusi
        assertEquals("Harus digabungkan menjadi 1 pemanggilan batch!", 1, fakeApi.callCount)
        assertEquals(0, fakeDao.getUnsyncedCount(attemptId))
    }

    @Test
    fun testPayloadEfficiency_LessThan5KB() {
        val answers = (1..20).map { i ->
            AutosaveItemDto(
                questionId = "550e8400-e29b-41d4-a716-4466554400$i",
                answerValue = if (i % 2 == 0) "A" else "Jawaban singkat siswa nomor $i",
                baseRevision = 1,
                localMutationSeq = i,
                clientRecordedAt = "2026-11-08T12:00:00.000Z"
            )
        }

        val request = AutosaveBatchRequest(
            deviceSessionId = "b1c2d3e4-0000-0000-0000-000000000002",
            studentId = "SD-1001",
            attemptNumber = 1,
            answers = answers
        )

        val serialized = json.encodeToString(request)
        val sizeInBytes = serialized.toByteArray(Charsets.UTF_8).size

        // D-48 & SECURITY_OFFLINE_DESIGN.md: Payload harus sangat ringan (< 5000 bytes)
        assertTrue(
            "Ukuran payload ($sizeInBytes bytes) harus di bawah 5 KB (5120 bytes)!",
            sizeInBytes < 5120
        )
    }

    @Test
    fun testAutosaveBatchResponse_Deserialization() {
        val rawResponse = """
            {
                "success": true,
                "statusCode": 200,
                "message": "Autosave berhasil.",
                "data": {
                    "success": true,
                    "synced_count": 2,
                    "server_recorded_at": "2026-11-08T12:05:00.000Z",
                    "updated_revisions": [
                        { "question_id": "q-1", "new_revision": 2, "local_mutation_seq": 1 },
                        { "question_id": "q-2", "new_revision": 3, "local_mutation_seq": 2 }
                    ],
                    "attempt_state": "IN_PROGRESS"
                },
                "timestamp": "2026-11-08T12:05:00.010Z"
            }
        """.trimIndent()

        val parsed = json.decodeFromString<ApiResponse<AutosaveBatchResponse>>(rawResponse)
        assertNotNull(parsed.data)
        assertEquals(2, parsed.data!!.syncedCount)
        assertEquals("IN_PROGRESS", parsed.data!!.attemptState)
        assertEquals(2, parsed.data!!.updatedRevisions.size)
        assertEquals("q-1", parsed.data!!.updatedRevisions[0].questionId)
        assertEquals(2, parsed.data!!.updatedRevisions[0].newRevision)
    }

    @Test
    fun testSyncPendingBatch_LocalMutationDuringInFlight_RetainsLocalOnlyAndAdvancesBaseRevision() = runBlocking {
        val fakeDao = FakeLocalAnswerDao()
        val fakeApi = FakeEdujiApiService()
        val syncManager = ExamSyncManager(
            localAnswerDao = fakeDao,
            api = fakeApi,
            ioDispatcher = Dispatchers.Unconfined
        )

        val attemptId = "att-race-test"
        // 1. Jawaban awal saat batch disiapkan (seq = 1)
        fakeDao.upsertAnswer(
            LocalAnswerEntity(
                attemptId = attemptId,
                questionId = "q-race-01",
                examId = "ex-01",
                studentUid = "stu-01",
                questionType = "SHORT_ANSWER",
                answerValue = "Jawaban Versi 1",
                baseRevision = 1,
                localMutationSeq = 1,
                syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY,
                clientRecordedAt = Instant.now().toString()
            )
        )

        // 2. Mock API: Tepat saat request sedang dikirim via jaringan (in-flight), siswa mengetik jawaban baru (seq = 2) ke Room DB
        fakeApi.onAutosaveInFlight = {
            fakeDao.upsertAnswer(
                LocalAnswerEntity(
                    attemptId = attemptId,
                    questionId = "q-race-01",
                    examId = "ex-01",
                    studentUid = "stu-01",
                    questionType = "SHORT_ANSWER",
                    answerValue = "Jawaban Versi 2 (Baru)",
                    baseRevision = 1,
                    localMutationSeq = 2, // Mutasi lebih baru saat batch sedang berjalan!
                    syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY,
                    clientRecordedAt = Instant.now().toString()
                )
            )
        }

        // 3. Eksekusi sync batch seq = 1
        val result = syncManager.syncPendingBatch(
            examId = "ex-01",
            attemptId = attemptId,
            studentId = "SD-01",
            attemptNumber = 1,
            deviceSessionId = "dev-session-01",
            bearerToken = "Bearer token"
        )

        assertTrue(result is SyncResult.Success)

        // 4. Verifikasi: Karena mutasi baru (seq=2) terjadi, status TIDAK BOLEH jadi SYNCED (tetap LOCAL_ONLY)!
        // Tetapi baseRevision harus dimutakhirkan (2) agar pengiriman berikutnya membawa baseline revisi terbaru.
        val storedInDb = fakeDao.getAnswer(attemptId, "q-race-01")
        assertNotNull(storedInDb)
        assertEquals("Jawaban Versi 2 (Baru)", storedInDb!!.answerValue)
        assertEquals("Status harus tetap LOCAL_ONLY agar dikirim pada debounce berikutnya!", LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY, storedInDb.syncStatus)
        assertEquals("Base revision harus diperbarui ke 2!", 2, storedInDb.baseRevision)
    }

    @Test
    fun testSyncPendingBatch_EmptyPendingAnswers_ReturnsIdle() = runBlocking {
        val fakeDao = FakeLocalAnswerDao()
        val fakeApi = FakeEdujiApiService()
        val syncManager = ExamSyncManager(
            localAnswerDao = fakeDao,
            api = fakeApi,
            ioDispatcher = Dispatchers.Unconfined
        )

        val result = syncManager.syncPendingBatch(
            examId = "ex-01",
            attemptId = "att-empty",
            studentId = "SD-01",
            attemptNumber = 1,
            deviceSessionId = "dev-session-01",
            bearerToken = "Bearer token"
        )

        assertEquals(SyncResult.Idle, result)
        assertEquals(0, fakeApi.callCount)
    }
}
