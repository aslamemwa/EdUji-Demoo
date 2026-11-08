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
data class SchoolProfileDto(
    @SerialName("schoolName")
    val schoolName: String = "SDIT Al-Farih",

    @SerialName("timezone")
    val timezone: String = "Asia/Makassar",

    @SerialName("logoPath")
    val logoPath: String? = null,

    @SerialName("lockTime")
    val lockTime: String? = null,

    @SerialName("isManuallyClosed")
    val isManuallyClosed: Boolean = false,

    @SerialName("sessionStatus")
    val sessionStatus: String = "OPEN"
) {
    val isOperationalClosed: Boolean
        get() = isManuallyClosed || sessionStatus != "OPEN"
}

@Serializable
data class ClassAccessDto(
    @SerialName("status")
    val status: String? = "NOT_OPEN",

    @SerialName("at")
    val at: String? = null,

    @SerialName("autoOpen")
    val autoOpen: String? = null,

    @SerialName("autoClose")
    val autoClose: String? = null,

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
    val accessMap: Map<String, ClassAccessDto> = emptyMap(),

    @SerialName("studentAttemptState")
    val studentAttemptState: String? = null,

    @SerialName("hasActiveRemedial")
    val hasActiveRemedial: Boolean = false,

    @SerialName("allowedAttemptNumber")
    val allowedAttemptNumber: Int = 1,

    @SerialName("canStudentStart")
    val canStudentStart: Boolean? = null,

    @SerialName("studentAccessReason")
    val studentAccessReason: String? = null,

    @SerialName("isOperationalSessionClosed")
    val isOperationalSessionClosed: Boolean = false
) {
    fun getRawClassAccessStatus(className: String): String {
        if (status == "CLOSED") return "COMPLETED"
        when (studentAccessReason) {
            "COMPLETED" -> return "COMPLETED"
            "ACCESS_CLOSED", "OPERATIONAL_SESSION_CLOSED" -> return "ACCESS_CLOSED"
            "OPEN" -> return "OPEN"
            "NOT_OPEN" -> return "NOT_OPEN"
        }
        val accStatus = accessMap[className]?.status?.trim()?.uppercase()
        return accStatus?.takeIf { it.isNotBlank() } ?: "NOT_OPEN"
    }

    /**
     * Evaluasi apakah siswa diizinkan membuka ujian ini berdasarkan 4-variabel server (D-46).
     * Fallback ke status `ExamClassAccess = OPEN` hanya bila field `canStudentStart` belum ada.
     */
    fun isAccessOpen(className: String): Boolean {
        return canStudentStart ?: (getRawClassAccessStatus(className) == "OPEN")
    }

    val isAlreadySubmittedWithoutRemedial: Boolean
        get() = studentAttemptState == "SUBMITTED" && !hasActiveRemedial

    val isRemedialReady: Boolean
        get() = hasActiveRemedial && (canStudentStart != false)

    /**
     * Label status kanonis Bahasa Indonesia sesuai D-48 & A04/A12.
     */
    fun getAccessStatusText(className: String): String {
        if (isAlreadySubmittedWithoutRemedial) return "Sudah Dikerjakan"
        if (isRemedialReady) return "Izin Aktif"
        return when (getRawClassAccessStatus(className)) {
            "OPEN" -> "Sedang Dibuka"
            "ACCESS_CLOSED" -> "Akses Ditutup"
            "COMPLETED" -> "Selesai"
            else -> "Belum Dibuka"
        }
    }

    /**
     * Pesan statis resmi sesuai PROJECT_BASELINE.md §5.10, D-45, & A04.
     */
    fun getStaticStatusMessage(className: String): String? {
        if (isAlreadySubmittedWithoutRemedial) {
            return "Kamu sudah pernah mengirimkan ujian ini. Kalau ikut ujian ulang (remedial), minta izin kepada Bapak/Ibu Guru."
        }
        if (isRemedialReady) {
            return "Izin ujian ulang: 1 kali"
        }
        if (studentAccessReason == "OPERATIONAL_SESSION_CLOSED") {
            return "Hari ini ujian sudah ditutup"
        }
        return when (getRawClassAccessStatus(className)) {
            "OPEN" -> null
            "ACCESS_CLOSED" -> "Akses ujian ditutup"
            "COMPLETED" -> "Ujian sudah selesai"
            else -> "Ujian belum dimulai"
        }
    }
}

@Serializable
data class ExamSettingsDto(
    @SerialName("shuffleQ")
    val shuffleQ: Boolean = false,

    @SerialName("shuffleOpt")
    val shuffleOpt: Boolean = false
)

@Serializable
data class QuestionOptionDetailDto(
    @SerialName("label")
    val label: String = "",

    @SerialName("content")
    val content: String = ""
)

