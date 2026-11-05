package org.sditalfarih.eduji.core.network

import org.sditalfarih.eduji.core.model.ApiResponse
import org.sditalfarih.eduji.core.model.AttemptResultData
import org.sditalfarih.eduji.core.model.AutosaveAnswersRequest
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
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Path
import retrofit2.http.Query

interface EdujiApiService {

    // 1. Splash & Profile
    @GET("school-profile")
    suspend fun getSchoolProfile(): Response<ApiResponse<SchoolProfileDto>>

    // 2. Class discovery (8 rombel)
    @GET("students/classes")
    suspend fun getClasses(): Response<ApiResponse<List<ClassGroupDto>>>

    // 3. Roster discovery (A03B)
    @GET("students/roster")
    suspend fun getRoster(
        @Query("class_group_id") classGroupId: String
    ): Response<ApiResponse<List<StudentRosterItemDto>>>

    // 4. Verify Identity (A05, D-58)
    @POST("students/verify-identity")
    suspend fun verifyIdentity(
        @Body request: VerifyIdentityRequest
    ): Response<ApiResponse<VerifyIdentityData>>

    // 5. Available Exams (A04)
    @GET("student-exam/exams")
    suspend fun getAvailableExams(
        @Header("Authorization") authHeader: String
    ): Response<ApiResponse<ExamListResponseData>>

    // 6. Start Attempt (A06)
    @POST("student-exam/exams/{id}/start")
    suspend fun startAttempt(
        @Path("id") examId: String,
        @Header("Authorization") authHeader: String,
        @Body request: StartAttemptRequest
    ): Response<ApiResponse<StartAttemptResponseData>>

    // 7. Resume Attempt (A15)
    @POST("student-exam/attempts/{id}/resume")
    suspend fun resumeAttempt(
        @Path("id") attemptId: String,
        @Header("Authorization") authHeader: String,
        @Body request: ResumeAttemptRequest
    ): Response<ApiResponse<StartAttemptResponseData>>

    // 8. Autosave Answers (A07, Idempotent F-01/F-03)
    @PUT("student-exam/attempts/{id}/answers")
    suspend fun autosaveAnswers(
        @Path("id") attemptId: String,
        @Header("Authorization") authHeader: String,
        @Header("Idempotency-Key") idempotencyKey: String,
        @Body request: AutosaveAnswersRequest
    ): Response<ApiResponse<AutosaveResponseData>>

    // 9. Submit Attempt (A09/A10, Idempotent D-63)
    @POST("student-exam/attempts/{id}/submit")
    suspend fun submitAttempt(
        @Path("id") attemptId: String,
        @Header("Authorization") authHeader: String,
        @Header("Idempotency-Key") idempotencyKey: String,
        @Body request: SubmitAttemptRequest
    ): Response<ApiResponse<SubmitResponseData>>

    // 10. Attempt Result (A10, D-54)
    @GET("student-exam/attempts/{id}/result")
    suspend fun getAttemptResult(
        @Path("id") attemptId: String,
        @Header("Authorization") authHeader: String
    ): Response<ApiResponse<AttemptResultData>>
}
