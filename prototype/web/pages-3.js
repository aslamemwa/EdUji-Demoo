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
  var MATH_SAMPLES = [
    ["Pecahan yang senilai dengan 1/2 adalah…", ["1/3", "2/4", "2/3", "3/4"], 1],
    ["Hasil penjumlahan 1/4 + 2/4 adalah…", ["2/4", "3/8", "3/4", "1/2"], 2],
    ["Bentuk paling sederhana dari pecahan 6/8 adalah…", ["2/4", "3/4", "1/2", "3/8"], 1],
    ["Manakah pecahan yang nilainya paling besar?", ["1/5", "2/5", "3/5", "4/5"], 3],
    ["Hasil pengurangan 5/6 − 2/6 adalah…", ["3/6", "2/6", "4/6", "1/6"], 0],
    ["Pecahan 3/4 jika dinyatakan dalam persen menjadi…", ["25%", "50%", "75%", "80%"], 2],
    ["Ibu memotong kue menjadi 8 bagian sama besar. Adi makan 3 bagian. Bagian kue Adi adalah…", ["3/8", "5/8", "1/8", "8/3"], 0],
    ["Bentuk desimal dari pecahan 1/2 adalah…", ["0,2", "0,25", "0,5", "0,75"], 2]
  ];
  var BI_SAMPLES = [
    ["Kalimat utama yang memuat gagasan pokok dalam sebuah paragraf disebut…", ["Kalimat penjelas", "Ide pokok / gagasan utama", "Kalimat tanya", "Kalimat perintah"], 1],
    ["Kata tanya yang tepat untuk menanyakan alasan terjadinya suatu peristiwa adalah…", ["Siapa", "Di mana", "Mengapa", "Kapan"], 2],
    ["Persamaan makna kata 'rajin' adalah…", ["Malas", "Tekun", "Cepat", "Lambat"], 1],
    ["Tanda baca yang digunakan pada akhir kalimat berita adalah…", ["Tanda tanya (?)", "Tanda seru (!)", "Tanda titik (.)", "Tanda koma (,)"], 2],
    ["Penulisan huruf kapital yang tepat terdapat pada kalimat…", ["rina pergi ke pasar.", "Hari Senin kami upacara bendera.", "ayah membaca Koran.", "Adik lahir di bulan mei."], 1]
  ];
  function mkQs(pg, es, tag, pgPts, esPts) {
    var q = [], i, pPt = pgPts || 5, ePt = esPts || 10;
    var bank = tag === "e3" ? BI_SAMPLES : MATH_SAMPLES;
    for (i = 0; i < pg; i++) {
      var s = bank[i % bank.length];
      q.push({
        id: tag + "-q" + (i + 1), t: "pg",
        text: s[0],
        html: "", opts: s[1].slice(),
        optIds: ["a", "b", "c", "d"].map(function (x) { return tag + "-q" + (i + 1) + "-" + x; }),
        optImgs: [], key: s[2], points: pPt, required: true
      });
    }
    for (i = 0; i < es; i++) {
      q.push({
        id: tag + "-es" + (i + 1), t: "es",
        text: "Jelaskan langkah penyelesaian soal cerita dengan kalimatmu sendiri!",
        html: "", guide: "Skor penuh jika langkah dan hasil akhir tepat.", points: ePt, required: true
      });
    }
    return q;
  }
  function mkE2Qs() {
    return [
      { id: "e2-q1", t: "pg", text: "Perubahan wujud air laut menjadi uap air karena panas matahari disebut…", html: "", opts: ["Kondensasi", "Evaporasi", "Presipitasi", "Infiltrasi"], optIds: ["e2-q1-a", "e2-q1-b", "e2-q1-c", "e2-q1-d"], optImgs: [], key: 1, points: 5, required: true },
      { id: "e2-q2", t: "bs", text: "Uap air di atmosfer yang mendingin akan mengalami kondensasi menjadi titik-titik air di awan.", html: "", key: "T", points: 5, required: true },
      { id: "e2-q3", t: "pg", text: "Proses meresapnya air hujan ke dalam pori-pori tanah disebut…", html: "", opts: ["Transpirasi", "Evaporasi", "Kondensasi", "Infiltrasi"], optIds: ["e2-q3-a", "e2-q3-b", "e2-q3-c", "e2-q3-d"], optImgs: [], key: 3, points: 5, required: true },
      { id: "e2-q4", t: "pg", text: "Penguapan air dari permukaan daun tumbuhan disebut…", html: "", opts: ["Presipitasi", "Kondensasi", "Transpirasi", "Infiltrasi"], optIds: ["e2-q4-a", "e2-q4-b", "e2-q4-c", "e2-q4-d"], optImgs: [], key: 2, points: 5, required: true },
      { id: "e2-q5", t: "bs", text: "Jumlah air di bumi secara keseluruhan selalu berkurang setiap tahun karena menguap ke luar angkasa.", html: "", key: "F", points: 5, required: true },
      { id: "e2-q6", t: "pg", text: "Sumber energi utama yang menggerakkan daur air di bumi adalah…", html: "", opts: ["Angin laut", "Cahaya dan panas matahari", "Gelombang laut", "Gaya gravitasi bulan"], optIds: ["e2-q6-a", "e2-q6-b", "e2-q6-c", "e2-q6-d"], optImgs: [], key: 1, points: 5, required: true },
      { id: "e2-q7", t: "pg", text: "Kegiatan manusia yang dapat menghambat peresapan air hujan ke dalam tanah adalah…", html: "", opts: ["Menanam pohon di lereng", "Membuat lubang biopori", "Menutup seluruh halaman dengan beton", "Membuat sumur resapan"], optIds: ["e2-q7-a", "e2-q7-b", "e2-q7-c", "e2-q7-d"], optImgs: [], key: 2, points: 5, required: true },
      { id: "e2-q8", t: "pg", text: "Air tanah yang keluar secara alami ke permukaan bumi disebut…", html: "", opts: ["Mata air", "Air payau", "Gletser", "Embun"], optIds: ["e2-q8-a", "e2-q8-b", "e2-q8-c", "e2-q8-d"], optImgs: [], key: 0, points: 5, required: true },
      { id: "e2-q9", t: "bs", text: "Menanam pohon di daerah hulu dapat membantu menjaga ketersediaan air tanah saat musim kemarau.", html: "", key: "T", points: 5, required: true },
      { id: "e2-q10", t: "pg", text: "Awan tebal yang siap menurunkan air hujan mengandung titik-titik air hasil proses…", html: "", opts: ["Evaporasi", "Kondensasi", "Transpirasi", "Infiltrasi"], optIds: ["e2-q10-a", "e2-q10-b", "e2-q10-c", "e2-q10-d"], optImgs: [], key: 1, points: 5, required: true },
      { id: "e2-q11", t: "js", text: "Sebutkan proses perubahan wujud uap air menjadi titik-titik air di awan!", html: "", ans: "Kondensasi", points: 10, required: true },
      { id: "e2-q12", t: "js", text: "Sebutkan proses perubahan wujud air menjadi uap air karena panas matahari!", html: "", ans: "Evaporasi", points: 10, required: true },
      { id: "e2-q13", t: "es", text: "Jelaskan mengapa siklus air sangat penting bagi kelangsungan makhluk hidup dan lingkungan di bumi!", html: "", guide: "10 poin: menjelaskan ketersediaan air bersih dan kelangsungan ekosistem · 5 poin: penjelasan kurang lengkap.", points: 10, required: true },
      { id: "e2-q14", t: "js", text: "Turunnya titik-titik air dari awan ke permukaan bumi disebut peristiwa…", html: "", ans: "Presipitasi", points: 10, required: true },
      { id: "e2-q15", t: "es", text: "Jelaskan secara singkat 3 tahapan utama siklus air di bumi (evaporasi, kondensasi, presipitasi) beserta contohnya!", html: "", guide: "10 poin: menjelaskan 3 tahap secara runtut dan tepat · 5 poin: hanya menjelaskan 1–2 tahap.", points: 10, required: true }
    ];
  }
  S.teacherName = "Guru Contoh";
  S.exams = [
    { id: "e1", title: "Latihan Matematika Bab Pecahan", subject: "Matematika", by: "Guru Contoh", created: "20 Okt 2026", prep: "READY", qs: mkQs(20, 0, "e1", 5, 10),
      acc: { "4A": { st: "OPEN", at: "Hari ini 07.30" }, "4B": { st: "NOT_OPEN" } } },
    { id: "e2", title: "Ulangan IPAS Siklus Air", subject: "IPAS", by: "Guru Contoh", created: "19 Okt 2026", prep: "READY", qs: mkE2Qs(),
      acc: { "5A": { st: "ACCESS_CLOSED", at: "Kemarin 15.30" }, "5B": { st: "COMPLETED", at: "Kemarin 15.30" } } },
    { id: "e3", title: "Evaluasi Bahasa Indonesia", subject: "Bahasa Indonesia", by: "Guru Contoh", created: "22 Okt 2026", prep: "READY", qs: mkQs(10, 0, "e3", 10, 10),
      acc: { "3A": { st: "OPEN", at: "Hari ini 08.00" }, "3B": { st: "NOT_OPEN" }, "6A": { st: "COMPLETED", at: "Kemarin 14.00" }, "6B": { st: "ACCESS_CLOSED", at: "Kemarin 14.00" } } },
    { id: "e4", title: "Kuis Perkalian (draf)", subject: "Matematika", by: "Guru Contoh", created: "23 Okt 2026", prep: "DRAFT", qs: mkQs(5, 1, "e4", 10, 50),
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
      { n: "Siswa Contoh B", att: "SUBMITTED", ans: "20 / 20", baseProv: 85, prov: 85, fin: 85 },
      { n: "Siswa Contoh C", att: "NONE" },
      { n: "Siswa Contoh D", att: "SUBMITTED", ans: "20 / 20", baseProv: 60, prov: 60, fin: null },
      { n: "Siswa Contoh E", att: "NONE" }
    ],
    "e2|5A": [
      { n: "Siswa Contoh D", att: "SUBMITTED", ans: "15 / 15", rev: 5, baseProv: 40, prov: 40, fin: null, late: true },
      { n: "Siswa Contoh G", att: "SUBMITTED", ans: "15 / 15", rev: 5, baseProv: 35, prov: 35, fin: null, late: true },
      { n: "Siswa Contoh H", att: "SUBMITTED", ans: "15 / 15", rev: 0, baseProv: 40, prov: 90, fin: 90 },
      { n: "Siswa Contoh I", att: "IN_PROGRESS", ans: "8 / 15" },
      { n: "Siswa Contoh E", att: "NONE" }
    ],
    "e2|5B": [
      { n: "Siswa Contoh O", att: "SUBMITTED", ans: "15 / 15", baseProv: 40, prov: 90, fin: 90 },
      { n: "Siswa Contoh P", att: "SUBMITTED", ans: "15 / 15", baseProv: 40, prov: 82, fin: 82 },
      { n: "Siswa Contoh Q", att: "SUBMITTED", ans: "15 / 15", baseProv: 40, prov: 90, fin: 90 },
      { n: "Siswa Contoh R", att: "SUBMITTED", ans: "15 / 15", baseProv: 40, prov: 76, fin: 76 },
      { n: "Siswa Contoh S", att: "SUBMITTED", ans: "15 / 15", baseProv: 40, prov: 85, fin: 85 }
    ],
    "e3|3A": [
      { n: "Siswa Contoh F", att: "SUBMITTED", ans: "10 / 10", baseProv: 80, prov: 80, fin: 80 },
      { n: "Siswa Contoh K", att: "SUBMITTED", ans: "10 / 10", baseProv: 90, prov: 90, fin: 90 },
      { n: "Siswa Contoh L", att: "SUBMITTED", ans: "10 / 10", baseProv: 70, prov: 70, fin: 70 },
      { n: "Siswa Contoh M", att: "IN_PROGRESS", ans: "6 / 10" },
      { n: "Siswa Contoh N", att: "NONE" }
    ],
    "e3|6A": [
      { n: "Siswa Contoh T", att: "SUBMITTED", ans: "10 / 10", baseProv: 90, prov: 90, fin: 90 },
      { n: "Siswa Contoh U", att: "SUBMITTED", ans: "10 / 10", baseProv: 80, prov: 80, fin: 80 }
    ],
    "e3|6B": [
      { n: "Siswa Contoh V", att: "SUBMITTED", ans: "10 / 10", baseProv: 80, prov: 80, fin: 80 },
      { n: "Siswa Contoh W", att: "IN_PROGRESS", ans: "7 / 10" }
    ]
  };
  S.PART = PART;
  if (S.syncGradingToPart) S.syncGradingToPart();
  S.archived = S.archived || [];
  function exById(id) { var r = null; S.exams.concat(S.archived).forEach(function (e) { if (e.id === id) r = e; }); return r; }
  function examsFor(cls, readyOnly) { return S.exams.filter(function (e) { return e.acc[cls] && (!readyOnly || e.prep === "READY"); }); }
  function counts(e) { var o = { pg: 0, es: 0, bs: 0, js: 0 }; e.qs.forEach(function (q) { o[q.t]++; }); return o; }
  function totalExamPoints(e) {
    if (!e || !e.qs) return 0;
    return e.qs.reduce(function (acc, q) {
      var p = Number(q.points);
      return acc + (!isNaN(p) && p > 0 ? p : (q.t === "es" ? 10 : 5));
    }, 0);
  }
  function countText(e) {
    var c = counts(e), p = [];
    if (c.pg) p.push(c.pg + " pilihan ganda"); if (c.es) p.push(c.es + " esai"); if (c.bs) p.push(c.bs + " benar/salah"); if (c.js) p.push(c.js + " jawaban singkat");
    if (!p.length) return "Belum ada soal";
    return p.join(" · ") + " · Total " + totalExamPoints(e) + " poin";
  }
  function hasReview(e) { return e.qs.some(function (q) { return q.t === "es" || q.t === "js"; }); }
  function normJsText(s) {
    return (window.Sim && typeof window.Sim.normJsText === "function")
      ? window.Sim.normJsText(s)
      : String(s == null ? "" : s).trim().toLowerCase();
  }
  function getJsKeys(q) {
    return (window.Sim && typeof window.Sim.getJsKeys === "function")
      ? window.Sim.getJsKeys(q)
      : ((q && Array.isArray(q.keys) && q.keys.length) ? q.keys : (q && q.ans ? [q.ans] : []));
  }
  function matchShortAnswer(stuAns, q) {
    return (window.Sim && typeof window.Sim.matchShortAnswer === "function")
      ? window.Sim.matchShortAnswer(stuAns, q)
      : (function () {
          var sn = normJsText(stuAns);
          if (!sn) return false;
          var ks = getJsKeys(q);
          for (var i = 0; i < ks.length; i++) {
            if (normJsText(ks[i]) === sn) return true;
          }
          return false;
        })();
  }
  S.exams.forEach(function (e) { e.settings = e.settings || { shuffleQ: false, shuffleOpt: false }; });
  // Daftar peserta = data contoh awal (id sintetis stabil) + percobaan nyata dari simulasi layar siswa (Sim).
  function liveRow(a) {
    var e = exById(a.examId), subm = a.status === "SUBMITTED";
    var autoScore = 0, nrev = 0;
    if (subm && e && e.qs) {
      var ansMap = a.answers || {};
      e.qs.forEach(function (q) {
        var pts = Number(q.points); if (isNaN(pts) || pts <= 0) pts = q.t === "es" ? 10 : 5;
        var ua = ansMap[q.id];
        if (q.t === "pg") {
          var chosenIdx = ua && ua.optIndex !== undefined ? ua.optIndex : null;
          if (chosenIdx !== null && chosenIdx === q.key) autoScore += pts;
        } else if (q.t === "bs") {
          var v = ua && ua.value ? (ua.value === "Benar" ? "T" : ua.value === "Salah" ? "F" : ua.value) : null;
          if (v && v === q.key) autoScore += pts;
        } else if (q.t === "js") {
          var ansVal = ua && ua.value ? ua.value : "";
          if (matchShortAnswer(ansVal, q)) {
            autoScore += pts;
          } else {
            nrev++;
          }
        } else {
          nrev++;
        }
      });
    }
    function tm(iso) { if (!iso) return ""; var d = new Date(iso); return ("0" + d.getHours()).slice(-2) + "." + ("0" + d.getMinutes()).slice(-2); }
    var row = {
      id: a.id, n: a.name, att: a.status, ans: a.answered + " / " + a.total,
      baseProv: subm ? autoScore : null,
      prov: subm ? autoScore : null,
      fin: subm && nrev === 0 ? autoScore : null,
      rev: nrev || undefined, live: true, started: tm(a.startedAt), submittedAt: tm(a.submittedAt),
      rawAnswers: a.answers || {}
    };
    if (subm && e && S.stuDetails && S.stuDetails[e.id + "|" + a.cls + "|" + a.id]) {
      var sum = computeStuSummary(e, S.stuDetails[e.id + "|" + a.cls + "|" + a.id]);
      row.prov = sum.prov; row.rev = sum.rev; row.fin = sum.fin;
    }
    return row;
  }
  A.liveRow = liveRow;
  function partOf(id, cls) {
    var seed = (PART[id + "|" + cls] || []).map(function (x, i) { var r = {}; Object.keys(x).forEach(function (k) { r[k] = x[k]; }); r.id = "contoh-" + id + "-" + cls + "-" + (i + 1); return r; }).filter(function (r) { return !r.deleted; });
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
    var readyNotOpen = 0, firstCls = null;
    S.exams.forEach(function (e) { if (e.prep === "READY") Object.keys(e.acc).forEach(function (c) { if (e.acc[c].st === "NOT_OPEN") { readyNotOpen++; firstCls = firstCls || c; } }); });
    var items = [];
    if (readyNotOpen) items.push(["lockOpen", num(readyNotOpen) + " ujian sudah disiapkan Guru dan menunggu dibuka aksesnya", "A.go('/exams/access')", "Atur akses"]);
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
      adminAccGroup("adminOpen", "Ujian sedang berlangsung", ["OPEN"], "sedang berlangsung di kelas", "Belum ada ujian yang sedang berlangsung saat ini.", S, H) +
      adminAccGroup("adminNotOpen", "Ujian belum dimulai", ["NOT_OPEN"], "belum dimulai (siap dibuka oleh Admin)", "Tidak ada ujian siap yang belum dimulai.", S, H) +
      adminAccGroup("adminClosed", "Akses ditutup", ["ACCESS_CLOSED"], "akses ditutup oleh Admin", "Tidak ada ujian berstatus akses ditutup.", S, H) +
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
        if (rv) { sumRev += rv; items.push({ ic: "fileSearch", kind: "review", text: num(rv) + " jawaban esai/isian menunggu penilaian · " + t, act: "Periksa", go: call("monGo", c, e.id, "results") }); }
        if (sub) items.push({ ic: "send", kind: "sub", text: num(sub) + " pengumpulan dari layar siswa simulasi · " + t, act: "Lihat", go: call("monGo", c, e.id, "submitted") });
        if (sec) items.push({ ic: "shieldAlert", kind: "sec", text: num(sec) + " indikasi perpindahan aplikasi (bukan bukti pasti kecurangan) · " + t, act: "Periksa", go: call("monGo", c, e.id, "working") });
      });
    });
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
      '<p class="meta" style="margin:10px 0 0">Hanya menampilkan ujian yang sedang berlangsung. Draf dan ujian mendatang dikelola di halaman <a href="#/exams">Ujian dan Soal</a>. Angka pengerjaan di atas adalah data contoh di memori peramban.</p>';
  }

  /* ---------- Tabel Ringkas & Filter untuk Halaman "Ujian dan Soal" (/exams, W09) ---------- */
  var exF = { q: "", cls: "Semua", st: "Semua" };
  var exSel = {};
  A.exFilter = function (k, v) { exF[k] = v; exSel = {}; H.render(); };
  window.exf_reset = function () { exF = { q: "", cls: "Semua", st: "Semua" }; exSel = {}; H.render(); };
  A.exSel = function (id, on) { if (on) exSel[id] = true; else delete exSel[id]; H.render(); };
  A.exSelAll = function (on) {
    exSel = {};
    if (on && A.__curExIds) {
      A.__curExIds.forEach(function (id) { exSel[id] = true; });
    }
    H.render();
  };
  A.exSelClear = function () { exSel = {}; H.render(); };

  function getSelectedExams() {
    var ids = Object.keys(exSel).filter(function (id) { return !!exSel[id]; });
    var all = S.exams.concat(S.archived || []);
    return ids.map(function (id) {
      for (var i = 0; i < all.length; i++) { if (all[i].id === id) return all[i]; }
      return null;
    }).filter(Boolean);
  }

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
    A.__curExIds = sorted.map(function (e) { return e.id; });
    var allChecked = sorted.length > 0 && sorted.every(function (e) { return !!exSel[e.id]; });

    return H.table([
      '<input type="checkbox" aria-label="Pilih semua ujian pada daftar" onchange="A.exSelAll(this.checked)"' + (allChecked ? " checked" : "") + ">",
      "Ujian", "Mata Pelajaran", "Tanggal", "Kesiapan", "Kelas & Akses", "Aksi"
    ], sorted.map(function (e) {
      var ks = Object.keys(e.acc);
      var prepCol = e.archived ? '<span class="meta">Diarsipkan</span>' : H.B.prep(e.prep);
      var accCol = e.prep === "DRAFT"
        ? '<div class="stack"><span class="meta">Belum bisa dibuka</span>' + (ks.length ? '<span class="meta">Target: ' + ks.map(function (c) { return "Kelas " + c; }).join(", ") + "</span>" : "") + "</div>"
        : (ks.length
            ? '<div class="stack">' + ks.map(function (c) { return '<div class="cls-acc-row"><span class="mono cls-tag">Kelas ' + c + "</span>" + H.B.access(e.acc[c].st) + "</div>"; }).join("") + "</div>"
            : '<span class="meta">Pilih kelas sasaran</span>');
      var actCol = '<div class="td-acts">' + (e.archived
        ? '<button type="button" class="btn ghost" onclick="' + call("exPreview", e.id) + '">Pratinjau</button>'
        : (e.prep === "DRAFT"
            ? '<button type="button" class="btn ghost" onclick="' + call("exEdit", e.id) + '">Lanjutkan</button><button type="button" class="btn ghost" onclick="' + call("exPreview", e.id) + '">Pratinjau</button>'
            : (ks.length ? '<button type="button" class="btn ghost" onclick="' + call("monGo", ks[0], e.id, "working") + '">Pantau</button>' : "") + '<button type="button" class="btn ghost" onclick="' + call("exEdit", e.id) + '">Kelola soal</button><button type="button" class="btn ghost" onclick="' + call("exPreview", e.id) + '">Pratinjau</button>')) + "</div>";
      var chkCol = '<input type="checkbox" aria-label="Pilih ' + esc(e.title) + '"' + (exSel[e.id] ? " checked" : "") + ' onchange="A.exSel(\'' + e.id + '\',this.checked)">';
      return [chkCol, "<b>" + esc(e.title) + "</b>", esc(inferSubject(e)), '<span class="meta">' + esc(e.created) + "</span>", prepCol, accCol, actCol];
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
      if (exF.st === "ARCHIVED") mine = S.archived.filter(function (e) { return e.by === S.teacherName; });
      var stOpts = [["Semua", "Semua status"], ["OPEN", "Sedang berlangsung"], ["NOT_OPEN", "Belum dimulai"], ["CLOSED", "Akses ditutup atau selesai"], ["DRAFT", "Draf"], ["ARCHIVED", "Diarsipkan"]];
      var clsOpts = [["Semua", "Semua kelas"]].concat(CLASSES.map(function (c) { return [c, "Kelas " + c]; }));
      var picked = getSelectedExams();
      var selCount = picked.length;
      var bulkBar = "";
      if (selCount > 0) {
        bulkBar = '<div class="bulkbar box tone-neutral" style="margin:10px 0;padding:10px 14px;background:var(--slate-50);border:1px solid var(--border);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:space-between;gap:10px 14px;flex-wrap:wrap">' +
          '<div class="bulk-sel" style="font-weight:600;color:var(--slate-700)"><b>' + selCount + '</b> ujian dipilih</div>' +
          '<div class="act-group" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<button type="button" class="btn ghost" onclick="A.exArcMultiAsk()">' + H.icon("file") + ' Arsipkan (' + selCount + ')</button>' +
            '<button type="button" class="btn danger" onclick="A.exDelMultiAsk()">' + H.icon("trash") + ' Hapus Permanen (' + selCount + ')</button>' +
            '<button type="button" class="btn ghost" onclick="A.exSelClear()">Batal Pilihan</button>' +
          '</div>' +
        '</div>';
      }
      return H.head("W09", "Ujian dan Soal", "Kelola draf, ujian mendatang, ujian aktif, dan soal pada satu tempat " + H.sample(),
        H.btn("Bank Soal", "", "A.go('/questions')") + H.btn(H.icon("plus") + " Buat Ujian Baru", "primary", "A.exNew()", true)) +
        '<div class="filters">' +
        '<input type="text" class="f-search" placeholder="Cari judul ujian atau mata pelajaran…" aria-label="Cari ujian" value="' + esc(exF.q) + '" oninput="A.exFilter(\'q\',this.value)">' +
        '<select aria-label="Filter kelas" onchange="A.exFilter(\'cls\',this.value)">' + clsOpts.map(function (o) { return '<option value="' + o[0] + '"' + (exF.cls === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>" +
        '<select aria-label="Filter status ujian" onchange="A.exFilter(\'st\',this.value)">' + stOpts.map(function (o) { return '<option value="' + o[0] + '"' + (exF.st === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>" +
        "</div>" +
        bulkBar +
        H.info("neutral", "Menyimpan draf atau menandai ujian <b>siap digunakan</b> tidak membuka akses siswa. Admin yang membuka akses per kelas.") +
        examsTable(mine) +
        '<div class="count">' + num(mine.length) + " ujian terdaftar (contoh)</div>";
    }
  });

  /* ---------- T-03: arsip & hapus permanen ujian (Guru) ---------- */
  function openClasses(e) { return Object.keys(e.acc || {}).filter(function (c) { return e.acc[c].st === "OPEN"; }); }
  function examUse(e) {
    var n = Sim.attempts().filter(function (a) { return a.examId === e.id; }).length;
    Object.keys(PART).forEach(function (k) { if (k.split("|")[0] === e.id) PART[k].forEach(function (r) { if (!r.deleted && r.att !== "NONE") n++; }); });
    return { att: n, cls: Object.keys(e.acc || {}).length, grants: S.grants.filter(function (g) { return g.e === e.title; }).length };
  }
  function blockOpen(e, verb) {
    var oc = openClasses(e); if (!oc.length) return false;
    A.modal(verb + " belum bisa dilakukan", "<p style='margin:0'>Ujian <b>" + esc(e.title) + "</b> sedang berlangsung di Kelas " + oc.join(", ") + ". Minta Admin menutup atau menyelesaikan akses ujian terlebih dahulu.</p>");
    return true;
  }
  function dropExam(id) {
    [S.exams, S.archived].forEach(function (arr) { var i = arr.findIndex(function (x) { return x.id === id; }); if (i >= 0) arr.splice(i, 1); });
  }

  A.exArcMultiAsk = function () {
    var picked = getSelectedExams();
    if (!picked.length) { A.toast("Pilih ujian yang ingin diarsipkan terlebih dahulu."); return; }
    var blocked = picked.filter(function (e) { return openClasses(e).length > 0; });
    if (blocked.length > 0) {
      var ocList = blocked.map(function (e) {
        return "<li><b>" + esc(e.title) + "</b> (sedang berlangsung di Kelas " + esc(openClasses(e).join(", ")) + ")</li>";
      }).join("");
      A.modal("Pengarsipan belum bisa dilakukan",
        "<p style='margin:0'>Sebagian atau seluruh ujian yang dipilih sedang berlangsung di kelas:</p>" +
        "<ul style='margin:8px 0;padding-left:20px'>" + ocList + "</ul>" +
        "<p class='meta' style='margin-bottom:0'>Ujian yang sedang berlangsung tidak boleh diarsipkan. Minta Admin menutup atau menyelesaikan akses ujian terlebih dahulu.</p>",
        '<button class="btn" onclick="A.close()">Mengerti</button>');
      return;
    }
    var toArchive = picked.filter(function (e) { return !e.archived; });
    if (!toArchive.length) {
      A.toast("Seluruh ujian yang dipilih sudah berada pada status diarsipkan.");
      return;
    }
    var listHtml = "<ul style='margin:8px 0 12px;padding-left:20px;max-height:160px;overflow-y:auto'>" +
      toArchive.map(function (e) { return "<li><b>" + esc(e.title) + "</b> (" + esc(inferSubject(e)) + ")</li>"; }).join("") +
      "</ul>";
    var title = toArchive.length === 1 ? "Arsipkan ujian?" : "Arsipkan " + toArchive.length + " ujian?";
    A.modal(title,
      "<p style='margin:0'>" + (toArchive.length === 1 ? "<b>" + esc(toArchive[0].title) + "</b>" : "Daftar ujian yang akan diarsipkan (" + toArchive.length + "):") + "</p>" +
      (toArchive.length > 1 ? listHtml : "") +
      "<p style='margin:8px 0 0'>Ujian disembunyikan dari daftar aktif Guru dan Admin serta tidak lagi ditawarkan kepada siswa. Nilai, jawaban, dan riwayat <b>tetap tersimpan</b>. Ujian dapat dilihat lewat filter <b>Diarsipkan</b>.</p>" +
      "<p class='meta' style='margin-bottom:0'>Pengarsipan tidak menghapus data. Untuk menghapus, gunakan Hapus Permanen.</p>",
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.exArcMultiDo()">' + (toArchive.length === 1 ? "Arsipkan Ujian" : "Konfirmasi Arsipkan (" + toArchive.length + ")") + '</button>');
  };

  A.exArcMultiDo = function () {
    var picked = getSelectedExams().filter(function (e) { return !e.archived && !openClasses(e).length; });
    if (!picked.length) { A.close(); return; }
    picked.forEach(function (e) {
      dropExam(e.id);
      e.archived = true;
      S.archived.push(e);
      if (S.mon && S.mon.exam === e.id) { S.mon.exam = null; S.mon.detailStu = null; }
      if (S.acc && S.acc.sel) delete S.acc.sel[e.id];
      S.audit("Arsipkan ujian: " + e.title, "Exam", "Nilai dan riwayat tetap tersimpan");
    });
    publish();
    var count = picked.length;
    exSel = {};
    A.close();
    A.toast("SIMULASI: " + count + " ujian diarsipkan. Nilai dan riwayat tetap tersimpan.");
    H.render();
  };

  A.exArcAsk = function (id) {
    exSel = {};
    exSel[id] = true;
    A.exArcMultiAsk();
  };
  A.exArc = function (id) {
    exSel = {};
    exSel[id] = true;
    A.exArcMultiDo();
  };

  A.exDelMultiAsk = function () {
    var picked = getSelectedExams();
    if (!picked.length) { A.toast("Pilih ujian yang ingin dihapus permanen terlebih dahulu."); return; }
    var blocked = picked.filter(function (e) { return openClasses(e).length > 0; });
    if (blocked.length > 0) {
      var ocList = blocked.map(function (e) {
        return "<li><b>" + esc(e.title) + "</b> (sedang berlangsung di Kelas " + esc(openClasses(e).join(", ")) + ")</li>";
      }).join("");
      A.modal("Penghapusan permanen belum bisa dilakukan",
        "<p style='margin:0'>Sebagian atau seluruh ujian yang dipilih sedang berlangsung di kelas:</p>" +
        "<ul style='margin:8px 0;padding-left:20px'>" + ocList + "</ul>" +
        "<p class='meta' style='margin-bottom:0'>Ujian yang sedang berlangsung tidak boleh dihapus. Minta Admin menutup atau menyelesaikan akses ujian terlebih dahulu.</p>",
        '<button class="btn" onclick="A.close()">Mengerti</button>');
      return;
    }
    var totalAtt = 0, totalClasses = 0, totalGrants = 0;
    picked.forEach(function (e) {
      var u = examUse(e);
      totalAtt += u.att;
      totalClasses += u.cls;
      totalGrants += u.grants;
    });
    var listHtml = "<ul style='margin:8px 0 10px;padding-left:20px;max-height:140px;overflow-y:auto'>" +
      picked.map(function (e) { return "<li><b>" + esc(e.title) + "</b> (" + esc(inferSubject(e)) + ")</li>"; }).join("") +
      "</ul>";
    var title = picked.length === 1 ? "Hapus ujian secara permanen?" : "Hapus " + picked.length + " ujian secara permanen?";
    A.modal(title,
      (picked.length === 1 ? "<p style='margin:0'><b>" + esc(picked[0].title) + "</b></p>" : "<p style='margin:0'>Daftar ujian yang akan dihapus permanen (" + picked.length + "):</p>" + listHtml) +
      "<p style='margin:10px 0 4px'>Yang akan ikut terhapus secara permanen:</p><ul style='margin:0 0 10px;padding-left:20px'>" +
      "<li>Naskah soal, kunci jawaban, dan pengaturan ujian</li><li>Pengaturan akses untuk <b class='num'>" + totalClasses + "</b> kelas</li>" +
      "<li>Percobaan siswa (<b class='num'>" + totalAtt + "</b> tercatat) beserta jawaban dan nilainya</li><li>Izin remedial untuk ujian ini (<b class='num'>" + totalGrants + "</b> izin tercatat)</li></ul>" +
      "<p class='meta' style='margin-bottom:0'>Catatan audit tetap disimpan. Tindakan ini tidak dapat dibatalkan. Untuk hanya menyembunyikan ujian dengan nilai tetap tersimpan, gunakan <b>Arsipkan</b>.</p>",
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.exDelMultiDo()">' + (picked.length === 1 ? "Hapus Permanen" : "Konfirmasi Hapus Permanen (" + picked.length + ")") + '</button>');
  };

  A.exDelMultiDo = function () {
    var picked = getSelectedExams().filter(function (e) { return !openClasses(e).length; });
    if (!picked.length) { A.close(); return; }
    var count = picked.length;
    picked.forEach(function (e) {
      var u = examUse(e);
      dropExam(e.id);
      Sim.deleteExamAttempts(e.id);
      Object.keys(PART).forEach(function (k) { if (k.split("|")[0] === e.id) delete PART[k]; });
      Object.keys(S.pub || {}).forEach(function (k) { if (k.split("|")[0] === e.id) delete S.pub[k]; });
      Object.keys(S.stuDetails || {}).forEach(function (k) { if (k.split("|")[0] === e.id) delete S.stuDetails[k]; });
      S.grants = S.grants.filter(function (g) { return g.e !== e.title; });
      if (S.grading) S.grading.items = S.grading.items.filter(function (x) { return x.examId !== e.id; });
      if (S.mon && S.mon.exam === e.id) { S.mon.exam = null; S.mon.detailStu = null; }
      if (S.acc && S.acc.sel) delete S.acc.sel[e.id];
      S.audit("Hapus permanen ujian: " + e.title, "Exam", "Ikut terhapus: " + u.att + " percobaan siswa, " + u.grants + " izin remedial");
    });
    if (S.fixGrading) S.fixGrading();
    publish();
    exSel = {};
    A.close();
    A.toast("SIMULASI: " + count + " ujian dan data terkaitnya dihapus permanen.");
    H.render();
  };

  A.exDelAsk = function (id) {
    exSel = {};
    exSel[id] = true;
    A.exDelMultiAsk();
  };
  A.exDel = function (id) {
    exSel = {};
    exSel[id] = true;
    A.exDelMultiDo();
  };

  /* ---------- Pembuat ujian ---------- */
  function blankDraft() { return { id: null, title: "", classes: [], qs: [], settings: { shuffleQ: false, shuffleOpt: false } }; }
  function newQ(t) {
    var id = Sim.uid("q"), base = { id: id, t: t, text: "", html: "", points: t === "es" ? 10 : 5, required: true };
    if (t === "pg") { base.opts = ["", "", "", ""]; base.optIds = [Sim.uid("o"), Sim.uid("o"), Sim.uid("o"), Sim.uid("o")]; base.optImgs = []; base.key = null; }
    else if (t === "bs") base.key = null;
    else if (t === "js") { base.ans = ""; base.keys = [""]; }
    else base.guide = "";
    return base;
  }
  A.exNew = function () { S.draft = blankDraft(); A.go("/exams/new"); };
  A.exEdit = function (id) {
    var e = exById(id); if (!e) return;
    var clonedQs = JSON.parse(JSON.stringify(e.qs));
    clonedQs.forEach(function (q) {
      if (q.t === "js") {
        if (!Array.isArray(q.keys) || !q.keys.length) {
          q.keys = (typeof q.ans === "string" && q.ans.length) ? [q.ans] : [""];
        }
        if (q.ans === undefined) q.ans = q.keys[0] || "";
      }
    });
    S.draft = { id: e.id, title: e.title, classes: Object.keys(e.acc), qs: clonedQs, settings: { shuffleQ: !!(e.settings && e.settings.shuffleQ), shuffleOpt: !!(e.settings && e.settings.shuffleOpt) } };
    A.go("/exams/new");
  };
  A.dSet = function (f, v) { S.draft[f] = v; };
  A.dSettings = function (k, v) { S.draft.settings[k] = !!v; };
  A.dCls = function (c, on) { var a = S.draft.classes, i = a.indexOf(c); if (on && i < 0) a.push(c); if (!on && i >= 0) a.splice(i, 1); };
  // Dipanggil editor rich-text pada setiap perubahan; menyimpan HTML tersanitasi + teks polos ke model soal.
  A.dRich = function (i, ed) { var q = S.draft && S.draft.qs[i]; if (!q) return; q.html = Rich.sanitize(ed.innerHTML); q.text = Rich.text(q.html); liveSummary(); };
  A.dQ = function (i, f, v) {
    var q = S.draft && S.draft.qs && S.draft.qs[i];
    if (!q) return;
    q[f] = v;
    if (f === "ans" && q.t === "js") {
      q.keys = q.keys || [""];
      q.keys[0] = v;
    }
    liveSummary();
  };
  A.dSetJsKey = function (i, ki, v) {
    var q = S.draft && S.draft.qs && S.draft.qs[i];
    if (!q) return;
    q.keys = q.keys || [""];
    q.keys[ki] = v;
    q.ans = q.keys[0] || "";
    liveSummary();
  };
  A.dAddJsKey = function (i) {
    var q = S.draft && S.draft.qs && S.draft.qs[i];
    if (!q) return;
    q.keys = q.keys || [];
    q.keys.push("");
    H.render();
  };
  A.dDelJsKey = function (i, ki) {
    var q = S.draft && S.draft.qs && S.draft.qs[i];
    if (!q || !q.keys || q.keys.length <= 1) return;
    q.keys.splice(ki, 1);
    q.ans = q.keys[0] || "";
    H.render();
  };
  A.dOpt = function (i, j, v) { S.draft.qs[i].opts[j] = v; };
  A.dKey = function (i, k) { S.draft.qs[i].key = k; };
  A.dPts = function (i, v) {
    if (!S.draft || !S.draft.qs[i]) return;
    var n = v === "" ? "" : Number(v);
    S.draft.qs[i].points = (v === "" || isNaN(n)) ? "" : n;
    liveSummary();
  };
  A.dReq = function (i, on) {
    if (!S.draft || !S.draft.qs[i]) return;
    S.draft.qs[i].required = !!on;
  };
  A.dType = function (i, t) {
    var o = S.draft.qs[i], n = newQ(t);
    n.id = o.id; n.text = o.text; n.html = o.html;
    if (o.points !== undefined && o.points !== "") n.points = o.points;
    if (o.required !== undefined) n.required = o.required;
    S.draft.qs[i] = n; H.render();
  };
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
    q.opts.splice(j, 1); q.optIds.splice(j, 1);
    if (q.optImgs) q.optImgs.splice(j, 1);
    if (q.optImgSizes) q.optImgSizes.splice(j, 1);
    if (q.key === j) q.key = null; else if (q.key !== null && q.key > j) q.key--;
    H.render();
  };
  A.dOptImg = function (i, j) {
    Rich.pickImage(function (u) {
      if (!/^data:image\/(png|jpeg|gif|webp);base64,/.test(u)) { A.toast("Format gambar tidak didukung."); return; }
      var q = S.draft.qs[i];
      q.optImgs = q.optImgs || [];
      q.optImgs[j] = u;
      q.optImgSizes = q.optImgSizes || [];
      q.optImgSizes[j] = 160;
      H.render();
      A.toast("Gambar ditambahkan pada pilihan " + "ABCDE"[j] + ". Tarik sudut gambar untuk mengatur ukuran.");
    });
  };
  A.dOptImgDel = function (i, j) {
    var q = S.draft.qs[i];
    if (q.optImgs) q.optImgs[j] = null;
    if (q.optImgSizes) q.optImgSizes[j] = null;
    H.render();
    A.toast("Gambar pilihan dihapus.");
  };
  A.setOptImgSize = function (qi, oi, w) {
    if (!S.draft || !S.draft.qs || !S.draft.qs[qi]) return;
    var q = S.draft.qs[qi];
    q.optImgSizes = q.optImgSizes || [];
    q.optImgSizes[oi] = w;
    liveSummary();
  };
  function liveSummary() { var el = document.getElementById("qsum"); if (el) el.textContent = countText({ qs: S.draft.qs }); }

  function qCard(q, i, total) {
    var L = "ABCDE", body = "";
    if (q.t === "pg") {
      body = '<div class="f-label">Pilihan jawaban <span class="meta">(pilih satu sebagai kunci jawaban; kunci tidak tampil di pratinjau siswa)</span></div>' +
        q.opts.map(function (o, j) {
          var img = q.optImgs && q.optImgs[j];
          var imgW = (q.optImgSizes && q.optImgSizes[j]) ? q.optImgSizes[j] : null;
          var imgStyle = imgW ? ' style="width:' + imgW + 'px;max-width:100%;height:auto;"' : '';
          return '<div class="row opt-row"><input type="radio" name="key' + i + '" ' + (q.key === j ? "checked" : "") + ' aria-label="Jadikan pilihan ' + L[j] + ' sebagai kunci" onchange="' + call("dKey", i, j) + '">' +
            '<b class="mono opt-l">' + L[j] + '</b><input type="text" dir="auto" style="flex:1;min-width:140px" aria-label="Teks pilihan ' + L[j] + ' soal ' + (i + 1) + '" value="' + esc(o) + '" placeholder="Teks pilihan ' + L[j] + '" oninput="A.dOpt(' + i + ',' + j + ',this.value)">' +
            (img ? '<span class="opt-img-wrap"><img class="opt-img" data-qi="' + i + '" data-oi="' + j + '" src="' + img + '"' + imgStyle + ' alt="Gambar pilihan ' + L[j] + '"><button type="button" class="btn ghost" aria-label="Hapus gambar pilihan ' + L[j] + ' soal ' + (i + 1) + '" onclick="' + call("dOptImgDel", i, j) + '">Hapus gambar</button></span>'
              : '<button type="button" class="btn ghost opt-img-btn" aria-label="Tambahkan gambar pada pilihan ' + L[j] + ' soal ' + (i + 1) + '" title="Tambahkan gambar" onclick="' + call("dOptImg", i, j) + '">' + H.icon("image") + '<span class="opt-img-lbl">Tambahkan gambar</span></button>') +
            (q.opts.length > 2 ? '<button type="button" class="btn ghost" aria-label="Hapus pilihan ' + L[j] + '" title="Hapus pilihan" onclick="' + call("dDelOpt", i, j) + '">' + H.icon("trash") + "</button>" : "") + "</div>";
        }).join("") +
        (q.opts.length < 5 ? '<button type="button" class="btn ghost" onclick="' + call("dAddOpt", i) + '">' + H.icon("plus") + " Tambah pilihan</button>" : "");
    } else if (q.t === "bs") {
      body = '<div class="f-label">Kunci jawaban</div><div class="row" style="gap:18px">' + [["T", "Benar"], ["F", "Salah"]].map(function (x) {
        return '<label class="inl"><input type="radio" name="bs' + i + '" ' + (q.key === x[0] ? "checked" : "") + " onchange=\"A.dQ(" + i + ",'key','" + x[0] + "')\"> " + x[1] + "</label>";
      }).join("") + "</div>";
    } else if (q.t === "js") {
      var keysList = (Array.isArray(q.keys) && q.keys.length) ? q.keys : (q.ans ? [q.ans] : [""]);
      q.keys = keysList;
      body = '<div class="f-label">Kunci jawaban & alternatif yang diterima (D-64)</div>' +
        '<div class="js-keys-wrap" style="display:flex;flex-direction:column;gap:8px;margin-bottom:8px">' +
        keysList.map(function (kVal, ki) {
          var isPrimary = ki === 0;
          var keyLbl = isPrimary ? "Kunci Utama" : "Alternatif " + ki;
          return '<div class="row js-key-row" style="gap:8px;align-items:center">' +
            '<span class="badge" style="min-width:96px;justify-content:center;font-size:12px;' + (isPrimary ? 'background:var(--sky-100);color:var(--sky-900);border:1px solid var(--sky-300)' : '') + '">' + esc(keyLbl) + '</span>' +
            '<input type="text" class="js-key-input" style="width:min(360px,100%)" aria-label="' + (isPrimary ? ('Jawaban singkat soal ' + (i + 1)) : ('Alternatif ' + ki + ' soal ' + (i + 1))) + '" value="' + esc(kVal) + '" placeholder="Ketik jawaban yang diterima..." oninput="A.dSetJsKey(' + i + ',' + ki + ',this.value)">' +
            (!isPrimary ? '<button type="button" class="btn ghost danger js-key-del" aria-label="Hapus ' + esc(keyLbl) + ' soal ' + (i + 1) + '" onclick="A.dDelJsKey(' + i + ',' + ki + ')">' + H.icon("trash") + ' Hapus</button>' : '') +
          '</div>';
        }).join("") +
        '</div>' +
        '<div style="margin:4px 0 8px"><button type="button" class="btn ghost js-add-key-btn" onclick="A.dAddJsKey(' + i + ')">' + H.icon("plus") + ' Tambah Alternatif Jawaban</button></div>' +
        '<p class="meta" style="margin:4px 0 0">Sistem membandingkan huruf kecil/besar tanpa spasi awal/akhir (trim). Tanda baca dipertahankan. Jika jawaban siswa cocok dengan salah satu alternatif di atas, otomatis dinilai penuh. Jika tidak cocok, masuk ke antrean pemeriksaan Guru (D-64).</p>';
    } else {
      body = '<div class="f-label">Pedoman penilaian <span class="meta">(opsional, hanya terlihat Guru)</span></div><textarea rows="2" aria-label="Pedoman esai soal ' + (i + 1) + '" oninput="A.dQ(' + i + ",'guide',this.value)\">" + esc(q.guide || "") + "</textarea>" +
        '<p class="meta" style="margin:6px 0 0">Esai diperiksa manual oleh Guru. Prototipe ini tidak menilai esai secara otomatis.</p>';
    }
    var typeSel = '<select aria-label="Tipe soal ' + (i + 1) + '" onchange="A.dType(' + i + ',this.value)">' +
      Object.keys(TYPE_LABEL).map(function (k) { return '<option value="' + k + '"' + (k === q.t ? " selected" : "") + ">" + TYPE_LABEL[k] + "</option>"; }).join("") + "</select>";
    var ptsVal = q.points !== undefined && q.points !== null ? q.points : (q.t === "es" ? 10 : 5);
    var ptsCtrl = '<label class="q-pts-box" for="qpts' + i + '"><span>Poin</span>' +
      '<input id="qpts' + i + '" type="number" min="1" max="100" class="q-pts-in num" aria-label="Poin soal ' + (i + 1) + '" value="' + esc(String(ptsVal)) + '" oninput="A.dPts(' + i + ',this.value)">' +
      '</label>';
    var reqCtrl = '<label class="inl q-req-box" for="qreq' + i + '">' +
      '<input id="qreq' + i + '" type="checkbox" ' + (q.required !== false ? "checked" : "") + ' onchange="A.dReq(' + i + ',this.checked)">' +
      '<span>Wajib diisi</span></label>';
    var ctl = '<span class="q-ctl right"><button type="button" class="btn ghost" aria-label="Pindahkan soal ' + (i + 1) + ' ke atas" ' + (i === 0 ? "disabled" : "") + ' onclick="' + call("dMove", i, -1) + '">↑</button>' +
      '<button type="button" class="btn ghost" aria-label="Pindahkan soal ' + (i + 1) + ' ke bawah" ' + (i === total - 1 ? "disabled" : "") + ' onclick="' + call("dMove", i, 1) + '">↓</button>' +
      '<button type="button" class="btn ghost" aria-label="Hapus soal ' + (i + 1) + '" onclick="' + call("dDelAsk", i) + '">' + H.icon("trash") + " Hapus</button></span>";
    return '<div class="panel qcard"><div class="row qcard-head" style="margin-bottom:8px"><span class="stepno" aria-label="Urutan ' + (i + 1) + '">' + (i + 1) + "</span>" + typeSel + ptsCtrl + reqCtrl + ctl + "</div>" +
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
        var pts = Number(q.points);
        if (q.points === "" || isNaN(pts) || pts <= 0) m.push(n + "poin soal harus lebih dari 0.");
        if (q.t === "pg") {
          var filled = q.opts.filter(function (o) { return o.trim(); }).length;
          if (filled < 2) m.push(n + "isi minimal dua pilihan jawaban.");
          if (q.key === null || !q.opts[q.key] || !q.opts[q.key].trim()) m.push(n + "tentukan kunci jawaban yang pilihannya terisi.");
        }
        if (q.t === "bs" && !q.key) m.push(n + "tentukan kunci Benar atau Salah.");
        if (q.t === "js") {
          var ks = getJsKeys(q);
          var hasValid = ks.some(function (k) { return String(k).trim().length > 0; });
          if (!hasValid) m.push(n + "isi jawaban singkat yang diterima.");
        }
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
    e.qs.forEach(function (q) {
      if (q.t === "js") {
        if (!Array.isArray(q.keys) || !q.keys.length) {
          q.keys = (typeof q.ans === "string" && q.ans.length) ? [q.ans] : [""];
        }
        q.ans = q.keys[0] || "";
      }
    });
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
      if (q.t === "pg") o = a.optOrder.map(function (j, k) { var optW = (q.optImgSizes && q.optImgSizes[j]) ? q.optImgSizes[j] : null; var optStyle = optW ? ' style="width:' + optW + 'px;max-width:100%;height:auto;"' : ""; return '<div class="q" style="margin:4px 0" dir="auto">' + L[k] + ". " + esc(q.opts[j] || "…") + (q.optImgs && q.optImgs[j] ? '<img class="opt-img" src="' + q.optImgs[j] + '"' + optStyle + ' alt="Gambar pilihan ' + L[k] + '">' : "") + "</div>"; }).join("");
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
    if (on) examsFor(S.acc.cls, true).forEach(function (e) { if (e.acc[S.acc.cls].st !== "COMPLETED") S.acc.sel[e.id] = true; });
    H.render();
  };
  function selIds() { return Object.keys(S.acc.sel).filter(function (id) { return S.acc.sel[id]; }); }
  function refreshBulk() { var el = document.getElementById("selCount"); if (el) el.textContent = selIds().length + " dipilih"; }
  function eligible(e, cls, act) {
    var a = ACT[act], r = e.acc[cls];
    if (!r) return "Tidak ada untuk kelas ini";
    if (a.ready && e.prep !== "READY") return "Masih draf Guru";
    if (a.from.indexOf(r.st) < 0) return "Status saat ini: " + ({ NOT_OPEN: "belum dimulai", OPEN: "sedang berlangsung", ACCESS_CLOSED: "akses ditutup", COMPLETED: "selesai" }[r.st]);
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
      var prev = e.acc[cls];
      e.acc[cls] = { st: a.to, at: "Baru saja (simulasi)", autoOpen: prev.autoOpen || "", autoClose: prev.autoClose || "", ov: act === "open" ? "FORCE_OPEN" : act === "close" ? "LOCKED_CLOSED" : null };
      done.push(e);
      S.accessHistory.unshift(["Baru saja (simulasi)", "Admin Contoh", a.verb + ": " + e.title + " · Kelas " + cls, ""]);
      pushNotif(["teacher"], "Akses ujian", "Akses ujian berubah", "Kelas " + cls + " · " + e.title + " → " + ({ OPEN: "Sedang berlangsung", ACCESS_CLOSED: "Akses Ditutup", COMPLETED: "Selesai" }[a.to]) + " oleh Admin", "/exams");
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
  /* ---------- T-08: jadwal otomatis & reset override ---------- */
  A.accSched = function (id) {
    var e = exById(id), r = e && e.acc[S.acc.cls]; if (!r || r.st === "COMPLETED") return;
    A.modal("Atur jadwal otomatis", "<p style='margin:0'><b>" + esc(e.title) + "</b> - Kelas " + S.acc.cls + "</p>" +
      '<label class="f" for="sa">Buka otomatis (opsional)</label><input id="sa" type="datetime-local" style="width:100%" value="' + esc(r.autoOpen || "") + '">' +
      '<label class="f" for="sb">Tutup otomatis (opsional)</label><input id="sb" type="datetime-local" style="width:100%" value="' + esc(r.autoClose || "") + '"><div class="err" id="sce"></div>' +
      "<p class='meta' style='margin-bottom:0'>Waktu mengikuti zona waktu sekolah. Kosongkan kedua kolom untuk tanpa jadwal. Selama <b>override manual</b> aktif, jadwal tidak dijalankan. Ujian berstatus Selesai tidak dapat dijadwalkan.</p>",
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="' + call("accSchedDo", id) + '" data-online>Simpan jadwal</button>');
  };
  A.accSchedDo = function (id) {
    var e = exById(id), r = e && e.acc[S.acc.cls]; if (!r || r.st === "COMPLETED") { A.close(); return; }
    var a = document.getElementById("sa").value, b = document.getElementById("sb").value;
    if (a && b && Date.parse(b) <= Date.parse(a)) { document.getElementById("sce").textContent = "Waktu tutup harus setelah waktu buka."; return; }
    r.autoOpen = a; r.autoClose = b;
    S.accessHistory.unshift(["Baru saja (simulasi)", "Admin Contoh", "Atur jadwal: " + e.title + " - Kelas " + S.acc.cls + " (buka " + (a || "-") + ", tutup " + (b || "-") + ")", ""]);
    publish(); A.close(); A.toast("SIMULASI: jadwal disimpan. Penjalan jadwal otomatis berada di backend (Stage 4)."); H.render();
  };
  A.accReset = function (id) {
    var e = exById(id), r = e && e.acc[S.acc.cls]; if (!r || r.st === "COMPLETED" || !r.ov) return;
    A.modal("Reset override manual?", "<p style='margin:0'><b>" + esc(e.title) + "</b> - Kelas " + S.acc.cls + "</p><p style='margin:8px 0 0'>Keputusan manual Admin dihapus dan status akses diperbarui mengikuti jadwal otomatis saat ini.</p><p class='meta' style='margin-bottom:0'>Status Selesai tidak terpengaruh oleh reset override.</p>",
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="' + call("accResetDo", id) + '" data-online>Reset override</button>');
  };
  A.accResetDo = function (id) {
    var e = exById(id), r = e && e.acc[S.acc.cls]; if (!r || r.st === "COMPLETED" || !r.ov) { A.close(); return; }
    var now = Date.now(), o = r.autoOpen ? Date.parse(r.autoOpen) : NaN, c = r.autoClose ? Date.parse(r.autoClose) : NaN, to = r.st;
    if (!isNaN(c) && now >= c) to = "ACCESS_CLOSED"; else if (!isNaN(o)) to = now >= o ? "OPEN" : "NOT_OPEN";
    r.ov = null; r.st = to; r.at = "Baru saja (simulasi)";
    S.accessHistory.unshift(["Baru saja (simulasi)", "Admin Contoh", "Reset override: " + e.title + " - Kelas " + S.acc.cls + " (status mengikuti jadwal)", ""]);
    publish(); A.close(); A.toast("SIMULASI: override dihapus. Status mengikuti jadwal."); H.render();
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

  function classSelect(cur, fn) {
    return '<div class="cls-select-wrap">' +
      '<div class="cls-select-box">' +
        '<select id="monClsSelect" class="cls-select" aria-label="Pilih kelas" onchange="A.' + fn + '(this.value||null)">' +
          '<option value=""' + (!cur ? " selected" : "") + '>Pilih kelas…</option>' +
          CLASSES.map(function (c) {
            return '<option value="' + c + '"' + (c === cur ? " selected" : "") + '>Kelas ' + c + '</option>';
          }).join("") +
        '</select>' +
        '<span class="cls-select-arrow" aria-hidden="true">▼</span>' +
      '</div>' +
    '</div>';
  }

  function hasSched(r) { return !!(r.autoOpen || r.autoClose); }
  function fmtDt(v) { if (!v) return "-"; var d = new Date(v); return isNaN(d.getTime()) ? esc(v) : d.toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
  function accTimeInfo(r) {
    var base = accTimeBase(r);
    if (r.st === "COMPLETED" || !hasSched(r)) return base;
    var x = '<div class="meta">Jadwal otomatis: buka ' + fmtDt(r.autoOpen) + " - tutup " + fmtDt(r.autoClose) + "</div>";
    if (r.ov) x += '<div class="meta" style="font-weight:600;color:var(--caution-fg)">Override manual aktif (' + (r.ov === "LOCKED_CLOSED" ? "ditutup manual" : "dibuka manual") + "): jadwal otomatis tidak berjalan.</div>";
    return '<div class="stack">' + base + x + "</div>";
  }
  function accTimeBase(r) {
    if (r.st === "NOT_OPEN") return '<span class="meta">Dibuka manual oleh Admin</span>';
    return '<span class="meta">' + ({ OPEN: "Dibuka", ACCESS_CLOSED: "Ditutup", COMPLETED: "Diselesaikan" }[r.st]) + " manual · " + esc(r.at || "—") + "</span>";
  }
  function accButtons(e, cls) {
    var base = accButtonsBase(e, cls), r = e.acc[cls];
    if (e.prep !== "READY" || r.st === "COMPLETED") return base; // COMPLETED: tidak ada kontrol biasa (buka/tutup/jadwal/reset)
    var extra = H.btn("Atur jadwal", "ghost", call("accSched", e.id), true) + (r.ov && hasSched(r) ? H.btn("Reset override", "ghost", call("accReset", e.id), true) : "");
    return base.replace(/<\/div>$/, extra + "</div>");
  }
  function accButtonsBase(e, cls) {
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
        out += '<div class="panel bulkbar"><div class="bulk-sel"><label class="inl"><input type="checkbox" aria-label="Pilih semua ujian siap pada kelas ini" onchange="A.accSelAll(this.checked)" ' + (nSel && nSel === ready.filter(function (e) { return e.acc[cls].st !== "COMPLETED"; }).length ? "checked" : "") + '> Pilih semua</label><span class="meta" id="selCount">' + nSel + ' dipilih</span></div><div class="act-group">' +
          H.btn("Buka akses terpilih", "", "A.accBulk('open')", true) + H.btn("Tutup akses terpilih", "", "A.accBulk('close')", true) +
          H.btn("Buka semua yang memenuhi syarat (" + openable + ")", "primary", "A.accAllEligible()", true) + "</div></div>";
        out += H.table(["", "Ujian", "Status Akses", "Waktu Perubahan", "Aksi"], ready.map(function (e) {
          var r = e.acc[cls], p = partOf(e.id, cls), w = p.filter(function (x) { return x.att === "IN_PROGRESS"; }).length;
          return ['<input type="checkbox" aria-label="Pilih ' + esc(e.title) + '" ' + (S.acc.sel[e.id] ? "checked" : "") + (r.st === "COMPLETED" ? " disabled" : "") + " onchange=\"A.accSel('" + e.id + "',this.checked)\">",
            "<b>" + esc(e.title) + '</b><div class="meta">Disiapkan ' + esc(e.by) + " · " + esc(e.created) + (w ? " · " + w + " sedang mengerjakan" : "") + "</div>",
            H.B.access(r.st), accTimeInfo(r), accButtons(e, cls)];
        }));
      }
      if (drafts.length) {
        out += '<h2 style="margin-top:18px">Belum bisa diatur</h2><div class="act-list">' + drafts.map(function (e) {
          return '<div class="act-row"><b>' + esc(e.title) + "</b>" + H.B.prep(e.prep) + '<span class="meta right">Masih draf Guru. Akses baru bisa diatur setelah Guru menandainya siap digunakan.</span></div>';
        }).join("") + "</div>";
      }
      out += '<h2>Riwayat perubahan akses</h2><div id="hist">' + histHtml() + "</div>";
      return out;
    }
  });

  /* =====================================================================
   * PEMANTAUAN DAN HASIL UJIAN (ADMIN & GURU)
   * ===================================================================== */
  S.mon = { cls: null, exam: null, tab: "working", detailStu: null, onlyUngraded: false };
  S.stuDetails = S.stuDetails || {};
  A.monCls = function (c) { S.mon.cls = c; S.mon.exam = null; S.mon.tab = "working"; S.mon.detailStu = null; S.mon.onlyUngraded = false; H.render(); };
  A.monExam = function (id) { S.mon.exam = id; S.mon.tab = "working"; S.mon.detailStu = null; S.mon.onlyUngraded = false; H.render(); };
  A.monBack = function () { S.mon.exam = null; S.mon.detailStu = null; S.mon.onlyUngraded = false; H.render(); };
  A.monTab = function (t) { S.mon.tab = t; S.mon.detailStu = null; S.mon.onlyUngraded = false; H.render(); };
  A.openStuDetail = function (stuKey) { S.mon.detailStu = stuKey; H.render(); };
  A.closeStuDetail = function () { S.mon.detailStu = null; H.render(); };
  A.showUngradedStudents = function (examId, cls) {
    if (cls) S.mon.cls = cls;
    if (examId) S.mon.exam = examId;
    S.mon.tab = "results";
    S.mon.detailStu = null;
    S.mon.onlyUngraded = true;
    H.render();
  };
  A.showAllStudents = function () {
    S.mon.onlyUngraded = false;
    H.render();
  };

  function accessIconOnly(st) {
    var m = {
      OPEN: ["positive", "clock", "Sedang berlangsung"],
      NOT_OPEN: ["neutral", "lockClosed", "Belum dimulai"],
      ACCESS_CLOSED: ["caution", "lockClosed", "Akses Ditutup"],
      COMPLETED: ["info", "circleCheck", "Selesai"]
    }[st] || ["neutral", "lockClosed", "Belum dimulai"];
    return '<span class="ctx-access-icon is-' + m[0] + '" title="' + m[2] + '" aria-label="' + m[2] + '">' + H.icon(m[1]) + "</span>";
  }

  function monTabs(e, cls) {
    var p = partOf(e.id, cls), c = function (k) { return p.filter(function (x) { return x.att === k; }).length; };
    return [
      ["working", "Sedang mengerjakan (" + c("IN_PROGRESS") + ")"],
      ["submitted", "Sudah mengirim (" + c("SUBMITTED") + ")"],
      ["results", "Nilai dan hasil"]
    ];
  }

  function getStuDetail(e, cls, stu) {
    S.stuDetails = S.stuDetails || {};
    var dKey = e.id + "|" + cls + "|" + stu.id;
    var rec = S.stuDetails[dKey];
    if (!rec || rec.qCount !== e.qs.length) {
      var targetObjPts = stu.baseProv != null ? stu.baseProv : (stu.prov != null ? stu.prov : 75);
      // Untuk ujian contoh dengan soal objektif, tentukan soal mana saja yang dijawab benar/salah agar total poin sesuai pengaturan soal
      var wrongSet = {};
      if (!stu.live) {
        var autoQs = [];
        e.qs.forEach(function (q, idx) {
          if (q.t === "pg" || q.t === "bs") autoQs.push({ idx: idx, pts: Number(q.points) > 0 ? Number(q.points) : 5 });
        });
        var maxAutoSum = autoQs.reduce(function (a, b) { return a + b.pts; }, 0);
        var needDrop = Math.max(0, maxAutoSum - targetObjPts);
        // Pilih indeks soal salah yang deterministik (dimulai dari soal ke-3 dst. agar tampak alami di daftar)
        var candOrder = autoQs.slice().sort(function (a, b) {
          var wa = (a.idx === 2 || a.idx === 6 || a.idx === 7) ? 0 : 1;
          var wb = (b.idx === 2 || b.idx === 6 || b.idx === 7) ? 0 : 1;
          return wa - wb || a.idx - b.idx;
        });
        candOrder.forEach(function (c) {
          if (needDrop >= c.pts) {
            wrongSet[c.idx] = true;
            needDrop -= c.pts;
          }
        });
      }
      var items = e.qs.map(function (q, idx) {
        var maxPts = Number(q.points); if (isNaN(maxPts) || maxPts <= 0) maxPts = q.t === "es" ? 10 : 5;
        var ua = stu.live && stu.rawAnswers ? stu.rawAnswers[q.id] : null;
        if (q.t === "pg") {
          var keyIdx = typeof q.key === "number" ? q.key : 0;
          var chosenIdx;
          if (stu.live) chosenIdx = ua && ua.optIndex !== undefined ? ua.optIndex : null;
          else chosenIdx = wrongSet[idx] ? ((keyIdx + 1) % Math.max(2, (q.opts || []).length)) : keyIdx;
          return { qId: q.id, t: "pg", chosenIdx: chosenIdx };
        }
        if (q.t === "bs") {
          var keyBs = q.key || "T";
          var chosenBs;
          if (stu.live) chosenBs = ua && ua.value ? (ua.value === "Benar" ? "T" : ua.value === "Salah" ? "F" : ua.value) : null;
          else chosenBs = wrongSet[idx] ? (keyBs === "T" ? "F" : "T") : keyBs;
          return { qId: q.id, t: "bs", chosenBs: chosenBs };
        }
        if (q.t === "js") {
          var ansTxt = "";
          if (stu.live) ansTxt = (ua && ua.value) || "";
          else if (q.id === "e2-q11") {
            if (stu.n === "Siswa Contoh D") ansTxt = "kondensasi awan";
            else if (stu.n === "Siswa Contoh G") ansTxt = "Kondensasii";
            else ansTxt = "Kondensasi";
          } else if (q.id === "e2-q12") {
            if (stu.n === "Siswa Contoh D") ansTxt = "penguapan air (evaporasi)";
            else if (stu.n === "Siswa Contoh G") ansTxt = "Evaporasiy";
            else ansTxt = "Evaporasi";
          } else if (q.id === "e2-q14") {
            if (stu.n === "Siswa Contoh D") ansTxt = "presipitasi hujan";
            else if (stu.n === "Siswa Contoh G") ansTxt = "hujan (presipitasi)";
            else ansTxt = "Presipitasi";
          } else ansTxt = q.ans || "Jawaban singkat siswa";
          var initStatus = "NEEDS_REVIEW";
          var initScore = null;
          var autoGraded = false;
          if (matchShortAnswer(ansTxt, q)) {
            initStatus = "DONE";
            initScore = maxPts;
            autoGraded = true;
          } else if (!stu.rev && stu.fin != null) {
            initStatus = "DONE";
            initScore = maxPts;
          }
          return { qId: q.id, t: "js", answer: ansTxt, status: initStatus, score: initScore, autoGraded: autoGraded };
        }
        // Esai / uraian (q.t === "es")
        var esTxt = "";
        if (stu.live) esTxt = (ua && ua.value) || "(Belum diisi)";
        else if (q.id === "e2-q13") {
          if (stu.n === "Siswa Contoh D") esTxt = "Siklus air sangat penting karena menjaga ketersediaan air tawar untuk minum dan pertanian, serta menjaga keseimbangan suhu dan iklim di bumi agar tidak terlalu panas.";
          else if (stu.n === "Siswa Contoh G") esTxt = "Penting untuk tanaman dan manusia minum air setiap hari.";
          else if (stu.n === "Siswa Contoh H") esTxt = "Siklus air menjaga ketersediaan air bersih di seluruh dunia, mendukung kelangsungan ekosistem dan pertanian.";
          else esTxt = "Menjaga keseimbangan ekosistem dan pasokan air bersih bumi.";
        } else if (q.id === "e2-q15") {
          if (stu.n === "Siswa Contoh D") esTxt = "Tahap pertama adalah evaporasi yaitu air laut dan sungai menguap karena sinar matahari. Tahap kedua adalah kondensasi yaitu uap air naik ke udara yang dingin lalu berubah menjadi titik-titik air membentuk awan. Tahap ketiga adalah presipitasi yaitu titik-titik air di awan turun kembali ke bumi menjadi hujan.";
          else if (stu.n === "Siswa Contoh G") esTxt = "Air di laut menguap karena panas matahari lalu naik menjadi awan mendung dan akhirnya turun menjadi air hujan yang mengalir kembali ke sungai.";
          else if (stu.n === "Siswa Contoh H") esTxt = "1. Evaporasi: air laut menguap karena panas matahari. 2. Kondensasi: uap air mendingin menjadi awan. 3. Presipitasi: awan jenuh turun sebagai hujan ke permukaan bumi.";
          else esTxt = "Air menguap karena panas matahari (evaporasi), membentuk awan (kondensasi), lalu turun kembali sebagai hujan (presipitasi).";
        } else {
          esTxt = "Penjelasan siswa mengenai materi ujian.";
        }
        var esStatus = "NEEDS_REVIEW", esScore = null;
        if (!stu.rev && stu.fin != null) {
          esStatus = "DONE";
          esScore = maxPts;
        }
        return { qId: q.id, t: "es", answer: esTxt, status: esStatus, score: esScore };
      });
      rec = { qCount: e.qs.length, items: items };
      S.stuDetails[dKey] = rec;
    }
    // Sinkronkan status item manual dari S.grading.items jika ada perubahan dari halaman /grading
    if (e.id === "e2" && cls === "5A" && S.grading && S.grading.items) {
      rec.items.forEach(function (it, idx) {
        var q = e.qs.filter(function (x) { return x.id === it.qId; })[0] || e.qs[idx];
        if (!q) return;
        if (q.t === "js" || q.t === "es") {
          var gMatch = S.grading.items.filter(function (g) { return g.student === stu.n && (g.qId === q.id || g.qNo === (idx + 1)); })[0];
          if (gMatch) { it.status = gMatch.status; it.score = gMatch.score; }
        }
      });
    }
    return rec;
  }

  function findStuItem(rec, qId, fallbackIdx) {
    if (!rec || !rec.items) return null;
    for (var i = 0; i < rec.items.length; i++) {
      if (rec.items[i] && rec.items[i].qId === qId) return rec.items[i];
    }
    return fallbackIdx !== undefined ? rec.items[fallbackIdx] : null;
  }

  function computeStuSummary(e, rec) {
    var totalMax = 0, autoEarned = 0, manualEarned = 0, pending = 0;
    e.qs.forEach(function (q, idx) {
      var maxPts = Number(q.points); if (isNaN(maxPts) || maxPts <= 0) maxPts = q.t === "es" ? 10 : 5;
      totalMax += maxPts;
      var it = findStuItem(rec, q.id, idx) || {};
      if (q.t === "pg") {
        var okPg = it.chosenIdx !== null && it.chosenIdx !== undefined && it.chosenIdx === q.key;
        if (okPg) autoEarned += maxPts;
      } else if (q.t === "bs") {
        var okBs = it.chosenBs && it.chosenBs === q.key;
        if (okBs) autoEarned += maxPts;
      } else if (q.t === "js") {
        var isAuto = it.autoGraded || matchShortAnswer(it.answer, q);
        if (isAuto) {
          autoEarned += maxPts;
        } else if (it.status === "DONE" && typeof it.score === "number") {
          manualEarned += it.score;
        } else {
          pending++;
        }
      } else {
        if (it.status === "DONE" && typeof it.score === "number") {
          manualEarned += it.score;
        } else {
          pending++;
        }
      }
    });
    var prov = autoEarned + manualEarned;
    return {
      totalMax: totalMax,
      autoEarned: autoEarned,
      manualEarned: manualEarned,
      prov: prov,
      rev: pending,
      fin: pending === 0 ? prov : null
    };
  }
  A.computeStuSummary = computeStuSummary;

  A.quickGradeStuQ = function (qIdOrIdx, isCorrect) {
    var m = S.mon, e = exById(m.exam);
    if (!e || !m.cls || !m.detailStu) return;
    var p = partOf(e.id, m.cls);
    var stu = p.filter(function (x) { return x.id === m.detailStu || x.n === m.detailStu; })[0];
    if (!stu) return;
    var qIdx = -1, q = null;
    if (typeof qIdOrIdx === "number") {
      qIdx = qIdOrIdx;
      q = e.qs[qIdx];
    } else {
      e.qs.forEach(function (item, idx) {
        if (item.id === qIdOrIdx) { q = item; qIdx = idx; }
      });
    }
    if (!q) return;
    var maxPts = Number(q.points); if (isNaN(maxPts) || maxPts <= 0) maxPts = q.t === "es" ? 10 : 5;
    var val = isCorrect ? maxPts : 0;

    var rec = getStuDetail(e, m.cls, stu);
    var it = findStuItem(rec, q.id, qIdx);
    if (!it) return;
    it.score = val;
    it.status = "DONE";
    it.justSaved = true;

    // Sinkronkan ke S.grading.items bila relevan
    if (e.id === "e2" && m.cls === "5A" && S.grading && S.grading.items) {
      var gMatch = S.grading.items.filter(function (g) { return g.student === stu.n && (g.qId === q.id || g.qNo === (qIdx + 1)); })[0];
      if (gMatch) {
        gMatch.score = val;
        gMatch.status = "DONE";
      }
      if (S.syncGradingToPart) S.syncGradingToPart();
    }

    var sum = computeStuSummary(e, rec);
    var seedArr = PART[e.id + "|" + m.cls] || [];
    seedArr.forEach(function (r) {
      if (r.n === stu.n) {
        r.prov = sum.prov;
        r.rev = sum.rev;
        r.fin = sum.fin;
      }
    });
    H.render();
    A.toast("Jawaban dinilai " + (isCorrect ? "Benar (" + maxPts + " poin)." : "Salah (0 poin)."));
  };

  function renderStuDetailPanel(e, cls, stu, ad) {
    var rec = getStuDetail(e, cls, stu);
    var sum = computeStuSummary(e, rec);
    var L = "ABCDE";
    var qCards = e.qs.map(function (q, i) {
      var maxPts = Number(q.points); if (isNaN(maxPts) || maxPts <= 0) maxPts = q.t === "es" ? 10 : 5;
      var it = findStuItem(rec, q.id, i) || {};
      var qTitle = Rich.sanitize(q.html) || esc(q.text || "");
      var typeLbl = TYPE_LABEL[q.t] || q.t;

      if (q.t === "pg" || q.t === "bs") {
        var isCorrect = false, stuAnsTxt = "Tidak dijawab", keyAnsTxt = "—";
        if (q.t === "pg") {
          var kIdx = typeof q.key === "number" ? q.key : 0;
          keyAnsTxt = (L[kIdx] || "A") + ". " + ((q.opts && q.opts[kIdx]) || "");
          if (it.chosenIdx !== null && it.chosenIdx !== undefined && q.opts && q.opts[it.chosenIdx] !== undefined) {
            stuAnsTxt = (L[it.chosenIdx] || "") + ". " + q.opts[it.chosenIdx];
          }
          isCorrect = (it.chosenIdx === kIdx);
        } else {
          keyAnsTxt = q.key === "F" ? "Salah" : "Benar";
          stuAnsTxt = it.chosenBs === "F" ? "Salah" : (it.chosenBs === "T" ? "Benar" : "Tidak dijawab");
          isCorrect = (it.chosenBs === (q.key || "T"));
        }
        var earned = isCorrect ? maxPts : 0;
        var badge = isCorrect
          ? '<span class="q-res-badge is-correct">' + H.icon("circleCheck") + ' <span>Benar</span></span>'
          : '<span class="q-res-badge is-wrong">' + H.icon("circleX") + ' <span>Salah</span></span>';
        return '<div class="stu-qcard" data-qid="' + esc(q.id) + '">' +
          '<div class="stu-qcard-top">' +
            '<div class="stu-qcard-meta"><span class="q-type-lbl">' + esc(typeLbl) + '</span></div>' +
            '<div class="stu-qcard-right">' + badge + '<span class="q-pts-badge num">' + earned + ' / ' + maxPts + ' poin</span></div>' +
          '</div>' +
          '<div class="stu-qtext">' + qTitle + '</div>' +
          '<div class="stu-ans-grid">' +
            '<div class="stu-ans-box ' + (isCorrect ? "is-correct" : "is-wrong") + '"><div class="stu-ans-lbl">Jawaban siswa</div><div class="stu-ans-val">' + esc(stuAnsTxt) + '</div></div>' +
            '<div class="stu-ans-box is-key"><div class="stu-ans-lbl">Kunci jawaban</div><div class="stu-ans-val">' + esc(keyAnsTxt) + '</div></div>' +
          '</div>' +
        '</div>';
      }

      var isDone = it.status === "DONE" && typeof it.score === "number";
      var isMarkedCorrect = isDone && it.score > 0;
      var isMarkedWrong = isDone && it.score === 0;
      var subBadge = isDone
        ? (isMarkedCorrect
            ? '<span class="q-res-badge is-correct">' + H.icon("circleCheck") + ' <span>Benar</span></span>'
            : '<span class="q-res-badge is-wrong">' + H.icon("circleX") + ' <span>Salah</span></span>')
        : '<span class="q-res-badge is-pending">' + H.icon("fileSearch") + ' <span>Perlu diperiksa</span></span>';
      var subPtsTxt = isDone
        ? '<span class="q-pts-badge num">' + it.score + ' / ' + maxPts + ' poin</span>'
        : '<span class="q-pts-badge num">Poin maks: ' + maxPts + '</span>';

      var gradeButtons = !ad
        ? '<div class="stu-grade-actions">' +
            '<button type="button" class="btn stu-btn-correct' + (isMarkedCorrect ? " is-active" : "") + '" aria-pressed="' + (isMarkedCorrect ? "true" : "false") + '" onclick="A.quickGradeStuQ(\'' + esc(q.id) + '\',true)">' + H.icon("circleCheck") + ' Benar</button>' +
            '<button type="button" class="btn stu-btn-wrong' + (isMarkedWrong ? " is-active" : "") + '" aria-pressed="' + (isMarkedWrong ? "true" : "false") + '" onclick="A.quickGradeStuQ(\'' + esc(q.id) + '\',false)">' + H.icon("circleX") + ' Salah</button>' +
          '</div>'
        : '<div class="meta" style="margin-top:8px">Diperiksa oleh Guru (mode lihat Admin).</div>';

      if (q.t === "js") {
        var jsBoxCls = isDone ? (isMarkedCorrect ? " is-correct" : " is-wrong") : "";
        return '<div class="stu-qcard" data-qid="' + esc(q.id) + '">' +
          '<div class="stu-qcard-top">' +
            '<div class="stu-qcard-meta"><span class="q-type-lbl">' + esc(typeLbl) + '</span></div>' +
            '<div class="stu-qcard-right">' + subBadge + subPtsTxt + '</div>' +
          '</div>' +
          '<div class="stu-qtext">' + qTitle + '</div>' +
          '<div class="stu-ans-grid">' +
            '<div class="stu-ans-box' + jsBoxCls + '"><div class="stu-ans-lbl">Jawaban siswa</div><div class="stu-ans-val">' + esc(it.answer || "—") + '</div></div>' +
            '<div class="stu-ans-box is-key"><div class="stu-ans-lbl">Kunci jawaban (D-64)</div><div class="stu-ans-val">' + esc(getJsKeys(q).length ? getJsKeys(q).join(" / ") : (q.ans || "—")) + '</div></div>' +
          '</div>' +
          gradeButtons +
        '</div>';
      }

      // Esai / uraian (q.t === "es")
      var esBoxCls = isDone ? (isMarkedCorrect ? " is-correct" : " is-wrong") : "";
      return '<div class="stu-qcard" data-qid="' + esc(q.id) + '">' +
        '<div class="stu-qcard-top">' +
          '<div class="stu-qcard-meta"><span class="q-type-lbl">' + esc(typeLbl) + '</span></div>' +
          '<div class="stu-qcard-right">' + subBadge + subPtsTxt + '</div>' +
        '</div>' +
        '<div class="stu-qtext">' + qTitle + '</div>' +
        '<div class="stu-essay-ans' + esBoxCls + '"><div class="stu-ans-lbl">Jawaban siswa</div><div class="stu-essay-txt">' + esc(it.answer || "—") + '</div></div>' +
        (q.guide ? '<div class="meta" style="margin-top:6px">Pedoman: ' + esc(q.guide) + '</div>' : '') +
        gradeButtons +
      '</div>';
    }).join("");

    var pendingText = sum.rev > 0
      ? '<span class="stu-pending-sub" style="color:var(--caution-fg)">Belum diperiksa: <b class="num">' + sum.rev + ' soal</b></span>'
      : '<span class="stu-done-sub" style="color:var(--positive-fg);font-weight:600">✓ Semua soal sudah dinilai (Selesai dinilai)</span>';

    return '<div class="stu-detail-backdrop" id="stuDetailOverlay" onclick="if(event.target===this)A.closeStuDetail()">' +
      '<div class="stu-detail-panel" role="dialog" aria-modal="true" aria-label="Detail jawaban ' + esc(stu.n) + '">' +
        '<div class="stu-detail-head">' +
          '<div class="stu-detail-title-wrap">' +
            '<h2 class="stu-detail-name">' + esc(stu.n) + '</h2>' +
            '<span class="meta">Kelas ' + esc(cls) + ' · ' + esc(e.title) + ' · ' + e.qs.length + ' soal</span>' +
          '</div>' +
          '<div class="stu-detail-head-right">' +
            '<div class="stu-prov-pill">' +
              '<div>Nilai sementara: <b class="num">' + sum.prov + ' / ' + sum.totalMax + '</b></div>' +
              '<div style="font-size:12px;margin-top:2px">' + pendingText + '</div>' +
            '</div>' +
            '<button type="button" class="btn stu-detail-close" aria-label="Tutup panel detail siswa" onclick="A.closeStuDetail()">✕ Tutup</button>' +
          '</div>' +
        '</div>' +
        '<div class="stu-detail-body">' +
          qCards +
        '</div>' +
      '</div>' +
    '</div>';
  }

  S.examClsStats = function (examId, cls) {
    var e = exById(examId);
    if (!e || !cls) return { submitted: 0, ungradedStudents: 0 };
    if (S.syncGradingToPart) S.syncGradingToPart();
    var p = partOf(e.id, cls);
    var sub = p.filter(function (x) { return x.att === "SUBMITTED"; });
    var ungraded = 0;
    sub.forEach(function (x) {
      var rec = getStuDetail(e, cls, x);
      var sum = computeStuSummary(e, rec);
      var revCount = x.rev !== undefined ? x.rev : sum.rev;
      if (revCount > 0) ungraded++;
    });
    return { submitted: sub.length, ungradedStudents: ungraded };
  };

  A.pubExamNow = function (examId, cls, force) {
    var e = exById(examId || (S.mon && S.mon.exam));
    var c = cls || (S.mon && S.mon.cls);
    if (!e || !c) return;
    var stats = S.examClsStats ? S.examClsStats(e.id, c) : { ungradedStudents: 0 };
    if (!force && stats.ungradedStudents > 0) {
      A.modal(
        "Publikasikan Hasil Ujian?",
        "<p style='margin-top:0'>Masih ada <b class='num'>" + stats.ungradedStudents + "</b> siswa yang belum diperiksa pada ujian <b>" + esc(e.title) + "</b> (Kelas " + esc(c) + ").</p>" +
        "<p class='meta' style='margin-bottom:0'>Apakah Anda tetap ingin memublikasikan hasil sekarang?</p>",
        '<button type="button" class="btn" onclick="A.close()">Batal</button>' +
        '<button type="button" class="btn primary" onclick="A.close();A.pubExamNow(\'' + e.id + '\',\'' + c + '\',true)">Ya, tetap publikasikan</button>'
      );
      return;
    }
    S.setPublished(e.id, c, true);
    H.render();
    A.toast("SIMULASI: Hasil " + e.title + " untuk Kelas " + c + " ditandai dipublikasikan di memori prototipe.");
  };

  A.openExamResult = function (examId, cls) {
    S.mon = { cls: cls, exam: examId, tab: "results", detailStu: null, onlyUngraded: false };
    A.go("/monitoring");
  };

  P("/monitoring", {
    wf: "W12/W13", title: "Pemantauan dan Hasil Ujian",
    empty: ["Belum ada data pengerjaan.", "Data muncul setelah ujian dibuka dan siswa mulai mengerjakan."],
    render: function (S, H) {
      var ad = S.role === "admin", m = S.mon, title = H.monLabel();
      var out = H.head("W12", title, "Lihat per kelas dan ujian. Pemantauan hanya menampilkan status percobaan ujian, bukan absensi sekolah " + H.sample()) +
        '<label class="f-label" for="monClsSelect" style="margin-top:4px;display:block">Pilih Kelas</label>' + classSelect(m.cls, "monCls");
      if (!m.cls) return out + '<div class="center"><h3>Pilih kelas untuk melihat ujiannya.</h3><p>Data peserta dan nilai ditampilkan setelah kelas dan ujian dipilih.</p></div>';
      var list = examsFor(m.cls, true);
      if (!m.exam) {
        out += '<div class="ctx-bar"><div class="ctx-title">Pilih Ujian — Kelas ' + m.cls + '</div></div>';
        if (!list.length) return out + '<div class="center"><h3>Belum ada ujian siap untuk Kelas ' + m.cls + ".</h3><p>Ujian yang masih draf belum ditampilkan.</p></div>";
        return out + H.table(["Ujian", "Mata Pelajaran", "Status Ujian", "Pengerjaan", "Aksi"], list.map(function (e) {
          var p = partOf(e.id, m.cls), w = p.filter(function (x) { return x.att === "IN_PROGRESS"; }).length, s = p.filter(function (x) { return x.att === "SUBMITTED"; }).length;
          var stats = S.examClsStats(e.id, m.cls);
          var progCol = p.length ? num(w) + " mengerjakan · " + num(s) + " mengirim" : '<span class="meta">Belum ada pengerjaan</span>';
          if (stats.ungradedStudents > 0) {
            progCol += '<div class="mon-ungraded-row"><span class="meta"><b class="num">' + stats.ungradedStudents + '</b> siswa belum diperiksa</span> <button type="button" class="btn-link" onclick="A.showUngradedStudents(\'' + e.id + '\',\'' + m.cls + '\')">Tampilkan</button></div>';
          }
          return ["<b>" + esc(e.title) + '</b><div class="meta">' + esc(e.created) + "</div>", esc(inferSubject(e)), H.B.access(e.acc[m.cls].st), progCol,
            '<div class="td-acts"><button type="button" class="btn ghost" onclick="' + call("monExam", e.id) + '">Lihat detail</button></div>'];
        }));
      }
      var e = exById(m.exam);
      if (!e || !e.acc[m.cls]) { m.exam = null; return out; }
      if (S.syncGradingToPart) S.syncGradingToPart();
      var tabs = monTabs(e, m.cls);
      if (!tabs.some(function (t) { return t[0] === m.tab; })) m.tab = "working";
      var p = partOf(e.id, m.cls);
      var exStats = S.examClsStats(e.id, m.cls);
      out += '<div class="ctx-panel">' +
        '<div class="ctx-panel-left"><button type="button" class="btn ghost" onclick="A.monBack()">← Ganti ujian</button></div>' +
        '<div class="act-group">' + (ad
          ? H.btn("Atur akses", "ghost", call("accGo", m.cls))
          : H.btn("Izin remedial", "ghost", "A.go('/remedial')")
        ) + "</div>" +
        "</div>" +
        '<div class="ctx-subj-row">' +
          accessIconOnly(e.acc[m.cls].st) +
          '<h2 class="ctx-subj-title">' + esc(inferSubject(e)) + "</h2>" +
        "</div>" +
        H.tabs(m.tab, tabs, "A.monTab");
      if (!p.length) return out + '<div class="center"><h3>Belum ada data pengerjaan.</h3><p>' + (e.acc[m.cls].st === "NOT_OPEN" ? "Akses ujian ini belum dibuka oleh Admin." : "Belum ada siswa yang memulai ujian ini.") + "</p></div>";
      var rows;
      if (m.tab === "working") rows = p.filter(function (x) { return x.att === "IN_PROGRESS"; }).map(function (x) { return [nm(x), H.B.attempt(x.att), num(x.ans || "—"), x.sec ? '<span class="st st-caution"><span class="st-ic">' + H.icon("shieldAlert") + '</span><span class="st-tx">' + esc(x.sec) + "</span></span>" : '<span class="meta">—</span>']; });
      else if (m.tab === "submitted") rows = p.filter(function (x) { return x.att === "SUBMITTED"; }).map(function (x) {
        return [nm(x), H.B.attempt(x.att), num(x.ans), (x.late ? H.B.late() + " " : "") + (x.rev ? H.B.review("NEEDS_REVIEW", x.rev) : '<span class="meta">Tidak ada yang perlu diperiksa</span>')];
      });
      if (m.tab === "results") {
        var sub = p.filter(function (x) { return x.att === "SUBMITTED"; });
        if (!sub.length) return out + '<div class="center"><h3>Belum ada jawaban yang dikirim.</h3></div>';
        var totMax = totalExamPoints(e) || 100;
        var ungradedStudents = 0;
        var enrichedSub = sub.map(function (x) {
          var rec = getStuDetail(e, m.cls, x);
          var sum = computeStuSummary(e, rec);
          var provVal = x.prov != null ? x.prov : sum.prov;
          var revCount = x.rev !== undefined ? x.rev : sum.rev;
          var finVal = x.fin !== undefined ? x.fin : sum.fin;
          if (revCount > 0) ungradedStudents++;
          return { x: x, provVal: provVal, revCount: revCount, finVal: finVal };
        });
        if (ungradedStudents === 0 && m.onlyUngraded) {
          m.onlyUngraded = false;
        }
        var visibleSub = (m.onlyUngraded && ungradedStudents > 0)
          ? enrichedSub.filter(function (item) { return item.revCount > 0; })
          : enrichedSub;
        var resultRows = visibleSub.map(function (item) {
          var x = item.x, provVal = item.provVal, revCount = item.revCount, finVal = item.finVal;
          var revCell = revCount ? H.B.review("NEEDS_REVIEW", revCount) : (hasReview(e) ? H.B.review("DONE") : H.B.review("AUTO"));
          var finCell = finVal === null || finVal === undefined ? '<span class="meta">Belum final (menunggu pemeriksaan)</span>' : '<b class="num">' + finVal + ' / ' + totMax + '</b> <span class="meta">(Nilai akhir)</span>';
          var actBtns = '<button type="button" class="btn ghost" onclick="A.openStuDetail(\'' + esc(x.id) + '\')">Detail</button>';
          return [nm(x), num(provVal + " / " + totMax) + ' <span class="meta">(Nilai sementara)</span>', revCell, finCell, '<div class="td-acts">' + actBtns + '</div>'];
        });
        var isPub = S.isPublished(e.id, m.cls);
        var pubLabel = isPub ? "Dipublikasikan (simulasi)" : "Belum dipublikasikan";
        var ungradedStatusHtml = ungradedStudents > 0
          ? '<span class="res-ungraded-wrap">' +
              '<span class="st st-caution"><span class="st-ic">' + H.icon("fileSearch") + '</span><span class="st-tx"><b class="num">' + ungradedStudents + '</b> siswa belum diperiksa</span></span>' +
              (m.onlyUngraded
                ? ' <button type="button" class="btn ghost btn-tampilkan" onclick="A.showAllStudents()">Tampilkan semua (' + sub.length + ')</button>'
                : ' <button type="button" class="btn ghost btn-tampilkan" onclick="A.showUngradedStudents(\'' + e.id + '\',\'' + m.cls + '\')">Tampilkan</button>') +
            '</span>'
          : '<span class="res-ungraded-wrap">' +
              '<span class="st st-positive"><span class="st-ic">' + H.icon("circleCheck") + '</span><span class="st-tx">Semua jawaban telah diperiksa</span></span>' +
            '</span>';
        var topResultsBar = ad
          ? '<div class="ses-card res-top-bar"><div class="ses-info">' + ungradedStatusHtml + '<span>Hasil untuk siswa: <b>' + pubLabel + '</b></span></div></div>'
          : '<div class="ses-card res-top-bar"><div class="ses-info">' + ungradedStatusHtml + '<span>Hasil untuk siswa (Kelas ' + esc(m.cls) + '): <b>' + pubLabel + '</b></span></div><div class="act-group">' +
            '<button type="button" class="btn primary" id="btnPubExam" onclick="A.pubExamNow(\'' + e.id + '\',\'' + m.cls + '\')">' + (isPub ? "Publikasi hasil (Terpublikasi)" : "Publikasi hasil") + '</button>' +
            '<button type="button" class="btn ghost" id="btnDownloadRekap" onclick="A.expRun(\'rekap\',\'' + e.id + '\',\'' + m.cls + '\')">Unduh rekap nilai (Excel)</button>' +
            "</div></div>";
        var activeStu = m.detailStu ? sub.filter(function (x) { return x.id === m.detailStu || x.n === m.detailStu; })[0] : null;
        var detailOverlay = activeStu ? renderStuDetailPanel(e, m.cls, activeStu, ad) : "";
        return out + topResultsBar + H.table(["Siswa", "Nilai sementara otomatis", "Pemeriksaan", "Nilai akhir", "Aksi"], resultRows) +
          '<p class="meta" style="margin-top:8px">Jawaban esai atau isian singkat yang belum diperiksa tidak pernah dihitung sebagai nilai 0 secara diam-diam. Nilai Akhir hanya ditampilkan setelah seluruh jawaban yang perlu diperiksa selesai dinilai oleh Guru.</p>' +
          H.openNote("OQ-18 / OQ-12", "Siapa yang berwenang memublikasikan hasil dan apakah nilai sementara boleh dipublikasikan sebelum pemeriksaan selesai belum ditetapkan.") +
          detailOverlay;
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
