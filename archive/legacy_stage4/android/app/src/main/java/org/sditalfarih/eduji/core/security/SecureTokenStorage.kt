package org.sditalfarih.eduji.core.security

import android.content.Context
import android.content.SharedPreferences
import java.security.KeyStore
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * Penyimpanan token aman berbasis Android Keystore (Poin 9 ST4-13).
 *
 * Mencegah penyimpanan token otentikasi (identity_token dan attempt_token) secara mentah
 * dalam database Room SQLite plain-text (D-SECURITY, ST4_13_API_CONTRACT).
 *
 * Menggunakan enkripsi AES-256-GCM dengan kunci yang dilindungi oleh hardware/Android Keystore.
 * Menyediakan fallback in-memory yang aman untuk lingkungan Unit Test JVM host.
 */
object SecureTokenStorage {

    private const val ANDROID_KEYSTORE_PROVIDER = "AndroidKeyStore"
    private const val KEY_ALIAS = "EdujiTokenKey"
    private const val PREFS_NAME = "eduji_secure_tokens"
    private const val PREF_IDENTITY_TOKEN_ENC = "pref_identity_token_enc"
    private const val PREF_IDENTITY_TOKEN_IV = "pref_identity_token_iv"
    private const val GCM_IV_LENGTH = 12
    private const val GCM_TAG_LENGTH = 128

    // Fallback in-memory untuk lingkungan unit test JVM tanpa Android Keystore
    private val inMemoryFallbackMap = mutableMapOf<String, String>()

    @Volatile
    private var sharedPreferences: SharedPreferences? = null

    fun init(context: Context) {
        sharedPreferences = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    private fun getSecretKey(): SecretKey? {
        return try {
            val keyStore = KeyStore.getInstance(ANDROID_KEYSTORE_PROVIDER)
            keyStore.load(null)
            if (!keyStore.containsAlias(KEY_ALIAS)) {
                val keyGen = KeyGenerator.getInstance("AES", ANDROID_KEYSTORE_PROVIDER)
                val keyGenSpec = android.security.keystore.KeyGenParameterSpec.Builder(
                    KEY_ALIAS,
                    android.security.keystore.KeyProperties.PURPOSE_ENCRYPT or android.security.keystore.KeyProperties.PURPOSE_DECRYPT
                )
                    .setBlockModes(android.security.keystore.KeyProperties.BLOCK_MODE_GCM)
                    .setEncryptionPaddings(android.security.keystore.KeyProperties.ENCRYPTION_PADDING_NONE)
                    .setKeySize(256)
                    .build()
                keyGen.init(keyGenSpec)
                keyGen.generateKey()
            }
            keyStore.getKey(KEY_ALIAS, null) as? SecretKey
        } catch (_: Exception) {
            // Lingkungan non-Android (Unit Test host JVM) tidak memiliki provider AndroidKeyStore
            null
        }
    }

    /**
     * Menyimpan identity_token terenkripsi.
     */
    fun saveIdentityToken(token: String) {
        if (token.isBlank()) {
            clearIdentityToken()
            return
        }

        val key = getSecretKey()
        val prefs = sharedPreferences

        if (key != null && prefs != null) {
            try {
                val cipher = Cipher.getInstance("AES/GCM/NoPadding")
                cipher.init(Cipher.ENCRYPT_MODE, key)
                val iv = cipher.iv
                val encryptedBytes = cipher.doFinal(token.toByteArray(Charsets.UTF_8))

                val encBase64 = Base64.getEncoder().encodeToString(encryptedBytes)
                val ivBase64 = Base64.getEncoder().encodeToString(iv)

                prefs.edit()
                    .putString(PREF_IDENTITY_TOKEN_ENC, encBase64)
                    .putString(PREF_IDENTITY_TOKEN_IV, ivBase64)
                    .apply()
                return
            } catch (_: Exception) {
                // Lanjut ke fallback jika terjadi error enkripsi Keystore
            }
        }

        // Fallback in-memory
        inMemoryFallbackMap["identity_token"] = token
    }

    /**
     * Mengambil dan mendekripsi identity_token.
     */
    fun getIdentityToken(): String? {
        val key = getSecretKey()
        val prefs = sharedPreferences

        if (key != null && prefs != null) {
            val encBase64 = prefs.getString(PREF_IDENTITY_TOKEN_ENC, null)
            val ivBase64 = prefs.getString(PREF_IDENTITY_TOKEN_IV, null)

            if (!encBase64.isNullOrBlank() && !ivBase64.isNullOrBlank()) {
                try {
                    val cipher = Cipher.getInstance("AES/GCM/NoPadding")
                    val iv = Base64.getDecoder().decode(ivBase64)
                    val encBytes = Base64.getDecoder().decode(encBase64)
                    val spec = GCMParameterSpec(GCM_TAG_LENGTH, iv)
                    cipher.init(Cipher.DECRYPT_MODE, key, spec)
                    val decryptedBytes = cipher.doFinal(encBytes)
                    return String(decryptedBytes, Charsets.UTF_8)
                } catch (_: Exception) {
                    // Token rusak atau tamper, kembalikan null
                    return null
                }
            }
        }

        return inMemoryFallbackMap["identity_token"]
    }

    /**
     * Menghapus identity_token saat logout atau sesi dicabut.
     */
    fun clearIdentityToken() {
        sharedPreferences?.edit()
            ?.remove(PREF_IDENTITY_TOKEN_ENC)
            ?.remove(PREF_IDENTITY_TOKEN_IV)
            ?.apply()
        inMemoryFallbackMap.remove("identity_token")
    }

    /**
     * Menghapus seluruh token tersimpan.
     */
    fun clearAll() {
        clearIdentityToken()
        inMemoryFallbackMap.clear()
    }
}
