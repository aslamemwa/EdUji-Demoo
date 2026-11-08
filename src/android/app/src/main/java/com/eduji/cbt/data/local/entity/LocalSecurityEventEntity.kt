package com.eduji.cbt.data.local.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

/**
 * Antrean offline lokal untuk peristiwa keamanan Kiosk pada perangkat siswa
 * (PROJECT_BASELINE.md §5.11, D-21, D-22, SECURITY_OFFLINE_DESIGN.md §5.1, Dokumen 10 §5.B).
 *
 * Seluruh peristiwa bersifat observasional untuk Bapak/Ibu Guru Pengawas dan tidak pernah
 * menghapus jawaban maupun mendiskualifikasi sesi ujian siswa secara sepihak (D-13, D-22, D-43).
 */
@Entity(
    tableName = "local_security_events",
    indices = [
        Index(value = ["exam_id", "sync_status"]),
        Index(value = ["attempt_id"])
    ]
)
data class LocalSecurityEventEntity(
    @PrimaryKey
    @ColumnInfo(name = "event_id")
    val eventId: String,

    @ColumnInfo(name = "exam_id")
    val examId: String,

    @ColumnInfo(name = "attempt_id")
    val attemptId: String?,

    @ColumnInfo(name = "attempt_number")
    val attemptNumber: Int = 1,

    @ColumnInfo(name = "student_uid")
    val studentUid: String,

    @ColumnInfo(name = "student_id")
    val studentId: String,

    @ColumnInfo(name = "event_type")
    val eventType: String,

    @ColumnInfo(name = "detail")
    val detail: String,

    @ColumnInfo(name = "occurred_at")
    val occurredAt: String,

    @ColumnInfo(name = "sync_status")
    val syncStatus: String = SYNC_STATUS_LOCAL_ONLY,

    @ColumnInfo(name = "synced_at")
    val syncedAt: String? = null
) {
    companion object {
        const val TYPE_APP_SWITCHED = "APP_SWITCHED"
        const val TYPE_MULTI_WINDOW_DETECTED = "MULTI_WINDOW_DETECTED"
        const val TYPE_KIOSK_UNPINNED = "KIOSK_UNPINNED"
        const val TYPE_EXAM_EXIT_CONFIRMED = "EXAM_EXIT_CONFIRMED"

        const val SYNC_STATUS_LOCAL_ONLY = "LOCAL_ONLY"
        const val SYNC_STATUS_SYNCED = "SYNCED"
        const val SYNC_STATUS_SYNC_FAILED = "SYNC_FAILED"
    }
}
