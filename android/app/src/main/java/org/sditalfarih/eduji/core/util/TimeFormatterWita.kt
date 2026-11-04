package org.sditalfarih.eduji.core.util

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

object TimeFormatterWita {

    private val witaTimeZone: TimeZone = TimeZone.getTimeZone("GMT+8")
    private val indonesianLocale = Locale("id", "ID")

    fun formatToWitaTime(isoDateString: String?): String {
        if (isoDateString.isNullOrBlank()) return "-"
        return try {
            val inputFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
                timeZone = TimeZone.getTimeZone("UTC")
            }
            val date = inputFormat.parse(isoDateString) ?: SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US).apply {
                timeZone = TimeZone.getTimeZone("UTC")
            }.parse(isoDateString) ?: return isoDateString

            val outputFormat = SimpleDateFormat("HH:mm 'WITA'", indonesianLocale).apply {
                timeZone = witaTimeZone
            }
            outputFormat.format(date)
        } catch (e: Exception) {
            isoDateString
        }
    }

    fun formatToWitaFullDateTime(isoDateString: String?): String {
        if (isoDateString.isNullOrBlank()) return "-"
        return try {
            val inputFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
                timeZone = TimeZone.getTimeZone("UTC")
            }
            val date = inputFormat.parse(isoDateString) ?: SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US).apply {
                timeZone = TimeZone.getTimeZone("UTC")
            }.parse(isoDateString) ?: return isoDateString

            val outputFormat = SimpleDateFormat("EEEE, dd MMMM yyyy, HH:mm 'WITA'", indonesianLocale).apply {
                timeZone = witaTimeZone
            }
            outputFormat.format(date)
        } catch (e: Exception) {
            isoDateString
        }
    }

    fun getCurrentWitaTimeString(): String {
        val outputFormat = SimpleDateFormat("HH:mm:ss 'WITA'", indonesianLocale).apply {
            timeZone = witaTimeZone
        }
        return outputFormat.format(Date())
    }
}
