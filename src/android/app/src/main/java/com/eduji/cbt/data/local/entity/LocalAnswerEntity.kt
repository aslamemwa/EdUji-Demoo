package com.eduji.cbt.data.local.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index

/**
 * LocalAnswerEntity stores student answers second-by-second directly into SQLite on device storage.
 *
 * Rules (MTADP, Dokumen 09, Baseline D-13 & D-43):
 * 1. Zero Typing Latency: every click/keystroke is instantly saved locally with syncStatus = "LOCAL_ONLY".
 * 2. Anti-Wipe: closing app or device crash MUST NEVER erase local answers.
 * 3. Composite Primary Key: (attempt_id, question_id) ensures 1 answer record per question attempt.
 */
@Entity(
    tableName = "local_answers",
    primaryKeys = ["attempt_id", "question_id"],
    indices = [
        Index(value = ["attempt_id"]),
        Index(value = ["sync_status"]),
        Index(value = ["exam_id"])
    ]
)
data class LocalAnswerEntity(
    @ColumnInfo(name = "attempt_id")
    val attemptId: String,

    @ColumnInfo(name = "question_id")
    val questionId: String,

    @ColumnInfo(name = "exam_id")
    val examId: String,

    @ColumnInfo(name = "student_uid")
    val studentUid: String,

    @ColumnInfo(name = "question_type")
    val questionType: String, // 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY'

    @ColumnInfo(name = "answer_value")
    val answerValue: String? = null,

    @ColumnInfo(name = "is_doubtful")
    val isDoubtful: Boolean = false,

    @ColumnInfo(name = "base_revision")
    val baseRevision: Int = 1,

    @ColumnInfo(name = "local_mutation_seq")
    val localMutationSeq: Int = 0,

    @ColumnInfo(name = "client_recorded_at")
    val clientRecordedAt: String, // ISO-8601 UTC

    @ColumnInfo(name = "sync_status")
    val syncStatus: String = SYNC_STATUS_LOCAL_ONLY, // LOCAL_ONLY, SYNCING, SYNCED, SYNC_FAILED

    @ColumnInfo(name = "last_sync_attempt_at")
    val lastSyncAttemptAt: String? = null
) {
    companion object {
        const val SYNC_STATUS_LOCAL_ONLY = "LOCAL_ONLY"
        const val SYNC_STATUS_SYNCING = "SYNCING"
        const val SYNC_STATUS_SYNCED = "SYNCED"
        const val SYNC_STATUS_SYNC_FAILED = "SYNC_FAILED"
    }
}
