package com.eduji.cbt.data.local

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.util.Base64
import com.eduji.cbt.data.remote.ApiClient
import com.eduji.cbt.data.remote.dto.ExamDetailDto
import com.eduji.cbt.data.remote.dto.ExamQuestionItemDto
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import okhttp3.Request
import java.io.File
import java.security.MessageDigest
import java.util.Random
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

/**
 * Metadata lokal sesi pengerjaan ujian pada perangkat siswa untuk mendukung
 * pemulihan instan 100% offline pasca Force Stop / mati daya (Baseline D-13, D-43, Audit ST7-02).
 */
@Serializable
data class LocalAttemptMeta(
    @SerialName("attemptId")
    val attemptId: String,

    @SerialName("examId")
    val examId: String,

    @SerialName("studentUid")
    val studentUid: String,

    @SerialName("attemptNumber")
    val attemptNumber: Int = 1,

    @SerialName("examTitle")
    val examTitle: String = "",

    @SerialName("subjectName")
    val subjectName: String = "",

    @SerialName("className")
    val className: String = "",

    @SerialName("essayCount")
    val essayCount: Int = 0,

    @SerialName("startedAt")
    val startedAt: String,

    @SerialName("lastQuestionIndex")
    val lastQuestionIndex: Int = 0,

    @SerialName("pendingSubmitSync")
    val pendingSubmitSync: Boolean = false,

    @SerialName("isSubmitted")
    val isSubmitted: Boolean = false
)

/**
 * Opsi Pilihan Ganda yang siap dirender di layar A07 dengan pemetaan
 * label tampilan (A/B/C/D) terhadap kunci asli (originalKey) agar pengacakan opsi (D-31)
 * tetap dinilai 100% akurat oleh ScoringEngineService di backend.
 */
data class ArrangedOption(
    val displayIndex: Int,
    val displayBadge: String,
    val originalKey: String,
    val content: String,
    val imageSources: List<String> = emptyList()
)

/**
 * Butir soal yang telah disusun urutannya secara deterministik per attempt siswa (D-31).
 */
data class ArrangedQuestion(
    val displayNumber: Int,
    val question: ExamQuestionItemDto,
    val displayText: String,
    val imageSources: List<String> = emptyList(),
    val arrangedOptions: List<ArrangedOption>
)

/**
 * Penyimpanan lokal snapshot paket ujian (`ExamDetailDto`) dan metadata progres pengerjaan
 * di direktori privat internal aplikasi (`context.filesDir`).
 * Menjamin ujian yang sedang berlangsung tetap dapat dilanjutkan walau Wi-Fi dimatikan total
 * dan aplikasi dimatikan paksa (Force Stop).
 */
class ExamSnapshotCache(context: Context) {

    private val appContext = context.applicationContext
    private val snapshotDir = File(appContext.filesDir, "exam_snapshots").apply { mkdirs() }
    private val metaDir = File(appContext.filesDir, "attempt_meta").apply { mkdirs() }

    private val json = Json {
        ignoreUnknownKeys = true
        isLenient = true
        encodeDefaults = true
        coerceInputValues = true
    }

    fun saveExamSnapshot(exam: ExamDetailDto) {
        runCatching {
            // Bersihkan atribut spesifik-siswa agar cache soal yang dipakai bersama di perangkat sekolah
            // tidak pernah membocorkan izin remedial / nomor percobaan Siswa A ke Siswa B (Shared-Device Isolation)
            val sanitizedForSharedDisk = exam.copy(
                studentAttemptState = null,
                hasActiveRemedial = false,
                allowedAttemptNumber = 1,
                canStudentStart = null,
                studentAccessReason = null,
                isOperationalSessionClosed = false
            )
            val target = File(snapshotDir, "${sanitizeFileKey(exam.id)}.json")
            val temp = File(snapshotDir, "${sanitizeFileKey(exam.id)}.json.tmp")
            temp.writeText(json.encodeToString(ExamDetailDto.serializer(), sanitizedForSharedDisk), Charsets.UTF_8)
            if (!temp.renameTo(target)) {
                temp.copyTo(target, overwrite = true)
                temp.delete()
            }
        }
    }

    fun getExamSnapshot(examId: String): ExamDetailDto? {
        return runCatching {
            val target = File(snapshotDir, "${sanitizeFileKey(examId)}.json")
            if (!target.exists()) return null
            json.decodeFromString(ExamDetailDto.serializer(), target.readText(Charsets.UTF_8))
        }.getOrNull()
    }

