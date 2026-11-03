# RENCANA REMEDIASI RESMI TEMUAN T-01: NORMALISASI JALUR API FRONTEND (OPSI B)
## Spesifikasi Rencana Kerja, Matriks Perubahan, & Instruksi Terbatas untuk Claude Opus

**Proyek:** EdUji — Sistem Ujian Sekolah Berbasis Komputer (CBT Offline-First)  
**Lembaga:** SDIT Al-Farih  
**Tiket:** ST4-11 (Web Portal Admin Next.js)  
**Cabang Git:** `stage4/st4-11-admin-portal`  
**Tanggal Penyusunan:** 3 November 2026  
**Auditor:** Antigravity (Advanced Agentic Pair Programmer)  
**Status Rencana:** **TERVERIFIKASI & MENUNGGU PERSETUJUAN PEMILIK PROYEK SEBELUM EKSEKUSI**

---

## 1. RINGKASAN EKSEKUTIF & TUJUAN REMEDIASI

Berdasarkan audit mendalam dan pengujian live runtime HTTP pada dokumen [`ST4_11_T01_API_PATH_VERIFICATION.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_11_T01_API_PATH_VERIFICATION.md), temuan **T-01** terbukti menyebabkan status **HTTP 404 Not Found** pada pemanggilan API master data (`classes`, `subjects`, `school-profile`, `audit-logs`, dan `operational-session`) serta **HTTP 400 Bad Request** pada mutasi profil sekolah dan query pagination audit/keamanan.

Sesuai arahan Pemilik Proyek, dipilih **OPSI B (Normalisasi Jalur Frontend Murni)**. 

### Tujuan Opsi B:
1. Menyelaraskan seluruh pemanggilan `apiClient` di frontend Admin agar 100% patuh terhadap kontrak resmi [`ST4_11_API_CONTRACT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_11_API_CONTRACT.md) dan controller backend NestJS yang telah teruji (140/140 E2E).
2. Memperbaiki ketidakcocokan payload mutasi (`name` $\rightarrow$ `school_name` pada profil sekolah).
3. Memperbaiki parameter query paginasi audit log dan security events (`page` $\rightarrow$ `offset` sesuai class-validator DTO backend).
4. Menyelesaikan temuan tanpa menyentuh satu baris pun kode backend NestJS, memastikan zero regression pada backend.

---

## 2. ANALISIS KECOCOKAN ENDPOINT & DTO BACKEND AKTUAL

Auditor telah memverifikasi satu per satu controller dan DTO backend untuk mencegah kesalahan pemetaan akibat kemiripan nama:

1. **Rombel Kelas:**
   - Controller: `ClassGroupsController` (`backend/src/modules/master-data/class-groups.controller.ts`)
   - Path Dekorator: `@Controller('classes')`
   - Method Aktif: `GET /classes`, `GET /classes/:id`, `POST /classes`, `PATCH /classes/:id`, `DELETE /classes/:id`.
   - Kesimpulan: Hapus prefiks `/admin/` pada seluruh pemanggilan kelas di frontend.

2. **Mata Pelajaran:**
   - Controller: `SubjectsController` (`backend/src/modules/master-data/subjects.controller.ts`)
   - Path Dekorator: `@Controller('subjects')`
   - Method Aktif: `GET /subjects`, `POST /subjects`, `PATCH /subjects/:id`, `DELETE /subjects/:id`.
   - Kesimpulan: Hapus prefiks `/admin/` pada seluruh pemanggilan mapel di frontend.

3. **Profil Sekolah:**
   - Controller: `SchoolProfileController` (`backend/src/modules/master-data/school-profile.controller.ts`)
   - Path Dekorator: `@Controller('school-profile')`
   - DTO Mutasi: `UpdateSchoolProfileDto` mewajibkan properti `school_name?: string` dan `logo_path?: string`.
   - Respons GET: Mengembalikan `{ success: true, data: { id, school_name, timezone, logo_path, ... } }`.
   - Kesimpulan: Ubah path ke `/school-profile` dan ubah payload mutasi dari `name` menjadi `school_name`.

