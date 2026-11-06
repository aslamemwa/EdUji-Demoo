const http = require('http');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const frontendDir = path.join(rootDir, 'src', 'frontend');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${message}`);
  }
}

console.log('=== VERIFIKASI MULTI-VIEWPORT & CROSS-BROWSER FRONTEND (STAGE 4) ===\n');

// 1. Verifikasi globals.css
console.log('1. Memeriksa Pondasi Global & Typography CSS:');
const cssPath = path.join(frontendDir, 'src', 'app', 'globals.css');
const cssContent = fs.readFileSync(cssPath, 'utf8');
assert(cssContent.includes('.pt-safe'), 'globals.css memiliki class utilitas safe-area (.pt-safe)');
assert(cssContent.includes('.pb-safe'), 'globals.css memiliki class utilitas safe-area (.pb-safe)');
assert(cssContent.includes('-webkit-overflow-scrolling: touch'), 'globals.css memiliki momentum scrolling iOS');
assert(cssContent.includes('line-height: 1.85 !important'), 'globals.css melindungi font Arab Amiri dari pemotongan harakat');
assert(cssContent.includes('font-size: 16px !important'), 'globals.css mencegah auto-zoom di iOS Safari mobile (<sm inputs)');

// 2. Verifikasi layout.tsx
console.log('\n2. Memeriksa Viewport Meta di layout.tsx:');
const layoutPath = path.join(frontendDir, 'src', 'app', 'layout.tsx');
const layoutContent = fs.readFileSync(layoutPath, 'utf8');
assert(layoutContent.includes('viewportFit') && layoutContent.includes('cover'), 'layout.tsx mengonfigurasi viewport-fit=cover untuk notch/dynamic island');
assert(layoutContent.includes('maximumScale: 5'), 'layout.tsx mengizinkan zoom aksesibilitas hingga 5x');

// 3. Verifikasi Klaster A (W01, W02, W23)
console.log('\n3. Memeriksa Klaster A (Autentikasi & Akun):');
const loginContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'login', 'page.tsx'), 'utf8');
assert(loginContent.includes('min-h-[100dvh]') || loginContent.includes('min-h-screen'), 'Login page mendukung Dynamic Viewport Height (100dvh)');
assert(loginContent.includes('px-3.5') || loginContent.includes('px-4'), 'Login page memiliki padding responsif mobile');

const changePwdContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'change-password', 'page.tsx'), 'utf8');
assert(changePwdContent.includes('min-h-[100dvh]') || changePwdContent.includes('min-h-screen'), 'Change password mendukung Dynamic Viewport Height');

const accountContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'account', 'page.tsx'), 'utf8');
assert(accountContent.includes('w-full sm:w-auto'), 'Account page memiliki tombol touch-friendly responsif');

// 4. Verifikasi Klaster B (Master Data)
console.log('\n4. Memeriksa Klaster B (Data Master & Navigasi Tab):');
const masterTabsContent = fs.readFileSync(path.join(frontendDir, 'src', 'components', 'admin', 'master-data-tabs.tsx'), 'utf8');
assert(masterTabsContent.includes('touch-scroll') && masterTabsContent.includes('overflow-x-auto'), 'Master data tabs dapat digeser halus (touch-scroll) pada layar HP');

const studentsContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'admin', 'students', 'page.tsx'), 'utf8');
assert(studentsContent.includes('w-full sm:w-auto') || studentsContent.includes('w-full sm:w-64'), 'Input pencarian siswa responsif mobile');

// 5. Verifikasi Klaster C (Bank Soal & Siklus Ujian)
console.log('\n5. Memeriksa Klaster C (Bank Soal & Editor):');
const examsContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'teacher', 'exams', 'page.tsx'), 'utf8');
assert(examsContent.includes('flex-1 sm:flex-initial') || examsContent.includes('w-full sm:w-auto'), 'Tombol aksi ujian fleksibel pada layar HP');

// 6. Verifikasi Klaster D (Akses, Pengawasan, Koreksi)
console.log('\n6. Memeriksa Klaster D (Kontrol Akses, Monitoring & Penilaian):');
const monAdminContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'admin', 'monitoring', 'page.tsx'), 'utf8');
assert(monAdminContent.includes('w-full sm:w-auto'), 'Kontrol akses admin W11 responsif mobile');

const monTeacherContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'teacher', 'monitoring', 'page.tsx'), 'utf8');
assert(monTeacherContent.includes('touch-scroll') && monTeacherContent.includes('overflow-x-auto'), '3 Tab kanonis W12 mendukung scroll sentuh');

const gradingContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'teacher', 'grading', 'page.tsx'), 'utf8');
assert(gradingContent.includes('flex-1 sm:flex-initial'), 'Tombol simpan nilai W15 mudah disentuh pada layar HP/tablet');

const resultsDetailContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'teacher', 'results', 'detail', 'page.tsx'), 'utf8');
assert(resultsDetailContent.includes('overflow-x-auto touch-scroll'), 'Tabel rincian jawaban W14 dibungkus touch-scroll');

const resultsContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'teacher', 'results', 'page.tsx'), 'utf8');
assert(resultsContent.includes('overflow-x-auto touch-scroll'), 'Tabel rekap nilai W13 dibungkus touch-scroll');

const pubContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'teacher', 'publication', 'page.tsx'), 'utf8');
assert(pubContent.includes('overflow-x-auto touch-scroll'), 'Tabel publikasi W17 dibungkus touch-scroll');

const remContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'teacher', 'remedial', 'page.tsx'), 'utf8');
assert(remContent.includes('overflow-x-auto touch-scroll'), 'Tabel remedial W18 dibungkus touch-scroll');

// 7. Verifikasi Klaster E (Pengaturan, Audit, Notifikasi & Ketahanan Global)
console.log('\n7. Memeriksa Klaster E (Pengaturan, Audit & Notifikasi):');
const settingsContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'admin', 'settings', 'page.tsx'), 'utf8');
assert(settingsContent.includes('w-full sm:w-auto'), 'Tombol simpan profil sekolah W20 responsif');

const auditContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'admin', 'audit', 'page.tsx'), 'utf8');
assert(auditContent.includes('overflow-x-auto touch-scroll'), 'Tabel audit log & security event W21 dibungkus touch-scroll');

const notifContent = fs.readFileSync(path.join(frontendDir, 'src', 'app', 'notifications', 'page.tsx'), 'utf8');
assert(notifContent.includes('p-3.5 sm:p-4') && notifContent.includes('flex-col sm:flex-row'), 'Kartu notifikasi W22 responsif penuh');

// 8. Verifikasi Runtime HTTP 200 terhadap Dev Server
console.log('\n8. Memeriksa Runtime Dev Server (HTTP 200 Endpoints):');
const routes = [
  '/login',
  '/change-password',
  '/account',
  '/admin/students',
  '/admin/teachers',
  '/admin/subjects',
  '/teacher/question-banks',
  '/teacher/exams',
  '/teacher/exams/new',
  '/admin/monitoring',
  '/teacher/monitoring',
  '/teacher/grading',
  '/teacher/results',
  '/teacher/results/detail',
  '/teacher/publication',
  '/teacher/remedial',
  '/teacher/remedial/new',
  '/admin/settings',
  '/admin/audit',
  '/notifications',
  '/states'
];

let checkedRoutes = 0;
routes.forEach((route) => {
  const req = http.get(`http://localhost:3000${route}`, (res) => {
    assert(res.statusCode === 200, `GET ${route} -> HTTP ${res.statusCode} OK`);
    checkedRoutes++;
    if (checkedRoutes === routes.length) {
      finish();
    }
  });
  req.on('error', (err) => {
    assert(false, `GET ${route} -> Gagal koneksi (${err.message})`);
    checkedRoutes++;
    if (checkedRoutes === routes.length) {
      finish();
    }
  });
});

function finish() {
  console.log('\n======================================================');
  console.log(`TOTAL UJI: ${totalTests} | LULUS: ${passedTests} | GAGAL: ${failedTests}`);
  console.log('======================================================\n');
  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}
