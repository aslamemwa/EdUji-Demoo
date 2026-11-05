package org.sditalfarih.eduji

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.sditalfarih.eduji.core.util.TimeFormatterWita

class TimeFormatterWitaTest {

    @Test
    fun testFormatToWitaTime_convertsUtcToWitaCorrectly() {
        // 2026-11-04T00:30:00.000Z in UTC is 08:30 WITA (+8 hours)
        val isoUtc = "2026-11-04T00:30:00.000Z"
        val formatted = TimeFormatterWita.formatToWitaTime(isoUtc)
        assertEquals("08:30 WITA", formatted)
    }

    @Test
    fun testFormatToWitaFullDateTime_containsWitaAndTime() {
        val isoUtc = "2026-11-04T01:15:00.000Z"
        val formatted = TimeFormatterWita.formatToWitaFullDateTime(isoUtc)
        assertTrue(formatted.contains("WITA"))
        assertTrue(formatted.contains("09:15"))
    }

    @Test
    fun testFormatNullOrBlank_returnsHyphen() {
        assertEquals("-", TimeFormatterWita.formatToWitaTime(null))
        assertEquals("-", TimeFormatterWita.formatToWitaTime(""))
    }
}
