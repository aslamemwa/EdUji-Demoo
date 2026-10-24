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
    appName: C.appName,
    schoolName: C.schoolName,
    drawer: false,            // drawer mobile/tablet (<1024px)
    collapsed: false,         // mode sidebar ciut (desktop >=1024px)
    openGroups: { soal: true, nilai: true, sistem: true }, // state accordion submenu
    bell: false,
    access: { "3A": "NOT_OPEN", "4A": "OPEN", "4B": "NOT_OPEN", "5A": "ACCESS_CLOSED", "5B": "COMPLETED" },
    accessHistory: [],
    notifs: [
      { id: "n1", read: false, t: "Siswa mengirim ujian", d: "Siswa Contoh A · 4A · Ujian Contoh 1", to: "/results" },
      { id: "n2", read: false, t: "Jawaban perlu diperiksa", d: "Kelas 5A · Ujian Contoh 2 · 12 jawaban", to: "/grading" },
      { id: "n3", read: false, t: "Pengajuan pengecualian terlambat", d: "Siswa Contoh D · 5A (dari Guru Contoh)", to: "/exceptions" },
      { id: "n4", read: true, t: "Izin remedial dibuat", d: "Siswa Contoh C · Ujian Contoh 1", to: "/remedial" },
      { id: "n5", read: true, t: "Peristiwa keamanan", d: "Siswa Contoh B · peringatan pindah aplikasi (indikasi)", to: "/audit" },
      { id: "n6", read: false, t: "Akses ujian berubah", d: "Kelas 5A → Akses Ditutup", to: "/exams/access" }
    ],
    grants: [
      { id: "g1", s: "Siswa Contoh C", c: "4A", e: "Ujian Contoh 1", until: "Akhir hari sekolah", out: false, st: "ACTIVE" },
      { id: "g2", s: "Siswa Contoh E", c: "5A", e: "Ujian Contoh 2", until: "21 Okt, 15.00 (contoh)", out: true, st: "ACTIVE" },
      { id: "g3", s: "Siswa Contoh F", c: "4B", e: "Ujian Contoh 1", until: "—", out: false, st: "USED" }
    ],
    exceptions: [
      { id: "x1", s: "Siswa Contoh D", c: "5A", late: 3, st: "LATE_NEEDS_EXCEPTION", reason: "", dec: "" },
      { id: "x2", s: "Siswa Contoh G", c: "5A", late: 1, st: "PENDING", reason: "Sinyal terputus saat ujian ditutup (contoh).", dec: "" },
      { id: "x3", s: "Siswa Contoh H", c: "4A", late: 2, st: "APPROVED", reason: "Contoh.", dec: "Contoh alasan keputusan." }
    ],
    pub: { "4A": false, "4B": false, "5A": false },
    loginState: "normal"
  };

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var sample = function () { return '<span class="sample">' + C.sampleLabel + "</span>"; };
  var lockLabel = function () { return S.lockTime + " " + C.tzLabel; };

  /* ---------- Ikon Vektor Bersih (Lucide SVG Inline) ---------- */
  var ICONS = {
    panel: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    key: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    activity: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    checkSq: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    users: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>',
    chev: '<svg class="nav-chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    dot: '<span class="dot" aria-hidden="true"></span>',
    dotRing: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="6" cy="6" r="3.3"/></svg>',
    dotHalf: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6" cy="6" r="3.6"/><path d="M6 2.4a3.6 3.6 0 0 1 0 7.2z" fill="currentColor"/></svg>',
    sq: '<svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor"><rect x="3" y="3" width="6" height="6" rx="1.2"/></svg>',
    check: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 6.2 4.8 8.8 9.8 3.2"/></svg>',
    warn: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 1.5 11 10H1L6 1.5z"/><path d="M6 5v2.2"/><circle cx="6" cy="8.7" r=".5" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    x: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m3 3 6 6M9 3l-6 6"/></svg>',
    lock: '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="5.2" width="7.6" height="5.3" rx="1.2"/><path d="M3.8 5.2V3.8a2.2 2.2 0 0 1 4.4 0v1.4"/></svg>'
  };

  function icon(name) { return ICONS[name] || ""; }

  /* ---------- Badge: Satu Fungsi per SUMBU STATUS (Tidak Dicampur — D-15, D-48) ---------- */
  function badge(tone, ic, label) {
    return '<span class="badge tone-' + tone + '"><span aria-hidden="true" style="display:inline-flex;align-items:center">' + ic + "</span>" + label + "</span>";
  }

  var B = {
    access: function (k) {
      var m = {
        NOT_OPEN: ["neutral", ICONS.dotRing, "Belum Dibuka"],
        OPEN: ["positive", ICONS.dot, "Sedang Dibuka"],
        ACCESS_CLOSED: ["caution", ICONS.dotHalf, "Akses Ditutup"],
        COMPLETED: ["info", ICONS.sq, "Selesai"]
      }[k];
      return badge(m[0], m[1], m[2]);
    },
    attempt: function (k) {
      var m = {
        NONE: ["neutral", ICONS.dotRing, "Belum Mulai"],
        IN_PROGRESS: ["info", ICONS.dotHalf, "Sedang Mengerjakan"],
        SUBMITTED: ["info", ICONS.check, "Sudah Dikirim"]
      }[k];
      return badge(m[0], m[1], m[2]);
    },
    review: function (k, n) {
      var m = {
        NEEDS_REVIEW: ["caution", ICONS.warn, (n || "") + " Perlu Diperiksa"],
        DONE: ["info", ICONS.check, "Selesai diperiksa"]
      }[k];
      return badge(m[0], m[1], m[2]);
    },
    exc: function (k) {
      var m = {
        LATE_NEEDS_EXCEPTION: ["critical", ICONS.clock, "Terlambat — Butuh Pengajuan"],
        PENDING: ["caution", ICONS.clock, "Menunggu Keputusan Admin"],
        APPROVED: ["positive", ICONS.check, "Pengecualian Disetujui"],
        REJECTED: ["critical", ICONS.x, "Pengecualian Ditolak"]
      }[k];
      return badge(m[0], m[1], m[2]);
    },
    grant: function (k, out) {
      var m = {
        ACTIVE: ["positive", ICONS.check, "Izin Aktif" + (out ? " · Termasuk Luar Jam" : "")],
        USED: ["info", ICONS.dot, "Sudah Digunakan"],
        REVOKED: ["critical", ICONS.x, "Dicabut"],
        EXPIRED: ["neutral", ICONS.dotRing, "Kedaluwarsa"]
      }[k];
      return badge(m[0], m[1], m[2]);
    },
    session: function () {
      var m = {
        OPEN: ["positive", ICONS.dot, "Sesi Operasional Aktif"],
        LOCKED_AUTO: ["critical", ICONS.lock, "Sesi Terkunci Otomatis"],
        LOCKED_MANUAL: ["critical", ICONS.lock, "Sesi Ditutup Manual"]
      }[S.session];
      return '<span class="pill tone-' + m[0] + '"><span aria-hidden="true" style="display:inline-flex;align-items:center">' + m[1] + "</span>" + m[2] + (S.session === "LOCKED_MANUAL" ? "" : " · kunci " + esc(lockLabel()) + " <small>(contoh)</small>") + "</span>";
    }
  };

  /* ---------- Pemetaan Breadcrumb Hierarkis per Rute ---------- */
  var BC_MAP = {
    "/dashboard": [["Ringkasan Operasional"]],
    "/exams": [["Soal & Wadah Ujian", "/exams"], ["Wadah Ujian"]],
    "/exams/new": [["Soal & Wadah Ujian", "/exams"], ["Wadah Ujian", "/exams"], ["Buat Wadah Ujian"]],
    "/questions": [["Soal & Wadah Ujian", "/questions"], ["Bank Soal"]],
    "/questions/new": [["Soal & Wadah Ujian", "/questions"], ["Bank Soal", "/questions"], ["Buat Soal"]],
    "/questions/preview": [["Soal & Wadah Ujian", "/questions"], ["Bank Soal", "/questions"], ["Pratinjau Soal"]],
    "/exams/access": [["Kontrol Akses Kelas", "/exams/access"], ["Detail & Kontrol Akses Ujian"]],
    "/monitoring": [["Pemantauan Pengerjaan", "/monitoring"], ["Pemantauan Pengerjaan Ujian"]],
    "/results": [["Penilaian & Hasil", "/results"], ["Hasil Ujian"]],
    "/results/detail": [["Penilaian & Hasil", "/results"], ["Hasil Ujian", "/results"], ["Detail Jawaban"]],
    "/grading": [["Penilaian & Hasil", "/results"], ["Pemeriksaan Jawaban"]],
    "/exceptions": [["Penilaian & Hasil", "/results"], ["Pengecualian Jawaban Terlambat"]],
    "/publication": [["Penilaian & Hasil", "/results"], ["Publikasi Hasil & Ekspor"]],
    "/remedial": [["Pengelolaan Remedial", "/remedial"], ["Daftar Izin Remedial"]],
    "/remedial/new": [["Pengelolaan Remedial", "/remedial"], ["Daftar Izin Remedial", "/remedial"], ["Beri Izin Remedial"]],
    "/master": [["Data Master Sekolah", "/master"], ["Data Master"]],
    "/settings": [["Pengaturan & Sistem", "/settings"], ["Sesi Operasional & Profil Sekolah"]],
    "/audit": [["Pengaturan & Sistem", "/audit"], ["Audit Log & Keamanan"]],
    "/notifications": [["Pengaturan & Sistem", "/notifications"], ["Pusat Notifikasi"]],
    "/account": [["Pengaturan & Sistem", "/account"], ["Pengaturan Akun"]],
    "/states": [["Dokumentasi Prototipe", "/states"], ["Galeri State Global (W24)"]]
  };

  function breadcrumbHtml(r, wf, title) {
    var trail = BC_MAP[r] || [[title]];
    var parts = ['<a href="#/dashboard">Home</a>'];
    if (r !== "/dashboard") {
      trail.forEach(function (seg, idx) {
        parts.push('<span class="bc-sep" aria-hidden="true">›</span>');
        if (idx < trail.length - 1 && seg[1]) {
          parts.push('<a href="#' + seg[1] + '">' + esc(seg[0]) + "</a>");
        } else {
          parts.push('<span class="bc-cur">' + esc(seg[0]) + "</span>");
        }
      });
    } else {
      parts.push('<span class="bc-sep" aria-hidden="true">›</span>');
      parts.push('<span class="bc-cur">' + (S.role === "admin" ? "Ringkasan Operasional" : "Ringkasan Guru") + "</span>");
    }
    return '<nav class="bc" aria-label="Breadcrumb">' + parts.join("") + '<span class="right"><span class="wf">' + wf + "</span></span></nav>";
  }

  /* ---------- Komponen Kecil Bersama ---------- */
  function table(heads, rows, cls) {
    return '<div class="tw"><table><thead><tr>' + heads.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td" + (cls ? "" : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function openNote(id, text) { return '<div class="open"><b class="t">TERBUKA · ' + id + "</b>" + text + "</div>"; }
  function info(tone, text) { return '<div class="note tone-' + tone + '">' + text + "</div>"; }
  function head(wf, title, meta, actions) {
    var r = route();
    return breadcrumbHtml(r, wf, title) +
      '<div class="ph"><div><div class="ph-title-row"><h1>' + title + '</h1></div>' + (meta ? '<div class="meta">' + meta + "</div>" : "") + '</div><div class="row">' + (actions || "") + "</div></div>";
  }
  function btn(label, cls, onclick, online) {
    return '<button class="btn ' + (cls || "") + '" onclick="' + onclick + '"' + (online ? " data-online" : "") + ">" + label + "</button>";
  }
  function tabs(cur, items, fn) {
    return '<div class="tabs" role="tablist">' + items.map(function (t) { return '<button role="tab" aria-selected="' + (t[0] === cur) + '" class="' + (t[0] === cur ? "on" : "") + '" onclick="' + fn + "('" + t[0] + "')\">" + t[1] + "</button>"; }).join("") + "</div>";
  }
  function denied(msg) {
    return '<div class="center"><div style="margin-bottom:8px;color:var(--critical-fg)">' + ICONS.shield + '</div><h2>Kamu tidak punya izin untuk halaman ini.</h2><p>' + (msg || "Halaman ini khusus peran lain.") + '</p><p class="meta">Penolakan sebenarnya ditegakkan oleh backend server; tampilan ini hanya penjelasan antarmuka. (Simulasi)</p><div style="margin-top:14px"><button class="btn primary" onclick="A.go(\'/dashboard\')">Kembali ke Ringkasan</button></div></div>';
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
    if (k === "role") { var rt = route(); var p = PAGES[rt]; if (!p) rt = "/dashboard"; }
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
  A.toggleGrp = function (gid, fallbackRoute) {
    if (window.innerWidth > 1023 && S.collapsed) {
      S.collapsed = false;
      S.openGroups[gid] = true;
      if (fallbackRoute) A.go(fallbackRoute); else render();
      return;
    }
    S.openGroups[gid] = !S.openGroups[gid];
    render();
  };
  A.retry = function () { S.pstate = "normal"; render(); };
  A.sim = function (m) { A.toast("SIMULASI: " + m); };

  /* ---------- Struktur Navigasi Sidebar (Mendukung Collapse & Accordion Submenu, Patuh D-44) ---------- */
  function navTree() {
    var ad = S.role === "admin";
    return [
      { type: "link", to: "/dashboard", match: ["/dashboard"], icon: "home", label: ad ? "Ringkasan Operasional" : "Ringkasan" },
      {
        type: "group", id: "soal", icon: "book", label: ad ? "Bank Soal & Wadah Ujian" : "Soal & Wadah Ujian",
        children: [
          { to: "/exams", match: ["/exams", "/exams/new"], label: "Wadah Ujian" },
          { to: "/questions", match: ["/questions", "/questions/new", "/questions/preview"], label: "Bank Soal" }
        ]
      },
      { type: "link", to: "/exams/access", match: ["/exams/access"], icon: "key", label: ad ? "Kontrol Akses Kelas" : "Akses Kelas (Lihat)" },
      { type: "link", to: "/monitoring", match: ["/monitoring"], icon: "activity", label: "Pemantauan Pengerjaan" },
      {
        type: "group", id: "nilai", icon: "checkSq", label: "Penilaian & Hasil",
        children: [
          { to: "/results", match: ["/results", "/results/detail"], label: "Hasil Ujian" },
          { to: "/grading", match: ["/grading"], label: "Pemeriksaan Jawaban" },
          { to: "/exceptions", match: ["/exceptions"], label: "Pengecualian Terlambat" },
          { to: "/publication", match: ["/publication"], label: "Publikasi & Ekspor" }
        ]
      },
      { type: "link", to: "/remedial", match: ["/remedial", "/remedial/new"], icon: "rotate", label: ad ? "Remedial (Pantau)" : "Remedial" },
      { type: "link", to: "/master", match: ["/master"], icon: "users", label: ad ? "Data Master Sekolah" : "Data Master (Lihat)" },
      {
        type: "group", id: "sistem", icon: "sliders", label: "Pengaturan & Sistem",
        children: [
          { to: "/settings", match: ["/settings"], label: ad ? "Sesi & Profil Sekolah" : "Sesi & Profil (Lihat)" },
          { to: "/audit", match: ["/audit"], label: ad ? "Audit Log & Keamanan" : "Keamanan Ujian" },
          { to: "/notifications", match: ["/notifications"], label: "Pusat Notifikasi", badge: unread() },
          { to: "/account", match: ["/account"], label: "Pengaturan Akun" }
        ]
      }
    ];
  }

  function route() { var h = (location.hash || "#/login").slice(1); return h || "/login"; }
  function unread() { return S.notifs.filter(function (n) { return !n.read; }).length; }

  function renderSidebar(r) {
    var tree = navTree();
    var html = tree.map(function (item) {
      if (item.type === "link") {
        var on = item.match.indexOf(r) >= 0;
        return '<a href="#' + item.to + '" class="nav-item' + (on ? " on" : "") + '" title="' + esc(item.label) + '"' + (on ? ' aria-current="page"' : "") + '>' +
          '<span class="nav-ic" aria-hidden="true">' + icon(item.icon) + '</span><span class="nav-txt">' + esc(item.label) + "</span></a>";
      }
      var hasActiveChild = item.children.some(function (c) { return c.match.indexOf(r) >= 0; });
      if (hasActiveChild) S.openGroups[item.id] = true;
      var isOpen = !!S.openGroups[item.id];
      var childrenHtml = item.children.map(function (c) {
        var cOn = c.match.indexOf(r) >= 0;
        var cnt = c.badge ? '<span class="nav-count">' + c.badge + "</span>" : "";
        return '<a href="#' + c.to + '" class="nav-sub' + (cOn ? " on" : "") + '"' + (cOn ? ' aria-current="page"' : "") + '><span class="nav-txt">' + esc(c.label) + "</span>" + cnt + "</a>";
      }).join("");
      return '<div class="nav-group' + (isOpen ? " is-open" : "") + '">' +
        '<button type="button" class="nav-parent' + (hasActiveChild ? " active-grp" : "") + '" title="' + esc(item.label) + '" aria-expanded="' + isOpen + '" onclick="A.toggleGrp(\'' + item.id + "','" + item.children[0].to + "')\">" +
        '<span class="nav-ic" aria-hidden="true">' + icon(item.icon) + '</span><span class="nav-txt">' + esc(item.label) + "</span>" + ICONS.chev + "</button>" +
        '<div class="nav-children">' + childrenHtml + "</div></div>";
    }).join("");

    var collapseBtnLabel = S.collapsed ? "Perluas navigasi" : "Ciutkan navigasi";
    return '<div class="side-scroll">' + html + '</div>' +
      '<div class="side-foot hide-t"><button type="button" class="nav-parent" title="' + collapseBtnLabel + '" onclick="A.toggleSidebar()"><span class="nav-ic" aria-hidden="true">' + icon("panel") + '</span><span class="nav-txt">' + collapseBtnLabel + "</span></button></div>";
  }

  function shell(inner, r) {
    var un = unread();
    var drop = S.bell ? '<div class="drop" role="region" aria-label="Ringkasan Notifikasi"><div class="drop-hd"><span>Notifikasi Terbaru</span><span class="meta">' + un + ' belum dibaca</span></div>' +
      S.notifs.slice(0, 5).map(function (n) {
        return '<div class="it"><div class="row" style="gap:6px"><span style="color:' + (n.read ? "var(--slate-400)" : "var(--info-fg)") + '">' + (n.read ? ICONS.dotRing : ICONS.dot) + '</span><b style="font-size:13px">' + esc(n.t) + '</b></div><div class="meta" style="margin-top:2px">' + esc(n.d) + "</div></div>";
      }).join("") +
      '<div class="it" style="background:var(--slate-50);text-align:center"><a href="#/notifications" onclick="S_close()" style="font-weight:600;font-size:12.5px">Buka Pusat Notifikasi →</a></div></div>' : "";

    var off = S.online ? "" : '<div class="banner tone-caution" role="alert"><span aria-hidden="true" style="display:inline-flex">' + ICONS.warn + '</span><span>Koneksi ke server terputus. Tindakan yang mengubah status ujian dinonaktifkan sementara sampai koneksi pulih.</span><button class="btn ghost right" onclick="A.set(\'online\',true)">Coba Lagi (simulasi)</button></div>';

    var initial = (S.appName || "E").charAt(0).toUpperCase();
    return demoBar() +
      '<header class="hdr">' +
      '<button type="button" class="burger" aria-label="Toggle Navigasi Sidebar" title="Tampilkan / Ciutkan Sidebar" onclick="A.toggleSidebar()">' + icon("panel") + "</button>" +
      '<div class="hdr-identity">' +
      '<div class="brand" title="Identitas Produk (appName)"><span class="brand-mark" aria-hidden="true">' + esc(initial) + '</span><span id="hdrApp">' + esc(S.appName) + "</span></div>" +
      '<span class="hdr-sep" aria-hidden="true">/</span>' +
      '<div class="school" id="hdrSchool" title="Nama Sekolah (schoolName dari SchoolProfile)">' + esc(S.schoolName) + "</div>" +
      "</div>" +
      '<div class="hdr-right">' +
      B.session() +
      '<button type="button" class="bell" aria-label="Notifikasi (' + un + ' belum dibaca)" title="Notifikasi" onclick="A.set(\'bell\',!S_get().bell)">' + icon("bell") + (un > 0 ? "<i>" + un + "</i>" : "") + "</button>" +
      '<button type="button" class="user" title="Pengaturan Akun" onclick="A.go(\'/account\')">' + icon("user") + '<span>' + (S.role === "admin" ? "Admin Contoh" : "Guru Contoh") + '</span><span class="user-role">' + (S.role === "admin" ? "ADMIN" : "GURU") + "</span></button>" +
      "</div></header>" + drop + off +
      '<div class="side-backdrop' + (S.drawer ? " show" : "") + '" onclick="A.set(\'drawer\',false)"></div>' +
      '<div class="layout"><nav class="side' + (S.drawer ? " show" : "") + (S.collapsed ? " collapsed" : "") + '" aria-label="Navigasi utama">' + renderSidebar(r) + '</nav><main class="main" id="main">' + inner + "</main></div>";
  }

  function demoBar() {
    function sel(k, opts) {
      return '<select aria-label="' + k + '" onchange="A.set(\'' + k + "',this.value==='true'?true:this.value==='false'?false:this.value)\">" +
        opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(S[k]) === String(o[0]) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
    }
    return '<div class="demo"><span class="demo-tag">KONTROL SIMULASI</span>' +
      "<label>Peran " + sel("role", [["admin", "Admin"], ["teacher", "Guru"]]) + "</label>" +
      "<label>State " + sel("pstate", [["normal", "Normal"], ["loading", "Loading"], ["empty", "Kosong"], ["error", "Error"]]) + "</label>" +
      "<label>Koneksi " + sel("online", [["true", "Online"], ["false", "Offline"]]) + "</label>" +
      "<label>Sesi " + sel("session", [["OPEN", "Aktif"], ["LOCKED_AUTO", "Terkunci Otomatis"], ["LOCKED_MANUAL", "Ditutup Manual"]]) + "</label>" +
      '<label>appName <input id="dAn" value="' + esc(S.appName) + '" oninput="S_get().appName=this.value;S_head()"></label>' +
      '<label>schoolName <input id="dSn" value="' + esc(S.schoolName) + '" oninput="S_get().schoolName=this.value;S_head()"></label>' +
      '<div class="demo-links"><a href="#/states">Galeri State (W24)</a><a href="#/login">Keluar (W01)</a><a href="../index.html">Hub Prototipe</a></div></div>';
  }

  window.S_get = function () { return S; };
  window.S_close = function () { S.bell = false; };
  window.S_head = function () {
    var b = document.getElementById("hdrApp") || document.querySelector(".brand"), s = document.getElementById("hdrSchool") || document.querySelector(".school");
    if (b) b.textContent = S.appName;
    if (s) s.textContent = S.schoolName;
  };

  function render() {
    var r = route(), app = document.getElementById("app");
    var P = PAGES[r];
    if (!P) { r = "/dashboard"; P = PAGES[r]; }
    if (P.bare) { app.innerHTML = demoBar() + P.render(S, H); post(); return; }
    var body;
    if (P.roles && P.roles.indexOf(S.role) < 0) body = head(P.wf, P.title) + denied(P.deniedMsg);
    else if (S.pstate === "loading") body = head(P.wf, P.title) + skeleton();
    else if (S.pstate === "error") body = head(P.wf, P.title) + '<div class="center"><div style="margin-bottom:8px;color:var(--caution-fg)">' + ICONS.warn + '</div><h2>Halaman belum bisa dimuat.</h2><p>Terjadi gangguan komunikasi dengan server, bukan pada datamu. (Simulasi error)</p><div style="margin-top:14px"><button class="btn primary" onclick="A.retry()">Coba Lagi</button></div></div>';
    else if (S.pstate === "empty" && P.empty) body = head(P.wf, P.title) + '<div class="center"><h2>' + P.empty[0] + "</h2><p>" + P.empty[1] + "</p></div>";
    else body = P.render(S, H);
    app.innerHTML = shell(body, r);
    post();
  }

  function post() {
    if (!S.online) document.querySelectorAll("[data-online]").forEach(function (b) { b.disabled = true; b.title = "Menunggu koneksi"; });
    if (document.getElementById("rsum") && A.rSum) A.rSum();
    window.scrollTo(0, 0);
  }

  var H = {
    esc: esc, sample: sample, lockLabel: lockLabel, B: B, icon: icon,
    table: table, openNote: openNote, info: info, head: head, btn: btn,
    tabs: tabs, denied: denied, skeleton: skeleton,
    render: function () { render(); }, C: C
  };

  window.WebApp = {
    H: H,
    page: function (r, def) { PAGES[r] = def; },
    start: function () {
      window.addEventListener("hashchange", function () { S.pstate = "normal"; S.bell = false; S.drawer = false; render(); });
      if (!location.hash) location.hash = "/login";
      render();
    }
  };
})();
