package org.sditalfarih.eduji.ui.navigation

sealed class Screen(val route: String) {
    object Splash : Screen("splash")
    object GradeSelection : Screen("grade_selection")
    object GroupSelection : Screen("group_selection")
    object SelectName : Screen("select_name")
    object VerifyId : Screen("verify_id")
    object ExamList : Screen("exam_list")
    object Instructions : Screen("instructions")
    object ExamTaking : Screen("exam_taking")
    object QuestionMap : Screen("question_map")
    object Receipt : Screen("receipt")
    object SessionLocked : Screen("session_locked")
}
