package com.eduji.cbt

import android.app.Application
import com.eduji.cbt.data.local.EdujiDatabase

class EdujiApp : Application() {

    lateinit var database: EdujiDatabase
        private set

    override fun onCreate() {
        super.onCreate()
        instance = this
        com.eduji.cbt.data.local.ServerPreferences.init(this)
        database = EdujiDatabase.getInstance(this)
    }

    companion object {
        lateinit var instance: EdujiApp
            private set
    }
}
