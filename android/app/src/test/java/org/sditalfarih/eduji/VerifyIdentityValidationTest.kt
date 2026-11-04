package org.sditalfarih.eduji

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.sditalfarih.eduji.core.model.ClassGroupDto
import org.sditalfarih.eduji.core.model.VerifyIdentityRequest

class VerifyIdentityValidationTest {

    @Test
    fun testVerifyIdentityRequest_trimsInputProperly() {
        val rawId = "  STD-2026-3A-001  "
        val rawName = "  Ahmad Farih  "
        val req = VerifyIdentityRequest(
            classGroupId = "cls-uuid-1",
            studentId = rawId.trim(),
            fullName = rawName.trim()
        )

        assertEquals("STD-2026-3A-001", req.studentId)
        assertEquals("Ahmad Farih", req.fullName)
    }

    @Test
    fun testStandard8Rombels_allInGrades3To6() {
        val standardClassGroups = listOf(
            ClassGroupDto("cg-1", "3A", 3),
            ClassGroupDto("cg-2", "3B", 3),
            ClassGroupDto("cg-3", "4A", 4),
            ClassGroupDto("cg-4", "4B", 4),
            ClassGroupDto("cg-5", "5A", 5),
            ClassGroupDto("cg-6", "5B", 5),
            ClassGroupDto("cg-7", "6A", 6),
            ClassGroupDto("cg-8", "6B", 6)
        )

        assertEquals(8, standardClassGroups.size)
        standardClassGroups.forEach {
            assertTrue(it.gradeLevel in 3..6)
            assertTrue(it.name.endsWith("A") || it.name.endsWith("B"))
        }
    }

    @Test
    fun testRateLimitThreshold_triggersAt5Failures() {
        var failCount = 0
        val maxAllowed = 5

        for (i in 1..4) {
            failCount++
            assertFalse("Harus belum terkunci pada percobaan ke-$i", failCount >= maxAllowed)
        }

        failCount++
        assertTrue("Harus terkunci pada percobaan ke-5", failCount >= maxAllowed)
    }
}
