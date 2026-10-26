/*
 * Halaman Revisi Tahap 3 (pemisahan peran Admin vs Guru, alur berbasis kelas).
 * Mencakup: Dashboard (Admin & Guru), Ujian dan Soal (Guru), Pembuat Ujian (Guru),
 * Kontrol Akses Ujian (Admin), Pemantauan dan Hasil Ujian (Admin & Guru), Notifikasi.
 *
 * SEMUA DATA ADALAH DATA CONTOH di memori peramban. Tidak ada backend, tidak ada penyimpanan permanen,
 * dan pembatasan peran di sini hanya penjelasan antarmuka (penegakan nyata ada di backend, Tahap 4+).
 */
(function () {
  var P = WebApp.page, S = S_get(), H = WebApp.H;
  var CLASSES = ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"]; // kelompok kelas sesuai baseline (3A–6B)
  var TYPE_LABEL = { pg: "Pilihan ganda", es: "Esai", bs: "Benar/Salah", js: "Jawaban singkat" };

  function call(fn) {
    var a = [].slice.call(arguments, 1).map(function (x) { return typeof x === "string" ? "'" + x + "'" : x; }).join(",");
    return "A." + fn + "(" + a + ")";
  }
  function esc(s) { return H.esc(s); }
  function num(n) { return '<span class="num">' + n + "</span>"; }

  /* ---------- Data contoh ---------- */
  function mkQs(pg, es, tag) {
    var q = [], i;
    for (i = 0; i < pg; i++) q.push({ id: tag + "-q" + (i + 1), t: "pg", text: "Soal pilihan ganda contoh " + (i + 1), html: "", opts: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"], optIds: ["a", "b", "c", "d"].map(function (x) { return tag + "-q" + (i + 1) + "-" + x; }), optImgs: [], key: i % 4 });
    for (i = 0; i < es; i++) q.push({ id: tag + "-es" + (i + 1), t: "es", text: "Soal esai contoh " + (i + 1), html: "", guide: "" });
    return q;
  }
  S.teacherName = "Guru Contoh";
  S.exams = [
    { id: "e1", title: "Latihan Matematika Bab Pecahan", subject: "Matematika", by: "Guru Contoh", created: "20 Okt 2026", prep: "READY", qs: mkQs(20, 0, "e1"),
      acc: { "4A": { st: "OPEN", at: "Hari ini 07.30" }, "4B": { st: "NOT_OPEN" } } },
    { id: "e2", title: "Ulangan IPAS Siklus Air", subject: "IPAS", by: "Guru Contoh", created: "19 Okt 2026", prep: "READY", qs: mkQs(15, 3, "e2"),
      acc: { "5A": { st: "ACCESS_CLOSED", at: "Kemarin 15.30" }, "5B": { st: "COMPLETED", at: "Kemarin 15.30" } } },
    { id: "e3", title: "Evaluasi Bahasa Indonesia", subject: "Bahasa Indonesia", by: "Guru Contoh", created: "22 Okt 2026", prep: "READY", qs: mkQs(10, 0, "e3"),
      acc: { "3A": { st: "OPEN", at: "Hari ini 08.00" }, "3B": { st: "NOT_OPEN" } } },
    { id: "e4", title: "Kuis Perkalian (draf)", subject: "Matematika", by: "Guru Contoh", created: "23 Okt 2026", prep: "DRAFT", qs: mkQs(5, 1, "e4"),
      acc: { "3A": { st: "NOT_OPEN" }, "4A": { st: "NOT_OPEN" }, "4B": { st: "NOT_OPEN" } } }
  ];
  function inferSubject(e) {
    if (e && e.subject) return e.subject;
    var t = ((e && e.title) || "").toLowerCase();
    if (/matematika|perkalian|pecahan|hitung/.test(t)) return "Matematika";
    if (/bahasa indonesia|membaca|menulis/.test(t)) return "Bahasa Indonesia";
    if (/ipas|ipa|sains|alam|energi|siklus/.test(t)) return "IPAS";
    if (/ips|sosial|lingkungan/.test(t)) return "IPS";
    return "Mata Pelajaran Umum";
  }
  // Peserta contoh per "idUjian|kelas". Hanya kombinasi yang ada di sini yang punya data pengerjaan.
  var PART = {
    "e1|4A": [
      { n: "Siswa Contoh A", att: "IN_PROGRESS", ans: "12 / 20", sec: "1 indikasi pindah aplikasi (bukan bukti pasti)" },
      { n: "Siswa Contoh B", att: "SUBMITTED", ans: "20 / 20", prov: 85, fin: 85 },
      { n: "Siswa Contoh C", att: "NONE" },
      { n: "Siswa Contoh D", att: "SUBMITTED", ans: "20 / 20", prov: 60, fin: null },
      { n: "Siswa Contoh E", att: "NONE" }
    ],
    "e2|5A": [
      { n: "Siswa Contoh D", att: "SUBMITTED", ans: "18 / 18", rev: 2, baseProv: 60, prov: 60, fin: null, late: true },
      { n: "Siswa Contoh G", att: "SUBMITTED", ans: "18 / 18", rev: 2, baseProv: 55, prov: 55, fin: null, late: true },
      { n: "Siswa Contoh H", att: "SUBMITTED", ans: "18 / 18", rev: 0, baseProv: 75, prov: 90, fin: 90 },
      { n: "Siswa Contoh I", att: "IN_PROGRESS", ans: "9 / 18" },
      { n: "Siswa Contoh E", att: "NONE" }
    ],
    "e2|5B": [
      { n: "Siswa Contoh O", att: "SUBMITTED", ans: "18 / 18", prov: 88, fin: 88 },
      { n: "Siswa Contoh P", att: "SUBMITTED", ans: "18 / 18", prov: 82, fin: 82 },
      { n: "Siswa Contoh Q", att: "SUBMITTED", ans: "18 / 18", prov: 90, fin: 90 },
      { n: "Siswa Contoh R", att: "SUBMITTED", ans: "18 / 18", prov: 76, fin: 76 },
      { n: "Siswa Contoh S", att: "SUBMITTED", ans: "18 / 18", prov: 85, fin: 85 }
    ],
    "e3|3A": [
      { n: "Siswa Contoh F", att: "SUBMITTED", ans: "10 / 10", prov: 80, fin: 80 },
      { n: "Siswa Contoh K", att: "SUBMITTED", ans: "10 / 10", prov: 90, fin: 90 },
      { n: "Siswa Contoh L", att: "SUBMITTED", ans: "10 / 10", prov: 70, fin: 70 },
      { n: "Siswa Contoh M", att: "IN_PROGRESS", ans: "6 / 10" },
      { n: "Siswa Contoh N", att: "NONE" }
    ]
  };
  S.PART = PART;
  if (S.syncGradingToPart) S.syncGradingToPart();
  function exById(id) { var r = null; S.exams.forEach(function (e) { if (e.id === id) r = e; }); return r; }
  function examsFor(cls, readyOnly) { return S.exams.filter(function (e) { return e.acc[cls] && (!readyOnly || e.prep === "READY"); }); }
  function counts(e) { var o = { pg: 0, es: 0, bs: 0, js: 0 }; e.qs.forEach(function (q) { o[q.t]++; }); return o; }
  function countText(e) {
    var c = counts(e), p = [];
    if (c.pg) p.push(c.pg + " pilihan ganda"); if (c.es) p.push(c.es + " esai"); if (c.bs) p.push(c.bs + " benar/salah"); if (c.js) p.push(c.js + " jawaban singkat");
    return p.length ? p.join(" · ") : "Belum ada soal";
  }
  function hasReview(e) { return e.qs.some(function (q) { return q.t === "es" || q.t === "js"; }); }
  S.exams.forEach(function (e) { e.settings = e.settings || { shuffleQ: false, shuffleOpt: false }; });
  // Daftar peserta = data contoh awal (id sintetis stabil) + percobaan nyata dari simulasi layar siswa (Sim).
  function liveRow(a) {
    var e = exById(a.examId), subm = a.status === "SUBMITTED";
    var nrev = subm && e ? e.qs.filter(function (q) { return q.t === "es" || q.t === "js"; }).length : 0;
    function tm(iso) { if (!iso) return ""; var d = new Date(iso); return ("0" + d.getHours()).slice(-2) + "." + ("0" + d.getMinutes()).slice(-2); }
    return { id: a.id, n: a.name, att: a.status, ans: a.answered + " / " + a.total, prov: null, fin: null, rev: nrev || undefined, live: true, started: tm(a.startedAt), submittedAt: tm(a.submittedAt) };
  }
  function partOf(id, cls) {
    var seed = (PART[id + "|" + cls] || []).map(function (x, i) { var r = {}; Object.keys(x).forEach(function (k) { r[k] = x[k]; }); r.id = "contoh-" + id + "-" + cls + "-" + (i + 1); return r; });
    return seed.concat(Sim.attempts().filter(function (a) { return a.examId === id && a.cls === cls; }).map(liveRow));
  }
  function nm(x) { return esc(x.n) + '<div class="meta mono">' + x.id + (x.started ? " · mulai " + x.started : "") + (x.submittedAt ? " · kumpul " + x.submittedAt : "") + "</div>"; }
  function publish() { try { Sim.setExams(S.exams); } catch (e) {} }
  publish();
  window.addEventListener("storage", function (ev) {
    if (ev.key !== Sim.KEY) return;
    var r = (location.hash || "").replace(/^#/, ""); if (r === "/dashboard" || r === "/monitoring") H.render();
  });
  function pushNotif(roles, kind, t, d, to) {
    S.notifs.unshift({ id: "n" + Date.now() + Math.floor(Math.random() * 1000), roles: roles, kind: kind, read: false, t: t, d: d, time: "Baru saja (simulasi)", to: to });
  }
  function accRow(e, cls) { return e.acc[cls]; }
  function otherAccessText(e) {
    var ks = Object.keys(e.acc);
    if (e.prep === "DRAFT") return '<span class="meta">Belum bisa dibuka (masih draf)</span>';
    return '<div class="stack">' + ks.map(function (c) { return '<div class="row" style="gap:8px"><span class="mono cls-tag">' + c + "</span>" + H.B.access(e.acc[c].st) + "</div>"; }).join("") + "</div>";
  }

  /* =====================================================================
   * DASHBOARD
   * ===================================================================== */
  P("/dashboard", {
    wf: "W04/W05", title: "Dashboard",
    empty: ["Belum ada ujian.", "Ujian dibuat oleh Guru, lalu aksesnya diatur oleh Admin per kelas."],
    render: function (S, H) {
      return S.role === "admin" ? adminDash(S, H) : teacherDash(S, H);
    }
  });

  /* ---------- Bagian Dapat Diciutkan (Collapsible Sections — Dashboard Admin & Guru) ---------- */
  // Default tertutup (false) saat Dashboard pertama kali dimasuki; status dipertahankan selama interaksi di halaman.
  var accOpen = { todo: false, mine: false, adminTodo: false, adminOpen: false, adminNotOpen: false, adminClosed: false, adminDone: false };
  A.resetAcc = function () { accOpen = { todo: false, mine: false, adminTodo: false, adminOpen: false, adminNotOpen: false, adminClosed: false, adminDone: false }; };
  A.openAllAcc = function () { accOpen = { todo: true, mine: true, adminTodo: true, adminOpen: true, adminNotOpen: true, adminClosed: true, adminDone: true }; };
  A.accTog = function (k) {
    accOpen[k] = !accOpen[k];
    var b = document.getElementById("acch-" + k), p = document.getElementById("accb-" + k), s = b && b.querySelector(".acc-sum");
    if (!b || !p) return;
    b.setAttribute("aria-expanded", String(accOpen[k])); p.hidden = !accOpen[k]; if (s) s.hidden = accOpen[k];
  };
  function accSection(key, title, count, summary, body) {
    var open = !!accOpen[key];
    return '<section class="acc"><h2 style="margin:0"><button type="button" class="acc-h" id="acch-' + key + '" aria-expanded="' + open + '" aria-controls="accb-' + key + '" onclick="A.accTog(\'' + key + '\')">' +
      '<span class="acc-chev" aria-hidden="true">' + H.icon("chev") + '</span><span class="acc-t">' + title + '</span><span class="acc-n">' + count + '</span><span class="acc-sum"' + (open ? " hidden" : "") + ">" + summary + "</span></button></h2>" +
      '<div class="acc-b" id="accb-' + key + '" role="region" aria-labelledby="acch-' + key + '"' + (open ? "" : " hidden") + ">" + body + "</div></section>";
  }

  /* ---------- Anatomi Kartu Ujian per Kelas (4 Baris Seragam untuk Guru & Admin) ---------- */
  function cardTimeSub(e, r) {
    var d = esc(e.created || "");
    if (!r) return d;
    if (r.st === "OPEN") {
      var at = r.at ? r.at.replace(/^Hari ini/i, "hari ini") : "hari ini";
      return d + " · Dibuka " + esc(at);
    }
    if (r.st === "NOT_OPEN") return d + " · Siap dibuka untuk siswa";
    return d + (r.at ? " · " + esc(r.at) : "");
  }

  function progBoxHtml(c, e, r, isTeacher) {
    var p = partOf(e.id, c);
    if (!isTeacher && r.st === "NOT_OPEN" && p.length === 0) {
      return '<div class="cls-prog-box">' +
        '<div class="cls-prog-top"><span>Sudah disiapkan Guru · Belum ada siswa mengerjakan</span><b class="num">0%</b></div>' +
        '<div class="pbar" role="img" aria-label="0% siswa mengumpulkan"><i style="width:0%"></i></div>' +
        '<div class="cls-prog-bot">' +
          '<span class="cls-prog-stat"><span class="donut-dot done" aria-hidden="true"></span> Sudah mengumpulkan: <b class="num">0</b></span>' +
          '<span class="cls-prog-stat"><span class="donut-dot pend" aria-hidden="true"></span> Belum: <b class="num">0</b></span>' +
        "</div>" +
      "</div>";
    }
    var subm = p.filter(function (x) { return x.att === "SUBMITTED"; }).length;
    var total = p.length;
    var notSubm = Math.max(0, total - subm);
    var pct = total > 0 ? Math.round((subm / total) * 100) : 0;
    return '<div class="cls-prog-box">' +
      '<div class="cls-prog-top"><span><b class="num">' + subm + '</b> dari <b class="num">' + total + '</b> siswa mengumpulkan</span><b class="num">' + pct + "%</b></div>" +
      '<div class="pbar" role="img" aria-label="' + subm + " dari " + total + ' siswa mengumpulkan"><i style="width:' + pct + '%"></i></div>' +
      '<div class="cls-prog-bot">' +
        '<span class="cls-prog-stat"><span class="donut-dot done" aria-hidden="true"></span> Sudah mengumpulkan: <b class="num">' + subm + "</b></span>" +
        '<span class="cls-prog-stat"><span class="donut-dot pend" aria-hidden="true"></span> Belum: <b class="num">' + notSubm + "</b></span>" +
      "</div>" +
    "</div>";
  }

  function renderExamCard(c, e, isTeacher) {
    var r = e.acc[c];
    var p = partOf(e.id, c);
    var subj = inferSubject(e);
    var acts = "";
    if (isTeacher) {
      acts = '<div class="cls-exam-act">' +
        '<button type="button" class="btn primary" style="width:100%" onclick="' + call("monGo", c, e.id, "working") + '">Pantau ujian</button>' +
      "</div>";
    } else if (r.st === "OPEN") {
      acts = '<div class="cls-exam-act">' +
        '<button type="button" class="btn primary" style="flex:1" onclick="' + call("monGo", c, e.id, "working") + '">Pantau ujian</button>' +
        '<button type="button" class="btn ghost" style="flex:1" onclick="' + call("accGo", c) + '">Atur akses</button>' +
      "</div>";
    } else if (r.st === "NOT_OPEN") {
      acts = '<div class="cls-exam-act">' +
        '<button type="button" class="btn primary" style="width:100%" onclick="' + call("accGo", c) + '">Atur akses</button>' +
      "</div>";
    } else if (r.st === "ACCESS_CLOSED") {
      acts = '<div class="cls-exam-act">' +
        (p.length ? '<button type="button" class="btn" style="flex:1" onclick="' + call("monGo", c, e.id, "working") + '">Pantau</button>' : "") +
        '<button type="button" class="btn" style="flex:1" onclick="' + call("accGo", c) + '">Atur akses</button>' +
      "</div>";
    } else {
      acts = '<div class="cls-exam-act">' +
        (p.length ? '<button type="button" class="btn" style="flex:1" onclick="' + call("monGo", c, e.id, "results") + '">Lihat hasil</button>' : "") +
        '<button type="button" class="btn ghost" style="flex:1" onclick="' + call("accGo", c) + '">Atur akses</button>' +
      "</div>";
    }
    return '<div class="cls-card cls-exam">' +
      '<div class="cls-card-top"><span class="cls-tag-clean">Kelas ' + c + "</span>" + H.B.access(r.st) + "</div>" +
      '<div class="cls-card-title-block"><div class="cls-exam-t">' + esc(subj) + '</div><div class="cls-exam-sub">' + cardTimeSub(e, r) + "</div></div>" +
      progBoxHtml(c, e, r, isTeacher) +
      acts +
    "</div>";
  }

  function adminAccGroup(key, title, states, sumText, emptyMsg, S, H) {
    var byCls = {}, total = 0;
    S.exams.forEach(function (e) {
      if (e.prep !== "READY") return;
      Object.keys(e.acc).forEach(function (c) {
        if (states.indexOf(e.acc[c].st) < 0) return;
        total++;
        (byCls[c] = byCls[c] || []).push(e);
      });
    });
    var activeCls = CLASSES.filter(function (c) { return byCls[c] && byCls[c].length; });
    var body = !activeCls.length
      ? '<div class="todo-empty">' + emptyMsg + "</div>"
      : '<div class="cls-grid">' + activeCls.map(function (c) {
          return byCls[c].map(function (e) {
            return renderExamCard(c, e, false);
          }).join("");
        }).join("") + "</div>";
    var sum = total ? total + " sesi kelas · " + sumText : "Tidak ada ujian pada status ini";
    return accSection(key, title, total, sum, body);
  }

  function adminDash(S, H) {
    var pend = S.exceptions.filter(function (x) { return x.st === "PENDING"; }).length;
    var readyNotOpen = 0, firstCls = null;
    S.exams.forEach(function (e) { if (e.prep === "READY") Object.keys(e.acc).forEach(function (c) { if (e.acc[c].st === "NOT_OPEN") { readyNotOpen++; firstCls = firstCls || c; } }); });
    var items = [];
    if (readyNotOpen) items.push(["lockOpen", num(readyNotOpen) + " ujian sudah disiapkan Guru dan menunggu dibuka aksesnya", "A.go('/exams/access')", "Atur akses"]);
    if (pend) items.push(["clock", num(pend) + " pengajuan pengecualian jawaban terlambat menunggu keputusanmu", "A.go('/exceptions')", "Tinjau"]);
    items.push(["shieldAlert", "1 indikasi keamanan ujian tercatat (indikasi perpindahan aplikasi, bukan bukti pasti kecurangan)", "A.go('/audit')", "Lihat catatan"]);
    var sumAdmin = items.length ? items.length + " butir operasional menunggu tindak lanjut" : "Tidak ada tindakan yang menunggu";
    var bodyAdmin = items.length
      ? items.map(function (r) {
          return '<div class="todo"><span class="todo-ic" aria-hidden="true">' + H.icon(r[0]) + '</span><span>' + r[1] + '</span><button type="button" class="btn ghost" onclick="' + r[2] + '">' + r[3] + "</button></div>";
        }).join("")
      : '<div class="todo-empty">Tidak ada tindakan operasional yang menunggu.</div>';
    return H.head("W04", "Dashboard", "Ringkasan operasional ujian sekolah " + H.sample(), H.btn("Kontrol Akses Ujian", "primary", "A.go('/exams/access')")) +
      '<div class="ses-card"><div class="ses-info">' + H.B.session() + '<span class="meta">Berlaku untuk seluruh kelas · tidak memutus siswa yang sedang mengerjakan</span></div><div class="act-group"><button type="button" class="btn ghost" onclick="A.go(\'/settings\')">Pengaturan sesi</button></div></div>' +
      accSection("adminTodo", "Perlu tindakan", items.length, sumAdmin, bodyAdmin) +
      adminAccGroup("adminOpen", "Ujian yang sedang dibuka", ["OPEN"], "sedang berlangsung di kelas", "Belum ada ujian yang sedang dibuka saat ini.", S, H) +
      adminAccGroup("adminNotOpen", "Ujian yang belum dibuka", ["NOT_OPEN"], "siap dibuka aksesnya oleh Admin", "Tidak ada ujian siap yang menunggu dibuka.", S, H) +
      adminAccGroup("adminClosed", "Akses ditutup", ["ACCESS_CLOSED"], "akses ditutup sementara", "Tidak ada ujian berstatus akses ditutup.", S, H) +
      adminAccGroup("adminDone", "Ujian selesai", ["COMPLETED"], "pelaksanaan telah selesai", "Belum ada ujian yang ditandai selesai.", S, H);
  }
  A.monGo = function (c, id, tab) { S.mon.cls = c; S.mon.exam = id; S.mon.tab = tab || "working"; A.go("/monitoring"); };

  function todoItems() {
    var items = [], sumRev = 0;
    S.exams.forEach(function (e) {
      if (e.prep !== "READY" || e.by !== S.teacherName) return;
      Object.keys(e.acc).forEach(function (c) {
        var p = partOf(e.id, c), rv = 0, sub = 0, sec = 0;
        p.forEach(function (x) { if (x.rev) rv += (+x.rev || 1); if (x.live && x.att === "SUBMITTED") sub++; if (x.sec) sec++; });
        var t = esc(e.title) + " · Kelas " + c;
        if (rv) { sumRev += rv; items.push({ ic: "fileSearch", kind: "review", text: num(rv) + " jawaban esai/isian menunggu penilaian · " + t, act: "Periksa", go: call("monGo", c, e.id, "review") }); }
        if (sub) items.push({ ic: "send", kind: "sub", text: num(sub) + " pengumpulan dari layar siswa simulasi · " + t, act: "Lihat", go: call("monGo", c, e.id, "submitted") });
        if (sec) items.push({ ic: "shieldAlert", kind: "sec", text: num(sec) + " indikasi perpindahan aplikasi (bukan bukti pasti kecurangan) · " + t, act: "Periksa", go: call("monGo", c, e.id, "working") });
      });
    });
    var late = S.exceptions.filter(function (x) { return x.st === "LATE_NEEDS_EXCEPTION"; }).length;
    if (late) items.push({ ic: "clock", kind: "late", text: num(late) + " jawaban terlambat perlu diajukan pengecualiannya ke Admin", act: "Ajukan", go: "A.go('/exceptions')" });
    var acc = H.myNotifs().filter(function (n) { return !n.read && n.kind === "Akses ujian"; }).length;
    if (acc) items.push({ ic: "lockOpen", kind: "acc", text: num(acc) + " perubahan akses ujian oleh Admin belum dibaca", act: "Buka", go: "A.go('/notifications')" });
    items.sumRev = sumRev; return items;
  }
  function todoHtml(items) {
    if (!items.length) return '<div class="todo-empty">Tidak ada pekerjaan yang menunggu. Pengumpulan baru dari layar siswa simulasi akan muncul di sini.</div>';
    return items.map(function (r) {
      return '<div class="todo"><span class="todo-ic" aria-hidden="true">' + H.icon(r.ic) + "</span><span>" + r.text + '</span><button type="button" class="btn ghost" onclick="' + r.go + '">' + r.act + "</button></div>";
    }).join("") + '<p class="todo-note" style="margin:8px 0 0">Permintaan remedial dari siswa belum disimulasikan (layar siswa belum punya alur permintaan). Izin remedial diberikan Guru di menu Hasil dan Penilaian.</p>';
  }

  /* ---------- Kartu Ujian Aktif per Kelas & Mata Pelajaran untuk "Ujian saya" di Dashboard Guru ---------- */
  function groupedExams(mine) {
    var activeGroups = {};
    mine.forEach(function (e) {
      if (e.prep !== "READY") return;
      Object.keys(e.acc || {}).forEach(function (c) {
        if (e.acc[c] && e.acc[c].st === "OPEN") {
          (activeGroups[c] = activeGroups[c] || []).push(e);
        }
      });
    });
    var activeClasses = CLASSES.filter(function (c) { return activeGroups[c] && activeGroups[c].length; });
    if (!activeClasses.length) {
      return '<div class="center"><h3>Tidak ada ujian yang sedang berlangsung saat ini.</h3><p>Draf dan ujian mendatang dikelola melalui halaman <a href="#/exams">Ujian dan Soal</a>.</p></div>';
    }
    var cards = activeClasses.map(function (c) {
      return activeGroups[c].map(function (e) {
        return renderExamCard(c, e, true);
      }).join("");
    }).join("");
    return '<div class="cls-grid">' + cards + "</div>" +
      '<p class="meta" style="margin:10px 0 0">Hanya menampilkan ujian yang sedang berlangsung (Sedang dibuka). Draf dan ujian mendatang dikelola di halaman <a href="#/exams">Ujian dan Soal</a>. Angka pengerjaan di atas adalah data contoh di memori peramban.</p>';
  }

  /* ---------- Tabel Ringkas & Filter untuk Halaman "Ujian dan Soal" (/exams, W09) ---------- */
  var exF = { q: "", cls: "Semua", st: "Semua" };
  A.exFilter = function (k, v) { exF[k] = v; H.render(); };
  window.exf_reset = function () { exF = { q: "", cls: "Semua", st: "Semua" }; H.render(); };

  function examsTable(mine) {
    if (!mine.length) return '<div class="center"><h3>Belum ada ujian.</h3><p>Mulai dengan Buat Ujian Baru.</p></div>';
    var filtered = mine.filter(function (e) {
      if (exF.q && e.title.toLowerCase().indexOf(exF.q.toLowerCase()) < 0 && inferSubject(e).toLowerCase().indexOf(exF.q.toLowerCase()) < 0) return false;
      var ks = Object.keys(e.acc || {});
      if (exF.cls !== "Semua" && ks.indexOf(exF.cls) < 0) return false;
      if (exF.st === "DRAFT" && e.prep !== "DRAFT") return false;
      if (exF.st === "OPEN" && !(e.prep === "READY" && ks.some(function (c) { return e.acc[c].st === "OPEN"; }))) return false;
      if (exF.st === "NOT_OPEN" && !(e.prep === "READY" && ks.some(function (c) { return e.acc[c].st === "NOT_OPEN"; }))) return false;
      if (exF.st === "CLOSED" && !(e.prep === "READY" && ks.some(function (c) { return e.acc[c].st === "ACCESS_CLOSED" || e.acc[c].st === "COMPLETED"; }))) return false;
      return true;
    });
    if (!filtered.length) {
      return '<div class="center"><h3>Tidak ada ujian yang cocok dengan filter.</h3><p>Coba kata kunci atau filter status lain.</p><div style="margin-top:10px"><button type="button" class="btn" onclick="exf_reset()">Reset filter</button></div></div>';
    }
    var sorted = filtered.slice().sort(function (a, b) {
      var ka = Object.keys(a.acc).length ? 0 : 1, kb = Object.keys(b.acc).length ? 0 : 1;
      return ka - kb;
    });
    return H.table(["Ujian", "Mata Pelajaran", "Tanggal", "Kesiapan", "Kelas & Akses", "Aksi"], sorted.map(function (e) {
      var ks = Object.keys(e.acc);
      var prepCol = H.B.prep(e.prep);
      var accCol = e.prep === "DRAFT"
        ? '<div class="stack"><span class="meta">Belum bisa dibuka</span>' + (ks.length ? '<span class="meta">Target: ' + ks.map(function (c) { return "Kelas " + c; }).join(", ") + "</span>" : "") + "</div>"
        : (ks.length
            ? '<div class="stack">' + ks.map(function (c) { return '<div class="cls-acc-row"><span class="mono cls-tag">Kelas ' + c + "</span>" + H.B.access(e.acc[c].st) + "</div>"; }).join("") + "</div>"
            : '<span class="meta">Pilih kelas sasaran</span>');
      var actCol = '<div class="td-acts">' + (e.prep === "DRAFT"
        ? '<button type="button" class="btn ghost" onclick="' + call("exEdit", e.id) + '">Lanjutkan</button><button type="button" class="btn ghost" onclick="' + call("exPreview", e.id) + '">Pratinjau</button>'
        : (ks.length ? '<button type="button" class="btn ghost" onclick="' + call("monGo", ks[0], e.id, "working") + '">Pantau</button>' : "") + '<button type="button" class="btn ghost" onclick="' + call("exEdit", e.id) + '">Kelola soal</button><button type="button" class="btn ghost" onclick="' + call("exPreview", e.id) + '">Pratinjau</button>') + "</div>";
      return ["<b>" + esc(e.title) + "</b>", esc(inferSubject(e)), '<span class="meta">' + esc(e.created) + "</span>", prepCol, accCol, actCol];
    }));
  }

  function teacherDash(S, H) {
    var mine = S.exams.filter(function (e) { return e.by === S.teacherName; });
    var items = todoItems(), nRead = H.myNotifs().filter(function (n) { return !n.read; }).length;
    var activeCount = 0;
    mine.forEach(function (e) {
      if (e.prep !== "READY") return;
      Object.keys(e.acc || {}).forEach(function (c) { if (e.acc[c] && e.acc[c].st === "OPEN") activeCount++; });
    });
    var sumTodo = items.length ? items.length + " jenis pekerjaan" + (items.sumRev ? " · " + items.sumRev + " jawaban menunggu penilaian" : "") : "Tidak ada yang menunggu";
    var sumMine = activeCount + " sesi ujian sedang berlangsung · dikelompokkan per kelas dan mata pelajaran";
    return H.head("W05", "Dashboard", "Ringkasan pekerjaan Guru " + H.sample(), H.btn(H.icon("plus") + " Buat Ujian Baru", "primary", "A.exNew()", true)) +
      accSection("todo", "Perlu ditindaklanjuti", items.length, sumTodo, todoHtml(items)) +
      accSection("mine", "Ujian saya", activeCount, sumMine, groupedExams(mine)) +
      '<p class="meta" style="margin-top:8px">Guru dapat menyiapkan atau mengedit ujian dan memeriksa jawaban kapan saja. Pembukaan akses ujian bagi siswa diatur oleh Admin. ' + (nRead ? nRead + " notifikasi belum dibaca." : "") + "</p>";
  }
  A.accGo = function (c) { S.acc.cls = c; S.acc.sel = {}; A.go("/exams/access"); };

  /* =====================================================================
    * UJIAN DAN SOAL (GURU)
    * ===================================================================== */
  P("/exams", {
    wf: "W09", title: "Ujian dan Soal", roles: ["teacher"], deniedMsg: "Ujian dan soal dibuat oleh akun Guru. Akun Admin mengatur akses ujian di menu Kontrol Akses Ujian.",
    empty: ["Belum ada ujian.", "Mulai dengan Buat Ujian Baru. Menyimpan ujian tidak membuka akses siswa."],
    render: function (S, H) {
      var mine = S.exams.filter(function (e) { return e.by === S.teacherName; });
      var stOpts = [["Semua", "Semua status"], ["OPEN", "Sedang dibuka"], ["NOT_OPEN", "Belum dibuka"], ["DRAFT", "Draf"], ["CLOSED", "Ditutup / Selesai"]];
      var clsOpts = [["Semua", "Semua kelas"]].concat(CLASSES.map(function (c) { return [c, "Kelas " + c]; }));
      return H.head("W09", "Ujian dan Soal", "Kelola draf, ujian mendatang, ujian aktif, dan soal pada satu tempat " + H.sample(),
        H.btn("Bank Soal", "", "A.go('/questions')") + H.btn(H.icon("plus") + " Buat Ujian Baru", "primary", "A.exNew()", true)) +
        '<div class="filters">' +
        '<input type="text" class="f-search" placeholder="Cari judul ujian atau mata pelajaran…" aria-label="Cari ujian" value="' + esc(exF.q) + '" oninput="A.exFilter(\'q\',this.value)">' +
        '<select aria-label="Filter kelas" onchange="A.exFilter(\'cls\',this.value)">' + clsOpts.map(function (o) { return '<option value="' + o[0] + '"' + (exF.cls === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>" +
        '<select aria-label="Filter status ujian" onchange="A.exFilter(\'st\',this.value)">' + stOpts.map(function (o) { return '<option value="' + o[0] + '"' + (exF.st === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>" +
        "</div>" +
        H.info("neutral", "Menyimpan draf atau menandai ujian <b>siap digunakan</b> tidak membuka akses siswa. Admin yang membuka akses per kelas.") +
        examsTable(mine) +
        '<div class="count">' + num(mine.length) + " ujian terdaftar (contoh)</div>";
    }
  });
  /* ---------- Pembuat ujian ---------- */
  function blankDraft() { return { id: null, title: "", classes: [], qs: [], settings: { shuffleQ: false, shuffleOpt: false } }; }
  function newQ(t) {
    var id = Sim.uid("q"), base = { id: id, t: t, text: "", html: "" };
    if (t === "pg") { base.opts = ["", "", "", ""]; base.optIds = [Sim.uid("o"), Sim.uid("o"), Sim.uid("o"), Sim.uid("o")]; base.optImgs = []; base.key = null; }
    else if (t === "bs") base.key = null;
    else if (t === "js") base.ans = "";
    else base.guide = "";
    return base;
  }
  A.exNew = function () { S.draft = blankDraft(); A.go("/exams/new"); };
  A.exEdit = function (id) {
    var e = exById(id); if (!e) return;
    S.draft = { id: e.id, title: e.title, classes: Object.keys(e.acc), qs: JSON.parse(JSON.stringify(e.qs)), settings: { shuffleQ: !!(e.settings && e.settings.shuffleQ), shuffleOpt: !!(e.settings && e.settings.shuffleOpt) } };
    A.go("/exams/new");
  };
  A.dSet = function (f, v) { S.draft[f] = v; };
  A.dSettings = function (k, v) { S.draft.settings[k] = !!v; };
  A.dCls = function (c, on) { var a = S.draft.classes, i = a.indexOf(c); if (on && i < 0) a.push(c); if (!on && i >= 0) a.splice(i, 1); };
  // Dipanggil editor rich-text pada setiap perubahan; menyimpan HTML tersanitasi + teks polos ke model soal.
  A.dRich = function (i, ed) { var q = S.draft && S.draft.qs[i]; if (!q) return; q.html = Rich.sanitize(ed.innerHTML); q.text = Rich.text(q.html); liveSummary(); };
  A.dQ = function (i, f, v) { S.draft.qs[i][f] = v; liveSummary(); };
  A.dOpt = function (i, j, v) { S.draft.qs[i].opts[j] = v; };
  A.dKey = function (i, k) { S.draft.qs[i].key = k; };
  A.dType = function (i, t) { var o = S.draft.qs[i], n = newQ(t); n.id = o.id; n.text = o.text; n.html = o.html; S.draft.qs[i] = n; H.render(); };
  A.dAdd = function (t) {
    S.draft.qs.push(newQ(t)); var n = S.draft.qs.length; H.render();
    A.toast("Soal ke-" + n + " (" + TYPE_LABEL[t] + ") ditambahkan.");
    setTimeout(function () { var c = document.querySelectorAll(".qcard"); if (c.length) { var l = c[c.length - 1]; l.scrollIntoView({ block: "center" }); var ed = l.querySelector(".rt-ed"); if (ed) ed.focus(); } }, 0);
  };
  A.dMove = function (i, d) {
    var a = S.draft.qs, j = i + d; if (j < 0 || j >= a.length) return;
    var t = a[i]; a[i] = a[j]; a[j] = t; H.render(); A.toast("Soal dipindahkan ke urutan " + (j + 1) + ".");
  };
  A.dDelAsk = function (i) {
    var q = S.draft.qs[i];
    if (!q.text.trim() && !/<img/.test(q.html || "")) { A.dDel(i); return; }
    A.modal("Hapus soal " + (i + 1) + "?", "<p style='margin:0'>Soal yang sudah diisi akan dihapus dari draf ini. Soal lain tidak berubah.</p>",
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="' + call("dDel", i) + '">Hapus soal</button>');
  };
  A.dDel = function (i) { S.draft.qs.splice(i, 1); A.close(); H.render(); A.toast("Soal dihapus dari draf. Sisa " + S.draft.qs.length + " soal."); };
  A.dAddOpt = function (i) { var q = S.draft.qs[i]; if (q.opts.length < 5) { q.opts.push(""); q.optIds.push(Sim.uid("o")); H.render(); } };
  A.dDelOpt = function (i, j) {
    var q = S.draft.qs[i]; if (q.opts.length <= 2) return;
    q.opts.splice(j, 1); q.optIds.splice(j, 1); if (q.optImgs) q.optImgs.splice(j, 1);
    if (q.key === j) q.key = null; else if (q.key !== null && q.key > j) q.key--;
    H.render();
  };
  A.dOptImg = function (i, j) {
    Rich.pickImage(function (u) {
      if (!/^data:image\/(png|jpeg|gif|webp);base64,/.test(u)) { A.toast("Format gambar tidak didukung."); return; }
      var q = S.draft.qs[i]; q.optImgs = q.optImgs || []; q.optImgs[j] = u; H.render(); A.toast("Gambar ditambahkan pada pilihan.");
    });
  };
  A.dOptImgDel = function (i, j) { var q = S.draft.qs[i]; if (q.optImgs) q.optImgs[j] = null; H.render(); A.toast("Gambar pilihan dihapus."); };
  function liveSummary() { var el = document.getElementById("qsum"); if (el) el.textContent = countText({ qs: S.draft.qs }); }

  function qCard(q, i, total) {
    var L = "ABCDE", body = "";
    if (q.t === "pg") {
      body = '<div class="f-label">Pilihan jawaban <span class="meta">(pilih satu sebagai kunci jawaban; kunci tidak tampil di pratinjau siswa)</span></div>' +
        q.opts.map(function (o, j) {
          var img = q.optImgs && q.optImgs[j];
          return '<div class="row opt-row"><input type="radio" name="key' + i + '" ' + (q.key === j ? "checked" : "") + ' aria-label="Jadikan pilihan ' + L[j] + ' sebagai kunci" onchange="' + call("dKey", i, j) + '">' +
            '<b class="mono opt-l">' + L[j] + '</b><input type="text" style="flex:1;min-width:140px" aria-label="Teks pilihan ' + L[j] + ' soal ' + (i + 1) + '" value="' + esc(o) + '" placeholder="Teks pilihan ' + L[j] + '" oninput="A.dOpt(' + i + ',' + j + ',this.value)">' +
            (img ? '<img class="opt-img" src="' + img + '" alt="Gambar pilihan ' + L[j] + '"><button type="button" class="btn ghost" aria-label="Hapus gambar pilihan ' + L[j] + ' soal ' + (i + 1) + '" onclick="' + call("dOptImgDel", i, j) + '">Hapus gambar</button>'
              : '<button type="button" class="btn ghost opt-img-btn" aria-label="Tambahkan gambar pada pilihan ' + L[j] + ' soal ' + (i + 1) + '" title="Tambahkan gambar" onclick="' + call("dOptImg", i, j) + '">' + H.icon("image") + '<span class="opt-img-lbl">Tambahkan gambar</span></button>') +
            (q.opts.length > 2 ? '<button type="button" class="btn ghost" aria-label="Hapus pilihan ' + L[j] + '" title="Hapus pilihan" onclick="' + call("dDelOpt", i, j) + '">' + H.icon("trash") + "</button>" : "") + "</div>";
        }).join("") +
        (q.opts.length < 5 ? '<button type="button" class="btn ghost" onclick="' + call("dAddOpt", i) + '">' + H.icon("plus") + " Tambah pilihan</button>" : "");
    } else if (q.t === "bs") {
      body = '<div class="f-label">Kunci jawaban</div><div class="row" style="gap:18px">' + [["T", "Benar"], ["F", "Salah"]].map(function (x) {
        return '<label class="inl"><input type="radio" name="bs' + i + '" ' + (q.key === x[0] ? "checked" : "") + " onchange=\"A.dQ(" + i + ",'key','" + x[0] + "')\"> " + x[1] + "</label>";
      }).join("") + "</div>";
    } else if (q.t === "js") {
      body = '<div class="f-label">Jawaban singkat yang diterima</div><input type="text" style="width:min(420px,100%)" aria-label="Jawaban singkat soal ' + (i + 1) + '" value="' + esc(q.ans || "") + '" oninput="A.dQ(' + i + ",'ans',this.value)\">" +
        '<p class="meta" style="margin:6px 0 0">Jawaban yang tidak pasti cocok akan ditandai Perlu diperiksa untuk Guru (aturan toleransi ketikan masih terbuka, OQ-15).</p>';
    } else {
      body = '<div class="f-label">Pedoman penilaian <span class="meta">(opsional, hanya terlihat Guru)</span></div><textarea rows="2" aria-label="Pedoman esai soal ' + (i + 1) + '" oninput="A.dQ(' + i + ",'guide',this.value)\">" + esc(q.guide || "") + "</textarea>" +
        '<p class="meta" style="margin:6px 0 0">Esai diperiksa manual oleh Guru. Prototipe ini tidak menilai esai secara otomatis.</p>';
    }
    var typeSel = '<select aria-label="Tipe soal ' + (i + 1) + '" onchange="A.dType(' + i + ',this.value)">' +
      Object.keys(TYPE_LABEL).map(function (k) { return '<option value="' + k + '"' + (k === q.t ? " selected" : "") + ">" + TYPE_LABEL[k] + "</option>"; }).join("") + "</select>";
    var ctl = '<span class="q-ctl right"><button type="button" class="btn ghost" aria-label="Pindahkan soal ' + (i + 1) + ' ke atas" ' + (i === 0 ? "disabled" : "") + ' onclick="' + call("dMove", i, -1) + '">↑</button>' +
      '<button type="button" class="btn ghost" aria-label="Pindahkan soal ' + (i + 1) + ' ke bawah" ' + (i === total - 1 ? "disabled" : "") + ' onclick="' + call("dMove", i, 1) + '">↓</button>' +
      '<button type="button" class="btn ghost" aria-label="Hapus soal ' + (i + 1) + '" onclick="' + call("dDelAsk", i) + '">' + H.icon("trash") + " Hapus</button></span>";
    return '<div class="panel qcard"><div class="row" style="margin-bottom:8px"><span class="stepno" aria-label="Urutan ' + (i + 1) + '">' + (i + 1) + "</span>" + typeSel + ctl + "</div>" +
      '<label class="f" style="margin-top:0" for="qt' + i + '">Pertanyaan <span class="meta">(pilih kata atau frasa lalu atur format, ukuran, atau sisipkan gambar)</span></label>' +
      Rich.editor({ id: "qt" + i, label: "Pertanyaan soal " + (i + 1), qi: i, html: q.html || esc(q.text || ""), placeholder: "Tulis pertanyaan dengan kalimat yang jelas untuk siswa SD" }) + body + "</div>";
  }
  P("/exams/new", {
    wf: "W10", title: "Ujian Baru", roles: ["teacher"], deniedMsg: "Pembuatan ujian dan soal dilakukan di akun Guru. Akun Admin mengatur akses ujian.",
    render: function (S, H) {
      if (!S.draft) S.draft = blankDraft();
      var d = S.draft; d.settings = d.settings || { shuffleQ: false, shuffleOpt: false };
      return H.head("W10", d.id ? "Lanjutkan Draf Ujian" : "Buat Ujian Baru", "Isi judul, tambahkan soal satu per satu, lalu simpan draf atau tandai siap digunakan " + H.sample(), H.btn("← Kembali", "", "A.go('/exams')")) +
        '<div class="panel"><label class="f" style="margin-top:0" for="exTitle">Judul ujian</label>' +
        '<input id="exTitle" type="text" style="width:100%" placeholder="Mis. Latihan Matematika Bab Pecahan" value="' + esc(d.title) + '" oninput="A.dSet(\'title\',this.value)">' +
        '<p class="meta" style="margin:6px 0 0">Judul ini menjadi nama ujian yang terlihat oleh Guru, Admin, dan siswa.</p>' +
        '<div class="f-label" style="margin-top:14px">Kelas sasaran</div><div class="row" style="gap:6px 14px" role="group" aria-label="Kelas sasaran">' +
        CLASSES.map(function (c) { return '<label class="inl"><input type="checkbox" ' + (d.classes.indexOf(c) >= 0 ? "checked" : "") + " onchange=\"A.dCls('" + c + "',this.checked)\"> " + c + "</label>"; }).join("") + "</div>" +
        '<p class="meta" style="margin:6px 0 0">Wajib dipilih sebelum ditandai siap digunakan agar Admin dapat menemukan ujian ini pada kelas yang tepat.</p>' +
        '<div class="f-label" style="margin-top:14px">Pengaturan ujian</div><div class="opts-set">' +
        '<label class="inl"><input type="checkbox" id="setSQ" ' + (d.settings.shuffleQ ? "checked" : "") + ' onchange="A.dSettings(\'shuffleQ\',this.checked)"> <span>Acak urutan soal<span class="meta">Setiap percobaan siswa mendapat urutan acak yang tetap selama percobaan itu. Urutan asli susunanmu tidak berubah.</span></span></label>' +
        '<label class="inl"><input type="checkbox" id="setSO" ' + (d.settings.shuffleOpt ? "checked" : "") + ' onchange="A.dSettings(\'shuffleOpt\',this.checked)"> <span>Acak urutan pilihan jawaban<span class="meta">Berlaku untuk soal pilihan ganda. Jawaban siswa tetap dipetakan ke pilihan aslinya.</span></span></label></div></div>' +
        '<div class="row" style="margin:18px 0 8px"><h2 style="margin:0">Soal</h2><span class="meta" id="qsum">' + countText(d) + "</span></div>" +
        (d.qs.length ? '<div id="qlist">' + d.qs.map(function (q, i) { return qCard(q, i, d.qs.length); }).join("") + "</div>" : '<div class="center" style="padding:28px 16px"><h3>Belum ada soal.</h3><p>Tambahkan soal pertama. Jumlah dan campuran soal bebas, tidak perlu ditentukan di awal.</p></div>') +
        '<div class="row" style="margin:10px 0 4px"><span class="meta">Tambah soal:</span>' +
        ["pg", "es", "bs", "js"].map(function (t) { return '<button class="btn" onclick="A.dAdd(\'' + t + '\')">' + H.icon("plus") + " " + TYPE_LABEL[t] + "</button>"; }).join("") + "</div>" +
        '<div class="err" id="exErr" role="alert"></div>' +
        '<div class="row sticky-act"><button class="btn" onclick="A.go(\'/exams\')">Batal</button><span class="right row"><button class="btn" onclick="A.exDraft()" data-online>Simpan draf</button>' +
        '<button class="btn" onclick="A.exPreview()">' + H.icon("eye") + ' Pratinjau</button><button class="btn primary" onclick="A.exPublish()" data-online>Tandai siap digunakan</button></span></div>' +
        '<p class="meta" style="margin-top:8px">Kunci jawaban tetap di server dan tidak dikirim ke aplikasi siswa. Prototipe ini hanya menyimpan data di memori peramban.</p>';
    }
  });
  function problems(d, forPublish) {
    var m = [];
    if (!d.title.trim()) m.push("Isi judul ujian.");
    if (forPublish) {
      if (!d.classes.length) m.push("Pilih minimal satu kelas sasaran.");
      if (!d.qs.length) m.push("Tambahkan minimal satu soal.");
      d.qs.forEach(function (q, i) {
        var n = "Soal " + (i + 1) + ": ";
        if (!q.text.trim() && !/<img/.test(q.html || "")) m.push(n + "pertanyaan belum diisi.");
        if (q.t === "pg") {
          var filled = q.opts.filter(function (o) { return o.trim(); }).length;
          if (filled < 2) m.push(n + "isi minimal dua pilihan jawaban.");
          if (q.key === null || !q.opts[q.key] || !q.opts[q.key].trim()) m.push(n + "tentukan kunci jawaban yang pilihannya terisi.");
        }
        if (q.t === "bs" && !q.key) m.push(n + "tentukan kunci Benar atau Salah.");
        if (q.t === "js" && !(q.ans || "").trim()) m.push(n + "isi jawaban singkat yang diterima.");
      });
    }
    return m;
  }
  function showErr(list) {
    var e = document.getElementById("exErr");
    if (e) e.innerHTML = list.length ? list.map(function (x) { return "• " + esc(x); }).join("<br>") : "";
  }
  function store(prep) {
    var d = S.draft, e = d.id ? exById(d.id) : null;
    var acc = {};
    d.classes.forEach(function (c) { acc[c] = (e && e.acc[c]) || { st: "NOT_OPEN" }; });
    if (!e) {
      e = { id: "e" + Date.now(), by: S.teacherName, created: "Hari ini" };
      S.exams.unshift(e);
    }
    e.title = d.title.trim(); e.subject = e.subject || inferSubject(e); e.prep = prep; e.custom = true; e.qs = JSON.parse(JSON.stringify(d.qs)); e.acc = acc;
    e.settings = { shuffleQ: !!(d.settings && d.settings.shuffleQ), shuffleOpt: !!(d.settings && d.settings.shuffleOpt) }; publish();
    d.id = e.id;
    return e;
  }
  A.exDraft = function () {
    var m = problems(S.draft, false); showErr(m); if (m.length) return;
    store("DRAFT"); A.toast("SIMULASI: draf tersimpan di memori. Akses siswa tetap tertutup."); A.go("/exams");
  };
  A.exPublish = function () {
    var m = problems(S.draft, true); showErr(m); if (m.length) return;
    var d = S.draft;
    A.modal("Tandai ujian siap digunakan?",
      "<p style='margin:0 0 8px'><b>" + esc(d.title.trim()) + "</b> (" + countText(d) + ") akan muncul di daftar Admin untuk kelas: <b>" + d.classes.join(", ") + "</b>.</p>" +
      "<p style='margin:0'>Tindakan ini <b>tidak membuka akses siswa</b>. Admin yang membuka akses per kelas.</p>",
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.exPublishGo()">Tandai siap digunakan</button>');
  };
  A.exPublishGo = function () {
    var e = store("READY");
    pushNotif(["admin"], "Akses ujian", "Ujian baru siap dibuka", e.title + " · Kelas " + Object.keys(e.acc).join(", ") + " · disiapkan " + e.by, "/exams/access");
    S.draft = null; A.close();
    A.toast("SIMULASI: ujian ditandai siap digunakan. Status akses semua kelas: Belum dibuka."); A.go("/exams");
  };
  A.exPreview = function (id) {
    var d = id ? exById(id) : S.draft, L = "ABCDE";
    if (!d || !d.qs.length) { A.modal("Pratinjau", "<p style='margin:0'>Belum ada soal untuk dipratinjau.</p>"); return; }
    var title = d.title && d.title.trim() ? d.title : "(tanpa judul)", st = d.settings || {};
    var arr = Sim.arrange({ qs: d.qs, settings: st }, "pratinjau");
    var body = arr.map(function (a, n) {
      var q = a.q, o = "";
      if (q.t === "pg") o = a.optOrder.map(function (j, k) { return '<div class="q" style="margin:4px 0">' + L[k] + ". " + esc(q.opts[j] || "…") + (q.optImgs && q.optImgs[j] ? '<img class="opt-img" src="' + q.optImgs[j] + '" alt="Gambar pilihan ' + L[k] + '">' : "") + "</div>"; }).join("");
      else if (q.t === "bs") o = '<div class="q" style="margin:4px 0">Benar</div><div class="q" style="margin:4px 0">Salah</div>';
      else o = '<textarea rows="2" disabled placeholder="Siswa mengetik jawaban di sini"></textarea>';
      var qh = Rich.sanitize(q.html) || esc(q.text || "(pertanyaan belum diisi)");
      return '<div style="margin:0 0 14px"><div style="display:flex;gap:6px;font-weight:600"><span>' + (n + 1) + '.</span><div class="q-rich">' + qh + "</div></div>" + o + "</div>";
    }).join("");
    var sh = (st.shuffleQ || st.shuffleOpt) ? " Urutan diacak per percobaan siswa; contoh di bawah memakai seed pratinjau tetap." : "";
    A.modal("Pratinjau: " + esc(title), '<p class="meta" style="margin:0 0 10px">Tampilan seperti yang dilihat siswa, tanpa kunci jawaban. ' + countText(d) + "." + sh + '</p><div id="pvBody" style="max-height:52vh;overflow:auto">' + body + "</div>");
  };
  /* =====================================================================
   * KONTROL AKSES UJIAN (ADMIN)
   * ===================================================================== */
  S.acc = { cls: null, sel: {} };
  var ACT = {
    open: { from: ["NOT_OPEN", "ACCESS_CLOSED"], to: "OPEN", verb: "Buka akses", ready: true },
    close: { from: ["OPEN"], to: "ACCESS_CLOSED", verb: "Tutup akses", ready: false },
    finish: { from: ["OPEN", "ACCESS_CLOSED"], to: "COMPLETED", verb: "Selesaikan ujian", ready: false }
  };
  A.accCls = function (c) { S.acc.cls = c; S.acc.sel = {}; H.render(); };
  A.accSel = function (id, on) { if (on) S.acc.sel[id] = true; else delete S.acc.sel[id]; refreshBulk(); };
  A.accSelAll = function (on) {
    S.acc.sel = {};
    if (on) examsFor(S.acc.cls, true).forEach(function (e) { S.acc.sel[e.id] = true; });
    H.render();
  };
  function selIds() { return Object.keys(S.acc.sel).filter(function (id) { return S.acc.sel[id]; }); }
  function refreshBulk() { var el = document.getElementById("selCount"); if (el) el.textContent = selIds().length + " dipilih"; }
  function eligible(e, cls, act) {
    var a = ACT[act], r = e.acc[cls];
    if (!r) return "Tidak ada untuk kelas ini";
    if (a.ready && e.prep !== "READY") return "Masih draf Guru";
    if (a.from.indexOf(r.st) < 0) return "Status saat ini: " + ({ NOT_OPEN: "belum dibuka", OPEN: "sedang dibuka", ACCESS_CLOSED: "akses ditutup", COMPLETED: "selesai" }[r.st]);
    return "";
  }
  // Satu pintu untuk semua perubahan akses: tunjukkan dampak dulu, minta konfirmasi, baru eksekusi.
  A.accAsk = function (act, ids) {
    var cls = S.acc.cls, inc = [], exc = [];
    ids.forEach(function (id) {
      var e = exById(id), why = eligible(e, cls, act);
      if (why) exc.push([e, why]); else inc.push(e);
    });
    var a = ACT[act], n = inc.length;
    var working = 0; inc.forEach(function (e) { working += partOf(e.id, cls).filter(function (x) { return x.att === "IN_PROGRESS"; }).length; });
    var li = function (arr) { return "<ul style='margin:6px 0 10px;padding-left:20px'>" + arr.join("") + "</ul>"; };
    var body = n
      ? "<p style='margin:0'>" + a.verb + " untuk <b>" + n + " ujian</b> di <b>Kelas " + cls + "</b>:</p>" + li(inc.map(function (e) { return "<li>" + esc(e.title) + "</li>"; }))
      : "<p style='margin:0'><b>Tidak ada ujian terpilih yang memenuhi syarat</b> untuk tindakan ini.</p>";
    if (exc.length) body += "<p style='margin:0;font-weight:600'>Tidak ikut diproses (" + exc.length + "):</p>" + li(exc.map(function (x) { return "<li>" + esc(x[0].title) + ' <span class="meta">· ' + x[1] + "</span></li>"; }));
    if (act === "open") body += "<p class='meta' style='margin:0'>Siswa tetap dievaluasi terhadap jam penguncian operasional (" + esc(H.lockLabel()) + ", contoh) dan aturan akses lainnya.</p>";
    if (act === "close") body += "<p class='meta' style='margin:0'>Siswa baru tidak bisa memulai. " + (working ? working + " siswa yang sedang mengerjakan " : "Siswa yang sedang mengerjakan ") + "tidak diputus; jawaban lokal mereka tetap aman dan jawaban yang tiba setelah penutupan dicatat sebagai terlambat.</p>";
    if (act === "finish") body += "<p class='meta' style='margin:0'>Status menjadi <b>Selesai</b> dan tidak bisa dikembalikan lewat tombol biasa. Jawaban yang tiba setelahnya tetap disimpan untuk ditinjau lewat pengecualian.</p>";
    var cls2 = act === "finish" ? "danger" : act === "close" ? "warn" : "primary";
    A.modal(a.verb + (n > 1 ? " (" + n + " ujian)" : ""), body,
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn ' + cls2 + '" ' + (n ? "" : "disabled") + " onclick=\"A.accDo('" + act + "','" + inc.map(function (e) { return e.id; }).join(",") + "')\">" + a.verb + (n > 1 ? " (" + n + ")" : "") + "</button>");
  };
  A.accDo = function (act, idsCsv) {
    var cls = S.acc.cls, a = ACT[act], ids = idsCsv ? idsCsv.split(",") : [], done = [];
    ids.forEach(function (id) {
      var e = exById(id); if (!e || eligible(e, cls, act)) return; // pengaman ganda: yang tidak memenuhi syarat tidak pernah berubah
      e.acc[cls] = { st: a.to, at: "Baru saja (simulasi)" };
      done.push(e);
      S.accessHistory.unshift(["Baru saja (simulasi)", "Admin Contoh", a.verb + ": " + e.title + " · Kelas " + cls, ""]);
      pushNotif(["teacher"], "Akses ujian", "Akses ujian berubah", "Kelas " + cls + " · " + e.title + " → " + ({ OPEN: "Sedang dibuka", ACCESS_CLOSED: "Akses ditutup", COMPLETED: "Selesai" }[a.to]) + " oleh Admin", "/exams");
    });
    S.acc.sel = {}; A.close(); publish();
    A.toast("SIMULASI: " + done.length + " ujian diubah di Kelas " + cls + ". Perubahan hanya di memori."); H.render();
  };
  A.accOne = function (id, act) { A.accAsk(act, [id]); };
  A.accBulk = function (act) {
    var ids = selIds();
    if (!ids.length) { A.toast("Pilih ujian terlebih dahulu."); return; }
    A.accAsk(act, ids);
  };
  A.accAllEligible = function () {
    A.accAsk("open", examsFor(S.acc.cls, false).map(function (e) { return e.id; }));
  };
  A.accHist = function () { A.modal("Riwayat perubahan akses", histHtml()); };
  A.accSpecial = function (id) {
    var e = exById(id);
    A.modal("Tindakan khusus pada ujian selesai", "<p style='margin:0'><b>" + esc(e.title) + "</b> · Kelas " + S.acc.cls + "</p><p class='meta'>Khusus Admin (D-34). Wajib menyertakan alasan yang dicatat permanen di Audit Log. Prototipe hanya mencatat ke riwayat; status tidak diubah.</p>" +
      '<label class="f" for="why">Alasan tindakan khusus (wajib)</label><textarea id="why" rows="3" placeholder="Tuliskan alasan operasional"></textarea><div class="err" id="whye"></div>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="' + call("accSpecialDo", id) + '">Konfirmasi dan catat audit</button>');
  };
  A.accSpecialDo = function (id) {
    var why = document.getElementById("why").value.trim();
    if (!why) { document.getElementById("whye").textContent = "Alasan wajib diisi."; return; }
    var e = exById(id);
    S.accessHistory.unshift(["Baru saja (simulasi)", "Admin Contoh", "Tindakan khusus: " + e.title + " · Kelas " + S.acc.cls, why]);
    A.close(); A.toast("SIMULASI: tindakan khusus dicatat. Status tidak diubah oleh prototipe."); H.render();
  };
  function histHtml() {
    if (!S.accessHistory.length) return '<div class="panel"><p class="meta" style="margin:0">Belum ada perubahan akses pada sesi simulasi ini.</p></div>';
    return H.table(["Waktu", "Aktor", "Tindakan", "Alasan audit"], S.accessHistory.map(function (x) { return [x[0], x[1], esc(x[2]), esc(x[3] || "—")]; }));
  }

  function classChips(cur, fn) {
    return '<div class="chips" role="group" aria-label="Pilih kelas">' + CLASSES.map(function (c) {
      return '<button aria-pressed="' + (c === cur) + '" class="' + (c === cur ? "on" : "") + '" onclick="' + call(fn, c) + '">Kelas ' + c + "</button>";
    }).join("") + "</div>";
  }

  function accTimeInfo(r) {
    if (r.st === "NOT_OPEN") return '<span class="meta">Dibuka manual oleh Admin</span>';
    return '<span class="meta">' + ({ OPEN: "Dibuka", ACCESS_CLOSED: "Ditutup", COMPLETED: "Diselesaikan" }[r.st]) + " manual · " + esc(r.at || "—") + "</span>";
  }
  function accButtons(e, cls) {
    var r = e.acc[cls];
    if (e.prep !== "READY") return '<span class="meta">Menunggu Guru</span>';
    if (r.st === "NOT_OPEN") return '<div class="td-acts">' + H.btn("Buka akses", "primary", call("accOne", e.id, "open"), true) + "</div>";
    if (r.st === "OPEN") return '<div class="td-acts">' + H.btn("Tutup akses", "warn", call("accOne", e.id, "close"), true) + H.btn("Selesaikan…", "ghost", call("accOne", e.id, "finish"), true) + "</div>";
    if (r.st === "ACCESS_CLOSED") return '<div class="td-acts">' + H.btn("Buka kembali", "", call("accOne", e.id, "open"), true) + H.btn("Selesaikan…", "ghost", call("accOne", e.id, "finish"), true) + "</div>";
    return '<div class="td-acts">' + H.btn("Riwayat", "ghost", "A.accHist()") + H.btn("Tindakan khusus…", "ghost", call("accSpecial", e.id), true) + "</div>";
  }

  P("/exams/access", {
    wf: "W11", title: "Kontrol Akses Ujian", roles: ["admin"], deniedMsg: "Membuka dan menutup akses ujian per kelas hanya dilakukan oleh akun Admin.",
    empty: ["Belum ada ujian untuk diatur.", "Ujian muncul di sini setelah Guru menandainya siap digunakan."],
    render: function (S, H) {
      var cls = S.acc.cls;
      var out = H.head("W11", "Kontrol Akses Ujian", "Pilih kelas, lalu atur akses ujian yang sudah disiapkan Guru " + H.sample()) +
        '<div class="ses-card"><div class="ses-info">' + H.B.session() + '<span class="meta">Status akses kelas, sesi operasional, izin remedial, dan percobaan siswa dievaluasi terpisah (D-46).</span></div></div>' +
        '<div class="f-label" style="margin-top:4px">Pilih Kelas</div>' + classChips(cls, "accCls");
      if (!cls) return out + '<div class="center"><h3>Pilih kelas untuk melihat ujiannya.</h3><p>Admin tidak perlu memilih mata pelajaran. Ujian ditampilkan dengan judul dari Guru.</p></div>';
      var all = examsFor(cls, false), ready = all.filter(function (e) { return e.prep === "READY"; }), drafts = all.filter(function (e) { return e.prep !== "READY"; });
      out += '<div class="ctx-bar"><div class="ctx-title">Atur Akses Ujian — Kelas ' + cls + '</div></div>';
      if (!all.length) return out + '<div class="center"><h3>Belum ada ujian untuk Kelas ' + cls + ".</h3><p>Guru perlu menyiapkan ujian untuk kelas ini terlebih dahulu.</p></div>";
      var nSel = selIds().length, openable = ready.filter(function (e) { return !eligible(e, cls, "open"); }).length;
      if (ready.length) {
        out += '<div class="panel bulkbar"><div class="bulk-sel"><label class="inl"><input type="checkbox" aria-label="Pilih semua ujian siap pada kelas ini" onchange="A.accSelAll(this.checked)" ' + (nSel && nSel === ready.length ? "checked" : "") + '> Pilih semua</label><span class="meta" id="selCount">' + nSel + ' dipilih</span></div><div class="act-group">' +
          H.btn("Buka akses terpilih", "", "A.accBulk('open')", true) + H.btn("Tutup akses terpilih", "", "A.accBulk('close')", true) +
          H.btn("Buka semua yang memenuhi syarat (" + openable + ")", "primary", "A.accAllEligible()", true) + "</div></div>";
        out += H.table(["", "Ujian", "Status Akses", "Waktu Perubahan", "Aksi"], ready.map(function (e) {
          var r = e.acc[cls], p = partOf(e.id, cls), w = p.filter(function (x) { return x.att === "IN_PROGRESS"; }).length;
          return ['<input type="checkbox" aria-label="Pilih ' + esc(e.title) + '" ' + (S.acc.sel[e.id] ? "checked" : "") + " onchange=\"A.accSel('" + e.id + "',this.checked)\">",
            "<b>" + esc(e.title) + '</b><div class="meta">Disiapkan ' + esc(e.by) + " · " + esc(e.created) + (w ? " · " + w + " sedang mengerjakan" : "") + "</div>",
            H.B.access(r.st), accTimeInfo(r), accButtons(e, cls)];
        }));
      }
      if (drafts.length) {
        out += '<h2 style="margin-top:18px">Belum bisa diatur</h2><div class="act-list">' + drafts.map(function (e) {
          return '<div class="act-row"><b>' + esc(e.title) + "</b>" + H.B.prep(e.prep) + '<span class="meta right">Masih draf Guru. Akses baru bisa diatur setelah Guru menandainya siap digunakan.</span></div>';
        }).join("") + "</div>";
      }
      out += H.openNote("OQ-16", "Jadwal buka/tutup otomatis belum diputuskan (default MVP: tidak ada). Akses saat ini diatur manual oleh Admin; informasi waktu hanya mencatat kapan perubahan dilakukan.") +
        '<h2>Riwayat perubahan akses</h2><div id="hist">' + histHtml() + "</div>";
      return out;
    }
  });

  /* =====================================================================
   * PEMANTAUAN DAN HASIL UJIAN (ADMIN & GURU)
   * ===================================================================== */
  S.mon = { cls: null, exam: null, tab: "working" };
  A.monCls = function (c) { S.mon.cls = c; S.mon.exam = null; S.mon.tab = "working"; H.render(); };
  A.monExam = function (id) { S.mon.exam = id; S.mon.tab = "working"; H.render(); };
  A.monBack = function () { S.mon.exam = null; H.render(); };
  A.monTab = function (t) { S.mon.tab = t; H.render(); };

  function monTabs(e, cls) {
    var p = partOf(e.id, cls), c = function (k) { return p.filter(function (x) { return x.att === k; }).length; };
    var rv = p.filter(function (x) { return x.rev; }).length;
    var t = [["working", "Sedang mengerjakan (" + c("IN_PROGRESS") + ")"], ["submitted", "Sudah mengirim (" + c("SUBMITTED") + ")"]];
    if (hasReview(e)) t.push(["review", "Perlu diperiksa (" + rv + ")"]);
    t.push(["results", "Nilai dan hasil"]);
    return t;
  }

  P("/monitoring", {
    wf: "W12/W13", title: "Pemantauan dan Hasil Ujian",
    empty: ["Belum ada data pengerjaan.", "Data muncul setelah ujian dibuka dan siswa mulai mengerjakan."],
    render: function (S, H) {
      var ad = S.role === "admin", m = S.mon, title = H.monLabel();
      var out = H.head("W12", title, "Lihat per kelas dan ujian. Pemantauan hanya menampilkan status percobaan ujian, bukan absensi sekolah " + H.sample()) +
        '<div class="f-label" style="margin-top:4px">Pilih Kelas</div>' + classChips(m.cls, "monCls");
      if (!m.cls) return out + '<div class="center"><h3>Pilih kelas untuk melihat ujiannya.</h3><p>Data peserta dan nilai ditampilkan setelah kelas dan ujian dipilih.</p></div>';
      var list = examsFor(m.cls, true);
      if (!m.exam) {
        out += '<div class="ctx-bar"><div class="ctx-title">Pilih Ujian — Kelas ' + m.cls + '</div></div>';
        if (!list.length) return out + '<div class="center"><h3>Belum ada ujian siap untuk Kelas ' + m.cls + ".</h3><p>Ujian yang masih draf belum ditampilkan.</p></div>";
        return out + H.table(["Ujian", "Mata Pelajaran", "Status Akses", "Pengerjaan", "Aksi"], list.map(function (e) {
          var p = partOf(e.id, m.cls), w = p.filter(function (x) { return x.att === "IN_PROGRESS"; }).length, s = p.filter(function (x) { return x.att === "SUBMITTED"; }).length;
          return ["<b>" + esc(e.title) + '</b><div class="meta">' + esc(e.created) + "</div>", esc(inferSubject(e)), H.B.access(e.acc[m.cls].st), p.length ? num(w) + " mengerjakan · " + num(s) + " mengirim" : '<span class="meta">Belum ada pengerjaan</span>',
            '<div class="td-acts"><button type="button" class="btn ghost" onclick="' + call("monExam", e.id) + '">Lihat detail</button></div>'];
        }));
      }
      var e = exById(m.exam);
      if (!e || !e.acc[m.cls]) { m.exam = null; return out; }
      if (S.syncGradingToPart) S.syncGradingToPart();
      var tabs = monTabs(e, m.cls);
      if (!tabs.some(function (t) { return t[0] === m.tab; })) m.tab = "working";
      var p = partOf(e.id, m.cls);
      var subCount = p.filter(function (x) { return x.att === "SUBMITTED"; }).length;
      var isE2_5A = e.id === "e2" && m.cls === "5A" && S.grading && S.grading.items;
      var pendCount = isE2_5A
        ? S.grading.items.filter(function (x) { return x.status === "NEEDS_REVIEW"; }).length
        : p.reduce(function (a, x) { return a + (x.rev || 0); }, 0);
      var doneCount = isE2_5A
        ? S.grading.items.filter(function (x) { return x.status === "DONE"; }).length
        : p.filter(function (x) { return x.att === "SUBMITTED" && !x.rev && x.fin != null; }).length;
      out += '<div class="ctx-panel">' +
        '<div class="ctx-panel-left"><button type="button" class="btn ghost" onclick="A.monBack()">← Ganti ujian</button><b>' + esc(inferSubject(e)) + "</b>" + H.B.access(e.acc[m.cls].st) + "</div>" +
        '<div class="act-group">' + (ad
          ? H.btn("Atur akses", "ghost", call("accGo", m.cls))
          : H.btn("Izin remedial", "ghost", "A.go('/remedial')") + H.btn("Pengecualian terlambat", "ghost", "A.go('/exceptions')")
        ) + "</div>" +
        "</div>" +
        H.tabs(m.tab, tabs, "A.monTab");
      if (!p.length) return out + '<div class="center"><h3>Belum ada data pengerjaan.</h3><p>' + (e.acc[m.cls].st === "NOT_OPEN" ? "Akses ujian ini belum dibuka oleh Admin." : "Belum ada siswa yang memulai ujian ini.") + "</p></div>";
      var rows;
      if (m.tab === "working") rows = p.filter(function (x) { return x.att === "IN_PROGRESS"; }).map(function (x) { return [nm(x), H.B.attempt(x.att), num(x.ans || "—"), x.sec ? '<span class="st st-caution"><span class="st-ic">' + H.icon("shieldAlert") + '</span><span class="st-tx">' + esc(x.sec) + "</span></span>" : '<span class="meta">—</span>']; });
      else if (m.tab === "none") rows = p.filter(function (x) { return x.att === "NONE"; }).map(function (x) { return [nm(x), H.B.attempt(x.att), '<span class="meta">—</span>', '<span class="meta">—</span>']; });
      else if (m.tab === "submitted") rows = p.filter(function (x) { return x.att === "SUBMITTED"; }).map(function (x) {
        return [nm(x), H.B.attempt(x.att), num(x.ans), (x.late ? H.B.exc("LATE_NEEDS_EXCEPTION") + " " : "") + (x.rev ? H.B.review("NEEDS_REVIEW", x.rev) : '<span class="meta">Tidak ada yang perlu diperiksa</span>')];
      });
      if (m.tab === "review") {
        if (isE2_5A) {
          var mf = (S.grading && S.grading.monFilter) || "NEEDS_REVIEW";
          var allG = S.grading.items;
          var pendG = allG.filter(function (x) { return x.status === "NEEDS_REVIEW"; });
          var doneG = allG.filter(function (x) { return x.status === "DONE"; });
          var visG = allG.filter(function (x) { return mf === "ALL" || x.status === mf; });
          var fChips = [
            ["NEEDS_REVIEW", "Perlu diperiksa (" + pendG.length + ")"],
            ["DONE", "Selesai dinilai (" + doneG.length + ")"],
            ["ALL", "Semua jawaban manual (" + allG.length + ")"]
          ].map(function (c) {
            return '<button type="button" class="' + (mf === c[0] ? "on" : "") + '" onclick="A.setMonRevFilter(\'' + c[0] + '\')">' + c[1] + '</button>';
          }).join("");

          var queueHeader = '<div class="grad-work-header" style="margin:10px 0">' +
            '<div><h2 style="margin:0">Jawaban mana yang harus saya periksa sekarang?</h2><p class="meta" style="margin:2px 0 0">Daftar pekerjaan penilaian manual (isian singkat yang memerlukan tinjauan dan uraian/esai). Soal pilihan ganda & benar/salah sudah dinilai otomatis.</p></div>' +
            '<div class="chips" style="margin:0">' + fChips + '</div>' +
          '</div>';

          if (!visG.length) {
            return out + queueHeader + '<div class="center"><h3>' + (mf === "NEEDS_REVIEW" ? "Semua jawaban sudah diperiksa!" : "Belum ada jawaban pada filter ini.") + '</h3><p>Anda dapat melihat hasil penilaian pada tab Nilai dan hasil atau mengubah filter di atas.</p></div>';
          }
          return out + queueHeader + H.table(["Siswa & Kelas", "Nomor & Jenis Soal", "Ringkasan Jawaban Siswa", "Status Penilaian", "Aksi"], visG.map(function (it) {
            var snip = it.qType === "js"
              ? '<div>Jawaban: <b>“' + esc(it.answer) + '”</b></div><div class="meta">Kunci: “' + esc(it.key) + '”</div>'
              : '<div>“' + esc(it.answer.length > 95 ? it.answer.slice(0, 95) + "…" : it.answer) + '”</div><div class="meta">Nilai maks: ' + it.max + ' poin</div>';
            var stCol = it.status === "DONE"
              ? H.B.review("DONE") + ' <b class="num">(' + it.score + ' / ' + it.max + ')</b>'
              : H.B.review("NEEDS_REVIEW", "") + (it.late ? '<div style="margin-top:4px">' + H.B.exc("LATE_NEEDS_EXCEPTION") + '</div>' : '');
            var actCol = ad
              ? '<span class="meta">Diperiksa oleh Guru</span>'
              : '<div class="td-acts"><button type="button" class="btn ' + (it.status === "NEEDS_REVIEW" ? "primary" : "ghost") + '" style="height:30px;font-size:12.5px" onclick="A.openGradeItem(\'' + it.id + '\')">' + (it.status === "NEEDS_REVIEW" ? "Periksa jawaban" : "Ubah nilai") + '</button></div>';
            return ['<b>' + esc(it.student) + '</b><div class="meta">Kelas ' + esc(it.cls) + '</div>', '<b>Soal ' + it.qNo + '</b> · ' + esc(it.qTypeLabel), snip, stCol, actCol];
          })) + '<p class="meta" style="margin-top:8px">Jawaban yang sudah dikirim belum tentu sudah dinilai. Esai dan jawaban singkat yang tidak pasti cocok menunggu pemeriksaan Guru.</p>';
        }
        var rv = p.filter(function (x) { return x.rev; });
        if (!rv.length) return out + '<div class="center"><h3>Semua jawaban sudah diperiksa.</h3></div>';
        return out + H.table(["Siswa", "Jawaban menunggu", "Keterangan", "Aksi"], rv.map(function (x) {
          return [nm(x), H.B.review("NEEDS_REVIEW", x.rev), x.late ? H.B.exc("LATE_NEEDS_EXCEPTION") : '<span class="meta">Tepat waktu</span>',
            ad ? '<span class="meta">Diperiksa oleh Guru</span>' : '<div class="td-acts"><button type="button" class="btn primary" style="height:30px;font-size:12.5px" onclick="A.go(\'/grading\')">Periksa jawaban</button></div>'];
        })) + '<p class="meta" style="margin-top:8px">Jawaban yang sudah dikirim belum tentu sudah dinilai. Esai dan jawaban singkat yang tidak pasti cocok menunggu pemeriksaan Guru.</p>';
      }
      if (m.tab === "results") {
        var sub = p.filter(function (x) { return x.att === "SUBMITTED"; });
        if (!sub.length) return out + '<div class="center"><h3>Belum ada jawaban yang dikirim.</h3></div>';
        var resultsCard = ad
          ? '<div class="ses-card" style="margin-top:12px"><div class="ses-info"><span>Hasil untuk siswa: <b>' + (S.pub[m.cls] ? "Dipublikasikan (simulasi)" : "Belum dipublikasikan") + '</b></span><span class="meta">Mode pemantauan Admin: publikasi dan ekspor hasil dikelola oleh Guru.</span></div></div>'
          : '<div class="ses-card" style="margin-top:12px"><div class="ses-info"><span>Hasil untuk siswa: <b>' + (S.pub[m.cls] ? "Dipublikasikan (simulasi)" : "Belum dipublikasikan") + '</b></span><span class="meta">Siswa baru melihat hasil setelah dipublikasikan sesuai aturan sistem.</span></div><div class="act-group">' +
            H.btn("Publikasi hasil…", "primary", "A.go('/publication')") + H.btn("Ekspor Excel…", "ghost", "A.go('/publication')") + H.btn("Unduh Rekap Nilai (.csv)", "ghost", "A.expRun('rekap')") + H.btn("Unduh Rincian Jawaban (.csv)", "ghost", "A.expRun('rincian')") + "</div></div>";
        return out + H.table(["Siswa", "Nilai sementara otomatis", "Pemeriksaan", "Nilai akhir", "Aksi"], sub.map(function (x) {
          var revCell = x.rev ? H.B.review("NEEDS_REVIEW", x.rev) : (hasReview(e) ? H.B.review("DONE") : H.B.review("AUTO"));
          var finCell = x.fin === null || x.fin === undefined ? '<span class="meta">Belum final (menunggu pemeriksaan)</span>' : '<b class="num">' + x.fin + ' / 100</b> <span class="meta">(Nilai akhir)</span>';
          var actBtns = (!ad && x.rev ? '<button type="button" class="btn primary" style="height:30px;font-size:12.5px" onclick="A.openGradeStudent(\'' + esc(x.n) + '\')">Beri nilai</button>' : '') +
            '<button type="button" class="btn ghost" onclick="A.openDetailStudent(\'' + esc(x.n) + '\')">Detail</button>';
          return [nm(x), (x.prov == null ? '<span class="meta">Belum dihitung (simulasi)</span>' : num(x.prov + " / 100") + ' <span class="meta">(Nilai otomatis)</span>'), revCell, finCell, '<div class="td-acts">' + actBtns + '</div>'];
        })) + resultsCard +
          '<p class="meta" style="margin-top:8px">Jawaban esai atau isian singkat yang belum diperiksa tidak pernah dihitung sebagai nilai 0 secara diam-diam. Nilai Akhir hanya ditampilkan setelah seluruh jawaban yang perlu diperiksa selesai dinilai oleh Guru.</p>' +
          H.openNote("OQ-18 / OQ-12", "Siapa yang berwenang memublikasikan hasil dan apakah nilai sementara boleh dipublikasikan sebelum pemeriksaan selesai belum ditetapkan.");
      }
      out += rows.length ? H.table(["Siswa", "Status pengerjaan", m.tab === "submitted" ? "Soal terjawab" : "Soal terjawab (simulasi)", m.tab === "submitted" ? "Pemeriksaan" : "Catatan dan indikasi"], rows) : '<div class="center"><h3>Tidak ada siswa pada kelompok ini.</h3></div>';
      if (m.tab === "working") out += H.openNote("OQ-17", "Mekanisme teknis deteksi perpindahan aplikasi di Android belum ditetapkan. Peringatan dicatat sebagai indikasi, bukan bukti pasti kecurangan.");
      return out;
    }
  });

  /* =====================================================================
   * NOTIFIKASI (ADMIN & GURU)
   * ===================================================================== */
  var nu = false;
  var KIND_ICON = { "Jawaban dikirim": "send", "Perlu diperiksa": "fileSearch", "Pengecualian": "clock", "Remedial": "rotate", "Keamanan": "shieldAlert", "Akses ujian": "lockOpen" };
  A.nFilter = function (v) { nu = v; H.render(); };
  A.nRead = function (id, go) { S.notifs.forEach(function (n) { if (n.id === id) n.read = true; }); if (go) A.go(go); else H.render(); };
  A.nAll = function () { H.myNotifs().forEach(function (n) { n.read = true; }); H.render(); };
  P("/notifications", {
    wf: "W22", title: "Notifikasi",
    empty: ["Belum ada notifikasi.", "Pemberitahuan muncul saat ada kejadian yang relevan dengan peranmu."],
    render: function (S, H) {
      var mine = H.myNotifs(), l = mine.filter(function (n) { return !nu || !n.read; });
      var un = mine.filter(function (n) { return !n.read; }).length;
      return H.head("W22", "Notifikasi", num(un) + " belum dibaca " + H.sample(), H.btn("Tandai semua dibaca", "", "A.nAll()", true)) +
        '<div class="filters"><label class="inl"><input type="checkbox" ' + (nu ? "checked" : "") + ' onchange="A.nFilter(this.checked)"> Tampilkan hanya yang belum dibaca</label></div>' +
        (l.length ? '<div class="act-list">' + l.map(function (n) {
          return '<div class="act-row notif' + (n.read ? "" : " unread") + '"><span class="act-ic" aria-hidden="true">' + H.icon(KIND_ICON[n.kind] || "bell") + "</span>" +
            '<div style="flex:1;min-width:0"><div class="row" style="gap:8px"><b>' + esc(n.t) + "</b>" + (n.read ? "" : '<span class="st st-info"><span class="st-ic">' + H.icon("circleAlert") + '</span><span class="st-tx">Baru</span></span>') + '</div><div class="meta">' + esc(n.d) + '</div><div class="meta">' + esc(n.kind) + " · " + esc(n.time) + "</div></div>" +
            '<div class="act-btns">' +
            (n.read ? "" : '<button type="button" class="btn ghost" onclick="' + call("nRead", n.id) + '" data-online>Tandai dibaca</button>') +
            '<button type="button" class="btn ghost" onclick="' + call("nRead", n.id, n.to) + '">Buka detail</button></div></div>';
        }).join("") + "</div>" : '<div class="center"><h3>Tidak ada notifikasi yang belum dibaca.</h3></div>') +
        '<p class="meta">Ini notifikasi contoh (simulasi). Rekomendasi arsitektur (R-08): polling server sekitar tiap 20 detik; prototipe ini belum melakukan polling karena belum ada server.</p>';
    }
  });
})();
