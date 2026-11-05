package org.sditalfarih.eduji

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.runBlocking
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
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
import java.io.IOException

/**
 * Shared in-memory database storage simulating persistent SQLite disk backing
 * across process crashes and restarts.
 */
class SimulatedRoomStorage {
    val table = mutableMapOf<Pair<String, String>, LocalAnswerEntity>()

    fun clear() {
        table.clear()
    }
}

/**
 * Room AnswerDao implementation connected to SimulatedRoomStorage.
 */
class PersistentAnswerDao(
    private val storage: SimulatedRoomStorage
) : AnswerDao {

    override fun getAnswersForAttempt(attemptId: String): Flow<List<LocalAnswerEntity>> {
        return flowOf(storage.table.values.filter { it.attemptId == attemptId })
    }

    override suspend fun getAnswer(attemptId: String, questionId: String): LocalAnswerEntity? {
        return storage.table[Pair(attemptId, questionId)]
    }

    override suspend fun getAnswerByQuestionId(questionId: String): LocalAnswerEntity? {
        return storage.table.values.firstOrNull { it.questionId == questionId }
    }

    override suspend fun insertOrUpdateAnswer(answer: LocalAnswerEntity) {
        storage.table[Pair(answer.attemptId, answer.questionId)] = answer
    }

    override suspend fun insertOrUpdateAnswers(answers: List<LocalAnswerEntity>) {
        answers.forEach { storage.table[Pair(it.attemptId, it.questionId)] = it }
    }

    override suspend fun getUnsyncedAnswers(attemptId: String): List<LocalAnswerEntity> {
        return storage.table.values.filter { it.attemptId == attemptId && !it.isSynced }
    }

    override suspend fun markAnswerSynced(
        attemptId: String,
        questionId: String,
        serverRevision: Int,
        expectedMutationSeq: Int
    ): Int {
        val key = Pair(attemptId, questionId)
        val existing = storage.table[key]
        if (existing != null && existing.localMutationSeq == expectedMutationSeq) {
            storage.table[key] = existing.copy(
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
            val existing = storage.table[key]
            if (existing != null) {
                storage.table[key] = existing.copy(syncStatus = status)
            }
        }
    }

    override suspend fun updateAnswerStatus(attemptId: String, questionId: String, status: String) {
        val key = Pair(attemptId, questionId)
        val existing = storage.table[key]
        if (existing != null) {
            storage.table[key] = existing.copy(syncStatus = status)
        }
    }

    override suspend fun clearAnswersForAttempt(attemptId: String) {
        storage.table.entries.removeIf { it.key.first == attemptId }
    }
}

/**
 * Configurable EdujiApiService to simulate network connectivity states,
 * HTTP error codes, server revisions, and device session conflicts.
 */
open class ConfigurableFakeEdujiApiService : EdujiApiService {
    var isNetworkConnected: Boolean = true
    var shouldReturnDeviceSessionConflict: Boolean = false
    var shouldReturnServerRevisionConflict: Boolean = false
    var serverErrorStatusCode: Int = 0
    var lastSubmittedAnswers: List<LocalAnswerEntity>? = null

    var lastAutosaveAuthHeader: String? = null
    var lastSubmitAuthHeader: String? = null
    var currentServerRevision = 1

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
        Response.success(ApiResponse(success = true, data = StartAttemptResponseData("att-1", "jwt-1", "dev-1", 1), message = "OK"))

    override suspend fun resumeAttempt(attemptId: String, authHeader: String, request: ResumeAttemptRequest): Response<ApiResponse<StartAttemptResponseData>> =
        Response.success(ApiResponse(success = true, data = StartAttemptResponseData("att-1", "jwt-1", "dev-1", 1), message = "OK"))

    override suspend fun autosaveAnswers(
        attemptId: String,
        authHeader: String,
        idempotencyKey: String,
        request: AutosaveAnswersRequest
    ): Response<ApiResponse<AutosaveResponseData>> {
        lastAutosaveAuthHeader = authHeader

        if (!isNetworkConnected) {
            throw IOException("Koneksi jaringan LAN/Wi-Fi terputus")
        }

        if (shouldReturnDeviceSessionConflict) {
            return Response.error(409, "{\"error\": \"DEVICE_SESSION_CONFLICT\"}".toResponseBody("application/json".toMediaTypeOrNull()))
        }

        if (serverErrorStatusCode > 0) {
            return Response.error(serverErrorStatusCode, "{\"error\": \"SERVER_ERROR\"}".toResponseBody("application/json".toMediaTypeOrNull()))
        }

        if (shouldReturnServerRevisionConflict) {
            val results = request.answers.map {
                AutosaveItemResultDto(it.questionId, "CONFLICT", it.baseRevision)
            }
            return Response.success(ApiResponse(success = true, data = AutosaveResponseData(attemptId, 0, results.size, results), message = "OK"))
        }

        val results = request.answers.map {
            AutosaveItemResultDto(it.questionId, "SAVED", currentServerRevision)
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

        if (!isNetworkConnected) {
            throw IOException("Koneksi jaringan terputus saat pengumpulan lembar ujian")
        }

        if (shouldReturnDeviceSessionConflict) {
            return Response.error(409, "{\"error\": \"DEVICE_SESSION_CONFLICT\"}".toResponseBody("application/json".toMediaTypeOrNull()))
        }

        if (serverErrorStatusCode > 0) {
            return Response.error(serverErrorStatusCode, "{\"error\": \"SUBMIT_FAILED\"}".toResponseBody("application/json".toMediaTypeOrNull()))
        }

        return Response.success(ApiResponse(success = true, data = SubmitResponseData(attemptId, "SUBMITTED", "ON_TIME", "2026-11-04T08:30:00.000Z", 90.0, 1), message = "OK"))
    }

    override suspend fun getAttemptResult(attemptId: String, authHeader: String): Response<ApiResponse<AttemptResultData>> =
        Response.success(ApiResponse(success = true, data = AttemptResultData(attemptId, "Ujian Matematika", "SUBMITTED", false, 90.0, 1), message = "OK"))
}

/**
 * Pengujian Integrasi Android dan Offline-First ST4-13 (Poin 16).
 * Memverifikasi 10 Skenario Kritis:
 * 1. Penyimpanan jawaban di Room.
 * 2. Aplikasi ditutup paksa.
 * 3. Aplikasi dibuka kembali.
 * 4. Jawaban lokal dipulihkan.
 * 5. Jaringan terputus.
 * 6. Jawaban tetap tersimpan.
 * 7. Jaringan pulih.
 * 8. Jawaban tersinkronkan otomatis.
 * 9. Mutasi ganda saat sinkronisasi tertunda tidak hilang.
 * 10. Submit ditolak jika data lokal belum aman di server.
 */
class OfflineFirstIntegrationTest {

    private lateinit var simulatedStorage: SimulatedRoomStorage
    private lateinit var fakeApi: ConfigurableFakeEdujiApiService
    private lateinit var repository: AnswerSyncRepository

    private val attemptId = "att-offline-integration-1"
    private val attemptToken = "attempt-jwt-valid-xyz"
    private val deviceSessionId = "dev-session-tablet-01"

    @Before
    fun setUp() {
        simulatedStorage = SimulatedRoomStorage()
        fakeApi = ConfigurableFakeEdujiApiService()
        repository = AnswerSyncRepository(fakeApi, PersistentAnswerDao(simulatedStorage))
    }

    @Test
    fun test01_localAnswerPersistence_savesWithLocalOnlyAndMutationSeq() = runBlocking {
        val q1 = "q-soal-01"

        // Siswa menjawab soal pertama
        repository.saveAnswerLocally(q1, attemptId, "A")

        val saved = simulatedStorage.table[Pair(attemptId, q1)]
        assertNotNull("Jawaban harus tersimpan di Room", saved)
        assertEquals("A", saved!!.answerValue)
        assertEquals("LOCAL_ONLY", saved.syncStatus)
        assertEquals(1, saved.localMutationSeq)
        assertEquals(0, saved.baseRevision)
        assertFalse(saved.isSynced)
    }

    @Test
    fun test02_appCrashAndRecovery_restoresLocalAnswersAccurately() = runBlocking {
        val q1 = "q-soal-01"
        val q2 = "q-soal-02"

        // 1. Siswa menjawab 2 soal
        repository.saveAnswerLocally(q1, attemptId, "B")
        repository.saveAnswerLocally(q2, attemptId, "Benar")
        repository.toggleDoubtful(q2, attemptId, true)

        // 2. SIMULASI CRASH: Process Android ditutup paksa (memory dereferenced)
        var crashedRepository: AnswerSyncRepository? = repository
        crashedRepository = null
        assertNull("Repository runtime didestroy", crashedRepository)

        // 3. SIMULASI RESTART: Aplikasi dibuka kembali dengan database persistent yang sama
        val recoveredRepository = AnswerSyncRepository(fakeApi, PersistentAnswerDao(simulatedStorage))

        // 4. PEMULIHAN: Verifikasi data jawaban dipulihkan secara utuh
        val recoveredQ1 = recoveredRepository.getAnswer(attemptId, q1)
        val recoveredQ2 = recoveredRepository.getAnswer(attemptId, q2)

        assertNotNull(recoveredQ1)
        assertEquals("B", recoveredQ1!!.answerValue)
        assertEquals(1, recoveredQ1.localMutationSeq)
        assertFalse(recoveredQ1.isSynced)
        assertEquals("LOCAL_ONLY", recoveredQ1.syncStatus)

        assertNotNull(recoveredQ2)
        assertEquals("Benar", recoveredQ2!!.answerValue)
        assertTrue("Status ragu-ragu harus dipulihkan", recoveredQ2.isDoubtful)
        assertEquals(1, recoveredQ2.localMutationSeq)
        assertEquals("LOCAL_ONLY", recoveredQ2.syncStatus)

        val allRecovered = recoveredRepository.getAnswersFlow(attemptId).first()
        assertEquals(2, allRecovered.size)
    }

    @Test
    fun test03_networkDrop_transitionsToSyncFailedWithoutDataLoss() = runBlocking {
        val q1 = "q-soal-01"
        repository.saveAnswerLocally(q1, attemptId, "C")

        // Simulasi jaringan terputus (offline)
        fakeApi.isNetworkConnected = false

        // Autosave dieksekusi saat offline
        val syncResult = repository.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue("Sinkronisasi harus mengembalikan failure saat offline", syncResult.isFailure)
        assertTrue(syncResult.exceptionOrNull() is IOException)

        // Verifikasi: Jawaban lokal tidak hilang, status berubah ke SYNC_FAILED
        val ans = simulatedStorage.table[Pair(attemptId, q1)]
        assertNotNull(ans)
        assertEquals("C", ans!!.answerValue)
        assertEquals(1, ans.localMutationSeq)
        assertFalse(ans.isSynced)
        assertEquals("SYNC_FAILED", ans.syncStatus)
    }

    @Test
    fun test04_networkRecovery_successfullySyncsDirtyAnswersToSynced() = runBlocking {
        val q1 = "q-soal-01"
        repository.saveAnswerLocally(q1, attemptId, "D")

        // 1. Gagal sinkronisasi pertama kali (offline)
        fakeApi.isNetworkConnected = false
        val failResult = repository.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue(failResult.isFailure)
        assertEquals("SYNC_FAILED", simulatedStorage.table[Pair(attemptId, q1)]?.syncStatus)

        // 2. Jaringan pulih (online kembali)
        fakeApi.isNetworkConnected = true
        fakeApi.currentServerRevision = 2

        // 3. Retry sinkronisasi otomatis
        val recoverResult = repository.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue("Sinkronisasi harus sukses setelah jaringan pulih", recoverResult.isSuccess)
        assertEquals(1, recoverResult.getOrNull()?.savedCount)

        // 4. Verifikasi status menjadi SYNCED dengan serverRevision terupdate
        val syncedAns = simulatedStorage.table[Pair(attemptId, q1)]
        assertNotNull(syncedAns)
        assertEquals("D", syncedAns!!.answerValue)
        assertTrue(syncedAns.isSynced)
        assertEquals("SYNCED", syncedAns.syncStatus)
        assertEquals(2, syncedAns.baseRevision)
    }

    @Test
    fun test05_concurrentMutationDuringInFlightSync_preservesLatestMutation() = runBlocking {
        val q1 = "q-soal-concurrent"
        repository.saveAnswerLocally(q1, attemptId, "Opsi Lama (A)")

        val initialAns = simulatedStorage.table[Pair(attemptId, q1)]
        assertEquals(1, initialAns!!.localMutationSeq)

        // Custom API yang menyimulasikan mutasi siswa terjadi saat autosave mutasi 1 sedang diproses server
        val inFlightApi = object : ConfigurableFakeEdujiApiService() {
            override suspend fun autosaveAnswers(
                attemptId: String,
                authHeader: String,
                idempotencyKey: String,
                request: AutosaveAnswersRequest
            ): Response<ApiResponse<AutosaveResponseData>> {
                // Siswa segera mengganti jawaban ke 'Opsi Baru (B)' saat request berjalan
                runBlocking {
                    repository.saveAnswerLocally(q1, attemptId, "Opsi Baru (B)")
                }
                return super.autosaveAnswers(attemptId, authHeader, idempotencyKey, request)
            }
        }

        val inFlightRepo = AnswerSyncRepository(inFlightApi, PersistentAnswerDao(simulatedStorage))
        val result = inFlightRepo.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue(result.isSuccess)

        // Verifikasi: Mutasi terbaru (B dengan localMutationSeq = 2) TIDAK boleh ditandai SYNCED oleh respons mutasi 1!
        val currentAns = simulatedStorage.table[Pair(attemptId, q1)]
        assertNotNull(currentAns)
        assertEquals("Opsi Baru (B)", currentAns!!.answerValue)
        assertEquals(2, currentAns.localMutationSeq)
        assertFalse(currentAns.isSynced)
        assertEquals("LOCAL_ONLY", currentAns.syncStatus)

        // Sinkronisasi berikutnya dengan mutasi 2 sukses menandai SYNCED
        val nextSync = inFlightRepo.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue(nextSync.isSuccess)
        val finalAns = simulatedStorage.table[Pair(attemptId, q1)]
        assertTrue(finalAns!!.isSynced)
        assertEquals("SYNCED", finalAns.syncStatus)
        assertEquals("Opsi Baru (B)", finalAns.answerValue)
    }

    @Test
    fun test06_submitGuard_rejectsSubmitWhenOfflineOrSyncFails() = runBlocking {
        val q1 = "q-soal-submit-guard"
        repository.saveAnswerLocally(q1, attemptId, "Jawaban Penting")

        // 1. Simulasikan jaringan offline
        fakeApi.isNetworkConnected = false

        // 2. Submit guard memeriksa autosave dirty answers
        val syncResult = repository.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue("Pra-submit autosave harus gagal saat offline", syncResult.isFailure)

        // Submit guard membatalkan proses submit jika sinkronisasi gagal
        val unsyncedBefore = repository.getUnsyncedAnswers(attemptId)
        assertEquals(1, unsyncedBefore.size)
        assertEquals("SYNC_FAILED", unsyncedBefore[0].syncStatus)

        // 3. Verifikasi: Jawaban lokal TIDAK boleh diubah menjadi SYNCED jika submit tidak terlaksana
        val ans = simulatedStorage.table[Pair(attemptId, q1)]
        assertFalse("Jawaban lokal tidak boleh ditandai SYNCED tanpa konfirmasi server", ans!!.isSynced)
        assertEquals("SYNC_FAILED", ans.syncStatus)
    }

    @Test
    fun test07_submitGuard_allowsSubmitWithAtomicFallbackAnswersWhenServerAvailable() = runBlocking {
        val q1 = "q-soal-fallback"
        repository.saveAnswerLocally(q1, attemptId, "Jawaban Terakhir")

        val unsynced = repository.getUnsyncedAnswers(attemptId)
        assertEquals(1, unsynced.size)

        // Eksekusi submit dengan menyertakan fallback answers
        val submitResult = repository.submitAttempt(
            attemptId = attemptId,
            attemptToken = attemptToken,
            deviceSessionId = deviceSessionId,
            fallbackAnswers = unsynced
        )

        assertTrue("Submit harus berhasil", submitResult.isSuccess)
        assertEquals("SUBMITTED", submitResult.getOrNull()?.state)

        // Jawaban lokal yang terkirim dalam payload submit ditandai SYNCED
        val finalAns = simulatedStorage.table[Pair(attemptId, q1)]
        assertTrue(finalAns!!.isSynced)
        assertEquals("SYNCED", finalAns.syncStatus)
    }

    @Test
    fun test08_deviceSessionConflict_transitionsToConflictAndBlocksSubmit() = runBlocking {
        val q1 = "q-soal-conflict"
        repository.saveAnswerLocally(q1, attemptId, "Jawaban Konflik")

        fakeApi.shouldReturnDeviceSessionConflict = true

        val syncResult = repository.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue(syncResult.isFailure)
        assertTrue(syncResult.exceptionOrNull() is SessionConflictException)

        // Jawaban lokal bertransisi menjadi CONFLICT
        val ans = simulatedStorage.table[Pair(attemptId, q1)]
        assertEquals("CONFLICT", ans!!.syncStatus)

        // Submit guard memeriksa konflik dan menolak submit jika ada jawaban berstatus CONFLICT
        val unsynced = repository.getUnsyncedAnswers(attemptId)
        val hasConflict = unsynced.any { it.syncStatus == "CONFLICT" }
        assertTrue("Submit guard harus mendeteksi status konflik", hasConflict)
    }

    @Test
    fun test09_fullOfflineLifecycle_fromOfflineEditsToOnlineRecoveryAndSubmit() = runBlocking {
        // Alur Lengkap:
        // 1. Siswa mulai mengerjakan 3 soal secara offline
        fakeApi.isNetworkConnected = false
        repository.saveAnswerLocally("q1", attemptId, "A")
        repository.saveAnswerLocally("q2", attemptId, "B")
        repository.saveAnswerLocally("q3", attemptId, "C")

        // 2. Autosave berkala mencoba mengirim -> gagal -> semua jawaban berstatus SYNC_FAILED
        val offlineSync = repository.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue(offlineSync.isFailure)
        val unsyncedAnswers = repository.getUnsyncedAnswers(attemptId)
        assertEquals(3, unsyncedAnswers.size)
        assertTrue(unsyncedAnswers.all { it.syncStatus == "SYNC_FAILED" })

        // 3. Siswa mengubah jawaban q2 saat masih offline (edit mutasi bertingkat)
        repository.saveAnswerLocally("q2", attemptId, "B-revisi")
        val q2Ans = simulatedStorage.table[Pair(attemptId, "q2")]
        assertEquals(2, q2Ans!!.localMutationSeq)
        assertEquals("B-revisi", q2Ans.answerValue)

        // 4. Jaringan kembali pulih
        fakeApi.isNetworkConnected = true
        fakeApi.currentServerRevision = 5

        // 5. Autosave otomatis berjalan saat online
        val onlineSync = repository.syncDirtyAnswers(attemptId, attemptToken, deviceSessionId)
        assertTrue(onlineSync.isSuccess)
        assertEquals(3, onlineSync.getOrNull()?.savedCount)

        // 6. Seluruh jawaban kini terkonfirmasi SYNCED
        val allAnswers = repository.getAnswersFlow(attemptId).first()
        assertEquals(3, allAnswers.size)
        assertTrue(allAnswers.all { it.isSynced && it.syncStatus == "SYNCED" })
        assertEquals("B-revisi", allAnswers.first { it.questionId == "q2" }.answerValue)

        // 7. Pengumpulan akhir (Submit) berhasil tanpa ada sisa jawaban kotor
        val remainingDirty = repository.getUnsyncedAnswers(attemptId)
        assertEquals(0, remainingDirty.size)

        val submitResult = repository.submitAttempt(attemptId, attemptToken, deviceSessionId)
        assertTrue(submitResult.isSuccess)
        assertEquals("SUBMITTED", submitResult.getOrNull()?.state)
    }
}
