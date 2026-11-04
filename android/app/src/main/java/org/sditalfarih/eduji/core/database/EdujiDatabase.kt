package org.sditalfarih.eduji.core.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import org.sditalfarih.eduji.core.database.dao.AnswerDao
import org.sditalfarih.eduji.core.database.dao.ExamDao
import org.sditalfarih.eduji.core.database.dao.MediaCacheDao
import org.sditalfarih.eduji.core.database.dao.StudentSessionDao
import org.sditalfarih.eduji.core.database.entity.ExamPackageEntity
import org.sditalfarih.eduji.core.database.entity.LocalAnswerEntity
import org.sditalfarih.eduji.core.database.entity.LocalOptionEntity
import org.sditalfarih.eduji.core.database.entity.LocalQuestionEntity
import org.sditalfarih.eduji.core.database.entity.MediaCacheEntity
import org.sditalfarih.eduji.core.database.entity.StudentSessionEntity

@Database(
    entities = [
        StudentSessionEntity::class,
        ExamPackageEntity::class,
        LocalQuestionEntity::class,
        LocalOptionEntity::class,
        LocalAnswerEntity::class,
        MediaCacheEntity::class
    ],
    version = 2,
    exportSchema = false
)
abstract class EdujiDatabase : RoomDatabase() {
    abstract fun studentSessionDao(): StudentSessionDao
    abstract fun examDao(): ExamDao
    abstract fun answerDao(): AnswerDao
    abstract fun mediaCacheDao(): MediaCacheDao

    companion object {
        @Volatile
        private var INSTANCE: EdujiDatabase? = null

        fun getDatabase(context: Context): EdujiDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    EdujiDatabase::class.java,
                    "eduji_student.db"
                )
                    .fallbackToDestructiveMigration()
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
