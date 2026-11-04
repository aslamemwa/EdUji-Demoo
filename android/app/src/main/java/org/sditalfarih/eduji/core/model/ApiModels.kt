package org.sditalfarih.eduji.core.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class ApiResponse<T>(
    val success: Boolean,
    val data: T? = null,
    val message: String? = null,
    val error: String? = null
)

@Serializable
data class SchoolProfileDto(
    @SerialName("app_name") val appName: String = "EdUji",
    @SerialName("school_name") val schoolName: String = "SDIT Al-Farih",
    val timezone: String = "Asia/Makassar",
    @SerialName("logo_url") val logoUrl: String? = null,
    val address: String? = null
)

@Serializable
data class ClassGroupDto(
    val id: String,
    val name: String,
    @SerialName("grade_level") val gradeLevel: Int
)

@Serializable
data class StudentRosterItemDto(
    val id: String,
    @SerialName("student_id") val studentId: String? = null,
    @SerialName("full_name") val fullName: String,
    @SerialName("class_name") val className: String
)

@Serializable
data class VerifyIdentityRequest(
    @SerialName("class_group_id") val classGroupId: String,
    @SerialName("student_id") val studentId: String,
    @SerialName("full_name") val fullName: String
)

@Serializable
data class VerifyIdentityData(
    @SerialName("student_uid") val studentUid: String,
    @SerialName("student_id") val studentId: String,
    @SerialName("full_name") val fullName: String,
    @SerialName("class_group") val classGroup: String,
    @SerialName("identity_token") val identityToken: String
)

@Serializable
data class ExamCardDto(
    @SerialName("exam_id") val examId: String,
    val title: String,
    @SerialName("subject_name") val subjectName: String,
    @SerialName("question_count") val questionCount: Int,
    @SerialName("access_status") val accessStatus: String,
    @SerialName("can_start") val canStart: Boolean,
    @SerialName("has_in_progress_attempt") val hasInProgressAttempt: Boolean = false,
    @SerialName("in_progress_attempt_id") val inProgressAttemptId: String? = null,
    @SerialName("status_badge") val statusBadge: String = "Belum Dibuka"
)

@Serializable
data class ExamListResponseData(
    @SerialName("session_status") val sessionStatus: String = "OPEN",
    val exams: List<ExamCardDto> = emptyList()
)

@Serializable
data class StartAttemptRequest(
    @SerialName("device_session_id") val deviceSessionId: String
)

@Serializable
data class MediaAssetDto(
    val url: String,
    val sha256: String,
    @SerialName("size_bytes") val sizeBytes: Long,
    @SerialName("question_id") val questionId: String
)

@Serializable
data class QuestionOptionDto(
    val id: String,
    @SerialName("option_label") val optionLabel: String,
    val content: String,
    @SerialName("display_order") val displayOrder: Int
)

@Serializable
data class QuestionDto(
    val id: String,
    @SerialName("display_order") val displayOrder: Int,
    @SerialName("question_type") val questionType: String, // MULTIPLE_CHOICE, TRUE_FALSE, SHORT_ANSWER, ESSAY
    val content: String,
    @SerialName("attachment_ref") val attachmentRef: String? = null,
    @SerialName("server_revision") val serverRevision: Int = 0,
    @SerialName("current_answer") val currentAnswer: String? = null,
    val options: List<QuestionOptionDto> = emptyList()
)

@Serializable
data class StartAttemptResponseData(
    @SerialName("attempt_id") val attemptId: String,
    @SerialName("attempt_token") val attemptToken: String,
    @SerialName("device_session_id") val deviceSessionId: String,
    @SerialName("attempt_number") val attemptNumber: Int,
    @SerialName("media_assets") val mediaAssets: List<MediaAssetDto> = emptyList(),
    val questions: List<QuestionDto> = emptyList()
)

@Serializable
data class ResumeAttemptRequest(
    @SerialName("device_session_id") val deviceSessionId: String
)

@Serializable
data class AnswerItemDto(
    @SerialName("question_id") val questionId: String,
    @SerialName("answer_value") val answerValue: String? = null,
    @SerialName("base_revision") val baseRevision: Int = 0,
    @SerialName("local_mutation_seq") val localMutationSeq: Int = 0,
    @SerialName("client_recorded_at") val clientRecordedAt: String? = null
)

@Serializable
data class AutosaveAnswersRequest(
    @SerialName("device_session_id") val deviceSessionId: String,
    val answers: List<AnswerItemDto>
)

@Serializable
data class AutosaveItemResultDto(
    @SerialName("question_id") val questionId: String,
    val status: String,
    @SerialName("server_revision") val serverRevision: Int
)

@Serializable
data class AutosaveResponseData(
    @SerialName("attempt_id") val attemptId: String = "",
    @SerialName("saved_count") val savedCount: Int = 0,
    @SerialName("conflict_count") val conflictCount: Int = 0,
    val results: List<AutosaveItemResultDto> = emptyList()
)

@Serializable
data class SubmitAttemptRequest(
    @SerialName("device_session_id") val deviceSessionId: String? = null,
    val answers: List<AnswerItemDto>? = null
)

@Serializable
data class SubmitResponseData(
    @SerialName("attempt_id") val attemptId: String,
    val state: String = "SUBMITTED",
    @SerialName("arrival_status") val arrivalStatus: String = "ON_TIME", // ON_TIME or LATE
    @SerialName("received_at") val receivedAt: String? = null,
    @SerialName("provisional_score") val provisionalScore: Double = 0.0,
    @SerialName("unreviewed_essay_count") val unreviewedEssayCount: Int = 0,
    val message: String? = null
)

@Serializable
data class AttemptResultData(
    @SerialName("attempt_id") val attemptId: String,
    @SerialName("exam_title") val examTitle: String,
    val state: String,
    @SerialName("is_published") val isPublished: Boolean,
    @SerialName("provisional_score") val provisionalScore: Double = 0.0,
    @SerialName("unreviewed_essay_count") val unreviewedEssayCount: Int = 0,
    @SerialName("final_score") val finalScore: Double? = null,
    @SerialName("published_at") val publishedAt: String? = null,
    val disclaimer: String? = null
)
