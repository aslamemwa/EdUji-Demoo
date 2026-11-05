package org.sditalfarih.eduji

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.runBlocking
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.sditalfarih.eduji.core.database.dao.AnswerDao
import org.sditalfarih.eduji.core.database.entity.LocalAnswerEntity
import org.sditalfarih.eduji.core.model.ApiResponse
import org.sditalfarih.eduji.core.model.AttemptResultData
import org.sditalfarih.eduji.core.model.AutosaveAnswersRequest
import org.sditalfarih.eduji.core.model.AutosaveItemResultDto
import org.sditalfarih.eduji.core.model.AutosaveResponseData
import org.sditalfarih.eduji.core.model.ClassGroupDto
import org.sditalfarih.eduji.core.model.ExamListResponseData
import org.sditalfarih.eduji.core.model.ResumeAttemptRequest
import org.sditalfarih.eduji.core.model.SchoolProfileDto
import org.sditalfarih.eduji.core.model.StartAttemptRequest
import org.sditalfarih.eduji.core.model.StartAttemptResponseData
import org.sditalfarih.eduji.core.model.StudentRosterItemDto
import org.sditalfarih.eduji.core.model.SubmitAttemptRequest
import org.sditalfarih.eduji.core.model.SubmitResponseData
import org.sditalfarih.eduji.core.model.VerifyIdentityData
import org.sditalfarih.eduji.core.model.VerifyIdentityRequest
import org.sditalfarih.eduji.core.network.EdujiApiService
import org.sditalfarih.eduji.data.repository.AnswerSyncRepository
import org.sditalfarih.eduji.data.repository.SessionConflictException
import retrofit2.Response

class FakeAnswerDao : AnswerDao {
    val table = mutableMapOf<Pair<String, String>, LocalAnswerEntity>()

    override fun getAnswersForAttempt(attemptId: String): Flow<List<LocalAnswerEntity>> {
        return flowOf(table.values.filter { it.attemptId == attemptId })
    }

    override suspend fun getAnswer(attemptId: String, questionId: String): LocalAnswerEntity? {
        return table[Pair(attemptId, questionId)]
    }

    override suspend fun getAnswerByQuestionId(questionId: String): LocalAnswerEntity? {
        return table.values.firstOrNull { it.questionId == questionId }
    }

    override suspend fun insertOrUpdateAnswer(answer: LocalAnswerEntity) {
        table[Pair(answer.attemptId, answer.questionId)] = answer
    }

    override suspend fun insertOrUpdateAnswers(answers: List<LocalAnswerEntity>) {
        answers.forEach { table[Pair(it.attemptId, it.questionId)] = it }
    }

    override suspend fun getUnsyncedAnswers(attemptId: String): List<LocalAnswerEntity> {
        return table.values.filter { it.attemptId == attemptId && !it.isSynced }
    }

    override suspend fun markAnswerSynced(
        attemptId: String,
        questionId: String,
        serverRevision: Int,
        expectedMutationSeq: Int
    ): Int {
        val key = Pair(attemptId, questionId)
        val existing = table[key]
        if (existing != null && existing.localMutationSeq == expectedMutationSeq) {
            table[key] = existing.copy(
                isSynced = true,
                syncStatus = "SYNCED",
                baseRevision = serverRevision
            )
            return 1
        }
        return 0
    }

    override suspend fun updateSyncStatus(attemptId: String, questionIds: List<String>, status: String) {
        questionIds.forEach { id ->
            val key = Pair(attemptId, id)
            val existing = table[key]
            if (existing != null) {
                table[key] = existing.copy(syncStatus = status)
            }
        }
    }

    override suspend fun updateAnswerStatus(attemptId: String, questionId: String, status: String) {
        val key = Pair(attemptId, questionId)
        val existing = table[key]
        if (existing != null) {
            table[key] = existing.copy(syncStatus = status)
        }
    }

    override suspend fun clearAnswersForAttempt(attemptId: String) {
        table.entries.removeIf { it.key.first == attemptId }
    }
}

