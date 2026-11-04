package org.sditalfarih.eduji.core.network

import com.jakewharton.retrofit2.converter.kotlinx.serialization.asConverterFactory
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import java.util.concurrent.TimeUnit

object ApiClient {
    // Default URL: 10.0.2.2:3000 untuk Android emulator (debug) atau HTTPS produksi (release) per D-60
    private var baseUrl: String = if (org.sditalfarih.eduji.BuildConfig.DEBUG) {
        "http://10.0.2.2:3000/api/v1/"
    } else {
        "https://eduji.sditalfarih.sch.id/api/v1/"
    }

    private val json = Json {
        ignoreUnknownKeys = true
        coerceInputValues = true
        isLenient = true
    }

    private val loggingInterceptor = HttpLoggingInterceptor().apply {
        // Redaksi header Authorization agar token otentikasi tidak tercatat di logcat (Poin 10)
        redactHeader("Authorization")
        // Default level NONE untuk release; debug mode diaktifkan via configureLogging (Poin 10)
        level = HttpLoggingInterceptor.Level.NONE
    }

    /**
     * Konfigurasi logging HTTP berdasarkan build variant (Debug vs Release) (Poin 10).
     */
    fun configureLogging(debug: Boolean) {
        loggingInterceptor.level = if (debug) {
            HttpLoggingInterceptor.Level.BODY
        } else {
            HttpLoggingInterceptor.Level.NONE
        }
    }

    fun getLoggingLevel(): HttpLoggingInterceptor.Level = loggingInterceptor.level

    private val okHttpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .addInterceptor(loggingInterceptor)
        .build()

    @Volatile
    private var apiServiceInstance: EdujiApiService? = null

    fun setServerBaseUrl(ipOrHost: String, isDebug: Boolean = org.sditalfarih.eduji.BuildConfig.DEBUG) {
        val cleanHost = ipOrHost.trim().removeSuffix("/")
        baseUrl = if (cleanHost.startsWith("http://") || cleanHost.startsWith("https://")) {
            "$cleanHost/api/v1/"
        } else {
            // Sesuai D-60: Default release mewajibkan HTTPS internet, debug menggunakan HTTP LAN port 3000
            if (isDebug) {
                "http://$cleanHost:3000/api/v1/"
            } else {
                "https://$cleanHost/api/v1/"
            }
        }
        apiServiceInstance = null
    }

    fun getBaseUrl(): String = baseUrl

    val apiService: EdujiApiService
        get() = getApiService()

    fun getApiService(): EdujiApiService {
        return apiServiceInstance ?: synchronized(this) {
            val retrofit = Retrofit.Builder()
                .baseUrl(baseUrl)
                .client(okHttpClient)
                .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
                .build()

            val service = retrofit.create(EdujiApiService::class.java)
            apiServiceInstance = service
            service
        }
    }
}
