package com.eduji.cbt.data.local.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface LocalAnswerDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAnswer(answer: LocalAnswerEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAnswers(answers: List<LocalAnswerEntity>)

    @Query("SELECT * FROM local_answers WHERE attempt_id = :attemptId ORDER BY client_recorded_at ASC")
    fun observeAnswersForAttempt(attemptId: String): Flow<List<LocalAnswerEntity>>

    @Query("SELECT * FROM local_answers WHERE attempt_id = :attemptId")
    suspend fun getAnswersForAttempt(attemptId: String): List<LocalAnswerEntity>

    @Query("SELECT * FROM local_answers WHERE attempt_id = :attemptId AND question_id = :questionId LIMIT 1")
    suspend fun getAnswer(attemptId: String, questionId: String): LocalAnswerEntity?

    @Query("SELECT * FROM local_answers WHERE attempt_id = :attemptId AND sync_status IN ('LOCAL_ONLY', 'SYNC_FAILED')")
    suspend fun getPendingSyncAnswers(attemptId: String): List<LocalAnswerEntity>

    @Query("SELECT COUNT(*) FROM local_answers WHERE attempt_id = :attemptId AND sync_status IN ('LOCAL_ONLY', 'SYNC_FAILED')")
    suspend fun getUnsyncedCount(attemptId: String): Int

    @Query("SELECT COUNT(*) FROM local_answers WHERE attempt_id = :attemptId AND answer_value IS NOT NULL AND answer_value != ''")
    suspend fun getAnsweredCount(attemptId: String): Int

    @Query("UPDATE local_answers SET sync_status = :status, last_sync_attempt_at = :syncTime WHERE attempt_id = :attemptId AND question_id IN (:questionIds)")
    suspend fun updateSyncStatus(attemptId: String, questionIds: List<String>, status: String, syncTime: String)

    @Query("UPDATE local_answers SET is_doubtful = :isDoubtful WHERE attempt_id = :attemptId AND question_id = :questionId")
    suspend fun updateDoubtfulStatus(attemptId: String, questionId: String, isDoubtful: Boolean)

    @Query("DELETE FROM local_answers WHERE attempt_id = :attemptId")
    suspend fun deleteAnswersForAttempt(attemptId: String)
}