open class FakeEdujiApiService(
    var shouldReturnConflict: Boolean = false
) : EdujiApiService {
    var lastAutosaveAuthHeader: String? = null
    var lastSubmitAuthHeader: String? = null

    override suspend fun getSchoolProfile(): Response<ApiResponse<SchoolProfileDto>> =
        Response.success(ApiResponse(success = true, data = SchoolProfileDto(schoolName = "SDIT Al-Farih", logoUrl = "https://logo.png"), message = "OK"))

    override suspend fun getClasses(): Response<ApiResponse<List<ClassGroupDto>>> =
        Response.success(ApiResponse(success = true, data = emptyList(), message = "OK"))

    override suspend fun getRoster(classGroupId: String): Response<ApiResponse<List<StudentRosterItemDto>>> =
        Response.success(ApiResponse(success = true, data = emptyList(), message = "OK"))

    override suspend fun verifyIdentity(request: VerifyIdentityRequest): Response<ApiResponse<VerifyIdentityData>> =
        Response.success(ApiResponse(success = true, data = VerifyIdentityData("uid-1", "001", "Ahmad", "3A", "tok-1"), message = "OK"))

    override suspend fun getAvailableExams(authHeader: String): Response<ApiResponse<ExamListResponseData>> =
        Response.success(ApiResponse(success = true, data = ExamListResponseData(sessionStatus = "OPEN", exams = emptyList()), message = "OK"))

    override suspend fun startAttempt(examId: String, authHeader: String, request: StartAttemptRequest): Response<ApiResponse<StartAttemptResponseData>> =
        Response.success(ApiResponse(success = true, data = StartAttemptResponseData("att-1", "attempt-jwt-start", "dev-1", 1), message = "OK"))

    override suspend fun resumeAttempt(attemptId: String, authHeader: String, request: ResumeAttemptRequest): Response<ApiResponse<StartAttemptResponseData>> =
        Response.success(ApiResponse(success = true, data = StartAttemptResponseData("att-1", "attempt-jwt-resume", "dev-1", 1), message = "OK"))

    override suspend fun autosaveAnswers(
        attemptId: String,
        authHeader: String,
        idempotencyKey: String,
        request: AutosaveAnswersRequest
    ): Response<ApiResponse<AutosaveResponseData>> {
        lastAutosaveAuthHeader = authHeader
        if (shouldReturnConflict) {
            return Response.error(409, "{\"error\": \"DEVICE_SESSION_CONFLICT\"}".toResponseBody("application/json".toMediaTypeOrNull()))
        }
        val results = request.answers.map {
            AutosaveItemResultDto(it.questionId, "SAVED", it.baseRevision + 1)
        }
        return Response.success(ApiResponse(success = true, data = AutosaveResponseData(attemptId, results.size, 0, results), message = "OK"))
    }

    override suspend fun submitAttempt(
        attemptId: String,
        authHeader: String,
        idempotencyKey: String,
        request: SubmitAttemptRequest
    ): Response<ApiResponse<SubmitResponseData>> {
        lastSubmitAuthHeader = authHeader
        if (shouldReturnConflict) {
            return Response.error(409, "{\"error\": \"DEVICE_SESSION_CONFLICT\"}".toResponseBody("application/json".toMediaTypeOrNull()))
        }
        return Response.success(ApiResponse(success = true, data = SubmitResponseData(attemptId, "SUBMITTED", "ON_TIME", "2026-11-04T08:30:00.000Z", 85.0, 1), message = "OK"))
    }

    override suspend fun getAttemptResult(attemptId: String, authHeader: String): Response<ApiResponse<AttemptResultData>> {
        return Response.success(ApiResponse(success = true, data = AttemptResultData(attemptId, "Ujian Matematika", "SUBMITTED", false, 85.0, 1), message = "OK"))
    }
}

class AnswerSyncRepositoryTest {

    private lateinit var fakeDao: FakeAnswerDao
    private lateinit var fakeApi: FakeEdujiApiService
    private lateinit var repository: AnswerSyncRepository

    @Before
    fun setUp() {
        fakeDao = FakeAnswerDao()
        fakeApi = FakeEdujiApiService()
        repository = AnswerSyncRepository(fakeApi, fakeDao)
    }

    @Test
    fun testSaveAnswerLocally_incrementsMutationSeqAndMarksLocalOnly() = runBlocking {
        val qId = "q-uuid-101"
        val attemptId = "att-uuid-202"

        // First save
        repository.saveAnswerLocally(qId, attemptId, "A")
        var ans = fakeDao.getAnswerByQuestionId(qId)
        assertNotNull(ans)
        assertEquals("A", ans!!.answerValue)
        assertEquals(1, ans.localMutationSeq)
        assertFalse(ans.isSynced)
        assertEquals("LOCAL_ONLY", ans.syncStatus)

        // Second update
        repository.saveAnswerLocally(qId, attemptId, "B")
        ans = fakeDao.getAnswerByQuestionId(qId)
        assertNotNull(ans)
        assertEquals("B", ans!!.answerValue)
        assertEquals(2, ans.localMutationSeq)
        assertFalse(ans.isSynced)
        assertEquals("LOCAL_ONLY", ans.syncStatus)
    }

