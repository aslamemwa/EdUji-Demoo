package org.sditalfarih.eduji

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.sditalfarih.eduji.core.database.EdujiDatabase
import org.sditalfarih.eduji.core.database.entity.ExamPackageEntity
import org.sditalfarih.eduji.core.database.entity.LocalAnswerEntity
import org.sditalfarih.eduji.core.database.entity.LocalOptionEntity
import org.sditalfarih.eduji.core.database.entity.LocalQuestionEntity
import org.sditalfarih.eduji.core.database.entity.StudentSessionEntity
import org.sditalfarih.eduji.data.repository.AnswerSyncRepository
import java.io.File

/**
 * Pengujian Persistensi Room SQLite Nyata & Pemulihan Crash (AC-ST4-13-05).
 * 
 * Pengujian ini BUKAN menggunakan simulasi Map in-memory, melainkan:
 * 1. Menjalankan engine Room SQLite yang sesungguhnya dengan file database biner di disk lokal.
 * 2. Menuliskan sesi siswa, paket ujian, soal, dan jawaban siswa ke tabel SQLite asli.
 * 3. Menutup paksa database (db.close()) dan membuang seluruh referensi memori (Crash / Process Termination).
 * 4. Membuka kembali database dari file biner yang sama (Cold Restart / Crash Recovery).
 * 5. Memverifikasi bahwa seluruh sesi, paket ujian aktif, dan jawaban lokal 100% pulih utuh.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class RoomDatabaseCrashRecoveryTest {

    private lateinit var context: Context
    private lateinit var dbFile: File
    private var dbInstance: EdujiDatabase? = null
    private lateinit var fakeApi: ConfigurableFakeEdujiApiService

    private val testAttemptId = "att-real-room-crash-001"
    private val testExamId = "exam-matematika-3a"
    private val testStudentId = "STD-2026-3A-001"
    private val testAttemptToken = "attempt-jwt-real-token"
    private val testDeviceSessionId = "tablet-dev-session-real"

    @Before
    fun setUp() {
        context = ApplicationProvider.getApplicationContext()
        // Buat file database SQLite nyata di disk temporer aplikasi
        dbFile = File(context.filesDir, "eduji_crash_recovery_real_test.db")
        if (dbFile.exists()) {
            dbFile.delete()
        }

        fakeApi = ConfigurableFakeEdujiApiService()
    }

    @After
    fun tearDown() {
        try {
            dbInstance?.close()
        } catch (e: Exception) {
            // Ignore
        }
        dbInstance = null
        if (dbFile.exists()) {
            dbFile.delete()
        }
    }

    private fun createRealRoomDatabase(file: File): EdujiDatabase {
        return Room.databaseBuilder(
            context,
            EdujiDatabase::class.java,
            file.absolutePath
        ).allowMainThreadQueries().build()
    }

    @Test
    fun testRealRoomPersistence_writeAnswers_closeDatabase_reopenAndVerifyRecovery() = runBlocking {
        // =========================================================================
        // TAHAP 1: Inisialisasi Database Room SQLite Nyata & Persistensi Awal
        // =========================================================================
        val db1 = createRealRoomDatabase(dbFile)
        dbInstance = db1

        val sessionDao1 = db1.studentSessionDao()
        val examDao1 = db1.examDao()
        val answerDao1 = db1.answerDao()

        // 1.1 Simpan Sesi Siswa Aktif ke Room
        val studentSession = StudentSessionEntity(
            studentUid = "uid-farih-01",
            studentId = testStudentId,
            fullName = "Ahmad Farih",
            classGroupId = "cg-3a",
            className = "3A",
            identityToken = "identity-token-farih"
        )
        sessionDao1.saveSession(studentSession)

        // 1.2 Simpan Paket Ujian (status IN_PROGRESS per F-01 / A15)
        val examPackage = ExamPackageEntity(
            examId = testExamId,
            title = "Penilaian Harian Matematika Semester 1",
            subjectName = "Matematika",
            questionCount = 3,
            accessStatus = "IN_PROGRESS"
        )
        examDao1.insertExams(listOf(examPackage))

        // 1.3 Simpan Butir Soal & Opsi ke SQLite
        val questions = listOf(
            LocalQuestionEntity("q1", testExamId, 1, "MULTIPLE_CHOICE", "Berapakah 15 + 27?"),
            LocalQuestionEntity("q2", testExamId, 2, "TRUE_FALSE", "Segitiga memiliki 4 sisi."),
            LocalQuestionEntity("q3", testExamId, 3, "ESSAY", "Jelaskan cara menghitung luas persegi!")
        )
        examDao1.insertQuestions(questions)

        val options = listOf(
            LocalOptionEntity("opt1_a", "q1", "A", "32", 1),
            LocalOptionEntity("opt1_b", "q1", "B", "42", 2),
            LocalOptionEntity("opt1_c", "q1", "C", "52", 3)
        )
        examDao1.insertOptions(options)

        // 1.4 Siswa mengerjakan soal: tulis jawaban nyata ke tabel Room local_answers
        val repo1 = AnswerSyncRepository(fakeApi, answerDao1)
        repo1.saveAnswerLocally("q1", testAttemptId, "B")
        repo1.saveAnswerLocally("q2", testAttemptId, "SALAH")
        repo1.toggleDoubtful("q2", testAttemptId, true)
        repo1.saveAnswerLocally("q3", testAttemptId, "Luas persegi = sisi dikali sisi.")

        // 1.5 Update mutasi kedua pada soal q1 (siswa mengganti jawaban)
        repo1.saveAnswerLocally("q1", testAttemptId, "B") // re-confirm, mutationSeq = 2

        // Verifikasi sebelum crash: seluruh jawaban tersimpan di db1
        val answersBeforeCrash = answerDao1.getAnswersForAttempt(testAttemptId).first()
        assertEquals(3, answersBeforeCrash.size)
        val q1Before = answerDao1.getAnswer(testAttemptId, "q1")
        assertNotNull(q1Before)
        assertEquals("B", q1Before!!.answerValue)
        assertEquals(2, q1Before.localMutationSeq)
        assertFalse(q1Before.isSynced)
        assertEquals("LOCAL_ONLY", q1Before.syncStatus)

        val q2Before = answerDao1.getAnswer(testAttemptId, "q2")
        assertNotNull(q2Before)
        assertEquals("SALAH", q2Before!!.answerValue)
        assertTrue("Status ragu-ragu harus tersimpan", q2Before.isDoubtful)

        // =========================================================================
        // TAHAP 2: SIMULASI CRASH TOTAL / TABLET RESTART
        // Menutup koneksi database Room biner dan menghancurkan semua objek di memori
        // =========================================================================
        db1.close()
        dbInstance = null
        assertTrue("File biner SQLite harus tetap ada di disk storage", dbFile.exists())
        assertTrue("Ukuran file biner SQLite harus > 0 bytes", dbFile.length() > 0)

        // =========================================================================
        // TAHAP 3: COLD START RECOVERY
        // Aplikasi dibuka kembali: Room membuka kembali file SQLite biner yang sama
        // =========================================================================
        val db2 = createRealRoomDatabase(dbFile)
        dbInstance = db2

        val sessionDao2 = db2.studentSessionDao()
        val examDao2 = db2.examDao()
        val answerDao2 = db2.answerDao()

        // 3.1 Verifikasi Pemulihan Sesi Siswa (A01 / Auto-Login)
        val recoveredSession = sessionDao2.getActiveSession()
        assertNotNull("Sesi siswa harus pulih dari Room SQLite asli", recoveredSession)
        assertEquals("STD-2026-3A-001", recoveredSession!!.studentId)
        assertEquals("Ahmad Farih", recoveredSession.fullName)
        assertEquals("3A", recoveredSession.className)
        assertEquals("identity-token-farih", recoveredSession.identityToken)

        // 3.2 Verifikasi Pemulihan Ujian Berjalan (A15 Crash Recovery)
        val cachedExams = examDao2.getCachedExams().first()
        assertEquals(1, cachedExams.size)
        assertEquals("IN_PROGRESS", cachedExams[0].accessStatus)
        assertEquals(testExamId, cachedExams[0].examId)

        // 3.3 Verifikasi Pemulihan Struktur Soal & Opsi
        val recoveredQuestions = examDao2.getQuestionsForExam(testExamId).first()
        assertEquals(3, recoveredQuestions.size)
        val recoveredOptions = examDao2.getOptionsForQuestion("q1")
        assertEquals(3, recoveredOptions.size)

        // 3.4 VERIFIKASI UTAMA PERSISTENSI JAWABAN (AC-ST4-13-05)
        // Jawaban siswa harus 100% pulih dari disk SQLite tanpa kehilangan data!
        val recoveredAnswers = answerDao2.getAnswersForAttempt(testAttemptId).first()
        assertEquals("Ketiga jawaban harus berhasil dipulihkan dari Room SQLite nyata", 3, recoveredAnswers.size)

        val recoveredQ1 = answerDao2.getAnswer(testAttemptId, "q1")
        assertNotNull("Jawaban q1 harus ada", recoveredQ1)
        assertEquals("B", recoveredQ1!!.answerValue)
        assertEquals("Urutan mutasi (localMutationSeq = 2) harus dipertahankan setelah restart", 2, recoveredQ1.localMutationSeq)
        assertFalse(recoveredQ1.isSynced)
        assertEquals("LOCAL_ONLY", recoveredQ1.syncStatus)

        val recoveredQ2 = answerDao2.getAnswer(testAttemptId, "q2")
        assertNotNull("Jawaban q2 harus ada", recoveredQ2)
        assertEquals("SALAH", recoveredQ2!!.answerValue)
        assertTrue("Status ragu-ragu (isDoubtful) harus tetap true setelah restart", recoveredQ2.isDoubtful)
        assertEquals("LOCAL_ONLY", recoveredQ2.syncStatus)

        val recoveredQ3 = answerDao2.getAnswer(testAttemptId, "q3")
        assertNotNull("Jawaban esai q3 harus ada", recoveredQ3)
        assertEquals("Luas persegi = sisi dikali sisi.", recoveredQ3!!.answerValue)
        assertFalse(recoveredQ3.isDoubtful)

        // =========================================================================
        // TAHAP 4: Sinkronisasi Pasca-Recovery & Pengumpulan Sukses
        // =========================================================================
        val repo2 = AnswerSyncRepository(fakeApi, answerDao2)

        // 4.1 Cek jawaban kotor (unsynced answers)
        val dirtyList = repo2.getUnsyncedAnswers(testAttemptId)
        assertEquals(3, dirtyList.size)

        // 4.2 Lakukan sinkronisasi autosave otomatis dengan server
        fakeApi.currentServerRevision = 10
        val syncResult = repo2.syncDirtyAnswers(testAttemptId, testAttemptToken, testDeviceSessionId)
        assertTrue("Sinkronisasi pasca recovery harus berhasil", syncResult.isSuccess)
        assertEquals(3, syncResult.getOrNull()?.savedCount)

        // 4.3 Verifikasi seluruh baris jawaban di SQLite kini berstatus SYNCED
        val syncedAnswers = answerDao2.getAnswersForAttempt(testAttemptId).first()
        assertTrue("Seluruh jawaban harus bertransisi ke SYNCED", syncedAnswers.all { it.isSynced && it.syncStatus == "SYNCED" })
        assertEquals(10, answerDao2.getAnswer(testAttemptId, "q1")?.baseRevision)

        // 4.4 Pengumpulan resmi lembar ujian
        val submitResult = repo2.submitAttempt(testAttemptId, testAttemptToken, testDeviceSessionId)
        assertTrue("Submit ujian harus sukses", submitResult.isSuccess)
        assertEquals("SUBMITTED", submitResult.getOrNull()?.state)
    }

    @Test
    fun testRealRoomCompositePrimaryKey_distinguishesAnswersAcrossDifferentAttempts() = runBlocking {
        // Pengujian penegakan Composite Primary Key (attemptId, questionId) pada Room SQLite nyata
        val db = createRealRoomDatabase(dbFile)
        dbInstance = db
        val answerDao = db.answerDao()

        val attemptA = "attempt-session-A"
        val attemptB = "attempt-session-B"
        val q1 = "soal-common-01"

        // Siswa di attempt A menjawab 'A'
        val ansA = LocalAnswerEntity(
            questionId = q1,
            attemptId = attemptA,
            answerValue = "A",
            clientRecordedAt = "2026-11-04T08:00:00Z"
        )
        answerDao.insertOrUpdateAnswer(ansA)

        // Siswa di attempt B (misal remedial) menjawab 'C' untuk soal yang sama
        val ansB = LocalAnswerEntity(
            questionId = q1,
            attemptId = attemptB,
            answerValue = "C",
            clientRecordedAt = "2026-11-04T09:00:00Z"
        )
        answerDao.insertOrUpdateAnswer(ansB)

        // Verifikasi pada Room SQLite: kedua jawaban tetap ada dan terisolasi berdasar composite key
        val resultA = answerDao.getAnswer(attemptA, q1)
        val resultB = answerDao.getAnswer(attemptB, q1)

        assertNotNull(resultA)
        assertNotNull(resultB)
        assertEquals("A", resultA!!.answerValue)
        assertEquals("C", resultB!!.answerValue)
        assertEquals(attemptA, resultA.attemptId)
        assertEquals(attemptB, resultB.attemptId)
    }
}
