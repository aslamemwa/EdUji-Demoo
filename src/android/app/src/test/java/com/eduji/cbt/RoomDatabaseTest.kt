package com.eduji.cbt

import com.eduji.cbt.data.local.ExamSheetArrangement
import com.eduji.cbt.data.local.HtmlTextFormatter
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.local.entity.LocalSecurityEventEntity
import com.eduji.cbt.data.local.entity.StudentSessionEntity
import com.eduji.cbt.data.remote.ApiClient
import com.eduji.cbt.data.remote.dto.AnswerItemDto
import com.eduji.cbt.data.remote.dto.ApiResponse
import com.eduji.cbt.data.remote.dto.ClassAccessDto
import com.eduji.cbt.data.remote.dto.ExamDetailDto
import com.eduji.cbt.data.remote.dto.ExamListItemDto
import com.eduji.cbt.data.remote.dto.ExamQuestionItemDto
import com.eduji.cbt.data.remote.dto.ExamSettingsDto
import com.eduji.cbt.data.remote.dto.QuestionOptionDetailDto
import com.eduji.cbt.data.remote.dto.ReportSecurityEventRequest
import com.eduji.cbt.data.remote.dto.ReportSecurityEventResponse
import com.eduji.cbt.data.remote.dto.SchoolProfileDto
import com.eduji.cbt.data.remote.dto.SubmitAttemptRequest
import com.eduji.cbt.data.remote.dto.SubmitAttemptResponse
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests for Room Database entities, DTO alignment, deterministic shuffle (D-31),
 * remedial attempt isolation (D-42), HTML/Arabic harakat & image extraction (D-37),
 * canonical status labels (D-48 & Baseline §5.10), and offline CBT domain logic.
 */
class RoomDatabaseTest {

    private val testJson = Json {
        ignoreUnknownKeys = true
        isLenient = true
        encodeDefaults = true
        coerceInputValues = true
    }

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
    fun testLocalAnswerEntity_SyncStatusAndDoubtfulOnBlankQuestion() {
        var answer = LocalAnswerEntity(
            attemptId = "att-1",
            questionId = "q-1",
            examId = "ex-1",
            studentUid = "s-1",
            questionType = "ESSAY",
            answerValue = null,
            isDoubtful = true,
            localMutationSeq = 1,
            clientRecordedAt = "2026-11-08T12:04:00.000Z",
            syncStatus = LocalAnswerEntity.SYNC_STATUS_LOCAL_ONLY
        )

        assertTrue(answer.isDoubtful)
        assertNull(answer.answerValue)
        assertEquals(1, answer.localMutationSeq)

        answer = answer.copy(
            answerValue = "Rukun iman ada 6 perkara.",
            isDoubtful = false,
            localMutationSeq = answer.localMutationSeq + 1
        )
        assertEquals("Rukun iman ada 6 perkara.", answer.answerValue)
        assertFalse(answer.isDoubtful)
        assertEquals(2, answer.localMutationSeq)

        answer = answer.copy(syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNCING)
        assertEquals(LocalAnswerEntity.SYNC_STATUS_SYNCING, answer.syncStatus)

        val now = "2026-11-08T12:05:02.100Z"
        answer = answer.copy(
            syncStatus = LocalAnswerEntity.SYNC_STATUS_SYNCED,
            lastSyncAttemptAt = now
        )
        assertEquals(LocalAnswerEntity.SYNC_STATUS_SYNCED, answer.syncStatus)
        assertEquals(now, answer.lastSyncAttemptAt)
    }

    @Test
    fun testStudentSessionEntity_TupleAndColdStartRecovery() {
        val session = StudentSessionEntity(
            studentUid = "s-uuid-123",
            studentId = "SD-1008",
            fullName = "Bilal bin Rabah",
            classGroupId = "grp-4a-uuid",
            classGroupName = "4A",
            deviceSessionId = "dev-sess-999",
            sessionToken = "sample-jwt-token-xyz",
            activeAttemptId = "att-det-001",
            activeExamId = "exam-open-001",
            lastVerifiedAt = "2026-11-08T12:00:00.000Z"
        )

        assertEquals("SD-1008", session.studentId)
        assertEquals("Bilal bin Rabah", session.fullName)
        assertEquals("4A", session.classGroupName)
        assertTrue(session.isActiveSession)
        assertEquals("exam-open-001", session.activeExamId)
        assertEquals("att-det-001", session.activeAttemptId)
        assertEquals("sample-jwt-token-xyz", session.sessionToken)
    }

