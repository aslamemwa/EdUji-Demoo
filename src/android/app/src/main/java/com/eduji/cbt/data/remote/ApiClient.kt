package com.eduji.cbt.data.remote

import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import java.util.concurrent.TimeUnit

object ApiClient {

    // Default development base URL (10.0.2.2 connects to host machine localhost in Android Emulator)
    // In production school environment (Environment 3), this points to the local school PC server IP (e.g. http://192.168.1.100:4000/api/v1/)
    @Volatile
    var baseUrl: String = "http://10.0.2.2:4000/api/v1/"
        set(value) {
            val normalized = if (value.endsWith("/")) value else "$value/"
            field = normalized
            synchronized(this) {
                retrofitInstance = null
                apiServiceInstance = null
            }
        }

    private val json = Json {
        ignoreUnknownKeys = true
        isLenient = true
        encodeDefaults = true
        coerceInputValues = true
    }

    private val httpClientInstance: OkHttpClient by lazy {
        val logging = HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        }

        OkHttpClient.Builder()
            .connectTimeout(10, TimeUnit.SECONDS)
            .readTimeout(15, TimeUnit.SECONDS)
            .writeTimeout(15, TimeUnit.SECONDS)
            .retryOnConnectionFailure(true)
            .addInterceptor(logging)
            .build()
    }

    @Volatile
    private var retrofitInstance: Retrofit? = null

    @Volatile
    private var apiServiceInstance: EdujiApiService? = null

    fun getOkHttpClient(): OkHttpClient = httpClientInstance

    /**
     * Mengubah referensi berkas gambar relatif (misal `/uploads/media/abc.webp`) menjadi URL absolut
     * terhadap origin server aktif, atau mempertahankan URL penuh / data URI apa adanya (D-37, D-72).
     */
    fun resolveAssetUrl(rawRef: String?): String? {
        val trimmed = rawRef?.trim()?.takeIf { it.isNotEmpty() } ?: return null
        if (
            trimmed.startsWith("data:image/", ignoreCase = true) ||
            trimmed.startsWith("http://", ignoreCase = true) ||
            trimmed.startsWith("https://", ignoreCase = true)
        ) {
            return trimmed
        }
        val cleanBase = baseUrl.trimEnd('/')
        val serverOrigin = if (cleanBase.endsWith("/api/v1", ignoreCase = true)) {
            cleanBase.dropLast("/api/v1".length)
        } else {
            cleanBase
        }
        val normalizedPath = if (trimmed.startsWith("/")) trimmed else "/$trimmed"
        return "$serverOrigin$normalizedPath"
    }

    fun getService(): EdujiApiService {
        return apiServiceInstance ?: synchronized(this) {
            val contentType = "application/json".toMediaType()
            val retrofit = Retrofit.Builder()
                .baseUrl(baseUrl)
                .client(httpClientInstance)
                .addConverterFactory(json.asConverterFactory(contentType))
                .build()

            retrofitInstance = retrofit
            val service = retrofit.create(EdujiApiService::class.java)
            apiServiceInstance = service
            service
        }
    }
}
