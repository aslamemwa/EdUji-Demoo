/* Inti prototipe web: state SIMULASI di memori, router hash, kerangka, dialog, toast.
   Tidak ada jaringan, penyimpanan permanen, atau backend. Muat ulang halaman = reset. */
(function () {
  var C = window.PROTO_CONFIG;
  var PAGES = {};
  var S = {
    role: "admin",            // demo: admin | teacher
    pstate: "normal",         // demo: normal | loading | empty | error
    online: true,             // demo
    session: "OPEN",          // OPEN | LOCKED_AUTO | LOCKED_MANUAL  (OperationalSession)
    lockTime: C.lockTimeExample,
    appName: C.appName,
    schoolName: C.schoolName,
    drawer: false, bell: false,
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

  /* ---------- Badge: satu fungsi per SUMBU STATUS (tidak dicampur) ---------- */
  function badge(tone, icon, label) { return '<span class="badge tone-' + tone + '"><span aria-hidden="true">' + icon + "</span>" + label + "</span>"; }
  var B = {
    access: function (k) { var m = { NOT_OPEN: ["neutral", "○", "Belum Dibuka"], OPEN: ["positive", "●", "Sedang Dibuka"], ACCESS_CLOSED: ["caution", "◐", "Akses Ditutup"], COMPLETED: ["info", "■", "Selesai"] }[k]; return badge(m[0], m[1], m[2]); },
    attempt: function (k) { var m = { NONE: ["neutral", "○", "Belum Mulai"], IN_PROGRESS: ["info", "◔", "Sedang Mengerjakan"], SUBMITTED: ["info", "✔", "Sudah Dikirim"] }[k]; return badge(m[0], m[1], m[2]); },
    review: function (k, n) { var m = { NEEDS_REVIEW: ["caution", "⚠", (n || "") + " Perlu Diperiksa"], DONE: ["info", "✔", "Selesai diperiksa"] }[k]; return badge(m[0], m[1], m[2]); },
    exc: function (k) { var m = { LATE_NEEDS_EXCEPTION: ["critical", "⏱", "Terlambat — Butuh Pengajuan"], PENDING: ["caution", "⏳", "Menunggu Keputusan Admin"], APPROVED: ["positive", "✔", "Pengecualian Disetujui"], REJECTED: ["critical", "✖", "Pengecualian Ditolak"] }[k]; return badge(m[0], m[1], m[2]); },
    grant: function (k, out) { var m = { ACTIVE: ["positive", "✔", "Izin Aktif" + (out ? " · Termasuk Luar Jam" : "")], USED: ["info", "●", "Sudah Digunakan"], REVOKED: ["critical", "✖", "Dicabut"], EXPIRED: ["neutral", "○", "Kedaluwarsa"] }[k]; return badge(m[0], m[1], m[2]); },
    session: function () {
      var m = { OPEN: ["positive", "●", "Sesi Operasional Aktif"], LOCKED_AUTO: ["critical", "🔒", "Sesi Terkunci Otomatis"], LOCKED_MANUAL: ["critical", "🔒", "Sesi Ditutup Manual"] }[S.session];
      return '<span class="pill tone-' + m[0] + '"><span aria-hidden="true">' + m[1] + "</span>" + m[2] + (S.session === "LOCKED_MANUAL" ? "" : " · kunci " + esc(lockLabel()) + ' <small>(contoh)</small>') + "</span>";
    }
  };

  /* ---------- Komponen kecil ---------- */
  function table(heads, rows, cls) {
    return '<div class="tw"><table><thead><tr>' + heads.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td" + (cls ? "" : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function openNote(id, text) { return '<div class="open"><b class="t">TERBUKA ' + id + "</b>" + text + "</div>"; }
  function info(tone, text) { return '<div class="note tone-' + tone + '">' + text + "</div>"; }
  function head(wf, title, meta, actions) {
    return '<div class="ph"><div><h1><span class="wf">' + wf + "</span>" + title + '</h1><div class="meta">' + (meta || "") + '</div></div><div class="row">' + (actions || "") + "</div></div>";
  }
  function btn(label, cls, onclick, online) { return '<button class="btn ' + (cls || "") + '" onclick="' + onclick + '"' + (online ? " data-online" : "") + ">" + label + "</button>"; }
  function tabs(cur, items, fn) { return '<div class="tabs" role="tablist">' + items.map(function (t) { return '<button role="tab" class="' + (t[0] === cur ? "on" : "") + '" onclick="' + fn + "('" + t[0] + "')\">" + t[1] + "</button>"; }).join("") + "</div>"; }
  function denied(msg) { return '<div class="center"><div style="font-size:32px">⛔</div><h2>Kamu tidak punya izin untuk halaman ini.</h2><p>' + (msg || "Halaman ini khusus peran lain.") + '</p><p class="meta">Penolakan sebenarnya ditegakkan server; tampilan ini hanya penjelasan. (Simulasi)</p><button class="btn primary" onclick="A.go(\'/dashboard\')">Kembali ke Ringkasan</button></div>'; }
  function skeleton(n) { var o = ""; for (var i = 0; i < (n || 6); i++) o += '<div class="skel"></div>'; return '<div aria-busy="true" aria-label="Memuat">' + o + "</div>"; }

  /* ---------- Dialog & toast ---------- */
  var A = window.A = {};
  A.modal = function (title, body, acts) { document.getElementById("layer").innerHTML = '<div class="ov" role="dialog" aria-modal="true"><div class="dlg"><h3>' + title + "</h3><div>" + body + '</div><div class="acts">' + (acts || '<button class="btn" onclick="A.close()">Tutup</button>') + "</div></div></div>"; };
  A.close = function () { document.getElementById("layer").innerHTML = ""; };
  A.toast = function (m) { var d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); };
  A.go = function (r) { S.drawer = false; S.bell = false; if (location.hash === "#" + r) render(); else location.hash = r; };
  A.set = function (k, v) { S[k] = v; if (k === "role") { var rt = route(); var p = PAGES[rt]; if (!p) rt = "/dashboard"; } render(); };
  A.retry = function () { S.pstate = "normal"; render(); };
  A.sim = function (m) { A.toast("SIMULASI: " + m); };

  /* ---------- Navigasi per peran ---------- */
  function nav() {
    var ad = S.role === "admin";
    var x = [["/dashboard", ad ? "Ringkasan Operasional" : "Ringkasan"]];
    x.push(["g", ad ? "Bank Soal & Wadah Ujian" : "Soal & Ujian"]);
    x.push(["/exams", "Wadah Ujian", 1]); x.push(["/questions", "Bank Soal", 1]);
    x.push(["/exams/access", ad ? "Kontrol Akses Kelas Ujian" : "Akses Kelas Ujian (lihat)"]);
    x.push(["/monitoring", "Pemantauan Pengerjaan Ujian"]);
    x.push(["g", "Penilaian, Pengecualian & Hasil"]);
    x.push(["/results", "Hasil Ujian", 1]); x.push(["/grading", "Pemeriksaan Jawaban", 1]); x.push(["/exceptions", "Pengecualian Terlambat", 1]); x.push(["/publication", "Publikasi & Ekspor", 1]);
    x.push(["/remedial", ad ? "Remedial (pantau)" : "Remedial"]);
    x.push(["/master", ad ? "Data Master" : "Data Master (lihat)"]);
    x.push(["/settings", ad ? "Pengaturan Operasional & Profil Sekolah" : "Sesi & Profil Sekolah (lihat)"]);
    x.push(["/audit", ad ? "Audit Log & Keamanan" : "Keamanan Ujian"]);
    x.push(["/notifications", "Notifikasi"]);
    return x;
  }

  function route() { var h = (location.hash || "#/login").slice(1); return h || "/login"; }
  function unread() { return S.notifs.filter(function (n) { return !n.read; }).length; }

  function shell(inner, r) {
    var items = nav().map(function (i) {
      if (i[0] === "g") return '<div class="grp">' + i[1] + "</div>";
      var on = r === i[0] ? " on" : "";
      return '<a href="#' + i[0] + '" class="' + (i[2] ? "sub" : "") + on + '"' + (on ? ' aria-current="page"' : "") + ">" + i[1] + "</a>";
    }).join("");
    var drop = S.bell ? '<div class="drop">' + S.notifs.slice(0, 5).map(function (n) { return '<div class="it">' + (n.read ? "○ " : "<b>● </b>") + "<b>" + n.t + "</b><br><span class='meta'>" + n.d + "</span></div>"; }).join("") + '<div class="it"><a href="#/notifications" onclick="S_close()">Lihat semua</a></div></div>' : "";
    var off = S.online ? "" : '<div class="banner tone-caution" role="alert">⚠ Koneksi ke server terputus. Tindakan yang mengubah status ujian dinonaktifkan sementara sampai koneksi pulih. <button class="btn" onclick="A.set(\'online\',true)">Coba Lagi (simulasi)</button></div>';
    return demoBar() +
      '<header class="hdr"><button class="btn burger" aria-label="Menu" onclick="A.set(\'drawer\',!S_get().drawer)">☰</button><div class="brand" title="appName">' + esc(S.appName) + '</div><div class="school" title="schoolName">' + esc(S.schoolName) + "</div>" + B.session() +
      '<button class="bell" aria-label="Notifikasi" onclick="A.set(\'bell\',!S_get().bell)">🔔<i>' + unread() + '</i></button><button class="user" onclick="A.go(\'/account\')">☺ ' + (S.role === "admin" ? "Admin Contoh" : "Guru Contoh") + "</button></header>" + drop + off +
      '<div class="layout"><nav class="side' + (S.drawer ? " show" : "") + '" aria-label="Navigasi utama">' + items + '</nav><main class="main" id="main">' + inner + "</main></div>";
  }

  function demoBar() {
    function sel(k, opts) { return '<select aria-label="' + k + '" onchange="A.set(\'' + k + "',this.value==='true'?true:this.value==='false'?false:this.value)\">" + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(S[k]) === String(o[0]) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>"; }
    return '<div class="demo"><b>KONTROL DEMO — bukan bagian produk</b>' +
      "<label>Peran " + sel("role", [["admin", "Admin"], ["teacher", "Guru"]]) + "</label>" +
      "<label>State halaman " + sel("pstate", [["normal", "Normal"], ["loading", "Loading"], ["empty", "Kosong"], ["error", "Error"]]) + "</label>" +
      "<label>Koneksi " + sel("online", [["true", "Online"], ["false", "Offline"]]) + "</label>" +
      "<label>Sesi operasional " + sel("session", [["OPEN", "Aktif"], ["LOCKED_AUTO", "Terkunci Otomatis"], ["LOCKED_MANUAL", "Ditutup Manual"]]) + "</label>" +
      '<label>appName <input id="dAn" value="' + esc(S.appName) + '" oninput="S_get().appName=this.value;S_head()"></label>' +
      '<label>schoolName <input id="dSn" value="' + esc(S.schoolName) + '" oninput="S_get().schoolName=this.value;S_head()"></label>' +
      '<a href="#/states">Galeri state (W24)</a> <a href="#/login">Keluar (W01)</a> <a href="../index.html">Beranda prototipe</a></div>';
  }
  window.S_get = function () { return S; };
  window.S_close = function () { S.bell = false; };
  window.S_head = function () { var b = document.querySelector(".brand"), s = document.querySelector(".school"); if (b) b.textContent = S.appName; if (s) s.textContent = S.schoolName; };

  function render() {
    var r = route(), app = document.getElementById("app");
    var P = PAGES[r];
    if (!P) { r = "/dashboard"; P = PAGES[r]; }
    if (P.bare) { app.innerHTML = demoBar() + P.render(S, H); post(); return; }
    var body;
    if (P.roles && P.roles.indexOf(S.role) < 0) body = denied(P.deniedMsg);
    else if (S.pstate === "loading") body = head(P.wf, P.title) + skeleton();
    else if (S.pstate === "error") body = head(P.wf, P.title) + '<div class="center"><div style="font-size:32px">⚠</div><h2>Halaman belum bisa dimuat.</h2><p>Terjadi gangguan di server, bukan di datamu. (Simulasi error)</p><button class="btn primary" onclick="A.retry()">Coba Lagi</button></div>';
    else if (S.pstate === "empty" && P.empty) body = head(P.wf, P.title) + '<div class="center"><div style="font-size:32px">∅</div><h2>' + P.empty[0] + "</h2><p>" + P.empty[1] + "</p></div>";
    else body = P.render(S, H);
    app.innerHTML = shell(body, r);
    post();
  }
  function post() {
    if (!S.online) document.querySelectorAll("[data-online]").forEach(function (b) { b.disabled = true; b.title = "Menunggu koneksi"; });
    if (document.getElementById("rsum") && A.rSum) A.rSum();
    window.scrollTo(0, 0);
  }

  var H = { esc: esc, sample: sample, lockLabel: lockLabel, B: B, table: table, openNote: openNote, info: info, head: head, btn: btn, tabs: tabs, denied: denied, skeleton: skeleton, render: function () { render(); }, C: C };
  window.WebApp = {
    page: function (r, def) { PAGES[r] = def; },
    start: function () { window.addEventListener("hashchange", function () { S.pstate = "normal"; S.bell = false; render(); }); if (!location.hash) location.hash = "/login"; render(); }
  };
})();