    @Test
    fun testSubmitAttemptRequestAndResponse_BackendAlignment() {
        val answers = listOf(
            AnswerItemDto(questionId = "q-1", answerValue = "A", clientRecordedAt = "2026-11-08T12:01:00Z"),
            AnswerItemDto(questionId = "q-2", answerValue = "TRUE", clientRecordedAt = "2026-11-08T12:02:00Z")
        )
        val request = SubmitAttemptRequest(
            studentId = "SD-1008",
            classGroupId = "grp-4a-uuid",
            attemptNumber = 2,
            startedAt = "2026-11-08T12:00:00Z",
            submittedAt = "2026-11-08T12:10:00Z",
            answers = answers
        )

        assertEquals("SD-1008", request.studentId)
        assertEquals(2, request.attemptNumber)
        assertEquals(2, request.answers.size)

        val rawResponseJson = """
            {
              "success": true,
              "statusCode": 200,
              "data": {
                "id": "attempt-uuid-1",
                "examId": "exam-uuid-1",
                "studentId": "SD-1008",
                "studentName": "Bilal bin Rabah",
                "attemptNumber": 2,
                "state": "SUBMITTED",
                "arrivalStatus": "ON_TIME",
                "hasLateAnswers": false,
                "provisionalScore": 75,
                "finalScore": null,
                "gradingState": "NEEDS_REVIEW",
                "totalExamPoints": 100,
                "submittedAt": "2026-11-08T12:10:00.000Z"
              }
            }
        """.trimIndent()

        val parsed = testJson.decodeFromString(
            ApiResponse.serializer(SubmitAttemptResponse.serializer()),
            rawResponseJson
        )
        val submitData = parsed.data
        assertNotNull(submitData)
        assertEquals("SUBMITTED", submitData!!.state)
        assertEquals(2, submitData.attemptNumber)
        assertEquals(75.0, submitData.provisionalScore!!, 0.001)
        assertNull(submitData.finalScore)
        assertEquals("NEEDS_REVIEW", submitData.gradingState)
        assertEquals(100.0, submitData.totalExamPoints!!, 0.001)
    }

    @Test
    fun testExamDetailDto_RealBackendEnvelopeFourTypesAndMediaExtraction() {
        val rawExamJson = """
            {
              "success": true,
              "statusCode": 200,
              "data": {
                "id": "exam-uuid-1",
                "title": "Penilaian Harian PAI & Bahasa Arab",
                "subject": "Pendidikan Agama Islam",
                "status": "ACTIVE",
                "teacherName": "Ustadz Abdullah",
                "durationMinutes": 60,
                "allowedAttemptNumber": 2,
                "hasActiveRemedial": true,
                "canStudentStart": true,
                "settings": { "shuffleQ": false, "shuffleOpt": false },
                "questionsCount": 4,
                "totalPoints": 100,
                "questions": [
                  {
                    "id": "q-pg-1",
                    "displayOrder": 1,
                    "type": "pg",
                    "text": "<p>Perhatikan gambar!<img src=\"/uploads/media/pecahan.webp\" /></p>",
                    "attachmentRef": "/uploads/media/pecahan.webp",
                    "points": 25,
                    "options": ["4", "5", "6", "7"],
                    "optionsDetail": [
                      { "label": "A", "content": "4" },
                      { "label": "B", "content": "5" },
                      { "label": "C", "content": "6" },
                      { "label": "D", "content": "7" }
                    ]
                  },
                  {
                    "id": "q-bs-2",
                    "displayOrder": 2,
                    "type": "bs",
                    "text": "Shalat Subuh berjumlah 2 rakaat.",
                    "points": 25
                  },
                  {
                    "id": "q-js-3",
                    "displayOrder": 3,
                    "type": "js",
                    "text": "Sebutkan surat pertama dalam Al-Qur'an!",
                    "points": 25
                  },
                  {
                    "id": "q-es-4",
                    "displayOrder": 4,
                    "type": "es",
                    "text": "Jelaskan hikmah berbakti kepada orang tua!",
                    "points": 25
                  }
                ]
              }
            }
        """.trimIndent()

        val parsed = testJson.decodeFromString(
            ApiResponse.serializer(ExamDetailDto.serializer()),
            rawExamJson
        )
        val exam = parsed.data!!
        assertEquals(2, exam.allowedAttemptNumber)
        assertTrue(exam.hasActiveRemedial)
        assertEquals(4, exam.questions.size)

        val arranged = ExamSheetArrangement.arrangeQuestions(exam, "att-1")
        // Deduplicated attachmentRef + inline <img src>
        assertEquals(listOf("/uploads/media/pecahan.webp"), arranged[0].imageSources)
    }

