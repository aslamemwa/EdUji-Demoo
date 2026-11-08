package com.eduji.cbt.data.local.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.eduji.cbt.data.local.entity.LocalSecurityEventEntity

@Dao
interface LocalSecurityEventDao {

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertSecurityEvent(event: LocalSecurityEventEntity): Long

    @Query(
        """
        SELECT * FROM local_security_events
        WHERE student_uid = :studentUid
          AND sync_status != 'SYNCED'
        ORDER BY occurred_at ASC
        """
    )
    suspend fun getPendingEventsForStudent(studentUid: String): List<LocalSecurityEventEntity>

    @Query(
        """
        SELECT * FROM local_security_events
        WHERE exam_id = :examId
          AND student_uid = :studentUid
        ORDER BY occurred_at DESC
        """
    )
    suspend fun getEventsForStudentExam(examId: String, studentUid: String): List<LocalSecurityEventEntity>

    @Query(
        """
        SELECT COUNT(*) FROM local_security_events
        WHERE attempt_id = :attemptId
          AND event_type = 'APP_SWITCHED'
        """
    )
    suspend fun countAppSwitchesForAttempt(attemptId: String): Int

    @Query(
        """
        UPDATE local_security_events
        SET sync_status = :status,
            synced_at = :syncedAt
        WHERE event_id = :eventId
        """
    )
    suspend fun updateEventSyncStatus(eventId: String, status: String, syncedAt: String?)
}
