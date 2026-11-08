package com.eduji.cbt

import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.local.entity.StudentSessionEntity
import com.eduji.cbt.data.remote.dto.AnswerItemDto
import com.eduji.cbt.data.remote.dto.ExamDetailDto
import com.eduji.cbt.data.remote.dto.ExamQuestionItemDto
import com.eduji.cbt.data.remote.dto.ExamQuestionSnapshotDto
import com.eduji.cbt.data.remote.dto.SubmitAttemptRequest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests for Room Database entities & domain logic (Dokumen 08 & 09)
 */
class RoomDatabaseTest {

    @Test
    fun testLocalAnswerEntity_DefaultValuesAndFields() {
        val answer = LocalAnswerEntity(
            attemptId = "att-1234-uuid",
            questionId = "q-5678-uuid",
            examId = "ex-9999-uuid",
            studentUid = "stu-0001-uuid",
            questionType = "MULTIPLE_CHOICE",
            answerValue = "B",
            clientRecordedAt = "2026-11-08T12:00:00.000Z"
        )

        assertEquals("att-1234-uuid", answer.attemptId)
        assertEquals("q-5678-uuid", answer.questionId)
        assertEquals("ex-9999-uuid", answer.examId)
        assertEquals("stu-0001-uuid", answer.studentUid)
        assertEquals("MULTIPLE_CHOICE", answer.questionType)
        assertEquals("B", answer.answerValue)
        assertEquals(LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY, answer.syncStatus)
        assertFalse(answer.isDoubtful)
        assertEquals(1, answer.baseRevision)
        assertEquals(0, answer.localMutationSeq)
        assertNull(answer.lastSyncAttemptAt)
    }

    @Test
    fun testLocalAnswerEntity_SyncStatusTransition() {
        var answer = LocalAnswerEntity(
            attemptId = "att-1",
            questionId = "q-1",
            examId = "ex-1",
            studentUid = "s-1",
            questionType = "ESSAY",
            answerValue = "Rukun iman ada 6 perkara.",
            clientRecordedAt = "2026-11-08T12:05:00.000Z",
            syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY
        )

        assertEquals(LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY, answer.syncStatus)

        // Simulate Worker picking up answer for sync
        answer = answer.copy(syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNCING)
        assertEquals(LocalAnswerEntity.SYNC_STATUS_SYNCING, answer.syncStatus)

        // Simulate successful server acknowledgement
        val now = "2026-11-08T12:05:02.100Z"
        answer = answer.copy(
            syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNCED,
            lastSyncAttemptAt = now
        )
        assertEquals(LocalAnswerEntity.SYNC_STATUS_SYNCED, answer.syncStatus)
        assertEquals(now, answer.lastSyncAttemptAt)
    }

    @Test
    fun testStudentSessionEntity_TupleValidation() {
        val session = StudentSessionEntity(
            studentUid = "s-uuid-123",
            studentId = "SD-1001",
            fullName = "Ahmad Fauzan",
            classGroupId = "grp-4a-uuid",
            classGroupName = "4A",
            deviceSessionId = "dev-sess-999",
            lastVerifiedAt = "2026-11-08T12:00:00.000Z"
        )

        assertEquals("SD-1001", session.studentId)
        assertEquals("Ahmad Fauzan", session.fullName)
        assertEquals("4A", session.classGroupName)
        assertTrue(session.isActiveSession)
        assertNull(session.activeAttemptId)
        assertNull(session.sessionToken)

        val authenticatedSession = session.copy(sessionToken = "sample-jwt-token-xyz")
        assertEquals("sample-jwt-token-xyz", authenticatedSession.sessionToken)
    }

    @Test
    fun testSubmitAttemptRequest_BackendAlignment() {
        val answers = listOf(
            AnswerItemDto(questionId = "q-1", answerValue = "A", clientRecordedAt = "2026-11-08T12:01:00Z"),
            AnswerItemDto(questionId = "q-2", answerValue = "Benar", clientRecordedAt = "2026-11-08T12:02:00Z")
        )
        val request = SubmitAttemptRequest(
            studentId = "SD-1001",
            classGroupId = "grp-4a-uuid",
            attemptNumber = 1,
            answers = answers
        )

        assertEquals("SD-1001", request.studentId)
        assertEquals("grp-4a-uuid", request.classGroupId)
        assertEquals(2, request.answers.size)
        assertEquals("A", request.answers[0].answerValue)
    }

    @Test
    fun testExamDetailDto_ParsingStructure() {
        val exam = ExamDetailDto(
            id = "exam-uuid-1",
            title = "Penilaian Harian PAI Bab 1",
            subjectName = "Pendidikan Agama Islam",
            teacherName = "Ustadz Abdullah",
            status = "PUBLISHED",
            questionsCount = 1,
            questions = listOf(
                ExamQuestionItemDto(
                    questionId = "q-uuid-1",
                    displayOrder = 1,
                    weightOverride = 5.0,
                    questionSnapshot = ExamQuestionSnapshotDto(
                        title = "Rukun Iman",
                        type = "MULTIPLE_CHOICE",
                        content = "Berapakah jumlah rukun iman?",
                        options = listOf("4", "5", "6", "7")
                    )
                )
            )
        )

        assertEquals("exam-uuid-1", exam.id)
        assertEquals(1, exam.questions.size)
        assertEquals("MULTIPLE_CHOICE", exam.questions[0].questionSnapshot?.type)
        assertEquals(4, exam.questions[0].questionSnapshot?.options?.size)
    }
}
