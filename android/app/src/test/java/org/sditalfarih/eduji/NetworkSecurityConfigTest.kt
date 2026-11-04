package org.sditalfarih.eduji

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.sditalfarih.eduji.core.network.ApiClient
import java.io.File

class NetworkSecurityConfigTest {

    @Test
    fun testProductionNetworkSecurityConfig_enforcesHttpsWithoutCleartext() {
        val prodConfigFile = File("android/app/src/main/res/xml/network_security_config.xml")
        val file = if (prodConfigFile.exists()) prodConfigFile else File("src/main/res/xml/network_security_config.xml")

        assertTrue("File konfigurasi keamanan jaringan produksi harus ada", file.exists())
        val xmlContent = file.readText()

        // Sesuai D-60: Produksi internet/WAN wajib HTTPS dan dilarang mengizinkan cleartext HTTP
        assertTrue(xmlContent.contains("cleartextTrafficPermitted=\"false\""))
        assertFalse("Produksi tidak boleh mengizinkan cleartext secara global atau domain bebas", xmlContent.contains("cleartextTrafficPermitted=\"true\""))
        assertTrue("Validasi sertifikat TLS sistem wajib dipertahankan", xmlContent.contains("<certificates src=\"system\" />"))
    }

    @Test
    fun testDebugNetworkSecurityConfig_restrictsCleartextOnlyToDesignatedDevHosts() {
        val debugConfigFile = File("android/app/src/debug/res/xml/network_security_config.xml")
        val file = if (debugConfigFile.exists()) debugConfigFile else File("src/debug/res/xml/network_security_config.xml")

        assertTrue("File konfigurasi keamanan jaringan debug harus ada", file.exists())
        val xmlContent = file.readText()

        // Cleartext hanya diizinkan untuk host dev emulator dan LAN terbatas (Poin 14, D-60)
        assertTrue(xmlContent.contains("<domain includeSubdomains=\"true\">10.0.2.2</domain>"))
        assertTrue(xmlContent.contains("<domain includeSubdomains=\"true\">127.0.0.1</domain>"))
        assertTrue(xmlContent.contains("<domain includeSubdomains=\"true\">localhost</domain>"))
        assertTrue(xmlContent.contains("<domain includeSubdomains=\"true\">192.168.1.1</domain>"))

        // Subnet bebas dilarang dibuka secara sembarangan
        assertFalse(xmlContent.contains("192.168.0.0"))
        assertFalse(xmlContent.contains("10.0.0.0"))

        // Di luar domain dev, base-config tetap enforce HTTPS
        assertTrue(xmlContent.contains("base-config cleartextTrafficPermitted=\"false\""))
    }

    @Test
    fun testApiClientUrlResolution_enforcesHttpsOnReleaseByDefault() {
        // Pada Release build: jika protokol tidak disebutkan, arahkan otomatis ke HTTPS (D-60)
        ApiClient.setServerBaseUrl("ujian.sditalfarih.sch.id", isDebug = false)
        assertEquals("https://ujian.sditalfarih.sch.id/api/v1/", ApiClient.getBaseUrl())

        // Pada Debug build: jika protokol tidak disebutkan, arahkan ke HTTP port 3000
        ApiClient.setServerBaseUrl("10.0.2.2", isDebug = true)
        assertEquals("http://10.0.2.2:3000/api/v1/", ApiClient.getBaseUrl())

        // Jika protokol eksplisit HTTPS disebutkan, hormati protokol tersebut
        ApiClient.setServerBaseUrl("https://server.sekolah.id:8443", isDebug = false)
        assertEquals("https://server.sekolah.id:8443/api/v1/", ApiClient.getBaseUrl())
    }
}
