package com.eduji.cbt.data.remote.dto

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class ApiResponse<T>(
    @SerialName("success")
    val success: Boolean = true,

    @SerialName("statusCode")
    val statusCode: Int? = null,

    @SerialName("message")
    val message: String? = null,

    @SerialName("data")
    val data: T? = null
)

@Serializable
data class ClassGroupDto(
    @SerialName("id")
    val id: String,

    @SerialName("name")
    val name: String,

    @SerialName("gradeLevel")
    val gradeLevel: Int? = null
)

@Serializable
data class RosterResponseData(
    @SerialName("classGroupId")
    val classGroupId: String? = null,

    @SerialName("className")
    val className: String? = null,

    @SerialName("totalStudents")
    val totalStudents: Int = 0,

    @SerialName("roster")
    val roster: List<StudentRosterItemDto> = emptyList()
)

@Serializable
data class StudentRosterItemDto(
    @SerialName("id")
    val id: String,

    @SerialName("studentId")
    val studentId: String,

    @SerialName("name")
    val name: String = "",

    @SerialName("fullName")
    val fullName: String = "",

    @SerialName("isActive")
    val isActive: Boolean = true
) {
    val displayName: String
        get() = if (fullName.isNotBlank()) fullName else name
}

@Serializable
data class VerifyIdentityRequest(
    @SerialName("classGroupId")
    val classGroupId: String,

    @SerialName("studentId")
    val studentId: String,

    @SerialName("fullName")
    val fullName: String
)

@Serializable
data class StudentProfileDto(
    @SerialName("id")
    val id: String,

    @SerialName("studentId")
    val studentId: String,

    @SerialName("fullName")
    val fullName: String,

    @SerialName("classGroupId")
    val classGroupId: String,

    @SerialName("className")
    val className: String
)

@Serializable
data class VerifyIdentityData(
    @SerialName("sessionToken")
    val sessionToken: String,

    @SerialName("student")
    val student: StudentProfileDto
)

@Serializable
data class VerifyIdentityResponse(
    @SerialName("message")
    val message: String = "",

    @SerialName("sessionToken")
    val sessionToken: String = "",

    @SerialName("student")
    val student: StudentProfileDto? = null
)

@Serializable
data class ClassAccessDto(
    @SerialName("status")
    val status: String? = "NOT_OPEN",

    @SerialName("at")
    val at: String? = null,

    @SerialName("ov")
    val ov: String? = null
)

@Serializable
data class ExamListItemDto(
    @SerialName("id")
    val id: String,

    @SerialName("title")
    val title: String,

    @SerialName("subject")
    val subject: String? = null,

    @SerialName("teacherName")
    val teacherName: String? = null,

    @SerialName("status")
    val status: String? = "ACTIVE",

    @SerialName("durationMinutes")
    val durationMinutes: Int? = 60,

    @SerialName("questionsCount")
    val questionsCount: Int? = 0,

    @SerialName("totalPoints")
    val totalPoints: Double? = 100.0,

    @SerialName("accessMap")
    val accessMap: Map<String, ClassAccessDto> = emptyMap()
) {
    fun isAccessOpen(className: String): Boolean {
        val acc = accessMap[className]
        return acc?.status == "OPEN"
    }

    fun getAccessStatusText(className: String): String {
        val acc = accessMap[className]
        return when (acc?.status) {
            "OPEN" -> "Sedang Berlangsung"
            "ACCESS_CLOSED" -> "Terkunci (Ditutup)"
            else -> "Belum Dibuka"
        }
    }
}

@Serializable
data class ExamQuestionSnapshotDto(
    @SerialName("title")
    val title: String? = null,

    @SerialName("type")
    val type: String? = null, // MULTIPLE_CHOICE | TRUE_FALSE | SHORT_ANSWER | ESSAY

    @SerialName("content")
    val content: String? = null,

    @SerialName("options")
    val options: List<String>? = null,

    @SerialName("weight")
    val weight: Double? = 1.0
)

@Serializable
data class ExamQuestionItemDto(
    @SerialName("question_id")
    val questionId: String,

    @SerialName("display_order")
    val displayOrder: Int? = 1,

    @SerialName("weight_override")
    val weightOverride: Double? = null,

    @SerialName("question_snapshot")
    val questionSnapshot: ExamQuestionSnapshotDto? = null
)

@Serializable
data class ExamDetailDto(
    @SerialName("id")
    val id: String,

    @SerialName("title")
    val title: String,

    @SerialName("subject_name")
    val subjectName: String? = null,

    @SerialName("teacher_name")
    val teacherName: String? = null,

    @SerialName("status")
    val status: String? = null,

    @SerialName("questions_count")
    val questionsCount: Int? = 0,

    @SerialName("questions")
    val questions: List<ExamQuestionItemDto> = emptyList()
)

@Serializable
data class AutosaveItemDto(
    @SerialName("question_id")
    val questionId: String,

    @SerialName("answer_value")
    val answerValue: String? = null,

    @SerialName("base_revision")
    val baseRevision: Int = 1,

    @SerialName("local_mutation_seq")
    val localMutationSeq: Int = 0,

    @SerialName("client_recorded_at")
    val clientRecordedAt: String
)

@Serializable
data class AutosaveBatchRequest(
    @SerialName("device_session_id")
    val deviceSessionId: String,

    @SerialName("answers")
    val answers: List<AutosaveItemDto>
)

@Serializable
data class AutosaveBatchResponse(
    @SerialName("success")
    val success: Boolean = true,

    @SerialName("synced_count")
    val syncedCount: Int = 0,

    @SerialName("server_recorded_at")
    val serverRecordedAt: String? = null
)

/**
 * Answer item inside SubmitAttemptRequest matching backend AnswerItemDto
 */
@Serializable
data class AnswerItemDto(
    @SerialName("questionId")
    val questionId: String,

    @SerialName("answerValue")
    val answerValue: String? = null,

    @SerialName("clientRecordedAt")
    val clientRecordedAt: String? = null
)

/**
 * Request payload for submitting student exam attempt matching backend SubmitAttemptDto
 */
@Serializable
data class SubmitAttemptRequest(
    @SerialName("studentId")
    val studentId: String,

    @SerialName("classGroupId")
    val classGroupId: String? = null,

    @SerialName("attemptNumber")
    val attemptNumber: Int? = 1,

    @SerialName("startedAt")
    val startedAt: String? = null,

    @SerialName("submittedAt")
    val submittedAt: String? = null,

    @SerialName("answers")
    val answers: List<AnswerItemDto> = emptyList()
)

@Serializable
data class SubmitAttemptResponse(
    @SerialName("message")
    val message: String? = null,

    @SerialName("attemptId")
    val attemptId: String? = null,

    @SerialName("provisionalScore")
    val provisionalScore: Double? = null,

    @SerialName("arrivalStatus")
    val arrivalStatus: String? = null // ON_TIME | LATE
)
