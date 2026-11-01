/*
 * Inti Prototipe Web (Revisi Tahap 3 — "Clean Slate & Calm Precision"):
 * - State simulasi di memori, router hash, kerangka aplikasi (W03), dialog modal, toast.
 * - Mendukung Collapsible Sidebar (desktop icon-rail & mobile drawer), Collapsible Submenu (accordion),
 *   dan Breadcrumb dinamis di setiap halaman.
 * - Mempertahankan pemisahan tegas 5 sumbu status (D-15, D-48) serta pemisahan appName vs schoolName (D-03, D-38).
 */
(function () {
  var C = window.PROTO_CONFIG;
  var PAGES = {};
  var S = {
    role: "admin",            // demo: admin | teacher
    pstate: "normal",         // demo: normal | loading | empty | error
    online: true,             // demo
    session: "OPEN",          // OPEN | LOCKED_AUTO | LOCKED_MANUAL (OperationalSession)
    lockTime: C.lockTimeExample,
    appName: C.appName || "EdUji",
    schoolName: C.schoolName,
    schoolLogo: C.schoolLogo || "",
    drawer: false,            // drawer mobile/tablet (<1024px)
    collapsed: true,          // sidebar dimulai ringkas (icon-only) di desktop >=1024px
    bell: false,
    accessHistory: [],
    // Notifikasi CONTOH (simulasi, tanpa server). "roles" menentukan siapa yang melihatnya.
    notifs: [
      { id: "n1", roles: ["teacher"], kind: "Jawaban dikirim", read: false, t: "Siswa mengirim jawaban", d: "Siswa Contoh A · Kelas 4A · Latihan Matematika Bab Pecahan", time: "Hari ini 09.12", to: "/monitoring" },
      { id: "n2", roles: ["teacher"], kind: "Perlu diperiksa", read: false, t: "Jawaban menunggu pemeriksaan", d: "Kelas 5A · Ulangan IPAS Siklus Air · 5 jawaban esai", time: "Hari ini 08.47", to: "/grading" },
      { id: "n3", roles: ["admin"], kind: "Pengecualian", read: false, t: "Pengecualian jawaban terlambat diputuskan oleh Guru", d: "Siswa Contoh D · Kelas 5A · diputuskan Guru tanpa menunggu persetujuan Admin", time: "Kemarin 14.20", to: "/audit" },
      { id: "n3t", roles: ["teacher"], kind: "Pengecualian", read: false, t: "Jawaban terlambat memerlukan keputusan Guru", d: "Siswa Contoh D · Kelas 5A · 1 butir jawaban terlambat", time: "Kemarin 14.20", to: "/exceptions" },
      { id: "n4", roles: ["teacher"], kind: "Remedial", read: true, t: "Izin remedial dibuat", d: "Siswa Contoh C · Latihan Matematika Bab Pecahan", time: "Kemarin 10.05", to: "/remedial" },
      { id: "n5", roles: ["teacher"], kind: "Keamanan", read: true, t: "Indikasi perpindahan aplikasi", d: "Siswa Contoh A · Kelas 4A · bukan bukti pasti kecurangan", time: "Hari ini 09.03", to: "/monitoring" },
      { id: "n8", roles: ["admin"], kind: "Keamanan", read: true, t: "Peristiwa keamanan ujian tercatat", d: "Kelas 4A · Latihan Matematika Bab Pecahan · 1 indikasi", time: "Hari ini 09.03", to: "/audit" },
      { id: "n6", roles: ["teacher"], kind: "Akses ujian", read: false, t: "Akses ujian berubah", d: "Kelas 5A · Ulangan IPAS Siklus Air → Akses ditutup oleh Admin", time: "Kemarin 15.30", to: "/exams" },
      { id: "n7", roles: ["admin"], kind: "Akses ujian", read: true, t: "Ujian baru siap dibuka", d: "Evaluasi Bahasa Indonesia · Kelas 3A · disiapkan Guru Contoh", time: "2 hari lalu", to: "/exams/access" }
    ],
    grants: [
      { id: "g1", s: "Siswa Contoh C", c: "4A", e: "Latihan Matematika Bab Pecahan", until: "Akhir hari sekolah", out: false, st: "ACTIVE" },
      { id: "g2", s: "Siswa Contoh E", c: "5A", e: "Ulangan IPAS Siklus Air", until: "21 Okt, 15.00 (contoh)", out: true, st: "ACTIVE" },
      { id: "g3", s: "Siswa Contoh F", c: "4B", e: "Latihan Matematika Bab Pecahan", until: "—", out: false, st: "USED" }
    ],
    exceptions: [
      { id: "x1", s: "Siswa Contoh D", c: "5A", late: 3, st: "LATE_NEEDS_EXCEPTION", reason: "", dec: "" },
      { id: "x2", s: "Siswa Contoh G", c: "5A", late: 1, st: "PENDING", reason: "Sinyal terputus saat ujian ditutup (contoh).", dec: "" },
      { id: "x3", s: "Siswa Contoh H", c: "4A", late: 2, st: "APPROVED", reason: "Contoh.", dec: "Contoh alasan keputusan." }
    ],
    pub: { "4A": false, "4B": false, "5A": false },
    isPublished: function (examId, cls) {
      if (!examId && cls) return !!S.pub[cls];
      var k = examId + "|" + cls;
      if (S.pub && S.pub[k] !== undefined) return !!S.pub[k];
      return false;
    },
    setPublished: function (examId, cls, val) {
      S.pub = S.pub || {};
      S.pub[examId + "|" + cls] = !!val;
    },
    loginState: "normal"
  };

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var sample = function () { return '<span class="sample">' + C.sampleLabel + "</span>"; };
  var lockLabel = function () { return S.lockTime + " " + C.tzLabel; };

  /* ---------- Ikon Vektor (Lucide, SVG inline). Satu ukuran dasar 16px agar konsisten. ---------- */
  function svg(inner, size) {
    size = size || 16;
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }
  var ICONS = {
    panel: svg('<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>'),
    home: svg('<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>'),
    file: svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>'),
    lockOpen: svg('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>'),
    lockClosed: svg('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    chart: svg('<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>'),
    activity: svg('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>'),
    checkSq: svg('<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'),
    rotate: svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    school: svg('<path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.382a1 1 0 0 1 .553-.894L6 10"/><path d="M18 5v17"/><path d="m4 6 8-4 8 4"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/>'),
    sliders: svg('<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>'),
    shield: svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'),
    shieldAlert: svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/>'),
    bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
    user: svg('<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>', 15),
    chev: svg('<path d="m9 18 6-6-6-6"/>', 14),
    circleDashed: svg('<path d="M10.1 2.182a10 10 0 0 1 3.8 0"/><path d="M13.9 21.818a10 10 0 0 1-3.8 0"/><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7"/><path d="M2.182 13.9a10 10 0 0 1 0-3.8"/><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69"/><path d="M21.818 10.1a10 10 0 0 1 0 3.8"/><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69"/><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7"/>'),
    circleCheck: svg('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'),
    circleAlert: svg('<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>'),
    circleX: svg('<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>'),
    send: svg('<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>'),
    clock: svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    fileSearch: svg('<path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M4.268 21a2 2 0 0 0 1.727 1H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"/><circle cx="5" cy="14" r="3"/><path d="m9 18-1.5-1.5"/>'),
    warn: svg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>'),
    plus: svg('<path d="M5 12h14"/><path d="M12 5v14"/>'),
    trash: svg('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'),
    eye: svg('<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'),
    // Alias kompatibilitas untuk halaman lama
    key: svg('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    dot: svg('<circle cx="12" cy="12" r="5" fill="currentColor"/>'),
    dotRing: svg('<circle cx="12" cy="12" r="6"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    x: svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    lock: svg('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    image: svg('<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>')
  };

  var EDUJI_LOGO_SVG = '<svg class="eduji-logo-svg login-svg" viewBox="0 0 30 26" width="28" height="24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<rect x="0" y="1" width="28" height="5.5" rx="1" fill="#0D1526"/>' +
    '<rect x="0" y="10.25" width="17.5" height="5.5" rx="1" fill="#0D1526"/>' +
    '<rect x="0" y="19.5" width="12.5" height="5.5" rx="1" fill="#0D1526"/>' +
  '</svg>';
  window.EDUJI_LOGO_SVG = EDUJI_LOGO_SVG;

  function icon(name) { return ICONS[name] || ""; }

  /* ---------- Komponen Status Bersama: [Ikon] Teks status ----------
   * Tanpa latar, tanpa border, tanpa pill. Warna hanya pada ikon (st-<tone>); makna tetap dibawa oleh teks
   * sehingga status tidak hanya dibedakan lewat warna. Satu fungsi untuk seluruh aplikasi. */
  function st(tone, ic, label) {
    return '<span class="st st-' + tone + '"><span class="st-ic">' + ic + '</span><span class="st-tx">' + label + "</span></span>";
  }
  var badge = st; // nama lama dipertahankan agar pemanggil lama tetap bekerja

  /* ---------- Satu fungsi per SUMBU STATUS (tidak dicampur — D-15, D-48) ---------- */
  var B = {
    access: function (k) {
      var m = {
        NOT_OPEN: ["neutral", ICONS.lockClosed, "Belum dimulai"],
        OPEN: ["positive", ICONS.clock, "Sedang berlangsung"],
        ACCESS_CLOSED: ["caution", ICONS.lockClosed, "Akses Ditutup"],
        COMPLETED: ["info", ICONS.circleCheck, "Selesai"]
      }[k] || ["neutral", ICONS.lockClosed, "Belum dimulai"];
      return st(m[0], m[1], m[2]);
    },
    attempt: function (k) {
      var m = {
        NONE: ["neutral", ICONS.circleDashed, "Belum mulai"],
        IN_PROGRESS: ["info", ICONS.activity, "Sedang mengerjakan"],
        SUBMITTED: ["positive", ICONS.send, "Sudah dikirim"]
      }[k];
      return st(m[0], m[1], m[2]);
    },
    review: function (k, n) {
      var m = {
        NEEDS_REVIEW: ["caution", ICONS.fileSearch, (n ? n + " " : "") + "Perlu diperiksa · Menunggu pemeriksaan"],
        DONE: ["positive", ICONS.circleCheck, "Selesai dinilai"],
        AUTO: ["info", ICONS.circleCheck, "Dinilai otomatis"]
      }[k] || ["neutral", ICONS.circleDashed, "Menunggu pemeriksaan"];
      return st(m[0], m[1], m[2]);
    },
    prep: function (k) {
      var m = {
        DRAFT: ["neutral", ICONS.file, "Draf"],
        READY: ["positive", ICONS.circleCheck, "Siap digunakan"]
      }[k];
      return st(m[0], m[1], m[2]);
    },
    exc: function (k) {
      var m = {
        LATE_NEEDS_EXCEPTION: ["critical", ICONS.clock, "Terlambat, butuh keputusan"],
        PENDING: ["caution", ICONS.clock, "Menunggu keputusan Guru"],
        APPROVED: ["positive", ICONS.circleCheck, "Pengecualian disetujui"],
        REJECTED: ["critical", ICONS.circleX, "Pengecualian ditolak"]
      }[k];
      return st(m[0], m[1], m[2]);
    },
    grant: function (k, out) {
      var m = {
        ACTIVE: ["positive", ICONS.circleCheck, "Izin aktif" + (out ? " · termasuk luar jam" : "")],
        USED: ["info", ICONS.check, "Sudah digunakan"],
        REVOKED: ["critical", ICONS.circleX, "Dicabut"],
        EXPIRED: ["neutral", ICONS.circleDashed, "Kedaluwarsa"]
      }[k];
      return st(m[0], m[1], m[2]);
    },
    session: function () {
      var m = {
        OPEN: ["positive", ICONS.lockOpen, "Sesi operasional aktif"],
        LOCKED_AUTO: ["critical", ICONS.lockClosed, "Sesi terkunci otomatis"],
        LOCKED_MANUAL: ["critical", ICONS.lockClosed, "Sesi ditutup manual"]
      }[S.session];
      return st(m[0], m[1], m[2] + (S.session === "LOCKED_MANUAL" ? "" : ' <small class="st-note">· kunci ' + esc(lockLabel()) + " (contoh)</small>"));
    }
  };

  /* ---------- Pemetaan Breadcrumb per Rute ("@MON" = nama menu pemantauan sesuai peran) ---------- */
  var BC_MAP = {
    "/dashboard": [["Dashboard"]],
    "/exams": [["Ujian dan Soal"]],
    "/exams/new": [["Ujian dan Soal", "/exams"], ["Ujian"]],
    "/questions": [["Ujian dan Soal", "/exams"], ["Bank Soal"]],
    "/questions/new": [["Ujian dan Soal", "/exams"], ["Bank Soal", "/questions"], ["Buat Soal"]],
    "/questions/preview": [["Ujian dan Soal", "/exams"], ["Bank Soal", "/questions"], ["Pratinjau Soal"]],
    "/exams/access": [["Kontrol Akses Ujian"]],
    "/monitoring": [["@MON"]],
    "/results": [["@MON", "/monitoring"], ["Rekap Hasil"]],
    "/results/detail": [["@MON", "/monitoring"], ["Rekap Hasil", "/results"], ["Detail Jawaban"]],
    "/grading": [["@MON", "/monitoring"], ["Pemeriksaan Jawaban"]],
    "/exceptions": [["@MON", "/monitoring"], ["Pengecualian Jawaban Terlambat"]],
    "/publication": [["Publikasi Hasil"]],
    "/remedial": [["@MON", "/monitoring"], ["Izin Remedial"]],
    "/remedial/new": [["@MON", "/monitoring"], ["Izin Remedial", "/remedial"], ["Beri Izin Remedial"]],
    "/master": [["Data Sekolah"]],
    "/settings": [["Pengaturan"]],
    "/audit": [["Pengaturan", "/settings"], ["Audit Log dan Keamanan"]],
    "/notifications": [["Notifikasi"]],
    "/account": [["Akun"]],
    "/states": [["Dokumentasi Prototipe"], ["Galeri State"]]
  };
  function monLabel() { return S.role === "admin" ? "Pemantauan dan Hasil Ujian" : "Hasil dan Penilaian"; }

  function breadcrumbHtml(r, wf, title) {
    var trail = (BC_MAP[r] || [[title]]).map(function (seg) { return [seg[0] === "@MON" ? monLabel() : seg[0], seg[1]]; });
    if (trail.length <= 1) return "";
    var parts = [];
    trail.forEach(function (seg, idx) {
      if (idx > 0) parts.push('<span class="bc-sep" aria-hidden="true">›</span>');
      if (idx < trail.length - 1 && seg[1]) {
        parts.push('<a href="#' + seg[1] + '">' + esc(seg[0]) + "</a>");
      } else {
        parts.push('<span class="bc-cur">' + esc(seg[0]) + "</span>");
      }
    });
    return '<nav class="bc" aria-label="Breadcrumb">' + parts.join("") + "</nav>";
  }

  /* ---------- Komponen Kecil Bersama ---------- */
  function table(heads, rows, cls) {
    return '<div class="tw" tabindex="0" role="region" aria-label="Tabel data"><table><thead><tr>' + heads.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td" + (cls ? "" : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function openNote(id, text) { return '<div class="open"><b class="t">TERBUKA · ' + id + "</b>" + text + "</div>"; }
  function info(tone, text) { return '<div class="note tone-' + tone + '">' + text + "</div>"; }
  function head(wf, title, meta, actions) {
    var r = route();
    return breadcrumbHtml(r, wf, title) +
      '<div class="ph"><div class="ph-main"><div class="ph-title-row"><h1>' + title + '</h1></div>' + (meta ? '<div class="meta">' + meta + "</div>" : "") + '</div>' + (actions ? '<div class="ph-acts">' + actions + "</div>" : "") + "</div>";
  }
  function btn(label, cls, onclick, online) {
    return '<button class="btn ' + (cls || "") + '" onclick="' + onclick + '"' + (online ? " data-online" : "") + ">" + label + "</button>";
  }
  function tabs(cur, items, fn) {
    return '<div class="tabs" role="tablist">' + items.map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === cur) + '" class="' + (t[0] === cur ? "on" : "") + '" onclick="' + fn + "('" + t[0] + "')\">" + t[1] + "</button>"; }).join("") + "</div>";
  }
  function denied(msg) {
    return '<div class="center"><div style="margin-bottom:8px;color:var(--critical-fg)">' + ICONS.shield + '</div><h2>Kamu tidak punya izin untuk halaman ini.</h2><p>' + (msg || "Halaman ini khusus peran lain.") + '</p><p class="meta">Penolakan sebenarnya ditegakkan oleh backend server; tampilan ini hanya penjelasan antarmuka. (Simulasi)</p><div style="margin-top:14px"><button class="btn primary" onclick="A.go(\'/dashboard\')">Kembali ke Dashboard</button></div></div>';
  }
  function skeleton(n) {
    var o = ""; for (var i = 0; i < (n || 6); i++) o += '<div class="skel"></div>';
    return '<div aria-busy="true" aria-label="Memuat">' + o + "</div>";
  }

  /* ---------- Dialog, Toast, & Aksi Navigasi ---------- */
  var A = window.A = {};
  A.modal = function (title, body, acts) {
    document.getElementById("layer").innerHTML = '<div class="ov" role="dialog" aria-modal="true" onclick="if(event.target===this)A.close()"><div class="dlg"><h3>' + title + "</h3><div>" + body + '</div><div class="acts">' + (acts || '<button class="btn" onclick="A.close()">Tutup</button>') + "</div></div></div>";
  };
  A.close = function () { document.getElementById("layer").innerHTML = ""; };
  A.toast = function (m) {
    var d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = m;
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600);
  };
  A.go = function (r) {
    S.drawer = false; S.bell = false;
    if (location.hash === "#" + r) render(); else location.hash = r;
  };
  A.set = function (k, v) {
    S[k] = v;
    if (k === "role" && route() !== "/login") { if (A.resetAcc) A.resetAcc(); A.go("/dashboard"); return; } // peran berganti: kembali ke Dashboard peran tersebut
    render();
  };
  A.toggleSidebar = function () {
    if (window.innerWidth <= 1023) {
      S.drawer = !S.drawer;
    } else {
      S.collapsed = !S.collapsed;
    }
    render();
  };
  A.retry = function () { S.pstate = "normal"; render(); };
  A.sim = function (m) { A.toast("SIMULASI: " + m); };

  /* ---------- Struktur Navigasi Sidebar: menu terpisah untuk Admin dan Guru (datar, tanpa submenu) ----------
   * Catatan: pemisahan ini hanya di antarmuka prototipe. Penegakan hak akses sesungguhnya adalah tugas backend (Tahap 4+). */
  var MON_ROUTES = ["/monitoring", "/results", "/results/detail", "/grading", "/exceptions"];
  function navTree() {
    if (S.role === "admin") {
      return [
        { to: "/dashboard", match: ["/dashboard"], icon: "home", label: "Dashboard" },
        { to: "/exams/access", match: ["/exams/access"], icon: "lockOpen", label: "Kontrol Akses Ujian" },
        { to: "/monitoring", match: MON_ROUTES.concat(["/publication"]), icon: "chart", label: "Pemantauan dan Hasil Ujian" },
        { to: "/master", match: ["/master"], icon: "school", label: "Data Sekolah" },
        { to: "/settings", match: ["/settings", "/audit", "/account"], icon: "sliders", label: "Pengaturan" }
      ];
    }
    return [
      { to: "/dashboard", match: ["/dashboard"], icon: "home", label: "Dashboard" },
      { to: "/exams", match: ["/exams", "/exams/new", "/questions", "/questions/new", "/questions/preview"], icon: "file", label: "Ujian dan Soal" },
      { to: "/monitoring", match: MON_ROUTES.concat(["/remedial", "/remedial/new"]), icon: "checkSq", label: "Hasil dan Penilaian" },
      { to: "/publication", match: ["/publication"], icon: "send", label: "Publikasi Hasil" },
      { to: "/notifications", match: ["/notifications"], icon: "bell", label: "Notifikasi", badge: unread() }
    ];
  }

  function route() { var h = (location.hash || "#/login").slice(1); return h || "/login"; }
  function myNotifs() { return S.notifs.filter(function (n) { return n.roles.indexOf(S.role) >= 0; }); }
  function unread() { return myNotifs().filter(function (n) { return !n.read; }).length; }

  function renderSidebar(r) {
    var html = navTree().map(function (item) {
      var on = item.match.indexOf(r) >= 0;
      var cnt = item.badge ? '<span class="nav-count" aria-label="' + item.badge + ' belum dibaca">' + item.badge + "</span>" : "";
      return '<a href="#' + item.to + '" class="nav-item' + (on ? " on" : "") + '" title="' + esc(item.label) + '"' + (on ? ' aria-current="page"' : "") + ' onclick="S_navClick()">' +
        '<span class="nav-ic" aria-hidden="true">' + icon(item.icon) + '</span><span class="nav-txt">' + esc(item.label) + "</span>" + cnt + "</a>";
    }).join("");

    var collapseBtnLabel = S.collapsed ? "Perluas navigasi" : "Ciutkan navigasi";
    return '<div class="side-scroll">' + html + "</div>" +
      '<div class="side-foot hide-t"><button type="button" class="nav-parent" title="' + collapseBtnLabel + '" aria-label="' + collapseBtnLabel + '" onclick="A.toggleSidebar()"><span class="nav-ic" aria-hidden="true">' + icon("panel") + '</span><span class="nav-txt">' + collapseBtnLabel + "</span></button></div>";
  }

  function shell(inner, r) {
    var un = unread();
    var drop = S.bell ? '<div class="drop" role="region" aria-label="Ringkasan Notifikasi"><div class="drop-hd"><span>Notifikasi terbaru</span><span class="meta">' + un + ' belum dibaca</span></div>' +
      myNotifs().slice(0, 5).map(function (n) {
        return '<div class="it"><div class="row" style="gap:6px"><span class="st-ic" style="color:' + (n.read ? "var(--slate-500)" : "var(--info-fg)") + '">' + (n.read ? ICONS.check : ICONS.circleAlert) + '</span><b style="font-size:13px">' + esc(n.t) + '</b></div><div class="meta" style="margin-top:2px">' + esc(n.d) + " · " + esc(n.time) + "</div></div>";
      }).join("") +
      '<div class="it" style="background:var(--slate-50);text-align:center"><a href="#/notifications" onclick="S_close()" style="font-weight:600;font-size:12.5px">Buka halaman Notifikasi →</a></div></div>' : "";

    var off = S.online ? "" : '<div class="banner tone-caution" role="alert"><span aria-hidden="true" style="display:inline-flex">' + ICONS.warn + '</span><span>Koneksi ke server terputus. Tindakan yang mengubah status ujian dinonaktifkan sementara sampai koneksi pulih.</span><button class="btn ghost right" onclick="A.set(\'online\',true)">Coba Lagi (simulasi)</button></div>';

    var initial = (S.appName || "E").charAt(0).toUpperCase();
    var schoolLogoHtml = S.schoolLogo
      ? '<img src="' + esc(S.schoolLogo) + '" alt="Logo Sekolah" class="hdr-school-logo">'
      : '<span class="hdr-school-logo-fallback" aria-hidden="true">' + icon("school") + '</span>';

    return demoBar() +
      '<header class="hdr">' +
      '<button type="button" class="burger" aria-label="Buka atau tutup menu navigasi" title="Buka atau tutup menu" onclick="A.toggleSidebar()">' + icon("panel") + "</button>" +
      '<div class="hdr-identity">' +
      '<div class="brand" title="Identitas Aplikasi (EdUji)"><span class="brand-mark" aria-hidden="true">' + EDUJI_LOGO_SVG + '</span><span id="hdrApp" class="brand-name">' + esc(S.appName || "EdUji") + "</span></div>" +
      '<span class="hdr-sep" aria-hidden="true">|</span>' +
      '<div class="school" id="hdrSchool" title="Nama Sekolah">' +
        '<span class="hdr-school-mark">' + schoolLogoHtml + '</span>' +
        '<span id="hdrSchoolName" class="school-name">' + esc(S.schoolName) + '</span>' +
      "</div>" +
      "</div>" +
      '<div class="hdr-right">' +
      (S.role === "admin" ? B.session() : "") +
      '<button type="button" class="bell" aria-label="Notifikasi (' + un + ' belum dibaca)" title="Notifikasi" onclick="A.set(\'bell\',!S_get().bell)">' + icon("bell") + (un > 0 ? "<i>" + un + "</i>" : "") + "</button>" +
      '<button type="button" class="user" title="Akun" onclick="A.go(\'/account\')">' + icon("user") + "<span>" + (S.role === "admin" ? "Admin Contoh" : "Guru Contoh") + '</span><span class="user-role">' + (S.role === "admin" ? "ADMIN" : "GURU") + "</span></button>" +
      "</div>" + drop + "</header>" + off +
      '<div class="layout"><nav class="side' + (S.drawer ? " show" : "") + (S.collapsed ? " collapsed" : "") + '" aria-label="Navigasi utama">' + renderSidebar(r) + "</nav>" +
      '<div class="side-backdrop' + (S.drawer ? " show" : "") + '" onclick="A.set(\'drawer\',false)"></div>' +
      '<main class="main" id="main" tabindex="-1"><div class="main-in">' + inner + "</div></main></div>";
  }

  function demoBar() {
    function sel(k, opts) {
      return '<select aria-label="' + k + '" onchange="A.set(\'' + k + "',this.value==='true'?true:this.value==='false'?false:this.value)\">" +
        opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(S[k]) === String(o[0]) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
    }
    return '<div class="demo"><span class="demo-tag">KONTROL SIMULASI</span>' +
      "<label>Login sebagai " + sel("role", [["admin", "Admin"], ["teacher", "Guru"]]) + "</label>" +
      "<label>State " + sel("pstate", [["normal", "Normal"], ["loading", "Loading"], ["empty", "Kosong"], ["error", "Error"]]) + "</label>" +
      "<label>Koneksi " + sel("online", [["true", "Online"], ["false", "Offline"]]) + "</label>" +
      "<label>Sesi " + sel("session", [["OPEN", "Aktif"], ["LOCKED_AUTO", "Terkunci Otomatis"], ["LOCKED_MANUAL", "Ditutup Manual"]]) + "</label>" +
      '<label>appName <input id="dAn" value="' + esc(S.appName || "EdUji") + '" oninput="S_get().appName=this.value;S_head()"></label>' +
      '<label>schoolName <input id="dSn" value="' + esc(S.schoolName) + '" oninput="S_get().schoolName=this.value;S_head()"></label>' +
      '<div class="demo-links"><a href="#" onclick="Sim.clearAttempts();A.toast(\'Percobaan siswa simulasi dihapus.\');A.go(location.hash.slice(1)||\'/dashboard\');return false">Reset percobaan simulasi</a><a href="#/states">Galeri State (W24)</a><a href="#/login">Keluar (W01)</a><a href="../index.html">Hub Prototipe</a></div></div>';
  }

  window.S_get = function () { return S; };
  window.S_close = function () { S.bell = false; };
  // Klik menu: tutup drawer (HP/tablet) tanpa merender ulang agar navigasi tautan tidak terganggu.
  window.S_navClick = function () {
    S.drawer = false;
    var s = document.querySelector(".side"), b = document.querySelector(".side-backdrop");
    if (s) s.classList.remove("show"); if (b) b.classList.remove("show");
  };
  window.S_head = function () {
    var b = document.getElementById("hdrApp") || document.querySelector(".brand-name") || document.querySelector(".brand");
    var s = document.getElementById("hdrSchoolName") || document.getElementById("hdrSchool") || document.querySelector(".school-name") || document.querySelector(".school");
    if (b) b.textContent = S.appName || "EdUji";
    if (s) s.textContent = S.schoolName;
    document.title = (S.appName || "EdUji") + " — " + (S.schoolName || "SDIT Al-Farih");
  };

  function render() {
    var r = route(), app = document.getElementById("app");
    if (r === "/students") {
      r = "/master";
      if (typeof A.mTab === "function") A.mTab("kelas");
    }
    var keepScroll = (S.__lr === r && document.getElementById("main")) ? document.getElementById("main").scrollTop : 0;
    var keepStuScroll = (S.__lr === r && document.querySelector(".stu-detail-body")) ? document.querySelector(".stu-detail-body").scrollTop : 0;
    S.__lr = r;
    var P = PAGES[r];
    if (!P) { r = "/dashboard"; P = PAGES[r]; }
    document.title = (P && P.title ? P.title + " · " : "") + (S.appName || "EdUji") + " — " + (S.schoolName || "SDIT Al-Farih");
    if (P.bare) { app.innerHTML = demoBar() + P.render(S, H); post(0, 0); return; }
    var body;
    if (P.roles && P.roles.indexOf(S.role) < 0) body = head(P.wf, P.title) + denied(P.deniedMsg);
    else if (S.pstate === "loading") body = head(P.wf, P.title) + skeleton();
    else if (S.pstate === "error") body = head(P.wf, P.title) + '<div class="center"><div style="margin-bottom:8px;color:var(--caution-fg)">' + ICONS.warn + '</div><h2>Halaman belum bisa dimuat.</h2><p>Terjadi gangguan komunikasi dengan server, bukan pada datamu. (Simulasi error)</p><div style="margin-top:14px"><button class="btn primary" onclick="A.retry()">Coba Lagi</button></div></div>';
    else if (S.pstate === "empty" && P.empty) body = head(P.wf, P.title) + '<div class="center"><h2>' + P.empty[0] + "</h2><p>" + P.empty[1] + "</p></div>";
    else body = P.render(S, H);
    app.innerHTML = shell(body, r);
    post(keepScroll, keepStuScroll);
  }

  function post(keep, keepStu) {
    if (!S.online) document.querySelectorAll("[data-online]").forEach(function (b) { b.disabled = true; b.title = "Menunggu koneksi"; });
    if (document.getElementById("rsum") && A.rSum) A.rSum();
    window.scrollTo(0, 0);
    var mn = document.getElementById("main"); if (mn) mn.scrollTop = keep || 0;
    var sb = document.querySelector(".stu-detail-body"); if (sb && keepStu) sb.scrollTop = keepStu;
  }

  var H = {
    esc: esc, sample: sample, lockLabel: lockLabel, B: B, icon: icon,
    table: table, openNote: openNote, info: info, head: head, btn: btn,
    tabs: tabs, denied: denied, skeleton: skeleton,
    st: st, myNotifs: myNotifs, monLabel: monLabel,
    render: function () { render(); }, C: C
  };

  window.WebApp = {
    H: H,
    page: function (r, def) { PAGES[r] = def; },
    start: function () {
      window.addEventListener("hashchange", function () { S.pstate = "normal"; S.bell = false; S.drawer = false; render(); });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (document.querySelector("#layer .ov")) A.close();
        else if (S.mon && S.mon.detailStu && A.closeStuDetail) A.closeStuDetail();
        else if (S.drawer || S.bell) { S.drawer = false; S.bell = false; render(); }
      });
      if (!location.hash) location.hash = "/login";
      try {
        var qp = new URLSearchParams(location.search);
        if (qp.get("role")) S.role = qp.get("role");
        if (qp.get("expand") === "1") S.collapsed = false;
        if (qp.get("openAcc") === "1" && A.openAllAcc) A.openAllAcc();
        if (qp.get("drawer") === "1") S.drawer = true;
        if (qp.get("accCls") && S.acc) S.acc.cls = qp.get("accCls");
        if (qp.get("monCls") && S.mon) { S.mon.cls = qp.get("monCls"); S.mon.exam = qp.get("monExam") || null; S.mon.tab = qp.get("monTab") || "working"; }
        if (qp.get("demoDraft") === "1" && A.exEdit) A.exEdit("e4");
      } catch (e) {}
      render();
    }
  };
})();
