package com.eduji.cbt.ui.navigation

sealed class Screen(val route: String) {
    object ClassSelection : Screen("class_selection")
    object RosterSelection : Screen("roster_selection")
    object IdVerification : Screen("id_verification")
    object StudentPortal : Screen("student_portal")
    object ExamList : Screen("exam_list")
}
