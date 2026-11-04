package org.sditalfarih.eduji

import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.sditalfarih.eduji.core.database.dao.StudentSessionDao
import org.sditalfarih.eduji.core.database.entity.StudentSessionEntity
import org.sditalfarih.eduji.core.model.ApiResponse
import org.sditalfarih.eduji.core.model.VerifyIdentityData
import org.sditalfarih.eduji.core.model.VerifyIdentityRequest
import org.sditalfarih.eduji.core.security.SecureTokenStorage
import org.sditalfarih.eduji.data.repository.StudentRepository
import retrofit2.Response

class FakeStudentSessionDao : StudentSessionDao {
    var storedSession: StudentSessionEntity? = null

    override suspend fun getActiveSession(): StudentSessionEntity? = storedSession

    override fun getActiveSessionFlow() = kotlinx.coroutines.flow.flowOf(storedSession)

    override suspend fun saveSession(session: StudentSessionEntity) {
        storedSession = session
    }

    override suspend fun clearSession() {
        storedSession = null
    }
}

class SecureTokenStorageTest {

    private lateinit var fakeDao: FakeStudentSessionDao
    private lateinit var repository: StudentRepository

    @Before
    fun setUp() {
        SecureTokenStorage.clearAll()
        fakeDao = FakeStudentSessionDao()

        val fakeApi = object : FakeEdujiApiService() {
            override suspend fun verifyIdentity(request: VerifyIdentityRequest): Response<ApiResponse<VerifyIdentityData>> {
                return Response.success(
                    ApiResponse(
                        success = true,
                        message = "OK",
                        data = VerifyIdentityData(
                            studentUid = "uid-farih-001",
                            studentId = request.studentId,
                            fullName = request.fullName,
                            classGroup = "4A",
                            identityToken = "jwt-secret-token-identity-xyz-12345"
                        )
                    )
                )
            }
        }

        repository = StudentRepository(fakeApi, fakeDao, SecureTokenStorage)
    }

    @Test
    fun testSecureTokenStorage_savesAndRetrievesToken() {
        SecureTokenStorage.saveIdentityToken("test-jwt-token-999")
        assertEquals("test-jwt-token-999", SecureTokenStorage.getIdentityToken())

        SecureTokenStorage.clearIdentityToken()
        assertNull(SecureTokenStorage.getIdentityToken())
    }

    @Test
    fun testVerifyIdentity_doesNotPersistRawTokenInRoomDatabase() = runBlocking {
        val result = repository.verifyIdentity(
            classGroupId = "cg-4a",
            studentId = "STD-001",
            fullName = "Ahmad Farih"
        )

        assertTrue(result.isSuccess)

        // 1. Verifikasi Room database TIDAK memuat token mentah (Poin 9 & SECURITY.md)
        val roomEntity = fakeDao.storedSession
        assertNotNull(roomEntity)
        assertEquals("uid-farih-001", roomEntity!!.studentUid)
        assertEquals("STD-001", roomEntity.studentId)
        assertEquals("Ahmad Farih", roomEntity.fullName)
        assertEquals("", roomEntity.identityToken) // Kosong di database Room!

        // 2. Verifikasi token aman tersimpan di SecureTokenStorage
        val secureToken = SecureTokenStorage.getIdentityToken()
        assertEquals("jwt-secret-token-identity-xyz-12345", secureToken)

        // 3. Verifikasi getActiveSession() merekonstruksi sesi lengkap dengan token dari SecureTokenStorage
        val activeSession = repository.getActiveSession()
        assertNotNull(activeSession)
        assertEquals("jwt-secret-token-identity-xyz-12345", activeSession!!.identityToken)

        // 4. Verifikasi activeSessionFlow juga mengembalikan sesi dengan token
        val flowSession = repository.activeSessionFlow.first()
        assertNotNull(flowSession)
        assertEquals("jwt-secret-token-identity-xyz-12345", flowSession!!.identityToken)
    }

    @Test
    fun testClearSession_wipesBothRoomAndSecureTokenStorage() = runBlocking {
        repository.verifyIdentity("cg-4a", "STD-001", "Ahmad Farih")
        assertNotNull(fakeDao.storedSession)
        assertNotNull(SecureTokenStorage.getIdentityToken())

        // Siswa logout / sesi dicabut
        repository.clearSession()

        // Verifikasi Room bersih
        assertNull(fakeDao.storedSession)
        assertNull(repository.getActiveSession())

        // Verifikasi SecureTokenStorage bersih
        assertNull(SecureTokenStorage.getIdentityToken())
    }

    @Test
    fun testSessionRecovery_restoresTokenAfterAppRestart() = runBlocking {
        // Simulasikan sesi sebelum aplikasi ditutup
        repository.verifyIdentity("cg-4a", "STD-001", "Ahmad Farih")
        val savedUid = fakeDao.storedSession!!.studentUid

        // Simulasikan instansiasi repository baru (aplikasi dibuka kembali / crash recovery)
        val newRepoInstance = StudentRepository(
            api = object : FakeEdujiApiService() {},
            sessionDao = fakeDao,
            tokenStorage = SecureTokenStorage
        )

        val recoveredSession = newRepoInstance.getActiveSession()
        assertNotNull(recoveredSession)
        assertEquals(savedUid, recoveredSession!!.studentUid)
        assertEquals("jwt-secret-token-identity-xyz-12345", recoveredSession.identityToken)
    }
}