@Serializable
data class ExamQuestionItemDto(
    @SerialName("id")
    val id: String,

    @SerialName("examQuestionId")
    val examQuestionId: String? = null,

    @SerialName("displayOrder")
    val displayOrder: Int = 1,

    @SerialName("type")
    val type: String = "pg", // "pg" | "bs" | "js" | "es"

    @SerialName("subject")
    val subject: String? = null,

    @SerialName("text")
    val text: String = "",

    @SerialName("points")
    val points: Double = 1.0,

    @SerialName("weight")
    val weight: Double = 1.0,

    @SerialName("required")
    val required: Boolean = true,

    @SerialName("attachmentRef")
    val attachmentRef: String? = null,

    @SerialName("options")
    val options: List<String> = emptyList(),

    @SerialName("optionsDetail")
    val optionsDetail: List<QuestionOptionDetailDto> = emptyList()
) {
    /**
     * Maps frontend/backend short question code ('pg', 'bs', 'js', 'es')
     * to canonical database/Room enum (Dokumen 09 §1 & D-17).
     */
    val canonicalQuestionType: String
        get() = when (type.trim().lowercase()) {
            "pg", "multiple_choice" -> "MULTIPLE_CHOICE"
            "bs", "true_false" -> "TRUE_FALSE"
            "js", "short_answer" -> "SHORT_ANSWER"
            "es", "essay" -> "ESSAY"
            else -> "MULTIPLE_CHOICE"
        }

    val effectivePoints: Double
        get() = when {
            points > 0.0 -> points
            weight > 0.0 -> weight
            else -> 1.0
        }
}

@Serializable
data class ExamDetailDto(
    @SerialName("id")
    val id: String,

    @SerialName("title")
    val title: String,

    @SerialName("subject")
    val subject: String? = null,

    @SerialName("subjectId")
    val subjectId: String? = null,

    @SerialName("prep")
    val prep: String? = null,

    @SerialName("status")
    val status: String? = null,

    @SerialName("teacherName")
    val teacherName: String? = null,

    @SerialName("durationMinutes")
    val durationMinutes: Int = 60,

    @SerialName("lateToleranceMinutes")
    val lateToleranceMinutes: Int = 15,

    @SerialName("settings")
    val settings: ExamSettingsDto = ExamSettingsDto(),

    @SerialName("classes")
    val classes: List<String> = emptyList(),

    @SerialName("accessMap")
    val accessMap: Map<String, ClassAccessDto> = emptyMap(),

    @SerialName("questionsCount")
    val questionsCount: Int = 0,

    @SerialName("totalPoints")
    val totalPoints: Double = 0.0,

    @SerialName("archived")
    val archived: Boolean = false,

    @SerialName("studentAttemptState")
    val studentAttemptState: String? = null,

    @SerialName("hasActiveRemedial")
    val hasActiveRemedial: Boolean = false,

    @SerialName("allowedAttemptNumber")
    val allowedAttemptNumber: Int = 1,

    @SerialName("canStudentStart")
    val canStudentStart: Boolean? = null,

    @SerialName("studentAccessReason")
    val studentAccessReason: String? = null,

    @SerialName("isOperationalSessionClosed")
    val isOperationalSessionClosed: Boolean = false,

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
data class AutosaveUpdatedRevisionDto(
    @SerialName("question_id")
    val questionId: String,

    @SerialName("new_revision")
    val newRevision: Int,

    @SerialName("local_mutation_seq")
    val localMutationSeq: Int = 0
)

@Serializable
data class AutosaveBatchRequest(
    @SerialName("device_session_id")
    val deviceSessionId: String,

    @SerialName("student_id")
    val studentId: String,

    @SerialName("attempt_number")
    val attemptNumber: Int = 1,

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
    val serverRecordedAt: String? = null,

    @SerialName("updated_revisions")
    val updatedRevisions: List<AutosaveUpdatedRevisionDto> = emptyList(),

    @SerialName("attempt_state")
    val attemptState: String? = null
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
    @SerialName("id")
    val id: String? = null,

    @SerialName("examId")
    val examId: String? = null,

    @SerialName("studentId")
    val studentId: String? = null,

    @SerialName("studentName")
    val studentName: String? = null,

    @SerialName("attemptNumber")
    val attemptNumber: Int = 1,

    @SerialName("state")
    val state: String? = "SUBMITTED",

    @SerialName("arrivalStatus")
    val arrivalStatus: String? = null, // ON_TIME | LATE

    @SerialName("hasLateAnswers")
    val hasLateAnswers: Boolean = false,

    @SerialName("provisionalScore")
    val provisionalScore: Double? = null,

    @SerialName("finalScore")
    val finalScore: Double? = null,

    @SerialName("gradingState")
    val gradingState: String? = null, // FULLY_GRADED | NEEDS_REVIEW | UNGRADED

    @SerialName("totalExamPoints")
    val totalExamPoints: Double? = null,

    @SerialName("submittedAt")
    val submittedAt: String? = null
)

/**
 * Payload pelaporan peristiwa keamanan Kiosk Android secara observasional & idempoten
 * ke `POST /api/v1/exams/{id}/security-events` (D-21, D-22, OQ-17).
 */
@Serializable
data class ReportSecurityEventRequest(
    @SerialName("eventId")
    val eventId: String,

    @SerialName("studentId")
    val studentId: String,

    @SerialName("attemptNumber")
    val attemptNumber: Int = 1,

    @SerialName("eventType")
    val eventType: String,

    @SerialName("detail")
    val detail: String,

    @SerialName("occurredAt")
    val occurredAt: String
)

@Serializable
data class ReportSecurityEventResponse(
    @SerialName("id")
    val id: String? = null,

    @SerialName("examId")
    val examId: String? = null,

    @SerialName("eventType")
    val eventType: String? = null,

    @SerialName("occurredAt")
    val occurredAt: String? = null,

    @SerialName("duplicate")
    val duplicate: Boolean = false
)