    @Test
    fun testExamSheetArrangement_DeterministicShuffleAndRemedialAttemptSeparation() {
        val exam = ExamDetailDto(
            id = "exam-shuffle-1",
            title = "Ujian Acak Deterministik",
            settings = ExamSettingsDto(shuffleQ = true, shuffleOpt = true),
            questions = (1..6).map { idx ->
                ExamQuestionItemDto(
                    id = "q-$idx",
                    displayOrder = idx,
                    type = "pg",
                    text = "Pertanyaan ke-$idx",
                    options = listOf("Opsi A$idx", "Opsi B$idx", "Opsi C$idx", "Opsi D$idx"),
                    optionsDetail = listOf(
                        QuestionOptionDetailDto("A", "Opsi A$idx"),
                        QuestionOptionDetailDto("B", "Opsi B$idx"),
                        QuestionOptionDetailDto("C", "Opsi C$idx"),
                        QuestionOptionDetailDto("D", "Opsi D$idx")
                    )
                )
            }
        )

        val attemptRegular1 = ExamSheetArrangement.buildDeterministicAttemptId("stu-1", exam.id, 1)
        val attemptRegular1Restart = ExamSheetArrangement.buildDeterministicAttemptId("stu-1", exam.id, 1)
        val attemptRemedial2 = ExamSheetArrangement.buildDeterministicAttemptId("stu-1", exam.id, 2)
        val attemptOtherStudent = ExamSheetArrangement.buildDeterministicAttemptId("stu-2", exam.id, 1)

        assertEquals(attemptRegular1, attemptRegular1Restart)
        assertNotEquals(attemptRegular1, attemptRemedial2)
        assertNotEquals(attemptRegular1, attemptOtherStudent)

        val arrangedBeforeRestart = ExamSheetArrangement.arrangeQuestions(exam, attemptRegular1)
        val arrangedAfterRestart = ExamSheetArrangement.arrangeQuestions(exam, attemptRegular1Restart)

        assertEquals(
            arrangedBeforeRestart.map { it.question.id },
            arrangedAfterRestart.map { it.question.id }
        )

        val firstQOptions = arrangedBeforeRestart[0].arrangedOptions
        assertEquals(listOf("A", "B", "C", "D"), firstQOptions.map { it.displayBadge })
        assertEquals(setOf("A", "B", "C", "D"), firstQOptions.map { it.originalKey }.toSet())
        firstQOptions.forEach { opt ->
            assertTrue(opt.content.startsWith("Opsi ${opt.originalKey}"))
        }
    }

    @Test
    fun testHtmlTextFormatter_ArabicHarakatImageExtractionAndAssetUrlResolution() {
        val rawArabicHtml = "<p>Bacalah ayat berikut:<br/><strong>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</strong> &nbsp; (7 &times; 8 = 56)<img src='/uploads/media/ayat1.webp'/></p>"
        val cleaned = HtmlTextFormatter.toPlainDisplayText(rawArabicHtml)
        val images = HtmlTextFormatter.extractImageSources(rawArabicHtml, "/uploads/media/header.png")

        assertTrue(cleaned.contains("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"))
        assertTrue(cleaned.contains("(7 × 8 = 56)"))
        assertFalse(cleaned.contains("<img"))
        assertEquals(listOf("/uploads/media/header.png", "/uploads/media/ayat1.webp"), images)

        assertEquals(
            "http://10.0.2.2:4000/uploads/media/ayat1.webp",
            ApiClient.resolveAssetUrl("/uploads/media/ayat1.webp")
        )
        assertEquals(
            "data:image/png;base64,iVBORw0KGgo=",
            ApiClient.resolveAssetUrl("data:image/png;base64,iVBORw0KGgo=")
        )
    }