    @Test
    fun testToggleDoubtful_updatesDoubtfulState() = runBlocking {
        val qId = "q-uuid-102"
        val attemptId = "att-uuid-202"

        repository.saveAnswerLocally(qId, attemptId, "C")
        repository.toggleDoubtful(qId, attemptId, true)

        var ans = fakeDao.getAnswerByQuestionId(qId)
        assertTrue(ans!!.isDoubtful)

        repository.toggleDoubtful(qId, attemptId, false)
        ans = fakeDao.getAnswerByQuestionId(qId)
        assertFalse(ans!!.isDoubtful)
    }

    @Test
    fun testSyncDirtyAnswers_passesAttemptTokenCorrectly() = runBlocking {
        val qId = "q-uuid-103"
        val attemptId = "att-uuid-202"
        val expectedAttemptToken = "attempt-token-sample-xyz"

        repository.saveAnswerLocally(qId, attemptId, "D")
        val syncResult = repository.syncDirtyAnswers(attemptId, expectedAttemptToken, "device-session-xyz")

        assertTrue(syncResult.isSuccess)
        assertEquals("Bearer $expectedAttemptToken", fakeApi.lastAutosaveAuthHeader)
        val ans = fakeDao.getAnswerByQuestionId(qId)
        assertTrue(ans!!.isSynced)
        assertEquals("SYNCED", ans.syncStatus)
    }

    @Test
    fun testSubmitAttempt_passesAttemptTokenCorrectly() = runBlocking {
        val attemptId = "att-uuid-205"
        val expectedAttemptToken = "attempt-token-submit-123"

        val submitResult = repository.submitAttempt(attemptId, expectedAttemptToken, "device-session-xyz")

        assertTrue(submitResult.isSuccess)
        assertEquals("Bearer $expectedAttemptToken", fakeApi.lastSubmitAuthHeader)
    }

    @Test
    fun testSyncDirtyAnswers_onConflictThrowsSessionConflictException() = runBlocking {
        val qId = "q-uuid-104"
        val attemptId = "att-uuid-202"

        fakeApi.shouldReturnConflict = true
        repository.saveAnswerLocally(qId, attemptId, "A")

        val syncResult = repository.syncDirtyAnswers(attemptId, "attempt-token-abc", "device-session-xyz")
        assertTrue(syncResult.isFailure)
        assertTrue(syncResult.exceptionOrNull() is SessionConflictException)

        val ans = fakeDao.getAnswerByQuestionId(qId)
        assertEquals("CONFLICT", ans!!.syncStatus)
    }

    @Test
    fun testCompositePrimaryKey_twoAttemptsWithSameQuestionDoNotOverwrite() = runBlocking {
        val qId = "q-uuid-common"
        val attempt1 = "att-1"
        val attempt2 = "att-2"

        // Simpan jawaban untuk attempt 1
        repository.saveAnswerLocally(qId, attempt1, "A")
        // Simpan jawaban untuk attempt 2 dengan soal yang sama
        repository.saveAnswerLocally(qId, attempt2, "B")

        val ans1 = fakeDao.getAnswer(attempt1, qId)
        val ans2 = fakeDao.getAnswer(attempt2, qId)

        assertNotNull(ans1)
        assertNotNull(ans2)
        assertEquals("A", ans1!!.answerValue)
        assertEquals("B", ans2!!.answerValue)
        assertEquals(attempt1, ans1.attemptId)
        assertEquals(attempt2, ans2.attemptId)
    }

