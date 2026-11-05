package org.sditalfarih.eduji

import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.sditalfarih.eduji.core.database.entity.LocalAnswerEntity
import org.sditalfarih.eduji.core.model.ExamCardDto
import org.sditalfarih.eduji.core.model.QuestionDto
import org.sditalfarih.eduji.data.repository.AnswerSyncRepository

/**
 * Pengujian logika alur pemulihan ujian (A15 / Poin 4).
 * Memverifikasi:
 * 1. Deteksi in-progress attempt berbasis hasInProgressAttempt & inProgressAttemptId.
 * 2. Pemisahan identitas examId dan attemptId.
 * 3. Pemulihan jawaban server ke repositori lokal saat resume attempt.
 */
class ResumeAttemptFlowTest {

    private lateinit var fakeDao: FakeAnswerDao
    private lateinit var fakeApi: FakeEdujiApiService
    private lateinit var answerSyncRepository: AnswerSyncRepository

    @Before
    fun setUp() {
        fakeDao = FakeAnswerDao()
        fakeApi = FakeEdujiApiService()
        answerSyncRepository = AnswerSyncRepository(fakeApi, fakeDao)
    }

    @Test
    fun testDetectInProgressExam_usesHasInProgressAttemptAndId() {
        val exams = listOf(
            ExamCardDto(
                examId = "exam-uuid-1",
                title = "Ujian Matematika",
                subjectName = "Matematika",
                questionCount = 10,
                accessStatus = "OPEN", // accessStatus dari backend adalah OPEN, bukan IN_PROGRESS
                canStart = true,
                hasInProgressAttempt = true,
                inProgressAttemptId = "att-uuid-101",
                statusBadge = "Sedang Dibuka"
            ),
            ExamCardDto(
                examId = "exam-uuid-2",
                title = "Ujian IPA",
                subjectName = "IPA",
                questionCount = 15,
                accessStatus = "OPEN",
                canStart = true,
                hasInProgressAttempt = false,
                inProgressAttemptId = null,
                statusBadge = "Sedang Dibuka"
            )
        )

        // Deteksi in-progress per logika baru
        val inProgress = exams.firstOrNull { it.hasInProgressAttempt && !it.inProgressAttemptId.isNullOrBlank() }
        assertNotNull(inProgress)
        assertEquals("exam-uuid-1", inProgress!!.examId)
        assertEquals("att-uuid-101", inProgress.inProgressAttemptId)

        // Verifikasi bahwa pencarian legacy accessStatus == 'IN_PROGRESS' salah karena bernilai null
        val legacySearch = exams.firstOrNull { it.accessStatus.equals("IN_PROGRESS", ignoreCase = true) }
        assertNull(legacySearch)
    }

    @Test
    fun testRestoreAnswersFromResume_seedsExistingServerAnswers() = runBlocking {
        val attemptId = "att-uuid-101"
        val questions = listOf(
            QuestionDto(
                id = "q-1",
                displayOrder = 1,
                questionType = "MULTIPLE_CHOICE",
                content = "Soal 1",
                serverRevision = 2,
                currentAnswer = "A" // Ada jawaban di server
            ),
            QuestionDto(
                id = "q-2",
                displayOrder = 2,
                questionType = "TRUE_FALSE",
                content = "Soal 2",
                serverRevision = 1,
                currentAnswer = "TRUE" // Ada jawaban di server
            ),
            QuestionDto(
                id = "q-3",
                displayOrder = 3,
                questionType = "ESSAY",
                content = "Soal 3",
                serverRevision = 0,
                currentAnswer = null // Belum dijawab
            )
        )

        // Eksekusi pemulihan jawaban saat resume
        answerSyncRepository.restoreAnswersFromResume(attemptId, questions)

        val restoredAnswers = fakeDao.getAnswersForAttempt(attemptId).first()
        assertEquals(2, restoredAnswers.size)

        val ans1 = fakeDao.getAnswerByQuestionId("q-1")
        assertNotNull(ans1)
        assertEquals("A", ans1!!.answerValue)
        assertEquals(2, ans1.baseRevision)
        assertTrue(ans1.isSynced)
        assertEquals("SYNCED", ans1.syncStatus)

        val ans2 = fakeDao.getAnswerByQuestionId("q-2")
        assertNotNull(ans2)
        assertEquals("TRUE", ans2!!.answerValue)
        assertEquals(1, ans2.baseRevision)
        assertTrue(ans2.isSynced)
        assertEquals("SYNCED", ans2.syncStatus)

        // Soal 3 yang belum dijawab tidak boleh dimasukkan
        val ans3 = fakeDao.getAnswerByQuestionId("q-3")
        assertNull(ans3)
    }

    @Test
    fun testRestoreAnswersFromResume_doesNotOverwriteExistingLocalEdits() = runBlocking {
        val attemptId = "att-uuid-101"
        val qId = "q-1"

        // Simpan editan lokal siswa terlebih dahulu
        fakeDao.insertOrUpdateAnswer(
            LocalAnswerEntity(
                questionId = qId,
                attemptId = attemptId,
                answerValue = "B", // Siswa mengubah ke B di lokal
                baseRevision = 1,
                localMutationSeq = 2,
                clientRecordedAt = "2026-11-04T10:00:00.000Z",
                isDoubtful = false,
                isSynced = false,
                syncStatus = "LOCAL_ONLY",
                updatedAt = System.currentTimeMillis()
            )
        )

        // Resume data dari server membawa jawaban lama "A"
        val questions = listOf(
            QuestionDto(
                id = qId,
                displayOrder = 1,
                questionType = "MULTIPLE_CHOICE",
                content = "Soal 1",
                serverRevision = 1,
                currentAnswer = "A"
            )
        )

        answerSyncRepository.restoreAnswersFromResume(attemptId, questions)

        // Pastikan jawaban lokal yang belum tersinkron tidak ditimpa oleh jawaban lama dari server
        val finalAnswer = fakeDao.getAnswerByQuestionId(qId)
        assertNotNull(finalAnswer)
        assertEquals("B", finalAnswer!!.answerValue)
        assertFalse(finalAnswer.isSynced)
        assertEquals("LOCAL_ONLY", finalAnswer.syncStatus)
    }
}
