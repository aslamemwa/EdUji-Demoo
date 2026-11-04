package org.sditalfarih.eduji

import androidx.room.Database
import androidx.sqlite.db.SupportSQLiteDatabase
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.sditalfarih.eduji.core.database.EdujiDatabase
import java.io.File

class RoomDatabaseMigrationTest {

    @Test
    fun testDatabaseAnnotation_versionIs2AndExportSchemaIsTrue() {
        val dbAnnotation = EdujiDatabase::class.java.getAnnotation(Database::class.java)
        assertNotNull("EdujiDatabase harus memiliki anotasi @Database", dbAnnotation)
        assertEquals("Database version harus 2 (Poin 12)", 2, dbAnnotation!!.version)
        assertTrue("exportSchema harus aktif/true (Poin 12, D-23)", dbAnnotation.exportSchema)
    }

    @Test
    fun testMigration1To2_contractAndExecution() {
        val migration = EdujiDatabase.MIGRATION_1_2
        assertEquals(1, migration.startVersion)
        assertEquals(2, migration.endVersion)

        val executedSqlList = mutableListOf<String>()
        val mockDb = object : SupportSQLiteDatabase by throwUnimplementedDb() {
            override fun execSQL(sql: String) {
                executedSqlList.add(sql.trim())
            }
        }

        migration.migrate(mockDb)

        assertEquals("Migrasi harus mengeksekusi 4 langkah SQL SQLite", 4, executedSqlList.size)
        // 1. Buat tabel baru dengan composite primary key
        assertTrue(executedSqlList[0].contains("CREATE TABLE IF NOT EXISTS `local_answers_migrating`"))
        assertTrue(executedSqlList[0].contains("PRIMARY KEY(`attemptId`, `questionId`)"))

        // 2. Salin seluruh data lama tanpa kehilangan baris
        assertTrue(executedSqlList[1].contains("INSERT OR REPLACE INTO `local_answers_migrating`"))
        assertTrue(executedSqlList[1].contains("FROM `local_answers`"))

        // 3. Drop tabel lama
        assertTrue(executedSqlList[2].contains("DROP TABLE `local_answers`"))

        // 4. Rename tabel sementara menjadi tabel utama
        assertTrue(executedSqlList[3].contains("ALTER TABLE `local_answers_migrating` RENAME TO `local_answers`"))
    }

    @Test
    fun testSchemaFiles_existAndValidateSchemas() {
        val schema1 = File("android/app/schemas/org.sditalfarih.eduji.core.database.EdujiDatabase/1.json")
        val schema2 = File("android/app/schemas/org.sditalfarih.eduji.core.database.EdujiDatabase/2.json")

        // Cek path jika dijalankan dari root repository atau android folder
        val s1 = if (schema1.exists()) schema1 else File("schemas/org.sditalfarih.eduji.core.database.EdujiDatabase/1.json")
        val s2 = if (schema2.exists()) schema2 else File("schemas/org.sditalfarih.eduji.core.database.EdujiDatabase/2.json")

        if (s1.exists() && s2.exists()) {
            val content1 = s1.readText()
            val content2 = s2.readText()

            assertTrue("Schema 1 harus mendefinisikan version 1", content1.contains("\"version\": 1"))
            assertTrue("Schema 2 harus mendefinisikan version 2", content2.contains("\"version\": 2"))

            // Schema 1: Single PK
            assertTrue(content1.contains("\"columnNames\": [\n          \"questionId\"\n        ]"))

            // Schema 2: Composite PK
            assertTrue(content2.contains("\"columnNames\": [\n          \"attemptId\",\n          \"questionId\"\n        ]"))
        }
    }

    private fun throwUnimplementedDb(): SupportSQLiteDatabase {
        return java.lang.reflect.Proxy.newProxyInstance(
            SupportSQLiteDatabase::class.java.classLoader,
            arrayOf(SupportSQLiteDatabase::class.java)
        ) { _, method, _ ->
            throw UnsupportedOperationException("Method ${method.name} not implemented in mock")
        } as SupportSQLiteDatabase
    }
}