4. **Sesi Operasional & Scheduler:**
   - Controller Sesi: `OperationalSessionController` (`backend/src/modules/operational-session/operational-session.controller.ts`)
   - Path Dekorator: `@Controller('operational-session')`
   - Method PATCH: `PATCH /operational-session` (bukan `/admin/operational-session`).
   - Controller Scheduler: `SchedulerController` (`backend/src/modules/scheduler/scheduler.controller.ts`)
   - Path Dekorator: `@Controller('scheduler')` dengan `@Post('run-evaluations')`.
   - Kesimpulan: Ubah PATCH sesi ke `/operational-session` dan pemicu scheduler ke `POST /scheduler/run-evaluations` (bukan `/admin/scheduler/evaluate`).

5. **Log Audit & Keamanan Sistem:**
   - Controller Audit: `AuditLogsController` (`backend/src/modules/audit-logs/audit-logs.controller.ts`)
   - Path Dekorator: `@Controller('audit-logs')` (bukan `/admin/audit-logs`).
   - DTO Query: `QueryAuditLogDto` menerima `limit` dan `offset` (bukan `page`). Respons mengembalikan meta: `{ total, limit, offset }`.
   - Controller Keamanan: `SecurityEventsController` (`backend/src/modules/security-events/security-events.controller.ts`)
   - DTO Query: `QuerySecurityEventDto` menerima `limit` dan `offset` (bukan `page`). Respons mengembalikan meta: `{ total, limit, offset }`.
   - Kesimpulan: Ubah path audit log ke `/audit-logs`, sesuaikan konversi parameter `offset = (page - 1) * limit`, dan baca pagination dari `res.meta.total`.

6. **Endpoint yang TETAP Menggunakan `/admin/` (JANGAN DIUBAH):**
   - `UsersAdminController` secara resmi didekorasikan `@Controller('admin/users')`.
   - `StudentsAdminController` secara resmi didekorasikan `@Controller('admin/students')`.
   - Seluruh pemanggilan `/admin/users` dan `/admin/students` **TETAP DIPERTAHANKAN** karena sudah 100% selaras dan lulus uji runtime.

---

## 3. INVENTARISASI BERKAS FRONTEND YANG PERLU DIUBAH

Tepat **10 berkas** di `frontend/admin/src/` yang perlu disesuaikan:

| No | Berkas Frontend | Lokasi Baris | Elemen yang Diubah | Nilai Sebelum (Lama) | Nilai Sesudah (Baru) |
|---|---|---|---|---|---|
| 1 | `src/types/index.ts` | L16–22 | Interface `SchoolProfile` | `name: string;` | `school_name?: string; name?: string;` |
| 2 | `src/app/profil-sekolah/page.tsx` | L22 | GET URL | `apiClient.get('/admin/school-profile')` | `apiClient.get('/school-profile')` |
| | | L25 | State Setter | `setName(res.data.name)` | `setName(res.data.school_name \|\| res.data.name \|\| '')` |
| | | L43–46 | PATCH URL & Payload | `apiClient.patch('/admin/school-profile', { name: ... })` | `apiClient.patch('/school-profile', { school_name: ... })` |
| | | L92 | Preview Render | `{profile?.name \|\| ...}` | `{profile?.school_name \|\| profile?.name \|\| ...}` |
| 3 | `src/app/rombel/page.tsx` | L37 | GET URL | `apiClient.get('/admin/classes')` | `apiClient.get('/classes')` |
| | | L78 | PATCH URL | `apiClient.patch('/admin/classes/${...}', ...)` | `apiClient.patch('/classes/${...}', ...)` |
| | | L87 | POST URL | `apiClient.post('/admin/classes', ...)` | `apiClient.post('/classes', ...)` |
| | | L110 | DELETE URL | `apiClient.delete('/admin/classes/${...}')` | `apiClient.delete('/classes/${...}')` |
| 4 | `src/app/rombel/[id]/page.tsx` | L26 | GET Detail URL | `apiClient.get('/admin/classes/${classId}')` | `apiClient.get('/classes/${classId}')` |
| 5 | `src/app/mata-pelajaran/page.tsx` | L35 | GET URL | `apiClient.get('/admin/subjects')` | `apiClient.get('/subjects')` |
| | | L76 | PATCH URL | `apiClient.patch('/admin/subjects/${...}', ...)` | `apiClient.patch('/subjects/${...}', ...)` |
| | | L86 | POST URL | `apiClient.post('/admin/subjects', ...)` | `apiClient.post('/subjects', ...)` |
| | | L104 | PATCH Toggle URL | `apiClient.patch('/admin/subjects/${...}', ...)` | `apiClient.patch('/subjects/${...}', ...)` |
| | | L121 | DELETE URL | `apiClient.delete('/admin/subjects/${...}')` | `apiClient.delete('/subjects/${...}')` |
| 6 | `src/app/sesi-operasional/page.tsx` | L58 | PATCH Lock Time | `apiClient.patch('/admin/operational-session', ...)` | `apiClient.patch('/operational-session', ...)` |
| | | L88 | PATCH Killswitch | `apiClient.patch('/admin/operational-session', ...)` | `apiClient.patch('/operational-session', ...)` |
| | | L113 | POST Scheduler | `apiClient.post('/admin/scheduler/evaluate')` | `apiClient.post('/scheduler/run-evaluations')` |
| 7 | `src/app/audit-log/page.tsx` | L28–33 | Query & URL | `params.append('page', ...)` & `'/admin/audit-logs'` | Kirim `offset` & `apiClient.get('/audit-logs?...')` |
| | | L36–37 | Meta Pagination | `res.pagination?.totalPages` | Hitung dari `res.meta?.total` |
| 8 | `src/app/keamanan/page.tsx` | L28–31 | Query Params | `params.append('page', ...)` | Kirim `offset = (page - 1) * 20` |
| | | L36–37 | Meta Pagination | `res.pagination?.totalPages` | Hitung dari `res.meta?.total` |
| 9 | `src/app/page.tsx` (Dashboard) | L38–39 | GET Classes & Subjects | `apiClient.get('/admin/classes')` & `subjects` | `apiClient.get('/classes')` & `/subjects` |
| | | L49 | Aggregation fallback | `studentsRes?.pagination?.total` | `studentsRes?.data?.length \|\| 0` |
| 10 | `src/app/siswa/page.tsx` | L74 | GET Dropdown Classes | `apiClient.get('/admin/classes')` | `apiClient.get('/classes')` |
| | | L225 | GET Copy Roster Source | `apiClient.get('/admin/classes/${...}')` | `apiClient.get('/classes/${...}')` |
| 11 | `src/app/kontrol-akses/page.tsx` | L65 | GET Classes for Access | `apiClient.get('/admin/classes')` | `apiClient.get('/classes')` |

