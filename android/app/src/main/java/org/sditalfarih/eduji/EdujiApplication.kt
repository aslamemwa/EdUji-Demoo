package org.sditalfarih.eduji

import android.app.Application
import org.sditalfarih.eduji.core.database.EdujiDatabase
import org.sditalfarih.eduji.core.network.ApiClient
import org.sditalfarih.eduji.core.security.SecureTokenStorage
import org.sditalfarih.eduji.data.repository.AnswerSyncRepository
import org.sditalfarih.eduji.data.repository.ExamRepository
import org.sditalfarih.eduji.data.repository.StudentRepository

class EdujiApplication : Application() {

    val database by lazy { EdujiDatabase.getDatabase(this) }
    val apiService by lazy { ApiClient.getApiService() }

    val studentRepository by lazy {
        StudentRepository(apiService, database.studentSessionDao())
    }

    val examRepository by lazy {
        ExamRepository(apiService, database.examDao(), database.mediaCacheDao())
    }

    val answerSyncRepository by lazy {
        AnswerSyncRepository(apiService, database.answerDao())
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
        SecureTokenStorage.init(this)
        ApiClient.configureLogging(BuildConfig.DEBUG)
    }

    companion object {
        lateinit var instance: EdujiApplication
            private set
    }
}
