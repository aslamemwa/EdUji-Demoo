package com.eduji.cbt.data.remote

import com.eduji.cbt.data.remote.dto.ApiResponse
import com.eduji.cbt.data.remote.dto.AutosaveBatchRequest
import com.eduji.cbt.data.remote.dto.AutosaveBatchResponse
import com.eduji.cbt.data.remote.dto.ClassGroupDto
import com.eduji.cbt.data.remote.dto.ExamDetailDto
import com.eduji.cbt.data.remote.dto.ExamListItemDto
import com.eduji.cbt.data.remote.dto.ReportSecurityEventRequest
import com.eduji.cbt.data.remote.dto.ReportSecurityEventResponse
import com.eduji.cbt.data.remote.dto.RosterResponseData
import com.eduji.cbt.data.remote.dto.SchoolProfileDto
import com.eduji.cbt.data.remote.dto.StudentRosterItemDto
import com.eduji.cbt.data.remote.dto.SubmitAttemptRequest
import com.eduji.cbt.data.remote.dto.SubmitAttemptResponse
import com.eduji.cbt.data.remote.dto.VerifyIdentityData
import com.eduji.cbt.data.remote.dto.VerifyIdentityRequest
import com.eduji.cbt.data.remote.dto.VerifyIdentityResponse
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

interface EdujiApiService {

    /**
     * Mengambil profil sekolah & status sesi operasional global publik (D-03, D-61, D-69)
     */
    @GET("master-data/school-profile")
    suspend fun getSchoolProfile(): Response<ApiResponse<SchoolProfileDto>>

    /**
     * Mengambil daftar rombel kelas aktif (M01 / A02)
     */
    @GET("students/classes")
    suspend fun getClasses(): Response<ApiResponse<List<ClassGroupDto>>>

    /**
     * Mengambil daftar nama lengkap siswa aktif per rombel (M01 / A03B)
     */
    @GET("students/roster/{classGroupId}")
    suspend fun getRoster(
        @Path("classGroupId") classGroupId: String
    ): Response<ApiResponse<RosterResponseData>>

    /**
     * Verifikasi identitas tuple 3-variabel (D-58 / A05)
     */
    @POST("students/verify-identity")
    suspend fun verifyIdentity(
        @Body request: VerifyIdentityRequest
    ): Response<ApiResponse<VerifyIdentityData>>

    /**
     * Mengambil daftar ujian aktif untuk rombel siswa (M02 / A04)
     */
    @GET("exams")
    suspend fun getActiveExams(
        @Query("classId") classId: String,
        @Query("status") status: String = "ACTIVE",
        @Header("Authorization") bearerToken: String
    ): Response<ApiResponse<List<ExamListItemDto>>>

    /**
     * Mengambil detail paket ujian lengkap beserta butir soal snapshot (M03 / A06 & A07)
     */
    @GET("exams/{id}")
    suspend fun getExamById(
        @Path("id") examId: String,
        @Header("Authorization") bearerToken: String
    ): Response<ApiResponse<ExamDetailDto>>

    /**
     * Autosave batch lembar jawaban offline-first ke backend NestJS (Dokumen 09)
     */
    @POST("exams/{id}/autosave")
    suspend fun autosaveBatch(
        @Path("id") examId: String,
        @Header("Authorization") bearerToken: String,
        @Header("Idempotency-Key") idempotencyKey: String? = null,
        @Body request: AutosaveBatchRequest
    ): Response<ApiResponse<AutosaveBatchResponse>>

    /**
     * Submit lembar ujian siswa (A09 / A10)
     */
    @POST("exams/{id}/submit-attempt")
    suspend fun submitAttempt(
        @Path("id") examId: String,
        @Header("Authorization") bearerToken: String,
        @Body request: SubmitAttemptRequest
    ): Response<ApiResponse<SubmitAttemptResponse>>

    /**
     * Melaporkan peristiwa keamanan Kiosk Android secara observasional & idempoten (ST7-03 / D-22)
     */
    @POST("exams/{id}/security-events")
    suspend fun reportSecurityEvent(
        @Path("id") examId: String,
        @Header("Authorization") bearerToken: String,
        @Body request: ReportSecurityEventRequest
    ): Response<ApiResponse<ReportSecurityEventResponse>>
}
