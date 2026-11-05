package org.sditalfarih.eduji.core.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import kotlinx.coroutines.flow.Flow
import org.sditalfarih.eduji.core.database.entity.ExamPackageEntity
import org.sditalfarih.eduji.core.database.entity.LocalAnswerEntity
import org.sditalfarih.eduji.core.database.entity.LocalOptionEntity
import org.sditalfarih.eduji.core.database.entity.LocalQuestionEntity
import org.sditalfarih.eduji.core.database.entity.MediaCacheEntity
import org.sditalfarih.eduji.core.database.entity.StudentSessionEntity

@Dao
interface StudentSessionDao {
    @Query("SELECT * FROM student_sessions LIMIT 1")
    suspend fun getActiveSession(): StudentSessionEntity?

    @Query("SELECT * FROM student_sessions LIMIT 1")
    fun getActiveSessionFlow(): Flow<StudentSessionEntity?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveSession(session: StudentSessionEntity)

    @Query("DELETE FROM student_sessions")
    suspend fun clearSession()
}

@Dao
interface ExamDao {
    @Query("SELECT * FROM exam_packages")
    fun getCachedExams(): Flow<List<ExamPackageEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertExams(exams: List<ExamPackageEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertQuestions(questions: List<LocalQuestionEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOptions(options: List<LocalOptionEntity>)

    @Query("SELECT * FROM local_questions WHERE examId = :examId ORDER BY displayOrder ASC")
    fun getQuestionsForExam(examId: String): Flow<List<LocalQuestionEntity>>

    @Query("SELECT * FROM local_options WHERE questionId = :questionId ORDER BY displayOrder ASC")
    suspend fun getOptionsForQuestion(questionId: String): List<LocalOptionEntity>

    @Query("SELECT * FROM local_options WHERE questionId IN (:questionIds) ORDER BY displayOrder ASC")
    suspend fun getOptionsForQuestions(questionIds: List<String>): List<LocalOptionEntity>

    @Query("DELETE FROM local_questions WHERE examId = :examId")
    suspend fun clearQuestionsForExam(examId: String)
}

@Dao
interface AnswerDao {
    @Query("SELECT * FROM local_answers WHERE attemptId = :attemptId")
    fun getAnswersForAttempt(attemptId: String): Flow<List<LocalAnswerEntity>>

    @Query("SELECT * FROM local_answers WHERE attemptId = :attemptId AND questionId = :questionId LIMIT 1")
    suspend fun getAnswer(attemptId: String, questionId: String): LocalAnswerEntity?

    @Deprecated("Gunakan getAnswer(attemptId, questionId) untuk composite primary key (attemptId, questionId)")
    @Query("SELECT * FROM local_answers WHERE questionId = :questionId LIMIT 1")
    suspend fun getAnswerByQuestionId(questionId: String): LocalAnswerEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOrUpdateAnswer(answer: LocalAnswerEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOrUpdateAnswers(answers: List<LocalAnswerEntity>)

    @Query("SELECT * FROM local_answers WHERE attemptId = :attemptId AND isSynced = 0")
    suspend fun getUnsyncedAnswers(attemptId: String): List<LocalAnswerEntity>

    @Query("""
        UPDATE local_answers 
        SET isSynced = 1, syncStatus = 'SYNCED', baseRevision = :serverRevision 
        WHERE attemptId = :attemptId AND questionId = :questionId AND localMutationSeq = :expectedMutationSeq
    """)
    suspend fun markAnswerSynced(
        attemptId: String,
        questionId: String,
        serverRevision: Int,
        expectedMutationSeq: Int
    ): Int

    @Query("UPDATE local_answers SET syncStatus = :status WHERE attemptId = :attemptId AND questionId IN (:questionIds)")
    suspend fun updateSyncStatus(attemptId: String, questionIds: List<String>, status: String)

    @Query("UPDATE local_answers SET syncStatus = :status WHERE attemptId = :attemptId AND questionId = :questionId")
    suspend fun updateAnswerStatus(attemptId: String, questionId: String, status: String)

    @Query("DELETE FROM local_answers WHERE attemptId = :attemptId")
    suspend fun clearAnswersForAttempt(attemptId: String)
}

@Dao
interface MediaCacheDao {
    @Query("SELECT * FROM media_cache WHERE attachmentRef = :attachmentRef LIMIT 1")
    suspend fun getMediaByRef(attachmentRef: String): MediaCacheEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMediaCache(media: MediaCacheEntity)

    @Query("SELECT * FROM media_cache WHERE isVerified = 1")
    suspend fun getAllVerifiedMedia(): List<MediaCacheEntity>
}
