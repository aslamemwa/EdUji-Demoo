package org.sditalfarih.eduji.data.repository

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.sditalfarih.eduji.core.database.dao.StudentSessionDao
import org.sditalfarih.eduji.core.database.entity.StudentSessionEntity
import org.sditalfarih.eduji.core.model.ClassGroupDto
import org.sditalfarih.eduji.core.model.SchoolProfileDto
import org.sditalfarih.eduji.core.model.StudentRosterItemDto
import org.sditalfarih.eduji.core.model.VerifyIdentityData
import org.sditalfarih.eduji.core.model.VerifyIdentityRequest
import org.sditalfarih.eduji.core.network.EdujiApiService
import org.sditalfarih.eduji.core.security.SecureTokenStorage

class StudentRepository(
    private val api: EdujiApiService,
    private val sessionDao: StudentSessionDao,
    private val tokenStorage: SecureTokenStorage = SecureTokenStorage
) {
    val activeSessionFlow: Flow<StudentSessionEntity?> = sessionDao.getActiveSessionFlow().map { session ->
        if (session == null) null
        else {
            val token = tokenStorage.getIdentityToken() ?: session.identityToken
            session.copy(identityToken = token)
        }
    }

    suspend fun getSchoolProfile(): Result<SchoolProfileDto> {
        return try {
            val response = api.getSchoolProfile()
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(response.body()?.message ?: "Gagal memuat profil sekolah"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getClasses(): Result<List<ClassGroupDto>> {
        return try {
            val response = api.getClasses()
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(response.body()?.message ?: "Gagal memuat daftar rombel"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getRoster(classGroupId: String): Result<List<StudentRosterItemDto>> {
        return try {
            val response = api.getRoster(classGroupId)
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(response.body()?.message ?: "Gagal memuat daftar nama siswa"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun verifyIdentity(
        classGroupId: String,
        studentId: String,
        fullName: String
    ): Result<VerifyIdentityData> {
        return try {
            val req = VerifyIdentityRequest(classGroupId, studentId.trim(), fullName.trim())
            val response = api.verifyIdentity(req)
            if (response.isSuccessful && response.body()?.data != null) {
                val data = response.body()!!.data!!
                // 1. Simpan token otentikasi ke penyimpanan aman (Keystore / SecureTokenStorage) (Poin 9)
                tokenStorage.saveIdentityToken(data.identityToken)
                // 2. Simpan metadata sesi ke Room SQLite TANPA token mentah untuk mencegah kebocoran SQLite
                sessionDao.saveSession(
                    StudentSessionEntity(
                        studentUid = data.studentUid,
                        studentId = data.studentId,
                        fullName = data.fullName,
                        classGroupId = classGroupId,
                        className = data.classGroup,
                        identityToken = "" // Mencegah penyimpanan token mentah di SQLite Room
                    )
                )
                Result.success(data)
            } else {
                val errCode = response.code()
                val errMsg = when (errCode) {
                    400 -> "ID Siswa belum sesuai untuk nama ${fullName}. Periksa kembali kartu pengenal/catatan ID milikmu."
                    404 -> "Siswa dengan ID ini tidak terdaftar di rombel kelas terpilih."
                    429 -> "Terlalu banyak kesalahan input. Harap tunggu 2 menit sebelum mencoba lagi."
                    else -> response.body()?.message ?: "Verifikasi identitas gagal (HTTP $errCode)"
                }
                Result.failure(Exception(errMsg))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getActiveSession(): StudentSessionEntity? {
        val session = sessionDao.getActiveSession() ?: return null
        val token = tokenStorage.getIdentityToken() ?: session.identityToken
        return session.copy(identityToken = token)
    }

    suspend fun clearSession() {
        sessionDao.clearSession()
        tokenStorage.clearAll()
    }
}
