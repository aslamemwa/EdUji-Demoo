package com.eduji.cbt.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.eduji.cbt.data.local.dao.LocalAnswerDao
import com.eduji.cbt.data.local.dao.StudentSessionDao
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.local.entity.StudentSessionEntity

@Database(
    entities = [
        LocalAnswerEntity::class,
        StudentSessionEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class EdujiDatabase : RoomDatabase() {

    abstract fun localAnswerDao(): LocalAnswerDao
    abstract fun studentSessionDao(): StudentSessionDao

    companion object {
        const val DATABASE_NAME = "eduji_cbt.db"

        @Volatile
        private var INSTANCE: EdujiDatabase? = null

        fun getInstance(context: Context): EdujiDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    EdujiDatabase::class.java,
                    DATABASE_NAME
                )
                    .fallbackToDestructiveMigration()
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