*(Catatan: Total 11 file jika menyertakan `kontrol-akses/page.tsx` yang memanggil rute kelas).*

---

## 4. ANALISIS DAMPAK TERHADAP AUTENTIKASI, COOKIE, & PROXY

1. **Proxy Next.js (`next.config.js`):**
   - Aturan rewrite adalah:
     ```javascript
     {
       source: '/api/v1/:path*',
       destination: process.env.BACKEND_API_URL || 'http://localhost:3000/api/v1/:path*',
     }
     ```
   - Dengan pemanggilan baru `/classes`, browser meminta `http://localhost:3001/api/v1/classes`. Next.js meneruskan ke `http://localhost:3000/api/v1/classes`. Ini **100% cocok** dengan controller backend `@Controller('classes')`.
2. **Autentikasi & Authorization Token:**
   - Instans `apiClient` pada `src/lib/api-client.ts` menyematkan header `Authorization: Bearer <inMemoryAccessToken>` ke setiap request terlepas dari prefix rutenya.
   - Mekanisme Single-Flight Refresh (penanganan 401 shared promise) tetap aktif dan tidak terdampak.
3. **Cookie `refresh_token` (`HttpOnly`, `SameSite=Lax`):**
   - Cookie path adalah `/api/v1/auth`. Pembaruan path master data tidak mengubah domain atau path cookie. Komunikasi same-origin via Next.js rewrites tetap mengamankan pengiriman cookie refresh.

---

## 5. MATRIKS KOMPARASI SEBELUM VS SESUDAH (BEFORE / AFTER)

