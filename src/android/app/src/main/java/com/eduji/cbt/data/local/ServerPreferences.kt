package com.eduji.cbt.data.local

import android.content.Context
import com.eduji.cbt.data.remote.ApiClient

/**
 * Penyimpanan lokal persisten untuk URL Basis Server EdUji (SharedPreferences).
 * Memungkinkan penguji pada Grand Solo Pilot mengubah alamat server (misal ke IP Wi-Fi laptop
 * atau Cloudflare Tunnel) langsung dari perangkat tanpa perlu kompilasi ulang (ADR-05 / D-57).
 */
object ServerPreferences {

    private const val PREFS_NAME = "eduji_server_config"
    private const val KEY_BASE_URL = "server_base_url"

    // Default development fallback (10.0.2.2 untuk Android Emulator)
    const val DEFAULT_BASE_URL = "http://10.0.2.2:4000/api/v1/"

    fun getBaseUrl(context: Context): String {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getString(KEY_BASE_URL, DEFAULT_BASE_URL) ?: DEFAULT_BASE_URL
    }

    fun saveBaseUrl(context: Context, url: String) {
        val cleanUrl = url.trim()
        val normalized = if (cleanUrl.endsWith("/")) cleanUrl else "$cleanUrl/"
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_BASE_URL, normalized)
            .apply()
        ApiClient.baseUrl = normalized
    }

    fun init(context: Context) {
        ApiClient.baseUrl = getBaseUrl(context)
    }
}
