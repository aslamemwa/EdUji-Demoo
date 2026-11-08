package com.eduji.cbt.ui.navigation

import com.eduji.cbt.data.remote.dto.SubmitAttemptResponse

sealed class Screen(val route: String) {
    object ClassSelection : Screen("class_selection")
    object RosterSelection : Screen("roster_selection")
    object IdVerification : Screen("id_verification")
    object StudentPortal : Screen("student_portal")
    object ExamList : Screen("exam_list")
    data class ExamInstructions(val examId: String) : Screen("exam_instructions")
    data class ExamTaking(val examId: String) : Screen("exam_taking")
    data class ProvisionalScore(
        val examId: String,
        val examTitle: String,
        val subjectName: String,
        val className: String,
        val response: SubmitAttemptResponse?,
        val essayCount: Int,
        val isPendingOfflineSubmit: Boolean = false
    ) : Screen("provisional_score")
}