| Domain | Operasi | Sebelum (State Saat Ini) | Sesudah (Target Remediasi) | Dampak Status Runtime |
|---|---|---|---|---|
| **Rombel** | List Semua Kelas | `GET /api/v1/admin/classes` | `GET /api/v1/classes` | 404 Not Found $\rightarrow$ **200 OK** |
| | Detail Kelas | `GET /api/v1/admin/classes/:id` | `GET /api/v1/classes/:id` | 404 Not Found $\rightarrow$ **200 OK** |
| | Buat Kelas | `POST /api/v1/admin/classes` | `POST /api/v1/classes` | 404 Not Found $\rightarrow$ **201 Created** |
| | Edit Kelas | `PATCH /api/v1/admin/classes/:id` | `PATCH /api/v1/classes/:id` | 404 Not Found $\rightarrow$ **200 OK** |
| | Hapus Kelas | `DELETE /api/v1/admin/classes/:id` | `DELETE /api/v1/classes/:id` | 404 Not Found $\rightarrow$ **200 OK** |
| **Mapel** | List Semua Mapel | `GET /api/v1/admin/subjects` | `GET /api/v1/subjects` | 404 Not Found $\rightarrow$ **200 OK** |
| | Buat Mapel | `POST /api/v1/admin/subjects` | `POST /api/v1/subjects` | 404 Not Found $\rightarrow$ **201 Created** |
| | Edit Mapel | `PATCH /api/v1/admin/subjects/:id` | `PATCH /api/v1/subjects/:id` | 404 Not Found $\rightarrow$ **200 OK** |
| | Hapus Mapel | `DELETE /api/v1/admin/subjects/:id` | `DELETE /api/v1/subjects/:id` | 404 Not Found $\rightarrow$ **200 OK** |
| **Profil Sekolah** | Baca Profil | `GET /api/v1/admin/school-profile` | `GET /api/v1/school-profile` | 404 Not Found $\rightarrow$ **200 OK** |
| | Update Profil | `PATCH /api/v1/admin/school-profile` `{ name }` | `PATCH /api/v1/school-profile` `{ school_name }` | 404 / 400 $\rightarrow$ **200 OK** |
| **Sesi Sekolah** | Update Lock Time | `PATCH /api/v1/admin/operational-session` | `PATCH /api/v1/operational-session` | 404 Not Found $\rightarrow$ **200 OK** |
| | Darurat Tutup | `PATCH /api/v1/admin/operational-session` | `PATCH /api/v1/operational-session` | 404 Not Found $\rightarrow$ **200 OK** |
| | Evaluasi Scheduler | `POST /api/v1/admin/scheduler/evaluate` | `POST /api/v1/scheduler/run-evaluations` | 404 Not Found $\rightarrow$ **200 OK** |
| **Audit Logs** | Query Log | `GET /api/v1/admin/audit-logs?page=1` | `GET /api/v1/audit-logs?offset=0&limit=20` | 404 / 400 $\rightarrow$ **200 OK** |
| **Keamanan** | Query Insiden | `GET /api/v1/security-events?page=1` | `GET /api/v1/security-events?offset=0&limit=20` | 400 Bad Request $\rightarrow$ **200 OK** |
| **Staf Guru** | Seluruh Aksi | `GET / POST / PATCH /api/v1/admin/users` | `GET / POST / PATCH /api/v1/admin/users` | **TETAP 200 OK (Tidak Berubah)** |
| **Roster Siswa** | Seluruh Aksi | `GET / POST / PATCH / DELETE /api/v1/admin/students` | `GET / POST / PATCH / DELETE /api/v1/admin/students` | **TETAP 200 OK (Tidak Berubah)** |
| **Kontrol Akses** | Seluruh Aksi | `/exams`, `/exam-access`, `/override` | `/exams`, `/exam-access`, `/override` | **TETAP 200 OK (Tidak Berubah)** |

---

## 6. RANGKAIAN PENGUJIAN VERIFIKASI PASCA-REMEDIASI

Setelah kode diubah oleh agen pelaksana, rangkaian uji wajib dijalankan secara berurutan:

1. **Frontend Unit Test (Jest):**
   - Perintah: `cmd /c "cd /d frontend\admin && npm test"`
   - Kriteria Lulus: Exit code `0`, 2/2 test suite lulus.
2. **Frontend Production Build (Next.js):**
   - Perintah: `cmd /c "cd /d frontend\admin && npm run build"`
   - Kriteria Lulus: Exit code `0`, 0 galat TypeScript, 14 halaman terkompilasi bersih.
3. **Backend E2E Regresi:**
   - Perintah: `cmd /c "cd /d backend && npm run test:e2e -- test/master-data.e2e-spec.ts"`
   - Kriteria Lulus: Exit code `0`, 33/33 test lulus (membuktikan backend tidak terpengaruh).
4. **Live Runtime HTTP Integration Probe:**
   - Jalankan skrip probe `node scratch/runtime_http_probe.js` dengan kedua server menyala (port 3000 & 3001).
   - Kriteria Lulus: 100% endpoint (34/34) mengembalikan status 200/201 (0 galat 404 / 400).

