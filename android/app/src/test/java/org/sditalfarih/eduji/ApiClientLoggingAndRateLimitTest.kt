package org.sditalfarih.eduji

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import okhttp3.logging.HttpLoggingInterceptor
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.ResponseBody.Companion.toResponseBody
import retrofit2.Response
import org.sditalfarih.eduji.core.model.ApiResponse
import org.sditalfarih.eduji.core.model.VerifyIdentityData
import org.sditalfarih.eduji.core.model.VerifyIdentityRequest
import org.sditalfarih.eduji.core.model.ClassGroupDto
import org.sditalfarih.eduji.core.model.StudentRosterItemDto
import org.sditalfarih.eduji.core.network.ApiClient
import org.sditalfarih.eduji.data.repository.RateLimitException
import org.sditalfarih.eduji.data.repository.StudentRepository
import org.sditalfarih.eduji.ui.viewmodel.StudentAuthViewModel
import java.io.IOException

@OptIn(ExperimentalCoroutinesApi::class)
class ApiClientLoggingAndRateLimitTest {

    private val testDispatcher = StandardTestDispatcher()

    @Before
    fun setUp() {
        Dispatchers.setMain(testDispatcher)
    }

    @After
    fun tearDown() {
        Dispatchers.resetMain()
    }

    @Test
    fun testApiClientLogging_disabledOnReleaseAndEnabledOnDebug() {
        // Build Release: Logging HTTP harus Level.NONE (Poin 10)
        ApiClient.configureLogging(debug = false)
        assertEquals(HttpLoggingInterceptor.Level.NONE, ApiClient.getLoggingLevel())

        // Build Debug: Logging HTTP dapat aktif dengan Level.BODY untuk diagnostik (Poin 10)
        ApiClient.configureLogging(debug = true)
        assertEquals(HttpLoggingInterceptor.Level.BODY, ApiClient.getLoggingLevel())

        // Kembalikan ke release secara aman
        ApiClient.configureLogging(debug = false)
        assertEquals(HttpLoggingInterceptor.Level.NONE, ApiClient.getLoggingLevel())
    }

    @Test
    fun testStudentAuthViewModel_doesNotCountNetworkErrorsAsCredentialFailures() = runTest {
        val fakeApi = object : FakeEdujiApiService() {
            override suspend fun verifyIdentity(request: VerifyIdentityRequest): Response<ApiResponse<VerifyIdentityData>> {
                throw IOException("Koneksi Wi-Fi LAN sekolah terputus")
            }
        }
        val fakeRepo = StudentRepository(
            api = fakeApi,
            sessionDao = FakeStudentSessionDao()
        )

        val viewModel = StudentAuthViewModel(fakeRepo)
        val selectedClass = ClassGroupDto("cg-1", "4A", 4)
        val selectedStudent = StudentRosterItemDto("s-1", "001", "Ahmad Farih", "4A")

        viewModel.selectClassGroup(selectedClass)
        viewModel.selectStudent(selectedStudent)
        viewModel.onStudentIdChanged("STD-999")

        // Eksekusi verifikasi identitas 5 kali saat jaringan bermasalah
        for (i in 1..5) {
            viewModel.verifyIdentity {}
            testDispatcher.scheduler.advanceUntilIdle()
        }

        // Verifikasi Poin 11: Gangguan jaringan TIDAK boleh mengunci siswa dan TIDAK menambah hitungan kegagalan kredensial
        val state = viewModel.uiState.value
        assertEquals(0, state.failedAttempts)
        assertEquals(0, state.lockoutRemainingSeconds)
        assertTrue(state.errorMessage!!.contains("Koneksi ke server sekolah terputus"))
    }

    @Test
    fun testStudentAuthViewModel_handlesServerRateLimit429Accurately() = runTest {
        val fakeApi = object : FakeEdujiApiService() {
            override suspend fun verifyIdentity(request: VerifyIdentityRequest): Response<ApiResponse<VerifyIdentityData>> {
                val errorBody = "{\"success\":false,\"error\":\"TOO_MANY_ATTEMPTS\",\"message\":\"Terlalu banyak kesalahan input ID Siswa. Harap tunggu 90 detik sebelum mencoba lagi.\",\"retry_after_seconds\":90}"
                    .toResponseBody("application/json".toMediaTypeOrNull())
                return Response.error(429, errorBody)
            }
        }
        val fakeRepo = StudentRepository(
            api = fakeApi,
            sessionDao = FakeStudentSessionDao()
        )

        val viewModel = StudentAuthViewModel(fakeRepo)
        viewModel.selectClassGroup(ClassGroupDto("cg-1", "4A", 4))
        viewModel.selectStudent(StudentRosterItemDto("s-1", "001", "Ahmad Farih", "4A"))
        viewModel.onStudentIdChanged("STD-123")

        viewModel.verifyIdentity {}
        testDispatcher.scheduler.advanceUntilIdle()

        // Verifikasi Poin 11: Mengikuti retry_after_seconds dari server (90 detik)
        val state = viewModel.uiState.value
        assertEquals(5, state.failedAttempts)
        assertEquals(90, state.lockoutRemainingSeconds)
        assertTrue(state.errorMessage!!.contains("90 detik"))

        // Simulasikan 30 detik berlalu
        advanceTimeBy(30_000)
        testDispatcher.scheduler.runCurrent()
        assertEquals(60, viewModel.uiState.value.lockoutRemainingSeconds)
    }
}
