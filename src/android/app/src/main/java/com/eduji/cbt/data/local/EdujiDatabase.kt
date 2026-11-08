package com.eduji.cbt.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import com.eduji.cbt.data.local.dao.LocalAnswerDao
import com.eduji.cbt.data.local.dao.StudentSessionDao
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.local.entity.StudentSessionEntity

@Database(
    entities = [
        LocalAnswerEntity::class,
        StudentSessionEntity::class
    ],
    version = 2,
    exportSchema = false
)
abstract class EdujiDatabase : RoomDatabase() {

    abstract fun localAnswerDao(): LocalAnswerDao
    abstract fun studentSessionDao(): StudentSessionDao

    companion object {
        const val DATABASE_NAME = "eduji_cbt.db"

        /**
         * Migrasi eksplisit v1 -> v2 (Anti-Wipe Baseline D-13 & D-43):
         * Menambahkan kolom `session_token` pada `student_sessions` tanpa pernah menghapus
         * isi tabel `local_answers` milik siswa yang sedang mengerjakan ujian.
         */
        val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                db.execSQL("ALTER TABLE student_sessions ADD COLUMN session_token TEXT")
            }
        }

        @Volatile
        private var INSTANCE: EdujiDatabase? = null

        fun getInstance(context: Context): EdujiDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    EdujiDatabase::class.java,
                    DATABASE_NAME
                )
                    .addMigrations(MIGRATION_1_2)
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