    @Test
    fun testCanonicalStatusLabels_D48AndBaseline510() {
        val openItem = ExamListItemDto(
            id = "ex-1",
            title = "Matematika",
            accessMap = mapOf("4A" to ClassAccessDto(status = "OPEN")),
            canStudentStart = true
        )
        assertEquals("Sedang Dibuka", openItem.getAccessStatusText("4A"))
        assertNull(openItem.getStaticStatusMessage("4A"))

        val closedItem = openItem.copy(
            accessMap = mapOf("4A" to ClassAccessDto(status = "ACCESS_CLOSED")),
            canStudentStart = false
        )
        assertEquals("Akses Ditutup", closedItem.getAccessStatusText("4A"))
        assertEquals("Akses ujian ditutup", closedItem.getStaticStatusMessage("4A"))

        val completedItem = openItem.copy(
            accessMap = mapOf("4A" to ClassAccessDto(status = "COMPLETED")),
            canStudentStart = false
        )
        assertEquals("Selesai", completedItem.getAccessStatusText("4A"))
        assertEquals("Ujian sudah selesai", completedItem.getStaticStatusMessage("4A"))

        val submittedItem = openItem.copy(
            studentAttemptState = "SUBMITTED",
            hasActiveRemedial = false,
            canStudentStart = false
        )
        assertEquals("Sudah Dikerjakan", submittedItem.getAccessStatusText("4A"))
        assertFalse(submittedItem.isAccessOpen("4A"))

        val autoClosedBySchedule = openItem.copy(
            accessMap = mapOf("4A" to ClassAccessDto(status = "OPEN")),
            canStudentStart = false,
            studentAccessReason = "ACCESS_CLOSED"
        )
        assertEquals("Akses Ditutup", autoClosedBySchedule.getAccessStatusText("4A"))
        assertEquals("Akses ujian ditutup", autoClosedBySchedule.getStaticStatusMessage("4A"))
        assertFalse(autoClosedBySchedule.isAccessOpen("4A"))

        val profileLocked = SchoolProfileDto(
            schoolName = "SDIT Al-Farih Bima",
            isManuallyClosed = true,
            sessionStatus = "LOCKED_MANUAL"
        )
        assertTrue(profileLocked.isOperationalClosed)
    }

    @Test
    fun testLocalSecurityEventEntityAndBackendDtoAlignment_ST703() {
        val localEvent = LocalSecurityEventEntity(
            eventId = "9f6b1e10-2b3a-4c8d-9e12-112233445566",
            examId = "exam-uuid-001",
            attemptId = "att-det-001",
            attemptNumber = 1,
            studentUid = "stu-uuid-001",
            studentId = "SD-1008",
            eventType = LocalSecurityEventEntity.TYPE_APP_SWITCHED,
            detail = "Siswa meninggalkan layar ujian sementara.",
            occurredAt = "2026-11-08T15:30:00.000Z"
        )

        assertEquals(LocalSecurityEventEntity.SYNC_STATUS_LOCAL_ONLY, localEvent.syncStatus)
        assertNull(localEvent.syncedAt)
        assertEquals("APP_SWITCHED", localEvent.eventType)

        val req = ReportSecurityEventRequest(
            eventId = localEvent.eventId,
            studentId = localEvent.studentId,
            attemptNumber = localEvent.attemptNumber,
            eventType = localEvent.eventType,
            detail = localEvent.detail,
            occurredAt = localEvent.occurredAt
        )
        val encodedReq = testJson.encodeToString(ReportSecurityEventRequest.serializer(), req)
        assertTrue(encodedReq.contains("\"eventType\":\"APP_SWITCHED\""))
        assertTrue(encodedReq.contains("\"studentId\":\"SD-1008\""))

        val rawBackendResponse = """
            {
              "success": true,
              "statusCode": 200,
              "data": {
                "id": "9f6b1e10-2b3a-4c8d-9e12-112233445566",
                "examId": "exam-uuid-001",
                "eventType": "APP_SWITCHED",
                "occurredAt": "2026-11-08T15:30:00.000Z",
                "duplicate": false
              }
            }
        """.trimIndent()

        val parsed = testJson.decodeFromString(
            ApiResponse.serializer(ReportSecurityEventResponse.serializer()),
            rawBackendResponse
        )
        assertNotNull(parsed.data)
        assertEquals("9f6b1e10-2b3a-4c8d-9e12-112233445566", parsed.data!!.id)
        assertEquals("APP_SWITCHED", parsed.data!!.eventType)
        assertFalse(parsed.data!!.duplicate)
    }
}