    fun saveAttemptMeta(meta: LocalAttemptMeta) {
        runCatching {
            val target = File(metaDir, "${sanitizeFileKey(meta.attemptId)}.json")
            val temp = File(metaDir, "${sanitizeFileKey(meta.attemptId)}.json.tmp")
            temp.writeText(json.encodeToString(LocalAttemptMeta.serializer(), meta), Charsets.UTF_8)
            if (!temp.renameTo(target)) {
                temp.copyTo(target, overwrite = true)
                temp.delete()
            }
        }
    }

    fun getAttemptMeta(attemptId: String): LocalAttemptMeta? {
        return runCatching {
            val target = File(metaDir, "${sanitizeFileKey(attemptId)}.json")
            if (!target.exists()) return null
            json.decodeFromString(LocalAttemptMeta.serializer(), target.readText(Charsets.UTF_8))
        }.getOrNull()
    }

    fun findUnfinishedAttemptsForStudent(studentUid: String): List<LocalAttemptMeta> {
        return runCatching {
            val files = metaDir.listFiles { file -> file.extension == "json" } ?: return emptyList()
            files.mapNotNull { file ->
                runCatching {
                    json.decodeFromString(LocalAttemptMeta.serializer(), file.readText(Charsets.UTF_8))
                }.getOrNull()
            }.filter { it.studentUid == studentUid && !it.isSubmitted }
                .sortedByDescending { it.attemptNumber }
        }.getOrDefault(emptyList())
    }

    fun findLatestUnfinishedAttemptForExam(studentUid: String, examId: String): LocalAttemptMeta? {
        return findUnfinishedAttemptsForStudent(studentUid)
            .firstOrNull { it.examId == examId }
    }

    fun findSubmittedExamIdsForStudent(studentUid: String): Set<String> {
        return runCatching {
            val files = metaDir.listFiles { file -> file.extension == "json" } ?: return emptySet()
            files.mapNotNull { file ->
                runCatching {
                    json.decodeFromString(LocalAttemptMeta.serializer(), file.readText(Charsets.UTF_8))
                }.getOrNull()
            }.filter { it.studentUid == studentUid && it.isSubmitted }
                .map { it.examId }
                .toSet()
        }.getOrDefault(emptySet())
    }

    private fun sanitizeFileKey(raw: String): String {
        return raw.replace(Regex("[^a-zA-Z0-9._-]"), "_")
    }
}

/**
 * Cache disk & dekoder hemat RAM untuk gambar ilustrasi butir soal (`attachmentRef` & `<img src>`).
 * Sesuai D-37, D-72 (batas 5 MB), dan Prototype A07 (placeholder + tombol `[Muat Ulang Gambar]` saat gagal).
 */
class ExamMediaCache(context: Context) {

    private val appContext = context.applicationContext
    private val mediaDir = File(appContext.filesDir, "exam_media").apply { mkdirs() }
    private val memoryCache = ConcurrentHashMap<String, Bitmap>()

    suspend fun prefetchExamMedia(exam: ExamDetailDto) = withContext(Dispatchers.IO) {
        val allSources = linkedSetOf<String>()
        exam.questions.forEach { q ->
            allSources.addAll(HtmlTextFormatter.extractImageSources(q.text, q.attachmentRef))
            q.options.forEach { opt ->
                allSources.addAll(HtmlTextFormatter.extractImageSources(opt))
            }
        }
        allSources.forEach { src ->
            runCatching { loadBitmap(src, forceRefresh = false) }
        }
    }

    suspend fun loadBitmap(rawRef: String, forceRefresh: Boolean = false): Bitmap? = withContext(Dispatchers.IO) {
        val resolved = ApiClient.resolveAssetUrl(rawRef) ?: return@withContext null
        val cacheKey = sha256Hex(resolved)

        if (!forceRefresh) {
            memoryCache[cacheKey]?.takeIf { !it.isRecycled }?.let { return@withContext it }
        }

        val bytes: ByteArray = if (resolved.startsWith("data:image/", ignoreCase = true)) {
            decodeDataUriBytes(resolved) ?: return@withContext null
        } else {
            val diskFile = File(mediaDir, "$cacheKey.img")
            if (!forceRefresh && diskFile.exists() && diskFile.length() > 0L) {
                runCatching { diskFile.readBytes() }.getOrNull()
            } else {
                val downloaded = downloadBytes(resolved)
                if (downloaded != null && downloaded.isNotEmpty()) {
                    runCatching {
                        val tmp = File(mediaDir, "$cacheKey.img.tmp")
                        tmp.writeBytes(downloaded)
                        if (!tmp.renameTo(diskFile)) {
                            tmp.copyTo(diskFile, overwrite = true)
                            tmp.delete()
                        }
                    }
                }
                downloaded
            }
        } ?: return@withContext null

        val bitmap = decodeSampledBitmap(bytes, maxDimension = 1280) ?: return@withContext null
        // Batasi jejak RAM in-memory pada perangkat entry-level (maks 24 bitmap aktif di memori; sisanya di disk)
        if (memoryCache.size >= 24) {
            memoryCache.keys.firstOrNull()?.let { memoryCache.remove(it) }
        }
        memoryCache[cacheKey] = bitmap
        bitmap
    }

