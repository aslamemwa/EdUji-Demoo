package org.sditalfarih.eduji.core.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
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
    exportSchema = true
)
abstract class EdujiDatabase : RoomDatabase() {
    abstract fun studentSessionDao(): StudentSessionDao
    abstract fun examDao(): ExamDao
    abstract fun answerDao(): AnswerDao
    abstract fun mediaCacheDao(): MediaCacheDao

    companion object {
        @Volatile
        private var INSTANCE: EdujiDatabase? = null

        /**
         * Migrasi Room Version 1 -> Version 2 (Poin 12 & D-23).
         * Mengubah Primary Key `local_answers` dari single PK (`questionId`) menjadi composite PK (`attemptId`, `questionId`)
         * dengan mempertahankan seluruh jawaban lokal yang telah disimpan siswa tanpa menghapus data.
         */
        val MIGRATION_1_2: Migration = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                // 1. Buat tabel sementara dengan composite primary key (attemptId, questionId)
                db.execSQL("""
                    CREATE TABLE IF NOT EXISTS `local_answers_migrating` (
                        `attemptId` TEXT NOT NULL,
                        `questionId` TEXT NOT NULL,
                        `answerValue` TEXT,
                        `baseRevision` INTEGER NOT NULL DEFAULT 0,
                        `localMutationSeq` INTEGER NOT NULL DEFAULT 0,
                        `clientRecordedAt` TEXT NOT NULL,
                        `isDoubtful` INTEGER NOT NULL DEFAULT 0,
                        `isSynced` INTEGER NOT NULL DEFAULT 0,
                        `syncStatus` TEXT NOT NULL DEFAULT 'LOCAL_ONLY',
                        `updatedAt` INTEGER NOT NULL DEFAULT 0,
                        PRIMARY KEY(`attemptId`, `questionId`)
                    )
                """.trimIndent())

                // 2. Salin seluruh data jawaban lokal yang sudah ada tanpa kehilangan data
                db.execSQL("""
                    INSERT OR REPLACE INTO `local_answers_migrating` (
                        `attemptId`, `questionId`, `answerValue`, `baseRevision`, 
                        `localMutationSeq`, `clientRecordedAt`, `isDoubtful`, 
                        `isSynced`, `syncStatus`, `updatedAt`
                    )
                    SELECT 
                        `attemptId`, `questionId`, `answerValue`, `baseRevision`, 
                        `localMutationSeq`, `clientRecordedAt`, `isDoubtful`, 
                        `isSynced`, `syncStatus`, `updatedAt`
                    FROM `local_answers`
                """.trimIndent())

                // 3. Hapus tabel lama
                db.execSQL("DROP TABLE `local_answers`")

                // 4. Ubah nama tabel sementara menjadi nama tabel utama
                db.execSQL("ALTER TABLE `local_answers_migrating` RENAME TO `local_answers`")
            }
        }

        fun getDatabase(context: Context): EdujiDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    EdujiDatabase::class.java,
                    "eduji_student.db"
                )
                    .addMigrations(MIGRATION_1_2)
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