    @Test
    fun testSyncDirtyAnswers_mutationDuringInFlightSyncDoesNotMarkSynced() = runBlocking {
        val qId = "q-uuid-concurrent"
        val attemptId = "att-concurrent"
        val attemptToken = "tok-123"

        // 1. Jawaban awal: "A" (localMutationSeq = 1, LOCAL_ONLY)
        repository.saveAnswerLocally(qId, attemptId, "A")
        val initial = fakeDao.getAnswer(attemptId, qId)
        assertEquals(1, initial!!.localMutationSeq)
        assertEquals("LOCAL_ONLY", initial.syncStatus)

        // 2. Mock API disiapkan untuk menyimulasikan interupsi/mutasi sebelum respons kembali
        // Siswa mengubah jawaban menjadi "B" di lokal saat request sedang diproses
        val concurrentApi = object : FakeEdujiApiService() {
            override suspend fun autosaveAnswers(
                attemptId: String,
                authHeader: String,
                idempotencyKey: String,
                request: AutosaveAnswersRequest
            ): Response<ApiResponse<AutosaveResponseData>> {
                // Simulasikan siswa mengklik opsi "B" saat autosave untuk "A" sedang berlangsung
                runBlocking {
                    repository.saveAnswerLocally(qId, attemptId, "B")
                }
                return super.autosaveAnswers(attemptId, authHeader, idempotencyKey, request)
            }
        }

        val concurrentRepo = AnswerSyncRepository(concurrentApi, fakeDao)
        val result = concurrentRepo.syncDirtyAnswers(attemptId, attemptToken, "dev-1")

        assertTrue(result.isSuccess)

        // 3. Verifikasi: jawaban "B" (localMutationSeq = 2) TIDAK boleh ditandai SYNCED oleh respons mutasi 1!
        val afterSync = fakeDao.getAnswer(attemptId, qId)
        assertNotNull(afterSync)
        assertEquals("B", afterSync!!.answerValue)
        assertEquals(2, afterSync.localMutationSeq)
        assertFalse(afterSync.isSynced)
        assertEquals("LOCAL_ONLY", afterSync.syncStatus)
    }

    @Test
    fun testSubmitAttempt_whenSyncFails_doesNotMarkLocalAnswersAsSynced() = runBlocking {
        val qId = "q-uuid-unsynced"
        val attemptId = "att-unsynced-1"
        val attemptToken = "tok-unsynced"

        // Simpan jawaban lokal "A"
        repository.saveAnswerLocally(qId, attemptId, "A")
        val initialAns = fakeDao.getAnswer(attemptId, qId)
        assertEquals("LOCAL_ONLY", initialAns!!.syncStatus)
        assertFalse(initialAns.isSynced)

        // API dibuat gagal saat autosave (misal koneksi Wi-Fi putus sesaat)
        val failingApi = object : FakeEdujiApiService() {
            override suspend fun autosaveAnswers(
                attemptId: String,
                authHeader: String,
                idempotencyKey: String,
                request: AutosaveAnswersRequest
            ): Response<ApiResponse<AutosaveResponseData>> {
                return Response.error(500, "{\"error\": \"SERVER_ERROR\"}".toResponseBody("application/json".toMediaTypeOrNull()))
            }
        }

        val failingRepo = AnswerSyncRepository(failingApi, fakeDao)
        val syncResult = failingRepo.syncDirtyAnswers(attemptId, attemptToken, "dev-1")
        assertTrue(syncResult.isFailure)

        // Verifikasi Poin 13: jika autosave gagal (koneksi putus/HTTP 500), jawaban ditandai SYNC_FAILED
        val afterFailAns = fakeDao.getAnswer(attemptId, qId)
        assertFalse(afterFailAns!!.isSynced)
        assertEquals("SYNC_FAILED", afterFailAns.syncStatus)

        // Jika submitAttempt dipanggil tanpa menyertakan jawaban fallback, jawaban lokal TIDAK boleh diubah menjadi SYNCED
        val submitResult = failingRepo.submitAttempt(attemptId, attemptToken, "dev-1", fallbackAnswers = emptyList())
        assertTrue(submitResult.isSuccess)

        // Verifikasi mutlak: jawaban yang tidak tersimpan di server tetap SYNC_FAILED dan tidak tertandai SYNCED
        val finalAns = fakeDao.getAnswer(attemptId, qId)
        assertFalse(finalAns!!.isSynced)
        assertEquals("SYNC_FAILED", finalAns.syncStatus)
    }

