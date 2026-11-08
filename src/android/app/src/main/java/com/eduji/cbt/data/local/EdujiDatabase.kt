package com.eduji.cbt.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import com.eduji.cbt.data.local.dao.LocalAnswerDao
import com.eduji.cbt.data.local.dao.LocalSecurityEventDao
import com.eduji.cbt.data.local.dao.StudentSessionDao
import com.eduji.cbt.data.local.entity.LocalAnswerEntity
import com.eduji.cbt.data.local.entity.LocalSecurityEventEntity
import com.eduji.cbt.data.local.entity.StudentSessionEntity

@Database(
    entities = [
        LocalAnswerEntity::class,
        StudentSessionEntity::class,
        LocalSecurityEventEntity::class
    ],
    version = 3,
    exportSchema = false
)
abstract class EdujiDatabase : RoomDatabase() {

    abstract fun localAnswerDao(): LocalAnswerDao
    abstract fun studentSessionDao(): StudentSessionDao
    abstract fun localSecurityEventDao(): LocalSecurityEventDao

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

        /**
         * Migrasi eksplisit v2 -> v3 (Anti-Wipe Baseline D-13, D-22, D-43 — ST7-03):
         * Menambahkan tabel antrean offline `local_security_events` tanpa pernah menyentuh
         * isi tabel `local_answers` maupun `student_sessions`.
         */
        val MIGRATION_2_3 = object : Migration(2, 3) {
            override fun migrate(db: SupportSQLiteDatabase) {
                db.execSQL(
                    """
                    CREATE TABLE IF NOT EXISTS `local_security_events` (
                        `event_id` TEXT NOT NULL,
                        `exam_id` TEXT NOT NULL,
                        `attempt_id` TEXT,
                        `attempt_number` INTEGER NOT NULL,
                        `student_uid` TEXT NOT NULL,
                        `student_id` TEXT NOT NULL,
                        `event_type` TEXT NOT NULL,
                        `detail` TEXT NOT NULL,
                        `occurred_at` TEXT NOT NULL,
                        `sync_status` TEXT NOT NULL,
                        `synced_at` TEXT,
                        PRIMARY KEY(`event_id`)
                    )
                    """.trimIndent()
                )
                db.execSQL(
                    "CREATE INDEX IF NOT EXISTS `index_local_security_events_exam_id_sync_status` ON `local_security_events` (`exam_id`, `sync_status`)"
                )
                db.execSQL(
                    "CREATE INDEX IF NOT EXISTS `index_local_security_events_attempt_id` ON `local_security_events` (`attempt_id`)"
                )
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
                    .addMigrations(MIGRATION_1_2, MIGRATION_2_3)
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