---

## 7. IDENTIFIKASI RISIKO REGRESI & KRITERIA PENERIMAAN

### A. Risiko Regresi & Mitigasi:
1. **Risiko:** Salah mengubah rute `/admin/users` atau `/admin/students` menjadi `/users` atau `/students`.
   - *Mitigasi:* Instruksi Claude Opus secara eksplisit melarang perubahan pada berkas `staf/page.tsx` dan melarang penggantian rute `admin/students` di `siswa/page.tsx`.
2. **Risiko:** Pemecahan struktur pagination tabel audit log atau keamanan jika perhitungan offset salah.
   - *Mitigasi:* Perhitungan offset dibakukan: `const offset = (page - 1) * limit;` dan pembacaan total dari `res.meta?.total`.
3. **Risiko:** Form profil sekolah tidak menampilkan nama sekolah yang ada saat ini.
   - *Mitigasi:* State setter membaca `res.data.school_name || res.data.name || ''`.

### B. Kriteria Penerimaan yang Dapat Diuji (*Testable Acceptance Criteria*):
- [ ] `AC-T01-01`: Halaman `/rombel` memuat daftar 8 rombel sekolah tanpa pesan galat 404.
- [ ] `AC-T01-02`: Halaman `/mata-pelajaran` memuat daftar mapel dan toggle keaktifan berhasil dengan status 200.
- [ ] `AC-T01-03`: Halaman `/profil-sekolah` berhasil menyimpan pembaruan nama sekolah tanpa pesan 400 Bad Request.
- [ ] `AC-T01-04`: Halaman `/sesi-operasional` berhasil memperbarui batas jam penguncian dan pemicuan scheduler mengembalikan 200 OK.
- [ ] `AC-T01-05`: Halaman `/audit-log` berhasil memuat riwayat log dengan paginasi dan filter tanpa galat 404 atau 400.
- [ ] `AC-T01-06`: Halaman `/keamanan` berhasil memuat riwayat insiden tanpa galat 400.
- [ ] `AC-T01-07`: Dashboard ringkasan (`/`) menampilkan agregasi jumlah kelas, siswa, mapel, dan guru secara akurat.

---

## 8. INSTRUKSI IMPLEMENTASI PRESISI UNTUK CLAUDE OPUS (SIAP EKSEKUSI)

Bagian ini dirancang sebagai panduan kerja instruksional yang ketat dan terisolasi bagi Claude Opus ketika Pemilik Proyek memberikan lampu hijau:

