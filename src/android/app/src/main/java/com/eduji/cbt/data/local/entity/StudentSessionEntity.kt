package com.eduji.cbt.data.local.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey

/**
 * StudentSessionEntity tracks the currently authenticated student tuple on this device.
 *
 * Rules (Baseline D-58 & Dokumen 09):
 * Tuple validation: (class_group_id, student_id, full_name) without passwords/PINs.
 * device_session_id uniquely identifies the device attempt session.
 */
@Entity(tableName = "student_sessions")
data class StudentSessionEntity(
    @PrimaryKey
    @ColumnInfo(name = "student_uid")
    val studentUid: String,

    @ColumnInfo(name = "student_id")
    val studentId: String, // Permanent Student ID e.g. "SD-1001" (D-58)

    @ColumnInfo(name = "full_name")
    val fullName: String,

    @ColumnInfo(name = "class_group_id")
    val classGroupId: String,

    @ColumnInfo(name = "class_group_name")
    val classGroupName: String, // e.g. "4A", "5B"

    @ColumnInfo(name = "device_session_id")
    val deviceSessionId: String,

    @ColumnInfo(name = "last_verified_at")
    val lastVerifiedAt: String, // ISO-8601 UTC

    @ColumnInfo(name = "session_token")
    val sessionToken: String? = null,

    @ColumnInfo(name = "active_attempt_id")
    val activeAttemptId: String? = null,

    @ColumnInfo(name = "active_exam_id")
    val activeExamId: String? = null,

    @ColumnInfo(name = "is_active_session")
    val isActiveSession: Boolean = true
)
