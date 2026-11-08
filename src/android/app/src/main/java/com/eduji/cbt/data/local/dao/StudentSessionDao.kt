package com.eduji.cbt.data.local.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.eduji.cbt.data.local.entity.StudentSessionEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface StudentSessionDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveSession(session: StudentSessionEntity)

    @Query("SELECT * FROM student_sessions WHERE is_active_session = 1 LIMIT 1")
    fun observeActiveSession(): Flow<StudentSessionEntity?>

    @Query("SELECT * FROM student_sessions WHERE is_active_session = 1 LIMIT 1")
    suspend fun getActiveSession(): StudentSessionEntity?

    @Query("UPDATE student_sessions SET is_active_session = 0")
    suspend fun clearActiveSessions()

    @Query("UPDATE student_sessions SET active_attempt_id = :attemptId, active_exam_id = :examId WHERE student_uid = :studentUid")
    suspend fun updateActiveAttempt(studentUid: String, attemptId: String?, examId: String?)
}
