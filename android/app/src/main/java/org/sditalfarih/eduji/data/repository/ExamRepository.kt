package org.sditalfarih.eduji.data.repository

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext
import org.sditalfarih.eduji.core.database.dao.ExamDao
import org.sditalfarih.eduji.core.database.dao.MediaCacheDao
import org.sditalfarih.eduji.core.database.entity.ExamPackageEntity
import org.sditalfarih.eduji.core.database.entity.LocalOptionEntity
import org.sditalfarih.eduji.core.database.entity.LocalQuestionEntity
import org.sditalfarih.eduji.core.database.entity.MediaCacheEntity
import org.sditalfarih.eduji.core.model.ExamCardDto
import org.sditalfarih.eduji.core.model.ExamListResponseData
import org.sditalfarih.eduji.core.model.MediaAssetDto
import org.sditalfarih.eduji.core.model.ResumeAttemptRequest
import org.sditalfarih.eduji.core.model.StartAttemptRequest
import org.sditalfarih.eduji.core.model.StartAttemptResponseData
import org.sditalfarih.eduji.core.network.ApiClient
import org.sditalfarih.eduji.core.network.EdujiApiService
import java.io.File
import java.io.FileOutputStream
import java.net.URL
import java.security.MessageDigest

class ExamRepository(
    private val api: EdujiApiService,
    private val examDao: ExamDao,
    private val mediaCacheDao: MediaCacheDao
) {
    suspend fun getAvailableExams(identityToken: String): Result<ExamListResponseData> {
        return try {
            val response = api.getAvailableExams("Bearer $identityToken")
            if (response.isSuccessful && response.body()?.data != null) {
                val data = response.body()!!.data!!
                // Simpan cache ringkasan ujian ke SQLite Room
                val entities = data.exams.map { e ->
                    ExamPackageEntity(
                        examId = e.examId,
                        title = e.title,
                        subjectName = e.subjectName,
                        questionCount = e.questionCount,
                        accessStatus = e.accessStatus
                    )
                }
                examDao.insertExams(entities)
                Result.success(data)
            } else {
                Result.failure(Exception(response.body()?.message ?: "Gagal memuat daftar ujian"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun startAttempt(
        examId: String,
        identityToken: String,
        deviceSessionId: String,
        context: Context
    ): Result<StartAttemptResponseData> {
        return try {
            val req = StartAttemptRequest(deviceSessionId)
            val response = api.startAttempt(examId, "Bearer $identityToken", req)
            if (response.isSuccessful && response.body()?.data != null) {
                val data = response.body()!!.data!!
                // Persistensi paket soal ke Room SQLite
                persistExamQuestions(examId, data)
                // Prefetch media gambar offline dengan validasi 5 MB dan SHA-256 (D-72, F-02)
                prefetchMediaAssets(context, data.mediaAssets)
                Result.success(data)
            } else {
                Result.failure(Exception(response.body()?.message ?: "Gagal memulai ujian"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun resumeAttempt(
        attemptId: String,
        examId: String,
        identityToken: String,
        deviceSessionId: String,
        context: Context
    ): Result<StartAttemptResponseData> {
        return try {
            val req = ResumeAttemptRequest(deviceSessionId)
            val response = api.resumeAttempt(attemptId, "Bearer $identityToken", req)
            if (response.isSuccessful && response.body()?.data != null) {
                val data = response.body()!!.data!!
                // Persistensi paket soal ke Room SQLite menggunakan examId definitif (bukan attemptId)
                persistExamQuestions(examId, data)
                prefetchMediaAssets(context, data.mediaAssets)
                Result.success(data)
            } else {
                Result.failure(Exception(response.body()?.message ?: "Gagal menyambung ujian"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    private suspend fun persistExamQuestions(examId: String, data: StartAttemptResponseData) {
        val qEntities = mutableListOf<LocalQuestionEntity>()
        val optEntities = mutableListOf<LocalOptionEntity>()

        for (q in data.questions) {
            qEntities.add(
                LocalQuestionEntity(
                    questionId = q.id,
                    examId = examId,
                    displayOrder = q.displayOrder,
                    questionType = q.questionType,
                    content = q.content,
                    attachmentRef = q.attachmentRef,
                    serverRevision = q.serverRevision
                )
            )
            for (opt in q.options) {
                optEntities.add(
                    LocalOptionEntity(
                        optionId = opt.id,
                        questionId = q.id,
                        optionLabel = opt.optionLabel,
                        content = opt.content,
                        displayOrder = opt.displayOrder
                    )
                )
            }
        }

        examDao.insertQuestions(qEntities)
        examDao.insertOptions(optEntities)
    }

    private suspend fun prefetchMediaAssets(context: Context, mediaAssets: List<MediaAssetDto>) {
        withContext(Dispatchers.IO) {
            val mediaDir = File(context.filesDir, "media_cache")
            if (!mediaDir.exists()) mediaDir.mkdirs()

            val serverBase = ApiClient.getBaseUrl().removeSuffix("api/v1/")

            for (asset in mediaAssets) {
                try {
                    // Batas ukuran 5 MB (D-72): 5 * 1024 * 1024 byte
                    if (asset.sizeBytes > 5 * 1024 * 1024) continue

                    val cleanFileName = asset.url.substringAfterLast("/")
                    val targetFile = File(mediaDir, cleanFileName)

                    val fullDownloadUrl = if (asset.url.startsWith("http")) asset.url else "$serverBase${asset.url.removePrefix("/")}"
                    val url = URL(fullDownloadUrl)
                    val connection = url.openConnection()
                    connection.connectTimeout = 10000
                    connection.readTimeout = 15000

                    connection.getInputStream().use { input ->
                        FileOutputStream(targetFile).use { output ->
                            input.copyTo(output)
                        }
                    }

                    // Verifikasi SHA-256 (F-02)
                    val isVerified = verifyFileSha256(targetFile, asset.sha256)
                    mediaCacheDao.insertMediaCache(
                        MediaCacheEntity(
                            attachmentRef = asset.url,
                            localFilePath = targetFile.absolutePath,
                            sha256Hash = asset.sha256,
                            fileSize = targetFile.length(),
                            isVerified = isVerified
                        )
                    )
                } catch (e: Exception) {
                    // Toleransi offline: gagal prefetch 1 gambar tidak mematikan alur ujian
                    e.printStackTrace()
                }
            }
        }
    }

    private fun verifyFileSha256(file: File, expectedHash: String): Boolean {
        if (!file.exists()) return false
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buffer = ByteArray(8192)
            var bytesRead: Int
            while (input.read(buffer).also { bytesRead = it } != -1) {
                digest.update(buffer, 0, bytesRead)
            }
        }
        val computed = digest.digest().joinToString("") { "%02x".format(it) }
        return computed.equals(expectedHash, ignoreCase = true)
    }

    fun getQuestionsForExam(examId: String): Flow<List<LocalQuestionEntity>> {
        return examDao.getQuestionsForExam(examId)
    }

    suspend fun getOptionsForQuestion(questionId: String): List<LocalOptionEntity> {
        return examDao.getOptionsForQuestion(questionId)
    }

    suspend fun getMediaByRef(attachmentRef: String): MediaCacheEntity? {
        return mediaCacheDao.getMediaByRef(attachmentRef)
    }
}
