# 04 · INFRASTRUKTUR: HOSTING WEBSITE, DOMAIN & ARSITEKTUR TUNGGAL (UNIFIED PORTAL)
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/04_INFRASTRUKTUR_HOSTING_DAN_DOMAIN.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Catatan Desain Infrastruktur Awal (Fleksibel & Siap Uji Mandiri)**

---

## 1. PRINSIP UTAMA: SATU HOSTING, SATU PINTU LOGIN (UNIFIED PORTAL)

> [!IMPORTANT]
> **Keputusan Kunci Pengguna:**
> Website Admin dan Website Guru **DIPERSATUKAN DALAM SATU HOSTINGAN & SATU DOMAIN**. 
> Tidak ada pemisahan port/domain yang membingungkan (`admin.xxx` dan `guru.xxx` dilebur). Pengguna cukup membuka satu URL pintu masuk: **`eduji.vercel.app/login`**.

### Cara Kerja Otentikasi & Routing Cerdas (*Role-Based Redirect*):
1. **Satu Formulir Login untuk Semua:**
   * Pengguna (baik Kepala Sekolah, Staf TU, Admin, maupun Guru) membuka alamat web yang sama.
   * Memasukkan identifier (username/email) dan kata sandi.
2. **Deteksi Peran Otomatis oleh Sistem:**
   * Jika akun yang login memiliki peran **`ADMIN`**: Sistem secara otomatis mengarahkan ke dashboard operasional admin (`/admin/dashboard` — Kontrol Akses Ujian W11, Master Data W19, Jam Operasional W20, Audit Log W21).
   * Jika akun yang login memiliki peran **`TEACHER`** (Guru): Sistem secara otomatis mengarahkan ke portal kerja guru (`/guru/dashboard` — Bank Soal W06, Wadah Ujian W09, Pemantauan W12, Koreksi Esai W15, Publikasi W17, Remedial W18).
3. **Nilai Jual & Keuntungan Komersial:**
   * Sangat praktis saat presentasi di depan calon klien/kepala sekolah: cukup mendemokan satu link web tunggal.
   * Tidak membebani guru dan staf sekolah menghafal banyak alamat website.

---

## 2. STRATEGI HOSTING & PENGUJIAN MANDIRI (DUAL-MODE)

Untuk memastikan pengembang dapat melakukan **uji coba mandiri di rumah lewat laptop maupun HP**, sebelum dibawa ke uji coba bersama di sekolah:

### A. Mode Uji Coba Mandiri & Demo Jualan (Cloud Hosting Gratis Vercel)
* **Platform:** **Vercel Edge Network**
* **Biaya:** **100% Gratis** (Vercel Hobby Plan tanpa batas waktu / *Zero Cost*).
* **Fitur Uji Mandiri:**
  * **Responsif Multi-Device:** Website langsung bisa dibuka dan dicoba di HP (Android/iPhone), tablet, maupun laptop dari rumah tanpa perlu kabel LAN.
  * **Tautan Demo Otomatis:** Menghasilkan subdomain rapi, misalnya: `eduji-app.vercel.app`.
  * **Kemudahan Demo:** Siap dipresentasikan ke yayasan/klien kapan saja dan di mana saja menggunakan koneksi internet seluler biasa.

### B. Mode Operasional Hari-H Ujian di Sekolah (Local Offline LAN)
* **Platform:** **Mini PC / Laptop Server Sekolah**
* **Jaringan:** Wi-Fi / LAN Lokal Sekolah (Tanpa Internet / *Zero CDN*).
* **Keamanan Operasional:** Ujian ratusan siswa tetap berjalan 100% aman dan lancar walau koneksi internet sekolah terputus total.

---

## 3. DOMAIN & NILAI JUAL TAMPILAN

1. **Tahap Uji Coba Mandiri & Pengembangan (Gratis):**
   * Menggunakan subdomain resmi Vercel yang rapi dan bebas iklan:  
     👉 Contoh: `https://eduji-cbt.vercel.app`
2. **Tahap Komersil / Penjualan Resmi (Opsional di Masa Depan):**
   * Dapat dihubungkan ke domain kustom resmi sekolah atau brand produk (misal: `https://cbt.sditalfarih.sch.id` atau `https://eduji.id`) tanpa biaya tambahan dari platform hosting.
   * Sertifikat keamanan SSL (HTTPS / Gembok Hijau) terpasang otomatis dan gratis.

---

## 4. ALUR OTOMASI RILIS DARI GITHUB (CI/CD PIPELINE)

Alur kerja modern yang memudahkan pengujian fitur baru secara instan:

```text
Laptop Pengembang (VS Code)
            │
            ▼ (git push)
    GitHub Repository
            │
            ▼ (Otomatis mendeteksi pembaruan)
    Vercel Cloud Build
            │
            ├── 1. Pemeriksaan TypeScript (Zero Error)
            ├── 2. Kompilasi Aset Next.js + shadcn/ui
            │
            ▼
    Website Live Otomatis (< 60 detik)
    Siap dibuka di HP & Laptop untuk Uji Mandiri
```

* **Fitur Preview URL:** Setiap membuat perbaikan tampilan baru, Vercel menyediakan tautan *Preview* rahasia untuk diuji coba di HP sendiri terlebih dahulu sebelum digabungkan ke web utama.

---

*Catatan: Dokumen ini berstatus fleksibel sebagai panduan infrastruktur awal dan dapat disesuaikan kembali seiring perkembangan fase pengujian mandiri.*
