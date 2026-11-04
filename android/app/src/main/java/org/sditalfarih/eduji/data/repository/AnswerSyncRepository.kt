package org.sditalfarih.eduji.data.repository

import kotlinx.coroutines.flow.Flow
import org.sditalfarih.eduji.core.database.dao.AnswerDao
import org.sditalfarih.eduji.core.database.entity.LocalAnswerEntity
import org.sditalfarih.eduji.core.model.AnswerItemDto
import org.sditalfarih.eduji.core.model.AttemptResultData
import org.sditalfarih.eduji.core.model.AutosaveAnswersRequest
import org.sditalfarih.eduji.core.model.AutosaveResponseData
import org.sditalfarih.eduji.core.model.QuestionDto
import org.sditalfarih.eduji.core.model.SubmitAttemptRequest
import org.sditalfarih.eduji.core.model.SubmitResponseData
import org.sditalfarih.eduji.core.network.EdujiApiService
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import java.util.UUID

class SessionConflictException(message: String) : Exception(message)

class AnswerSyncRepository(
    private val api: EdujiApiService,
    private val answerDao: AnswerDao
) {
    private fun getIsoTimestamp(): String {
        val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
        sdf.timeZone = TimeZone.getTimeZone("UTC")
        return sdf.format(Date())
    }

    fun getAnswersFlow(attemptId: String): Flow<List<LocalAnswerEntity>> {
        return answerDao.getAnswersForAttempt(attemptId)
    }

    suspend fun getAnswer(attemptId: String, questionId: String): LocalAnswerEntity? {
        return answerDao.getAnswer(attemptId, questionId)
    }

    suspend fun getAnswer(questionId: String): LocalAnswerEntity? {
        return answerDao.getAnswerByQuestionId(questionId)
    }

    suspend fun saveAnswerLocally(
        questionId: String,
        attemptId: String,
        answerValue: String?,
        isDoubtful: Boolean? = null
    ) {
        val existing = answerDao.getAnswer(attemptId, questionId)
        val mutationSeq = (existing?.localMutationSeq ?: 0) + 1
        val baseRev = existing?.baseRevision ?: 0
        val doubtful = isDoubtful ?: (existing?.isDoubtful ?: false)

        val updated = LocalAnswerEntity(
            attemptId = attemptId,
            questionId = questionId,
            answerValue = answerValue,
            baseRevision = baseRev,
            localMutationSeq = mutationSeq,
            clientRecordedAt = getIsoTimestamp(),
            isDoubtful = doubtful,
            isSynced = false,
            syncStatus = "LOCAL_ONLY",
            updatedAt = System.currentTimeMillis()
        )
        answerDao.insertOrUpdateAnswer(updated)
    }

    suspend fun toggleDoubtful(questionId: String, attemptId: String, isDoubtful: Boolean) {
        val existing = answerDao.getAnswer(attemptId, questionId)
        if (existing != null) {
            val updated = existing.copy(
                isDoubtful = isDoubtful,
                updatedAt = System.currentTimeMillis()
            )
            answerDao.insertOrUpdateAnswer(updated)
        } else {
            val updated = LocalAnswerEntity(
                attemptId = attemptId,
                questionId = questionId,
                answerValue = null,
                baseRevision = 0,
                localMutationSeq = 1,
                clientRecordedAt = getIsoTimestamp(),
                isDoubtful = isDoubtful,
                isSynced = false,
                syncStatus = "LOCAL_ONLY",
                updatedAt = System.currentTimeMillis()
            )
            answerDao.insertOrUpdateAnswer(updated)
        }
    }

    suspend fun restoreAnswersFromResume(attemptId: String, questions: List<QuestionDto>) {
        val toRestore = mutableListOf<LocalAnswerEntity>()
        for (q in questions) {
            if (q.currentAnswer != null) {
                val existing = answerDao.getAnswer(attemptId, q.id)
                if (existing == null) {
                    toRestore.add(
                        LocalAnswerEntity(
                            attemptId = attemptId,
                            questionId = q.id,
                            answerValue = q.currentAnswer,
                            baseRevision = q.serverRevision,
                            localMutationSeq = 0,
                            clientRecordedAt = getIsoTimestamp(),
                            isDoubtful = false,
                            isSynced = true,
                            syncStatus = "SYNCED",
                            updatedAt = System.currentTimeMillis()
                        )
                    )
                }
            }
        }
        if (toRestore.isNotEmpty()) {
            answerDao.insertOrUpdateAnswers(toRestore)
        }
    }

    suspend fun syncDirtyAnswers(
        attemptId: String,
        attemptToken: String,
        deviceSessionId: String
    ): Result<AutosaveResponseData> {
        val dirtyAnswers = answerDao.getUnsyncedAnswers(attemptId)
        if (dirtyAnswers.isEmpty()) {
            return Result.success(AutosaveResponseData(attemptId = attemptId, savedCount = 0))
        }

        val questionIds = dirtyAnswers.map { it.questionId }
        val sentMutationMap = dirtyAnswers.associate { it.questionId to it.localMutationSeq }
        answerDao.updateSyncStatus(attemptId, questionIds, "SYNCING")

        val items = dirtyAnswers.map {
            AnswerItemDto(
                questionId = it.questionId,
                answerValue = it.answerValue,
                baseRevision = it.baseRevision,
                localMutationSeq = it.localMutationSeq,
                clientRecordedAt = it.clientRecordedAt
            )
        }

        val request = AutosaveAnswersRequest(
            deviceSessionId = deviceSessionId,
            answers = items
        )
        val idempotencyKey = UUID.randomUUID().toString()

        return try {
            val response = api.autosaveAnswers(
                attemptId = attemptId,
                authHeader = "Bearer $attemptToken",
                idempotencyKey = idempotencyKey,
                request = request
            )

            if (response.isSuccessful && response.body()?.data != null) {
                val data = response.body()!!.data!!
                for (res in data.results) {
                    val expectedSeq = sentMutationMap[res.questionId]
                    if (res.status == "SAVED" && expectedSeq != null) {
                        answerDao.markAnswerSynced(
                            attemptId = attemptId,
                            questionId = res.questionId,
                            serverRevision = res.serverRevision,
                            expectedMutationSeq = expectedSeq
                        )
                    } else if (res.status == "CONFLICT") {
                        answerDao.updateAnswerStatus(attemptId, res.questionId, "CONFLICT")
                    } else {
                        // Jawaban gagal di server ditandai SYNC_FAILED (Poin 13)
                        answerDao.updateAnswerStatus(attemptId, res.questionId, "SYNC_FAILED")
                    }
                }
                Result.success(data)
            } else if (response.code() == 409) {
                answerDao.updateSyncStatus(attemptId, questionIds, "CONFLICT")
                Result.failure(SessionConflictException("Pengerjaan ujianmu telah dialihkan ke perangkat lain."))
            } else {
                // HTTP error menandai jawaban belum tersinkron sebagai SYNC_FAILED tanpa menghapus data lokal (Poin 13)
                answerDao.updateSyncStatus(attemptId, questionIds, "SYNC_FAILED")
                Result.failure(Exception(response.body()?.message ?: "Gagal menyinkronkan jawaban (HTTP ${response.code()})"))
            }
        } catch (e: Exception) {
            // Gangguan jaringan/timeout menandai jawaban sebagai SYNC_FAILED tanpa menghilangkan jawaban lokal (Poin 13)
            answerDao.updateSyncStatus(attemptId, questionIds, "SYNC_FAILED")
            Result.failure(e)
        }
    }

    suspend fun getUnsyncedAnswers(attemptId: String): List<LocalAnswerEntity> {
        return answerDao.getUnsyncedAnswers(attemptId)
    }

    suspend fun submitAttempt(
        attemptId: String,
        attemptToken: String,
        deviceSessionId: String,
        fallbackAnswers: List<LocalAnswerEntity> = emptyList()
    ): Result<SubmitResponseData> {
        val idempotencyKey = UUID.randomUUID().toString()
        val answerItems = if (fallbackAnswers.isNotEmpty()) {
            fallbackAnswers.map {
                AnswerItemDto(
                    questionId = it.questionId,
                    answerValue = it.answerValue,
                    baseRevision = it.baseRevision,
                    localMutationSeq = it.localMutationSeq,
                    clientRecordedAt = it.clientRecordedAt
                )
            }
        } else {
            null
        }

        val request = SubmitAttemptRequest(
            deviceSessionId = deviceSessionId,
            answers = answerItems
        )

        return try {
            val response = api.submitAttempt(
                attemptId = attemptId,
                authHeader = "Bearer $attemptToken",
                idempotencyKey = idempotencyKey,
                request = request
            )

            if (response.isSuccessful && response.body()?.data != null) {
                val data = response.body()!!.data!!
                // Hanya tandai jawaban SYNCED jika butir tersebut memang disertakan dan diterima dalam payload submit
                if (fallbackAnswers.isNotEmpty()) {
                    val ids = fallbackAnswers.map { it.questionId }
                    answerDao.updateSyncStatus(attemptId, ids, "SYNCED")
                }
                Result.success(data)
            } else if (response.code() == 409) {
                Result.failure(SessionConflictException("Pengerjaan ujian telah dialihkan ke perangkat lain."))
            } else {
                Result.failure(Exception(response.body()?.message ?: "Gagal mengumpulkan lembar jawaban (HTTP ${response.code()})"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAttemptResult(
        attemptId: String,
        identityToken: String
    ): Result<AttemptResultData> {
        return try {
            val response = api.getAttemptResult(
                attemptId = attemptId,
                authHeader = "Bearer $identityToken"
            )
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(response.body()?.message ?: "Gagal mengambil nilai ujian"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