    private fun downloadBytes(url: String): ByteArray? {
        return runCatching {
            val req = Request.Builder().url(url).get().build()
            ApiClient.getOkHttpClient().newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) return null
                resp.body?.bytes()
            }
        }.getOrNull()
    }

    private fun decodeDataUriBytes(dataUri: String): ByteArray? {
        return runCatching {
            val commaIdx = dataUri.indexOf(',')
            if (commaIdx < 0) return null
            val payload = dataUri.substring(commaIdx + 1).trim()
            Base64.decode(payload, Base64.DEFAULT)
        }.getOrNull()
    }

    private fun decodeSampledBitmap(bytes: ByteArray, maxDimension: Int): Bitmap? {
        return runCatching {
            val boundsOpts = BitmapFactory.Options().apply {
                inJustDecodeBounds = true
            }
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size, boundsOpts)
            if (boundsOpts.outWidth <= 0 || boundsOpts.outHeight <= 0) return null

            var sampleSize = 1
            while (
                (boundsOpts.outWidth / sampleSize) > maxDimension ||
                (boundsOpts.outHeight / sampleSize) > maxDimension
            ) {
                sampleSize *= 2
            }

            val decodeOpts = BitmapFactory.Options().apply {
                inSampleSize = sampleSize
                inPreferredConfig = Bitmap.Config.RGB_565
            }
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size, decodeOpts)
        }.getOrNull()
    }

    private fun sha256Hex(input: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))
        return digest.joinToString("") { "%02x".format(it) }
    }
}

/**
 * Mesin penyusun urutan soal dan opsi deterministik berbasis seed percobaan (D-31).
 */
object ExamSheetArrangement {

    /**
     * Menghasilkan UUID deterministik untuk pasangan (studentUid, examId, attemptNumber)
     * agar Composite Primary Key (attempt_id, question_id) pada tabel local_answers
     * selalu konsisten sebelum maupun sesudah aplikasi di-restart paksa, serta terpisah bersih
     * antara percobaan reguler (#1) dan percobaan remedial (#2+, D-42).
     */
    fun buildDeterministicAttemptId(
        studentUid: String,
        examId: String,
        attemptNumber: Int = 1
    ): String {
        val safeAttemptNum = attemptNumber.coerceAtLeast(1)
        val rawKey = "${studentUid.trim()}:${examId.trim()}:attempt-$safeAttemptNum"
        return UUID.nameUUIDFromBytes(rawKey.toByteArray(Charsets.UTF_8)).toString()
    }

    /**
     * Menyusun daftar soal dan opsi PG sesuai konfigurasi settings.shuffleQ & settings.shuffleOpt (D-31),
     * sekaligus mengekstrak seluruh referensi gambar (`attachmentRef` & `<img src>`) untuk layar A07.
     */
    fun arrangeQuestions(exam: ExamDetailDto, attemptId: String): List<ArrangedQuestion> {
        val sortedBase = exam.questions.sortedBy { it.displayOrder }
        val orderedQuestions = if (exam.settings.shuffleQ && sortedBase.size > 1) {
            deterministicShuffle(sortedBase, fnv1a64("$attemptId:shuffleQ"))
        } else {
            sortedBase
        }

        return orderedQuestions.mapIndexed { qIdx, question ->
            val cleanQuestionText = HtmlTextFormatter.toPlainDisplayText(question.text)
            val questionImages = HtmlTextFormatter.extractImageSources(
                rawHtml = question.text,
                attachmentRef = question.attachmentRef
            )
            val arrangedOptions = if (question.canonicalQuestionType == "MULTIPLE_CHOICE") {
                val rawOptions = question.options.mapIndexed { optIdx, optContent ->
                    val detailLabel = question.optionsDetail
                        .getOrNull(optIdx)
                        ?.label
                        ?.trim()
                        ?.uppercase()
                        ?.takeIf { it.isNotBlank() }
                    val fallbackLabel = ('A' + optIdx).toString()
                    Pair(detailLabel ?: fallbackLabel, optContent)
                }

                val shuffledPairs = if (exam.settings.shuffleOpt && rawOptions.size > 1) {
                    deterministicShuffle(
                        rawOptions,
                        fnv1a64("$attemptId:q:${question.id}:shuffleOpt")
                    )
                } else {
                    rawOptions
                }

                shuffledPairs.mapIndexed { displayIdx, (origKey, rawOptText) ->
                    ArrangedOption(
                        displayIndex = displayIdx,
                        displayBadge = ('A' + displayIdx).toString(),
                        originalKey = origKey,
                        content = HtmlTextFormatter.toPlainDisplayText(rawOptText),
                        imageSources = HtmlTextFormatter.extractImageSources(rawOptText)
                    )
                }
            } else {
                emptyList()
            }

            ArrangedQuestion(
                displayNumber = qIdx + 1,
                question = question,
                displayText = cleanQuestionText,
                imageSources = questionImages,
                arrangedOptions = arrangedOptions
            )
        }
    }

