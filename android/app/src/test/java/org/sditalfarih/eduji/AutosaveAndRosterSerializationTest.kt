package org.sditalfarih.eduji

import kotlinx.serialization.decodeFromString
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.sditalfarih.eduji.core.model.ApiResponse
import org.sditalfarih.eduji.core.model.AutosaveResponseData
import org.sditalfarih.eduji.core.model.StudentRosterItemDto

/**
 * Pengujian integrasi deserialisasi format JSON nyata backend ke DTO Android (Poin 3 & Poin 8).
 * Memastikan payload aktual dari backend NestJS diparsing dengan konfigurasi Json ApiClient.
 */
class AutosaveAndRosterSerializationTest {

    private val json = Json {
        ignoreUnknownKeys = true
        coerceInputValues = true
        isLenient = true
    }

    @Test
    fun testDeserializeBackendAutosaveResponse_successWithResults() {
        val backendJson = """
        {
          "success": true,
          "message": "Autosave berhasil diproses.",
          "data": {
            "attempt_id": "8c59f0f9-3972-4752-b883-93cf4766068d",
            "saved_count": 2,
            "conflict_count": 0,
            "results": [
              {
                "question_id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d",
                "status": "SAVED",
                "server_revision": 1
              },
              {
                "question_id": "9d0e1f2a-3b4c-5d6e-7f8a-9b0c1d2e3f4a",
                "status": "SAVED",
                "server_revision": 1
              }
            ],
            "synced_count": 2,
            "updated_revisions": [
              {
                "question_id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d",
                "server_revision": 1,
                "new_revision": 1
              }
            ]
          }
        }
        """.trimIndent()

        val parsed = json.decodeFromString<ApiResponse<AutosaveResponseData>>(backendJson)
        assertTrue(parsed.success)
        assertEquals("Autosave berhasil diproses.", parsed.message)
        assertNotNull(parsed.data)
        val data = parsed.data!!
        assertEquals("8c59f0f9-3972-4752-b883-93cf4766068d", data.attemptId)
        assertEquals(2, data.savedCount)
        assertEquals(0, data.conflictCount)
        assertEquals(2, data.results.size)
        assertEquals("7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d", data.results[0].questionId)
        assertEquals("SAVED", data.results[0].status)
        assertEquals(1, data.results[0].serverRevision)
    }

    @Test
    fun testDeserializeBackendAutosaveResponse_conflictScenario() {
        val backendJson = """
        {
          "success": true,
          "message": "Autosave berhasil diproses.",
          "data": {
            "attempt_id": "8c59f0f9-3972-4752-b883-93cf4766068d",
            "saved_count": 0,
            "conflict_count": 1,
            "results": [
              {
                "question_id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d",
                "status": "CONFLICT",
                "server_revision": 2
              }
            ]
          }
        }
        """.trimIndent()

        val parsed = json.decodeFromString<ApiResponse<AutosaveResponseData>>(backendJson)
        val data = parsed.data!!
        assertEquals(0, data.savedCount)
        assertEquals(1, data.conflictCount)
        assertEquals("CONFLICT", data.results[0].status)
        assertEquals(2, data.results[0].serverRevision)
    }

    @Test
    fun testDeserializePublicRosterWithoutStudentId_maintainsPrivacy() {
        val backendJson = """
        {
          "success": true,
          "data": [
            {
              "id": "b1a2c3d4-e5f6-4789-8012-3456789abcde",
              "full_name": "Ahmad Fauzi",
              "class_name": "3A"
            },
            {
              "id": "b2a3c4d5-e6f7-4890-8123-456789abcdef",
              "full_name": "Budi Pratama",
              "class_name": "3A"
            }
          ]
        }
        """.trimIndent()

        val parsed = json.decodeFromString<ApiResponse<List<StudentRosterItemDto>>>(backendJson)
        assertTrue(parsed.success)
        assertNotNull(parsed.data)
        val list = parsed.data!!
        assertEquals(2, list.size)
        assertEquals("b1a2c3d4-e5f6-4789-8012-3456789abcde", list[0].id)
        assertEquals("Ahmad Fauzi", list[0].fullName)
        assertEquals("3A", list[0].className)
        assertNull(list[0].studentId)
    }
}
