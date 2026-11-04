package org.sditalfarih.eduji.core.network

import com.jakewharton.retrofit2.converter.kotlinx.serialization.asConverterFactory
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import java.util.concurrent.TimeUnit

object ApiClient {
    // Default URL: 10.0.2.2 untuk Android emulator ke host backend port 3000
    private var baseUrl: String = "http://10.0.2.2:3000/api/v1/"

    private val json = Json {
        ignoreUnknownKeys = true
        coerceInputValues = true
        isLenient = true
    }

    private val loggingInterceptor = HttpLoggingInterceptor().apply {
        level = HttpLoggingInterceptor.Level.BODY
    }

    private val okHttpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .addInterceptor(loggingInterceptor)
        .build()

    @Volatile
    private var apiServiceInstance: EdujiApiService? = null

    fun setServerBaseUrl(ipOrHost: String) {
        val cleanHost = ipOrHost.trim().removeSuffix("/")
        baseUrl = if (cleanHost.startsWith("http://") || cleanHost.startsWith("https://")) {
            "$cleanHost/api/v1/"
        } else {
            "http://$cleanHost:3000/api/v1/"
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