    private fun <T> deterministicShuffle(items: List<T>, seed: Long): List<T> {
        val mutable = items.toMutableList()
        val random = Random(seed)
        for (i in mutable.lastIndex downTo 1) {
            val j = random.nextInt(i + 1)
            val tmp = mutable[i]
            mutable[i] = mutable[j]
            mutable[j] = tmp
        }
        return mutable
    }

    internal fun fnv1a64(input: String): Long {
        var hash = -0x340d631b7bdddcdbL // 14695981039346656037 unsigned
        val prime = 0x100000001b3L      // 1099511628211
        for (ch in input) {
            hash = hash xor ch.code.toLong()
            hash *= prime
        }
        return hash
    }
}

/**
 * Pembersih tag HTML editor kaya menjadi teks bersih ramah Compose tanpa merusak
 * simbol matematika maupun aksara & harakat Bahasa Arab, serta pengekstrak sumber gambar `<img src>` (D-37).
 */
object HtmlTextFormatter {

    private val blockBreakRegex = Regex("(?i)</(p|div|h[1-6]|tr|blockquote)>|<br\\s*/?>")
    private val listItemOpenRegex = Regex("(?i)<li[^>]*>")
    private val listItemCloseRegex = Regex("(?i)</li>")
    private val imgSrcRegex = Regex("""(?i)<img\b[^>]*?\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))""")
    private val anyTagRegex = Regex("<[^>]+>")
    private val decimalEntityRegex = Regex("&#(\\d+);")
    private val hexEntityRegex = Regex("(?i)&#x([0-9a-f]+);")
    private val multiNewlineRegex = Regex("\\n{3,}")

    /**
     * Mengekstrak seluruh URL / path gambar dari `attachmentRef` dan tag `<img src="...">` pada HTML soal/opsi,
     * menjaga urutan kemunculan tanpa duplikasi.
     */
    fun extractImageSources(rawHtml: String?, attachmentRef: String? = null): List<String> {
        val sources = linkedSetOf<String>()
        attachmentRef?.trim()?.takeIf { it.isNotEmpty() }?.let { sources.add(it) }
        if (!rawHtml.isNullOrBlank() && rawHtml.contains("<img", ignoreCase = true)) {
            imgSrcRegex.findAll(rawHtml).forEach { match ->
                val rawSrc = (match.groupValues[1].takeIf { it.isNotEmpty() }
                    ?: match.groupValues[2].takeIf { it.isNotEmpty() }
                    ?: match.groupValues[3])
                    .replace("&amp;", "&")
                    .trim()
                if (rawSrc.isNotEmpty()) {
                    sources.add(rawSrc)
                }
            }
        }
        return sources.toList()
    }

    fun toPlainDisplayText(raw: String?): String {
        if (raw.isNullOrBlank()) return ""

        var text = raw
            .replace("\\r\\n", "\n")
            .replace("\\n", "\n")
            .replace("\r\n", "\n")
            .replace("\r", "\n")
            .replace("\\t", " ")
            .replace("\t", " ")

        if (text.contains('<') || text.contains('&')) {
            text = text
                .replace(listItemOpenRegex, "• ")
                .replace(listItemCloseRegex, "\n")
                .replace(blockBreakRegex, "\n")
                .replace(anyTagRegex, "")
                .replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&quot;", "\"")
                .replace("&#39;", "'")
                .replace("&apos;", "'")
                .replace("&times;", "×")
                .replace("&divide;", "÷")
                .replace("&minus;", "−")
                .replace("&plusmn;", "±")
                .replace("&deg;", "°")

            text = decimalEntityRegex.replace(text) { match ->
                val codePoint = match.groupValues[1].toIntOrNull()
                if (codePoint != null && codePoint in 1..0x10FFFF) {
                    String(Character.toChars(codePoint))
                } else {
                    match.value
                }
            }

            text = hexEntityRegex.replace(text) { match ->
                val codePoint = match.groupValues[1].toIntOrNull(16)
                if (codePoint != null && codePoint in 1..0x10FFFF) {
                    String(Character.toChars(codePoint))
                } else {
                    match.value
                }
            }
        }

        return text
            .replace(multiNewlineRegex, "\n\n")
            .lines()
            .joinToString("\n") { it.trimEnd() }
            .trim()
    }
}
