/*
 * KONFIGURASI PROTOTIPE (SIMULASI) — bukan konfigurasi produksi.
 * appName dan schoolName sengaja dipisah (D-38). Di produk nyata:
 *   appName    -> konfigurasi aplikasi/produk
 *   schoolName -> SchoolProfile (server), dapat diubah Admin
 * Komponen UI membaca nilai ini, tidak menulis nama secara tetap.
 */
window.PROTO_CONFIG = {
  appName: "EduExam",            // sementara; pemeriksaan merek DJKI belum selesai (OQ-29)
  schoolName: "SDIT Al-Farih",   // nilai awal; dapat diubah Admin
  timezone: "Asia/Makassar",
  tzLabel: "WITA",
  // CONTOH VISUAL SAJA. Nilai default final jam penguncian masih TERBUKA (OQ-01).
  lockTimeExample: "16.00",
  sampleLabel: "DATA CONTOH"
};