    @Test
    fun testSyncStatusLifecycle_transitionsCorrectlyThroughSyncFailedAndRetry() = runBlocking {
        val qId = "q-lifecycle-1"
        val attemptId = "att-lifecycle-1"
        val attemptToken = "tok-lifecycle"

        // 1. Simpan jawaban lokal -> status LOCAL_ONLY
        repository.saveAnswerLocally(qId, attemptId, "Jawaban B")
        var ans = fakeDao.getAnswer(attemptId, qId)
        assertNotNull(ans)
        assertEquals("LOCAL_ONLY", ans!!.syncStatus)
        assertFalse(ans.isSynced)

        // 2. Simulasi kegagalan koneksi saat autosave -> status harus SYNC_FAILED
        val networkFailingApi = object : FakeEdujiApiService() {
            override suspend fun autosaveAnswers(
                attemptId: String,
                authHeader: String,
                idempotencyKey: String,
                request: AutosaveAnswersRequest
            ): Response<ApiResponse<AutosaveResponseData>> {
                throw java.io.IOException("Jaringan LAN sekolah terputus")
            }
        }
        val failingRepo = AnswerSyncRepository(networkFailingApi, fakeDao)
        val failResult = failingRepo.syncDirtyAnswers(attemptId, attemptToken, "dev-1")
        assertTrue(failResult.isFailure)

        // Verifikasi: jawaban tidak hilang dan status berubah menjadi SYNC_FAILED
        ans = fakeDao.getAnswer(attemptId, qId)
        assertNotNull(ans)
        assertEquals("Jawaban B", ans!!.answerValue)
        assertEquals("SYNC_FAILED", ans.syncStatus)
        assertFalse(ans.isSynced)

        // 3. Retry saat jaringan pulih: autosave berhasil -> status SYNCED
        val recoveringApi = object : FakeEdujiApiService() {
            override suspend fun autosaveAnswers(
                attemptId: String,
                authHeader: String,
                idempotencyKey: String,
                request: AutosaveAnswersRequest
            ): Response<ApiResponse<AutosaveResponseData>> {
                return Response.success(
                    ApiResponse(
                        success = true,
                        message = "OK",
                        data = AutosaveResponseData(
                            attemptId = attemptId,
                            savedCount = 1,
                            conflictCount = 0,
                            results = listOf(
                                AutosaveItemResultDto(
                                    questionId = qId,
                                    status = "SAVED",
                                    serverRevision = 1
                                )
                            )
                        )
                    )
                )
            }
        }
        val recoveringRepo = AnswerSyncRepository(recoveringApi, fakeDao)
        val recoverResult = recoveringRepo.syncDirtyAnswers(attemptId, attemptToken, "dev-1")
        assertTrue(recoverResult.isSuccess)

        // Verifikasi: jawaban kini SYNCED dan serverRevision terpasang
        ans = fakeDao.getAnswer(attemptId, qId)
        assertNotNull(ans)
        assertEquals("Jawaban B", ans!!.answerValue)
        assertEquals("SYNCED", ans.syncStatus)
        assertTrue(ans.isSynced)
        assertEquals(1, ans.baseRevision)
    }

    @Test
    fun testSubmitAttempt_withFallbackAnswers_marksTransmittedAnswersSynced() = runBlocking {
        val qId = "q-uuid-fallback"
        val attemptId = "att-fallback-1"
        val attemptToken = "tok-fallback"

        repository.saveAnswerLocally(qId, attemptId, "Jawaban Penting")
        val dirty = repository.getUnsyncedAnswers(attemptId)
        assertEquals(1, dirty.size)

        var transmittedAnswersCount = 0
        val recordingApi = object : FakeEdujiApiService() {
            override suspend fun submitAttempt(
                attemptId: String,
                authHeader: String,
                idempotencyKey: String,
                request: SubmitAttemptRequest
            ): Response<ApiResponse<SubmitResponseData>> {
                transmittedAnswersCount = request.answers?.size ?: 0
                return super.submitAttempt(attemptId, authHeader, idempotencyKey, request)
            }
        }

        val recordingRepo = AnswerSyncRepository(recordingApi, fakeDao)
        val submitResult = recordingRepo.submitAttempt(
            attemptId = attemptId,
            attemptToken = attemptToken,
            deviceSessionId = "dev-1",
            fallbackAnswers = dirty
        )

        assertTrue(submitResult.isSuccess)
        assertEquals(1, transmittedAnswersCount)

        // Setelah berhasil dikirimkan bersama submit, jawaban ditandai SYNCED
        val finalAns = fakeDao.getAnswer(attemptId, qId)
        assertTrue(finalAns!!.isSynced)
        assertEquals("SYNCED", finalAns.syncStatus)
    }
}