```markdown
### PANDUAN EKSEKUSI TERBATAS CLAUDE OPUS — TIKET ST4-11 (REMEDIASI T-01)

#### BATASAN MUTLAK:
1. Anda HANYA diizinkan menyunting 11 berkas frontend di bawah ini.
2. DILARANG mengubah berkas backend (backend/src/ atau backend/test/).
3. DILARANG mengubah berkas app/staf/page.tsx (rute /admin/users sudah benar).
4. DILARANG mengubah pemanggilan /admin/students pada app/siswa/page.tsx (sudah benar).
5. DILARANG melakukan refactoring komponen UI, styling Tailwind, atau mengubah struktur DOM selain yang diinstruksikan.

#### DAFTAR PERUBAHAN PER BERKAS:

1. `frontend/admin/src/types/index.ts`:
   - Pada `interface SchoolProfile`, ubah properti `name: string;` menjadi:
     ```typescript
     school_name?: string;
     name?: string;
     ```

2. `frontend/admin/src/app/profil-sekolah/page.tsx`:
   - Ganti `apiClient.get('/admin/school-profile')` menjadi `apiClient.get('/school-profile')`.
   - Ganti `setName(res.data.name)` menjadi `setName(res.data.school_name || res.data.name || '')`.
   - Pada `handleSave`, ganti `apiClient.patch('/admin/school-profile', { name: name.trim(), ... })` menjadi:
     ```typescript
     const res: any = await apiClient.patch('/school-profile', {
       school_name: name.trim(),
       logo_path: logoPath.trim() || null,
     });
     ```
   - Pada judul preview (L92), ganti `{profile?.name || 'SDIT Al-Farih'}` menjadi `{profile?.school_name || profile?.name || 'SDIT Al-Farih'}`.

3. `frontend/admin/src/app/rombel/page.tsx`:
   - Ganti semua `/admin/classes` menjadi `/classes`:
     - L37: `apiClient.get('/classes')`
     - L78: `apiClient.patch(`/classes/${selectedClass.id}`, ...)`
     - L87: `apiClient.post('/classes', ...)`
     - L110: `apiClient.delete(`/classes/${c.id}`)`

4. `frontend/admin/src/app/rombel/[id]/page.tsx`:
   - L26: Ganti `apiClient.get(`/admin/classes/${classId}`)` menjadi `apiClient.get(`/classes/${classId}`)`.

5. `frontend/admin/src/app/mata-pelajaran/page.tsx`:
   - Ganti semua `/admin/subjects` menjadi `/subjects`:
     - L35: `apiClient.get('/subjects')`
     - L76: `apiClient.patch(`/subjects/${selectedSubject.id}`, ...)`
     - L86: `apiClient.post('/subjects', ...)`
     - L104: `apiClient.patch(`/subjects/${s.id}`, ...)`
     - L121: `apiClient.delete(`/subjects/${s.id}`)`

6. `frontend/admin/src/app/sesi-operasional/page.tsx`:
   - L58 & L88: Ganti `apiClient.patch('/admin/operational-session', ...)` menjadi `apiClient.patch('/operational-session', ...)`.
   - L113: Ganti `apiClient.post('/admin/scheduler/evaluate')` menjadi `apiClient.post('/scheduler/run-evaluations')`.

7. `frontend/admin/src/app/audit-log/page.tsx`:
   - L28–33: Ubah penyusunan params dan endpoint GET:
     ```typescript
     const params = new URLSearchParams();
     const offset = (page - 1) * 20;
     params.append('offset', offset.toString());
     params.append('limit', '20');
     if (actionFilter) params.append('action', actionFilter);

     const res: any = await apiClient.get(`/audit-logs?${params.toString()}`);
     ```
   - L36–37: Baca total dari meta:
     ```typescript
     const total = res.meta?.total ?? res.pagination?.total ?? 0;
     setTotalLogs(total);
     setTotalPages(Math.max(1, Math.ceil(total / 20)));
     ```

8. `frontend/admin/src/app/keamanan/page.tsx`:
   - L28–31: Ganti `page` menjadi `offset`:
     ```typescript
     const params = new URLSearchParams();
     const offset = (page - 1) * 20;
     params.append('offset', offset.toString());
     params.append('limit', '20');
     if (eventTypeFilter) params.append('event_type', eventTypeFilter);
     ```
   - L36–37: Baca total dari meta:
     ```typescript
     const total = res.meta?.total ?? res.pagination?.total ?? 0;
     setTotalEvents(total);
     setTotalPages(Math.max(1, Math.ceil(total / 20)));
     ```

9. `frontend/admin/src/app/page.tsx` (Dashboard):
   - L38: Ganti `apiClient.get('/admin/classes')` menjadi `apiClient.get('/classes')`.
   - L39: Ganti `apiClient.get('/admin/subjects')` menjadi `apiClient.get('/subjects')`.
   - L49: Ganti `totalStudents: studentsRes?.pagination?.total || 0` menjadi `totalStudents: studentsRes?.data?.length || 0`.

10. `frontend/admin/src/app/siswa/page.tsx`:
    - L74: Ganti `apiClient.get('/admin/classes')` menjadi `apiClient.get('/classes')`.
    - L225: Ganti `apiClient.get(`/admin/classes/${copySourceClassId}`)` menjadi `apiClient.get(`/classes/${copySourceClassId}`)`.
    - JANGAN UBAH pemanggilan `apiClient.get('/admin/students')` atau `post('/admin/students')`.

11. `frontend/admin/src/app/kontrol-akses/page.tsx`:
    - L65: Ganti `apiClient.get('/admin/classes')` menjadi `apiClient.get('/classes')`.

#### VERIFIKASI WAJIB PASCA-EDIT:
Jalankan di shell:
1. `cmd /c "cd /d frontend\admin && npm test"` (Harus exit code 0)
2. `cmd /c "cd /d frontend\admin && npm run build"` (Harus exit code 0)
```

---
*Dokumen rencana ini disusun secara komprehensif pada 3 November 2026. Agen berhenti pada titik ini dan menunggu persetujuan resmi Pemilik Proyek sebelum mengizinkan implementasi kode.*
