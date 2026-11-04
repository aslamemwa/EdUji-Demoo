package org.sditalfarih.eduji.core.database.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "student_sessions")
data class StudentSessionEntity(
    @PrimaryKey val studentUid: String,
    val studentId: String,
    val fullName: String,
    val classGroupId: String,
    val className: String,
    val identityToken: String = "", // Token otentikasi disimpan aman via SecureTokenStorage/Keystore (Poin 9)
    val savedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "exam_packages")
data class ExamPackageEntity(
    @PrimaryKey val examId: String,
    val title: String,
    val subjectName: String,
    val questionCount: Int,
    val accessStatus: String,
    val cachedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "local_questions")
data class LocalQuestionEntity(
    @PrimaryKey val questionId: String,
    val examId: String,
    val displayOrder: Int,
    val questionType: String, // MULTIPLE_CHOICE, TRUE_FALSE, SHORT_ANSWER, ESSAY
    val content: String,
    val attachmentRef: String? = null,
    val serverRevision: Int = 0
)

@Entity(tableName = "local_options")
data class LocalOptionEntity(
    @PrimaryKey val optionId: String,
    val questionId: String,
    val optionLabel: String,
    val content: String,
    val displayOrder: Int
)

@Entity(
    tableName = "local_answers",
    primaryKeys = ["attemptId", "questionId"]
)
data class LocalAnswerEntity(
    val attemptId: String,
    val questionId: String,
    val answerValue: String?,
    val baseRevision: Int = 0,
    val localMutationSeq: Int = 0,
    val clientRecordedAt: String,
    val isDoubtful: Boolean = false,
    val isSynced: Boolean = false,
    val syncStatus: String = "LOCAL_ONLY", // LOCAL_ONLY, SYNCING, SYNCED, SYNC_FAILED, CONFLICT
    val updatedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "media_cache")
data class MediaCacheEntity(
    @PrimaryKey val attachmentRef: String,
    val localFilePath: String,
    val sha256Hash: String,
    val fileSize: Long, // must be <= 5 MB per D-72
    val isVerified: Boolean = false,
    val downloadedAt: Long = System.currentTimeMillis()
)
