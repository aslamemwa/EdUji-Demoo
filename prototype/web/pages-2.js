/*
 * Halaman W13–W24 (Prototipe Tahap 3 — "Clean Slate & Calm Precision")
 * Seluruh data adalah DATA CONTOH. Mempertahankan pembedaan 3 komponen nilai (D-47) & 5 sumbu status (D-48).
 */
(function () {
  var P = WebApp.page, S = S_get(), H = WebApp.H;
  function R(fn) { return function (s, hh) { H = hh; return fn(s, hh); }; }
  function tone(t, x) { return H.st(t, H.icon("dot"), x); }

  /* ---------- State Penilaian Interaktif (Simulasi Frontend di Memori) ---------- */
  function defaultGradingItems() {
    return [
      {
        id: "g1", student: "Siswa Contoh D", cls: "5A", examId: "e2", examTitle: "Ulangan IPAS Siklus Air", subject: "IPAS",
        qNo: 11, qType: "js", qTypeLabel: "Isian singkat", max: 10,
        prompt: "Sebutkan proses perubahan wujud uap air menjadi titik-titik air di awan!",
        answer: "kondensasi awan",
        key: "Kondensasi",
        normNote: "Pemeriksaan otomatis mendeteksi kata tambahan di luar kunci. Jawaban masuk ke daftar Perlu diperiksa untuk keputusan Guru.",
        status: "NEEDS_REVIEW", score: null, note: "", late: false
      },
      {
        id: "g2", student: "Siswa Contoh D", cls: "5A", examId: "e2", examTitle: "Ulangan IPAS Siklus Air", subject: "IPAS",
        qNo: 12, qType: "js", qTypeLabel: "Isian singkat", max: 10,
        prompt: "Sebutkan proses perubahan wujud air menjadi uap air karena panas matahari!",
        answer: "penguapan air (evaporasi)",
        key: "Evaporasi",
        normNote: "Pemeriksaan otomatis mendeteksi kata tambahan dalam kurung. Jawaban masuk ke daftar Perlu diperiksa untuk keputusan Guru.",
        status: "NEEDS_REVIEW", score: null, note: "", late: false
      },
      {
        id: "g3", student: "Siswa Contoh D", cls: "5A", examId: "e2", examTitle: "Ulangan IPAS Siklus Air", subject: "IPAS",
        qNo: 13, qType: "es", qTypeLabel: "Uraian / Esai", max: 10,
        prompt: "Jelaskan mengapa siklus air sangat penting bagi kelangsungan makhluk hidup dan lingkungan di bumi!",
        answer: "Siklus air penting karena menjaga ketersediaan air tawar untuk minum dan pertanian, serta menjaga keseimbangan suhu dan iklim di bumi agar tidak terlalu panas.",
        guide: "10 poin: menjelaskan ketersediaan air bersih dan kelangsungan ekosistem · 5 poin: penjelasan kurang lengkap.",
        status: "NEEDS_REVIEW", score: null, note: "", late: false
      },
      {
        id: "g4", student: "Siswa Contoh D", cls: "5A", examId: "e2", examTitle: "Ulangan IPAS Siklus Air", subject: "IPAS",
        qNo: 14, qType: "js", qTypeLabel: "Isian singkat", max: 10,
        prompt: "Turunnya titik-titik air dari awan ke permukaan bumi disebut peristiwa…",
        answer: "presipitasi hujan",
        key: "Presipitasi",
        normNote: "Pemeriksaan otomatis mendeteksi kata tambahan di luar kunci. Jawaban masuk ke daftar Perlu diperiksa untuk keputusan Guru.",
        status: "NEEDS_REVIEW", score: null, note: "", late: false
      },
      {
        id: "g5", student: "Siswa Contoh D", cls: "5A", examId: "e2", examTitle: "Ulangan IPAS Siklus Air", subject: "IPAS",
        qNo: 15, qType: "es", qTypeLabel: "Uraian / Esai", max: 10,
        prompt: "Jelaskan secara singkat 3 tahapan utama siklus air di bumi (evaporasi, kondensasi, presipitasi) beserta contohnya!",
        answer: "Tahap pertama adalah evaporasi yaitu air laut dan sungai menguap karena sinar matahari. Tahap kedua adalah kondensasi yaitu uap air naik ke udara yang dingin lalu berubah menjadi titik-titik air membentuk awan. Tahap ketiga adalah presipitasi yaitu titik-titik air di awan turun kembali ke bumi menjadi hujan.",
        guide: "10 poin: menjelaskan 3 tahap secara runtut dan tepat · 5 poin: hanya menjelaskan 1–2 tahap.",
        status: "NEEDS_REVIEW", score: null, note: "", late: true
      },
      {
        id: "g6", student: "Siswa Contoh G", cls: "5A", examId: "e2", examTitle: "Ulangan IPAS Siklus Air", subject: "IPAS",
        qNo: 11, qType: "js", qTypeLabel: "Isian singkat", max: 10,
        prompt: "Sebutkan proses perubahan wujud uap air menjadi titik-titik air di awan!",
        answer: "Kondensasii",
        key: "Kondensasi",
        normNote: "Terdapat perbedaan ejaan 1 huruf ('Kondensasii'). Jawaban masuk ke daftar Perlu diperiksa agar Guru dapat memberi keputusan.",
        status: "NEEDS_REVIEW", score: null, note: "", late: false
      },
      {
        id: "g7", student: "Siswa Contoh G", cls: "5A", examId: "e2", examTitle: "Ulangan IPAS Siklus Air", subject: "IPAS",
        qNo: 12, qType: "js", qTypeLabel: "Isian singkat", max: 10,
        prompt: "Sebutkan proses perubahan wujud air menjadi uap air karena panas matahari!",
        answer: "Evaporasiy",
        key: "Evaporasi",
        normNote: "Terdapat perbedaan ejaan 1 huruf ('Evaporasiy'). Jawaban masuk ke daftar Perlu diperiksa agar Guru dapat memberi keputusan.",
        status: "NEEDS_REVIEW", score: null, note: "", late: false
      },
      {
        id: "g8", student: "Siswa Contoh H", cls: "5A", examId: "e2", examTitle: "Ulangan IPAS Siklus Air", subject: "IPAS",
        qNo: 15, qType: "es", qTypeLabel: "Uraian / Esai", max: 10,
        prompt: "Jelaskan secara singkat 3 tahapan utama siklus air di bumi (evaporasi, kondensasi, presipitasi) beserta contohnya!",
        answer: "1. Evaporasi: air laut menguap karena panas matahari. 2. Kondensasi: uap air mendingin menjadi awan. 3. Presipitasi: awan jenuh turun sebagai hujan ke permukaan bumi.",
        guide: "10 poin: menjelaskan 3 tahap secara runtut dan tepat · 5 poin: hanya 1–2 tahap tepat.",
        status: "DONE", score: 10, note: "Penjelasan sangat lengkap dan runtut.", late: false
      }
    ];
  }

  function syncGradingToPart() {
    if (!S.PART || !S.PART["e2|5A"] || !S.grading) return;
    var items = S.grading.items;
    S.PART["e2|5A"].forEach(function (row) {
      var mine = items.filter(function (x) { return x.student === row.n; });
      if (!mine.length) return;
      var pending = mine.filter(function (x) { return x.status === "NEEDS_REVIEW"; }).length;
      row.rev = pending;
      var manualSum = mine.reduce(function (acc, x) { return acc + (x.status === "DONE" && typeof x.score === "number" ? x.score : 0); }, 0);
      row.prov = (row.baseProv != null ? row.baseProv : row.prov) + manualSum;
      if (pending === 0) {
        row.fin = row.prov;
      } else {
        row.fin = null;
      }
    });
  }
  S.syncGradingToPart = syncGradingToPart;

  function initGradingState() {
    S.stuDetails = {};
    S.grading = {
      examTitle: "Ulangan IPAS Siklus Air",
      subject: "IPAS",
      cls: "5A",
      curId: "g1",
      qFilter: "ALL",
      monFilter: "NEEDS_REVIEW",
      detailStudent: "Siswa Contoh D",
      lastSaved: null,
      history: [],
      items: defaultGradingItems()
    };
    if (S.PART && S.PART["e2|5A"]) {
      S.PART["e2|5A"].forEach(function (r) {
        if (r.n === "Siswa Contoh D") { r.baseProv = 40; r.prov = 40; r.rev = 5; r.fin = null; }
        if (r.n === "Siswa Contoh G") { r.baseProv = 35; r.prov = 35; r.rev = 5; r.fin = null; }
        if (r.n === "Siswa Contoh H") { r.baseProv = 40; r.prov = 90; r.rev = 0; r.fin = 90; }
      });
    }
    syncGradingToPart();
  }
  initGradingState();

  function getCurItem() {
    var items = S.grading.items;
    var found = items.filter(function (x) { return x.id === S.grading.curId; })[0];
    return found || items[0] || null;
  }

  function renderGradSummary(examTitle, clsSubj, submittedCount, pendingCount, doneCount) {
    return '<div class="grad-summary-grid" role="region" aria-label="Ringkasan penilaian">' +
      '<div class="grad-sum-card"><div class="grad-sum-lbl">Ujian & Kelas</div><div class="grad-sum-val">' + H.esc(examTitle) + '</div><div class="grad-sum-sub">' + H.esc(clsSubj) + '</div></div>' +
      '<div class="grad-sum-card"><div class="grad-sum-lbl">Sudah Mengerjakan</div><div class="grad-sum-val"><span class="num">' + submittedCount + '</span> siswa</div><div class="grad-sum-sub">Sudah mengirim jawaban</div></div>' +
      '<div class="grad-sum-card ' + (pendingCount > 0 ? "is-caution" : "") + '"><div class="grad-sum-lbl">Perlu Diperiksa</div><div class="grad-sum-val"><span class="num">' + pendingCount + '</span> jawaban</div><div class="grad-sum-sub">' + (pendingCount > 0 ? "Menunggu keputusan guru" : "Semua jawaban manual telah dinilai") + '</div></div>' +
      '<div class="grad-sum-card ' + (doneCount > 0 ? "is-positive" : "") + '"><div class="grad-sum-lbl">Selesai Dinilai</div><div class="grad-sum-val"><span class="num">' + doneCount + '</span> jawaban</div><div class="grad-sum-sub">Telah diberi nilai</div></div>' +
    '</div>';
  }
  S.renderGradSummary = renderGradSummary;

  A.openGradeItem = function (id) {
    if (id) S.grading.curId = id;
    S.grading.lastSaved = null;
    A.go("/grading");
  };
  A.openGradeStudent = function (studentName) {
    var items = S.grading.items.filter(function (x) { return x.student === studentName; });
    var pend = items.filter(function (x) { return x.status === "NEEDS_REVIEW"; })[0] || items[0];
    if (pend) S.grading.curId = pend.id;
    S.grading.lastSaved = null;
    A.go("/grading");
  };
  A.openDetailStudent = function (studentName) {
    if (studentName) S.grading.detailStudent = studentName;
    A.go("/results/detail");
  };
  A.setMonRevFilter = function (f) {
    S.grading.monFilter = f;
    H.render();
  };
  A.setGradFilter = function (f) {
    S.grading.qFilter = f;
    var vis = S.grading.items.filter(function (x) { return f === "ALL" || x.status === f || (S.grading.lastSaved && S.grading.lastSaved.id === x.id); });
    if (vis.length && !vis.some(function (x) { return x.id === S.grading.curId; })) {
      S.grading.curId = vis[0].id;
    }
    H.render();
  };

  /* ---------- W13 Hasil ujian ---------- */
  var rf = "Semua";
  A.resF = function (v) { rf = v; H.render(); };
  P("/results", {
    wf: "W13", title: "Hasil Ujian",
    empty: ["Belum ada percobaan yang dikirim untuk ujian ini.", "Hasil muncul setelah siswa mengirim ujian dan server memberikan konfirmasi resmi."],
    render: R(function (S, H) {
      syncGradingToPart();
      var dItems = S.grading.items.filter(function (x) { return x.student === "Siswa Contoh D"; });
      var dPend = dItems.filter(function (x) { return x.status === "NEEDS_REVIEW"; }).length;
      var dScore = dPend === 0 ? (60 + dItems.reduce(function (a, b) { return a + (b.score || 0); }, 0)) : null;

      var gItems = S.grading.items.filter(function (x) { return x.student === "Siswa Contoh G"; });
      var gPend = gItems.filter(function (x) { return x.status === "NEEDS_REVIEW"; }).length;
      var gScore = gPend === 0 ? (55 + gItems.reduce(function (a, b) { return a + (b.score || 0); }, 0)) : null;

      var all = [
        [
          "<b>Siswa Contoh D</b><div class=\"meta\">Kelas 5A · Ulangan IPAS Siklus Air</div>",
          '<span class="num">Ke-1</span>',
          '<span class="num">60 / 100</span> <span class="meta">(Nilai sementara otomatis)</span>',
          dPend > 0 ? H.B.review("NEEDS_REVIEW", '<span class="num">' + dPend + "</span>") : H.B.review("DONE"),
          dScore === null ? '<span class="meta">Belum Final (menunggu pemeriksaan)</span>' : '<b class="num">' + dScore + ' / 100</b> <span class="meta">(Nilai Akhir)</span>',
          '<div class="td-acts">' + (S.role === "teacher" ? '<button class="btn ' + (dPend > 0 ? "primary" : "ghost") + '" onclick="A.openGradeStudent(\'Siswa Contoh D\')">' + (dPend > 0 ? "Beri nilai" : "Ubah nilai") + "</button>" : "") + '<button class="btn ghost" onclick="A.openDetailStudent(\'Siswa Contoh D\')">Lihat Detail</button></div>',
          dPend > 0 ? "review" : "done"
        ],
        [
          "<b>Siswa Contoh G</b><div class=\"meta\">Kelas 5A · Ulangan IPAS Siklus Air</div>",
          '<span class="num">Ke-1</span>',
          '<span class="num">55 / 100</span> <span class="meta">(Nilai sementara otomatis)</span>',
          gPend > 0 ? H.B.review("NEEDS_REVIEW", '<span class="num">' + gPend + "</span>") : H.B.review("DONE"),
          gScore === null ? '<span class="meta">Belum Final (menunggu pemeriksaan)</span>' : '<b class="num">' + gScore + ' / 100</b> <span class="meta">(Nilai Akhir)</span>',
          '<div class="td-acts">' + (S.role === "teacher" ? '<button class="btn ' + (gPend > 0 ? "primary" : "ghost") + '" onclick="A.openGradeStudent(\'Siswa Contoh G\')">' + (gPend > 0 ? "Beri nilai" : "Ubah nilai") + "</button>" : "") + '<button class="btn ghost" onclick="A.openDetailStudent(\'Siswa Contoh G\')">Lihat Detail</button></div>',
          gPend > 0 ? "review" : "done"
        ],
        [
          "<b>Siswa Contoh H</b><div class=\"meta\">Kelas 5A · Ulangan IPAS Siklus Air</div>",
          '<span class="num">Ke-1</span>',
          '<span class="num">75 / 100</span> <span class="meta">(Nilai sementara otomatis)</span>',
          H.B.review("DONE"),
          '<b class="num">90 / 100</b> <span class="meta">(Nilai Akhir)</span>',
          '<div class="td-acts"><button class="btn ghost" onclick="A.openDetailStudent(\'Siswa Contoh H\')">Lihat Detail</button></div>',
          "done"
        ],
        [
          "<b>Siswa Contoh B</b><div class=\"meta\">Kelas 4A · Latihan Matematika Bab Pecahan</div>",
          '<span class="num">Ke-1</span>',
          '<span class="num">85 / 100</span> <span class="meta">(Nilai sementara otomatis)</span>',
          H.B.review("AUTO"),
          '<b class="num">85 / 100</b> <span class="meta">(Nilai Akhir)</span>',
          '<div class="td-acts"><button class="btn ghost" onclick="A.openDetailStudent(\'Siswa Contoh B\')">Lihat Detail</button></div>',
          "done"
        ],
        [
          "<b>Siswa Contoh C</b><div class=\"meta\">Kelas 4A · Latihan Matematika Bab Pecahan</div>",
          '<span class="num">Ke-2</span> ' + tone("info", "Remedial"),
          '<span class="num">90 / 100</span> <span class="meta">(Nilai sementara otomatis)</span>',
          H.B.review("AUTO"),
          '<b class="num">90 / 100</b> <span class="meta">(Nilai Akhir)</span>',
          '<div class="td-acts"><button class="btn ghost" onclick="A.openDetailStudent(\'Siswa Contoh B\')">Lihat Detail</button></div>',
          "rem"
        ]
      ];
      all = all.filter(function (r) { var m = /<b>([^<]*)<\/b>.*Kelas (\w+)/.exec(r[0]); return !(m && S.delStu && S.delStu[m[1] + "|" + m[2]]); });
      var rows = all.filter(function (r) { return rf === "Semua" || r[6] === rf; });
      var totalPend = S.grading.items.filter(function (x) { return x.status === "NEEDS_REVIEW"; }).length;
      var totalDone = S.grading.items.filter(function (x) { return x.status === "DONE"; }).length;
      var chips = [["Semua", "Semua Siswa (" + all.length + ")"], ["review", "Perlu diperiksa"], ["done", "Selesai dinilai"], ["rem", "Percobaan Remedial"]];
      return H.head("W13", "Rekap Nilai dan Hasil Ujian", "Ringkasan nilai otomatis, status pemeriksaan guru, dan nilai akhir siswa " + H.sample(), H.btn("← Kembali ke " + H.monLabel(), "ghost", "A.go('/monitoring')") + (S.role === "teacher" ? H.btn("Periksa Jawaban Manual", "", "A.go('/grading')") + H.btn("Publikasi & Ekspor…", "primary", "A.go('/publication')") : "")) +
        renderGradSummary("Ulangan IPAS Siklus Air", "Kelas 5A · IPAS", 3, totalPend, totalDone) +
        '<div class="chips">' + chips.map(function (c) { return '<button class="' + (rf === c[0] ? "on" : "") + '" onclick="A.resF(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") + "</div>" +
        (rows.length ? H.table(["Siswa", "Percobaan", "Nilai Sementara Otomatis", "Status Penilaian", "Nilai Akhir", "Aksi"], rows.map(function (r) { return r.slice(0, 6); })) : '<div class="center"><h2>Tidak ada siswa pada filter ini.</h2></div>') +
        '<p class="meta" style="margin-top:10px">Tiga komponen penilaian dipisahkan dengan jelas (D-47): jawaban esai atau isian singkat yang belum diperiksa tidak pernah dianggap bernilai 0 secara diam-diam dan Nilai Akhir tetap tertulis <b>Belum Final</b> hingga seluruh pemeriksaan manual selesai.</p>' +
        H.openNote("OQ-18 / OQ-12", "Siapa yang berwenang memublikasikan hasil (Guru vs Admin) dan apakah nilai sementara otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai belum ditetapkan.");
    })
  });

  /* ---------- W14 Detail jawaban ---------- */
  P("/results/detail", {
    wf: "W14", title: "Detail Jawaban",
    render: R(function (S, H) {
      syncGradingToPart();
      var tch = S.role === "teacher";
      var curStudent = S.grading.detailStudent || "Siswa Contoh D";
      var stuItems = S.grading.items.filter(function (it) { return it.student === curStudent; });
      if (!stuItems.length) {
        curStudent = "Siswa Contoh D";
        stuItems = S.grading.items.filter(function (it) { return it.student === "Siswa Contoh D"; });
      }
      var pendCount = stuItems.filter(function (it) { return it.status === "NEEDS_REVIEW"; }).length;
      var manualEarned = stuItems.reduce(function (a, b) { return a + (typeof b.score === "number" ? b.score : 0); }, 0);
      var baseAuto = curStudent === "Siswa Contoh G" ? 55 : (curStudent === "Siswa Contoh H" ? 75 : 60);
      var finalScore = pendCount === 0 ? (baseAuto + manualEarned) : null;
      var jsItem = stuItems.filter(function (it) { return it.qType === "js"; })[0];
      var esItem = stuItems.filter(function (it) { return it.qType === "es"; })[0];

      var isLate = curStudent === "Siswa Contoh D" || stuItems.some(function (it) { return it.late; });
      var act = isLate ? H.B.late() + ' <span class="meta" style="margin-left:8px">Diterima server setelah akses ditutup (14.20 WITA). Diskresi penilaian Guru.</span>' : '<span class="meta">Diterima tepat waktu</span>';
      var stuChips = ["Siswa Contoh D", "Siswa Contoh G", "Siswa Contoh H"].map(function (sn) {
        var p = S.grading.items.filter(function (i) { return i.student === sn && i.status === "NEEDS_REVIEW"; }).length;
        return '<button type="button" class="' + (curStudent === sn ? "on" : "") + '" onclick="A.openDetailStudent(\'' + sn + '\')">' + sn + " (" + (p > 0 ? p + " perlu diperiksa" : "Selesai dinilai") + ")</button>";
      }).join("");

      var histHtml = S.grading.history.length
        ? '<div class="stack">' + S.grading.history.map(function (h) {
            return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)"><span><b>' + H.esc(h.student) + '</b> · Soal ' + h.qNo + ' (' + H.esc(h.qTypeLabel) + ') diberi nilai <b class="num">' + h.score + ' / ' + h.max + '</b>' + (h.note ? ' — <i>"' + H.esc(h.note) + '"</i>' : "") + '</span><span class="meta">Simulasi sesi ini</span></div>';
          }).join("") + '</div>'
        : '<p class="meta" style="margin:0">Belum ada koreksi atau penyimpanan nilai manual pada sesi simulasi ini.</p>';

      return H.head("W14", "Rincian Jawaban & Penilaian Siswa", curStudent + " · Kelas 5A · Ulangan IPAS Siklus Air · Percobaan ke-1 " + H.sample(), H.btn("← Kembali ke " + H.monLabel(), "", "A.go('/monitoring')") + H.btn("Tabel Hasil (W13)", "ghost", "A.go('/results')")) +
        '<div class="f-label" style="margin-bottom:6px">Pilih Siswa</div><div class="chips" style="margin-bottom:14px">' + stuChips + "</div>" +
        '<div class="panel sum-strip">' +
          '<span class="sum-item">Status Percobaan: ' + H.B.attempt("SUBMITTED") + '</span>' +
          '<span class="sum-item">Nilai Sementara Otomatis: <b class="num">' + baseAuto + ' / 100</b> <span class="meta">(15 soal objektif)</span></span>' +
          '<span class="sum-item">Pemeriksaan Manual: ' + (pendCount > 0 ? H.B.review("NEEDS_REVIEW", '<span class="num">' + pendCount + '</span>') : H.B.review("DONE")) + '</span>' +
          '<span class="sum-item">Nilai Akhir: ' + (finalScore === null ? '<b>Belum Final</b> <span class="meta">(menunggu pemeriksaan guru)</span>' : '<b class="num">' + finalScore + ' / 100</b>') + '</span>' +
        '</div>' +

        /* Bagian A: Pilihan Ganda & Benar/Salah (Dinilai Otomatis) */
        '<div class="detail-sec-card">' +
          '<div class="detail-sec-head"><div><h2>A. Pilihan Ganda & Benar/Salah — Dinilai Otomatis</h2><p class="meta" style="margin:2px 0 0">Sistem memeriksa jawaban objektif secara otomatis berdasarkan kunci jawaban. Guru tidak perlu memberi nilai manual pada bagian ini.</p></div>' + H.B.review("AUTO") + '</div>' +
          H.table(["No", "Pertanyaan & Jenis Soal", "Jawaban Siswa", "Kunci Jawaban", "Status", "Nilai Diperoleh"], [
            ['<span class="num">1</span>', "<b>Perubahan wujud air laut menjadi uap air karena panas matahari disebut…</b><div class=\"meta\">Pilihan ganda · Bobot 5</div>", '<b class="mono">B. Evaporasi</b>', '<span class="mono">B. Evaporasi</span>', H.st("positive", H.icon("circleCheck"), "Benar · Dinilai otomatis"), '<b class="num">5 / 5</b>'],
            ['<span class="num">2</span>', "<b>Uap air di atmosfer yang mendingin akan mengalami kondensasi menjadi titik-titik air di awan.</b><div class=\"meta\">Benar/Salah · Bobot 5</div>", '<b class="mono">Benar</b>', '<span class="mono">Benar</span>', H.st("positive", H.icon("circleCheck"), "Benar · Dinilai otomatis"), '<b class="num">5 / 5</b>'],
            ['<span class="num">3</span>', "<b>Proses meresapnya air hujan ke dalam pori-pori tanah disebut…</b><div class=\"meta\">Pilihan ganda · Bobot 5</div>", '<b class="mono">A. Transpirasi</b>', '<span class="mono">D. Infiltrasi</span>', H.st("critical", H.icon("circleX"), "Salah · Dinilai otomatis"), '<span class="num">0 / 5</span>']
          ]) +
        '</div>' +

        /* Bagian B: Isian Singkat */
        '<div class="detail-sec-card">' +
          '<div class="detail-sec-head"><div><h2>B. Isian Singkat — Perbandingan Kunci & Tinjauan Guru</h2><p class="meta" style="margin:2px 0 0">Normalisasi sederhana hanya mengabaikan huruf kapital dan spasi berlebih. Jawaban yang tidak dapat dipastikan dengan aman masuk ke <b>Perlu diperiksa</b> (toleransi salah ketik OQ-15 belum ditetapkan).</p></div>' + (jsItem && jsItem.status === "NEEDS_REVIEW" ? H.B.review("NEEDS_REVIEW", "1") : H.B.review("DONE")) + '</div>' +
          H.table(["No", "Pertanyaan", "Perbandingan Jawaban Siswa & Kunci", "Status Penilaian", "Nilai", "Tindakan Guru"], [
            [
              '<span class="num">6</span>',
              "<b>Turunnya titik-titik air dari awan ke permukaan bumi disebut proses…</b><div class=\"meta\">Isian singkat · Bobot maks 5</div>",
              '<div class="compare-inline"><div><span class="meta">Jawaban siswa:</span> <b>“presipitasi”</b></div><div><span class="meta">Kunci guru:</span> <b>“Presipitasi”</b></div></div>',
              H.st("positive", H.icon("circleCheck"), "Benar · Dinilai otomatis (normalisasi huruf)"),
              '<b class="num">5 / 5</b>',
              '<span class="meta">Tidak perlu tindakan</span>'
            ],
            jsItem ? [
              '<span class="num">' + jsItem.qNo + '</span>',
              '<b>' + H.esc(jsItem.prompt) + '</b><div class="meta">Isian singkat · Bobot maks ' + jsItem.max + '</div>',
              '<div class="compare-inline"><div><span class="meta">Jawaban siswa:</span> <b>“' + H.esc(jsItem.answer) + '”</b></div><div><span class="meta">Kunci guru:</span> <b>“' + H.esc(jsItem.key) + '”</b></div></div>',
              jsItem.status === "DONE" ? H.B.review("DONE") : H.B.review("NEEDS_REVIEW", ""),
              jsItem.status === "DONE" ? '<b class="num">' + jsItem.score + " / " + jsItem.max + "</b>" : '<span class="meta">Belum dinilai (maks ' + jsItem.max + ')</span>',
              tch ? '<button type="button" class="btn ' + (jsItem.status === "NEEDS_REVIEW" ? "primary" : "ghost") + '" onclick="A.openGradeItem(\'' + jsItem.id + '\')">' + (jsItem.status === "NEEDS_REVIEW" ? "Periksa jawaban" : "Ubah nilai") + '</button>' : '<span class="meta">Diperiksa oleh Guru</span>'
            ] : [
              '<span class="num">7</span>',
              "<b>Sebutkan proses perubahan wujud air menjadi uap air karena panas matahari!</b><div class=\"meta\">Isian singkat · Bobot maks 10</div>",
              '<div class="compare-inline"><div><span class="meta">Jawaban siswa:</span> <b>“Evaporasi”</b></div><div><span class="meta">Kunci guru:</span> <b>“Evaporasi / Penguapan”</b></div></div>',
              H.st("positive", H.icon("circleCheck"), "Benar · Dinilai otomatis"),
              '<b class="num">10 / 10</b>',
              '<span class="meta">Tidak perlu tindakan</span>'
            ]
          ]) +
        '</div>' +

        /* Bagian C: Uraian / Esai */
        (esItem ? (
          '<div class="detail-sec-card">' +
            '<div class="detail-sec-head"><div><h2>C. Uraian / Esai — Diperiksa Manual oleh Guru</h2><p class="meta" style="margin:2px 0 0">Jawaban esai dibaca utuh dan dinilai langsung oleh Guru (tidak menggunakan AI). Jawaban yang belum dinilai tidak dihitung sebagai nilai 0.</p></div>' + (esItem.status === "DONE" ? H.B.review("DONE") : H.B.review("NEEDS_REVIEW", "1")) + '</div>' +
            '<div class="essay-detail-box">' +
              '<div class="row" style="justify-content:space-between;margin-bottom:6px"><b>Soal ' + esItem.qNo + ' · Uraian / Esai (Nilai maksimum: <span class="num">' + esItem.max + '</span> poin)</b>' + (esItem.late ? H.B.late() : '<span class="meta">Diterima tepat waktu</span>') + '</div>' +
              '<p style="margin:0 0 10px;font-size:14.5px;color:var(--slate-900)">' + H.esc(esItem.prompt) + '</p>' +
              '<div class="student-answer-box"><div class="ans-lbl">Jawaban Esai Siswa (' + H.esc(curStudent) + '):</div><div class="ans-text">' + H.esc(esItem.answer) + '</div></div>' +
              '<div class="row" style="justify-content:space-between;margin-top:12px;gap:12px;flex-wrap:wrap">' +
                '<div><span class="meta">Pedoman penilaian: ' + H.esc(esItem.guide) + '</span>' + (esItem.note ? '<div style="margin-top:4px;font-size:13px"><b>Komentar Guru:</b> ' + H.esc(esItem.note) + '</div>' : '') + '</div>' +
                '<div class="act-group">' +
                  '<span style="font-size:14px">Nilai Esai: ' + (esItem.status === "DONE" ? '<b class="num">' + esItem.score + ' / ' + esItem.max + ' poin</b>' : '<b>Belum dinilai</b> <span class="meta">(Perlu diperiksa)</span>') + '</span>' +
                  (tch ? '<button type="button" class="btn ' + (esItem.status === "NEEDS_REVIEW" ? "primary" : "ghost") + '" onclick="A.openGradeItem(\'' + esItem.id + '\')">' + (esItem.status === "NEEDS_REVIEW" ? "Beri nilai esai →" : "Ubah nilai esai") + '</button>' : '') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        ) : "") +

        '<p class="meta" style="margin-top:8px">Waktu penerimaan jawaban menggunakan waktu resmi server (UTC/WITA). Jam perangkat siswa tidak dipercaya sebagai bukti waktu menjawab (D-10). Jawaban terlambat tetap disimpan utuh.</p>' +
        '<div class="row act-btns" style="margin-top:12px">' + act + (tch ? '<button class="btn primary right" onclick="A.openGradeStudent(\'' + curStudent + '\')">Mulai Periksa Jawaban →</button>' : '') + '</div>' +
        '<h2>Riwayat Penilaian & Koreksi Nilai (Simulasi Sesi Ini)</h2><div class="panel">' + histHtml + '</div>';
    })
  });

  /* ---------- W15 Pemeriksaan ---------- */
  A.gPick = function (id) {
    S.grading.curId = id;
    S.grading.lastSaved = null;
    H.render();
  };
  A.gNav = function (d) {
    var list = S.grading.items;
    var ix = list.findIndex(function (x) { return x.id === S.grading.curId; });
    if (ix < 0) ix = 0;
    var nextIx = ix + d;
    if (nextIx >= list.length) {
      S.grading.curId = "__ALL_DONE__";
    } else if (nextIx >= 0) {
      S.grading.curId = list[nextIx].id;
    }
    S.grading.lastSaved = null;
    H.render();
  };
  A.gNextPending = function () {
    var list = S.grading.items;
    var curIx = list.findIndex(function (x) { return x.id === S.grading.curId; });
    var nextPend = null;
    for (var i = 1; i <= list.length; i++) {
      var cand = list[(curIx + i) % list.length];
      if (cand.status === "NEEDS_REVIEW") { nextPend = cand; break; }
    }
    if (nextPend) {
      S.grading.curId = nextPend.id;
    } else {
      S.grading.curId = "__ALL_DONE__";
    }
    S.grading.lastSaved = null;
    H.render();
  };
  A.gQuickScore = function (val, saveNow) {
    var inp = document.getElementById("gs");
    if (inp) inp.value = String(val);
    var err = document.getElementById("ge");
    if (err) err.textContent = "";
    if (saveNow) A.gSave(false);
  };
  A.gSave = function (goNext) {
    var q = getCurItem();
    if (!q) return;
    var inp = document.getElementById("gs"), noteEl = document.getElementById("gnote"), e = document.getElementById("ge");
    var v = inp ? inp.value.trim() : "";
    if (v === "" || isNaN(+v) || +v < 0) {
      if (e) e.textContent = "Masukkan nilai berupa angka yang valid (minimal 0).";
      return;
    }
    if (+v > q.max) {
      if (e) e.textContent = "Nilai tidak boleh melebihi nilai maksimum soal (" + q.max + ").";
      return;
    }
    if (e) e.textContent = "";
    q.score = +v;
    q.note = noteEl ? noteEl.value.trim() : "";
    q.status = "DONE";
    S.grading.history.unshift({
      id: q.id, student: q.student, qNo: q.qNo, qTypeLabel: q.qTypeLabel, score: q.score, max: q.max, note: q.note
    });
    syncGradingToPart();
    S.grading.lastSaved = {
      id: q.id, student: q.student, qNo: q.qNo, qTypeLabel: q.qTypeLabel, score: q.score, max: q.max
    };
    A.toast("SIMULASI: Nilai " + q.score + " / " + q.max + " disimpan (Selesai dinilai).");
    if (goNext) {
      A.gNextPending();
    } else {
      H.render();
    }
  };
  A.gFail = function () {
    var e = document.getElementById("ge");
    if (e) e.textContent = "Nilai belum tersimpan ke server. Nilai dan komentar yang Anda ketik tetap aman di layar. (Simulasi gagal simpan)";
  };

  P("/grading", {
    wf: "W15", title: "Pemeriksaan Jawaban",
    empty: ["Semua jawaban sudah diperiksa.", "Tidak ada antrean jawaban berstatus Perlu diperiksa."],
    render: R(function (S, H) {
      syncGradingToPart();
      var ad = S.role === "admin";
      var items = S.grading.items;
      var pendItems = items.filter(function (x) { return x.status === "NEEDS_REVIEW"; });
      var doneItems = items.filter(function (x) { return x.status === "DONE"; });

      if (S.grading.curId === "__ALL_DONE__") {
        return H.head("W15", "Pemeriksaan Jawaban Manual", "Ulangan IPAS Siklus Air · Kelas 5A " + H.sample(), H.btn("← Kembali ke " + H.monLabel(), "ghost", "A.go('/monitoring')")) +
          renderGradSummary("Ulangan IPAS Siklus Air", "Kelas 5A · IPAS", 3, pendItems.length, doneItems.length) +
          '<div class="center"><h2>' + (pendItems.length === 0 ? "Semua jawaban manual pada ujian ini telah selesai dinilai!" : "Anda telah mencapai akhir daftar antrean.") + '</h2><p>' + (pendItems.length === 0 ? "Seluruh jawaban isian singkat dan uraian/esai kini berstatus Selesai dinilai. Nilai akhir siswa telah diperbarui secara otomatis." : "Masih ada " + pendItems.length + " jawaban yang berstatus Perlu diperiksa.") + '</p><div class="act-group" style="justify-content:center;margin-top:14px">' +
          (pendItems.length > 0 ? '<button class="btn primary" onclick="A.gNextPending()">Periksa Jawaban yang Tersisa (' + pendItems.length + ')</button>' : '<button class="btn primary" onclick="A.go(\'/results\')">Lihat Rekap Nilai Akhir</button>') +
          '<button class="btn" onclick="A.go(\'/monitoring\')">Kembali ke ' + H.monLabel() + '</button><button class="btn ghost" onclick="gi_reset()">Ulangi Demo Penilaian</button></div></div>';
      }

      var q = getCurItem();
      var curIx = items.findIndex(function (x) { return x.id === q.id; });
      var qf = S.grading.qFilter || "ALL";
      var filteredQueue = items.filter(function (x) {
        if (qf === "ALL") return true;
        if (x.id === q.id) return true;
        return x.status === qf;
      });

      var filterChips = [
        ["ALL", "Semua jawaban manual (" + items.length + ")"],
        ["NEEDS_REVIEW", "Perlu diperiksa (" + pendItems.length + ")"],
        ["DONE", "Selesai dinilai (" + doneItems.length + ")"]
      ].map(function (c) {
        return '<button type="button" class="' + (qf === c[0] ? "on" : "") + '" onclick="A.setGradFilter(\'' + c[0] + '\')">' + c[1] + '</button>';
      }).join("");

      var queueCards = filteredQueue.map(function (it) {
        var isCur = it.id === q.id;
        var stHtml = it.status === "DONE"
          ? H.st("positive", H.icon("circleCheck"), "Selesai dinilai (" + it.score + "/" + it.max + ")")
          : H.st("caution", H.icon("fileSearch"), "Perlu diperiksa");
        return '<button type="button" class="grad-q-item ' + (isCur ? "active" : "") + '" onclick="A.gPick(\'' + it.id + '\')" aria-current="' + (isCur ? "true" : "false") + '">' +
          '<div class="grad-q-top"><b>' + H.esc(it.student) + '</b><span class="mono cls-tag">' + H.esc(it.cls) + '</span></div>' +
          '<div class="grad-q-mid">Soal ' + it.qNo + ' · ' + H.esc(it.qTypeLabel) + ' (Maks. ' + it.max + ')</div>' +
          '<div class="grad-q-bot">' + stHtml + '</div>' +
        '</button>';
      }).join("");

      var savedBanner = "";
      if (S.grading.lastSaved && S.grading.lastSaved.id === q.id) {
        savedBanner = '<div class="saved-banner" id="gsaved" role="status">' +
          '<div>' + H.st("positive", H.icon("circleCheck"), "Selesai dinilai") + ' — Nilai <b>' + S.grading.lastSaved.score + ' / ' + S.grading.lastSaved.max + ' poin</b> untuk <b>' + H.esc(S.grading.lastSaved.student) + ' (Soal ' + S.grading.lastSaved.qNo + ')</b> berhasil disimpan di memori (Simulasi frontend).</div>' +
          '<div class="act-group">' +
            (pendItems.length > 0
              ? '<button type="button" class="btn primary" onclick="A.gNextPending()">Lanjut ke Jawaban Berikutnya (' + pendItems.length + ' tersisa) →</button>'
              : '<button type="button" class="btn primary" onclick="A.go(\'/results\')">Semua Selesai! Lihat Rekap Nilai →</button>') +
          '</div>' +
        '</div>';
      }

      var comparisonOrGuideHtml = q.qType === "js"
        ? (
          '<div class="compare-grid">' +
            '<div class="compare-box student-side"><div class="ans-lbl">Jawaban Isian Singkat Siswa (' + H.esc(q.student) + ')</div><div class="ans-text is-short">“' + H.esc(q.answer) + '”</div></div>' +
            '<div class="compare-box key-side"><div class="ans-lbl">Kunci Jawaban Guru (Alternatif D-64)</div><div class="ans-text is-short">“' + H.esc(q.keys && q.keys.length ? q.keys.join(' / ') : q.key) + '”</div></div>' +
          '</div>' +
          '<div class="note tone-neutral" style="margin-top:10px"><b>Mengapa jawaban ini perlu diperiksa?</b> ' + H.esc(q.normNote) + '</div>'
        )
        : (
          '<div class="student-answer-box">' +
            '<div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="ans-lbl">Jawaban Uraian / Esai Siswa (' + H.esc(q.student) + ')</span>' + (q.late ? H.B.late() : '<span class="meta">Diterima tepat waktu</span>') + '</div>' +
            '<div class="ans-text">' + H.esc(q.answer) + '</div>' +
          '</div>' +
          '<div class="guide-box"><div class="ans-lbl">Pedoman Penilaian Guru (Nilai Maksimum: <span class="num">' + q.max + '</span> poin)</div><p style="margin:4px 0 0;font-size:13.5px;color:var(--slate-700)">' + H.esc(q.guide) + '</p></div>'
        );

      var quickScoreHtml = "";
      if (!ad) {
        if (q.qType === "js") {
          quickScoreHtml = '<div class="score-presets"><span class="meta" style="width:100%">Keputusan cepat isian singkat:</span>' +
            '<button type="button" class="btn" onclick="A.gQuickScore(' + q.max + ', true)">✓ Terima Benar (' + q.max + ' poin)</button>' +
            '<button type="button" class="btn" onclick="A.gQuickScore(' + Math.round(q.max / 2) + ', false)">Nilai Sebagian (' + Math.round(q.max / 2) + ' poin)</button>' +
            '<button type="button" class="btn" onclick="A.gQuickScore(0, true)">✕ Tandai Salah (0 poin)</button>' +
          '</div>';
        } else {
          quickScoreHtml = '<div class="score-presets"><span class="meta" style="width:100%">Pilih cepat nilai esai:</span>' +
            [0, 5, 10, q.max].map(function (pt) {
              return '<button type="button" class="btn" onclick="A.gQuickScore(' + pt + ', false)">' + pt + ' poin</button>';
            }).join("") +
          '</div>';
        }
      }

      return H.head("W15", "Pemeriksaan Jawaban Manual", "Memeriksa jawaban <span class='num'>" + (curIx + 1) + "</span> dari <span class='num'>" + items.length + "</span> · Kelas 5A · Ulangan IPAS Siklus Air " + H.sample(),
        H.btn("← Kembali ke " + H.monLabel(), "ghost", "A.go('/monitoring')") +
        H.btn("← Sebelumnya", "", "A.gNav(-1)") +
        H.btn("Berikutnya →", "", "A.gNav(1)")) +
        (ad ? H.info("neutral", "Anda masuk sebagai <b>Admin</b> (mode lihat). Pemeriksaan jawaban isian singkat dan uraian/esai dilakukan oleh Guru.") : "") +
        renderGradSummary("Ulangan IPAS Siklus Air", "Kelas 5A · IPAS", 3, pendItems.length, doneItems.length) +

        /* Bagian Antrean Pekerjaan: Jawaban mana yang harus saya periksa sekarang? */
        '<div class="grad-queue-wrap">' +
          '<div class="grad-work-header"><div><h2 style="margin:0">Jawaban mana yang harus saya periksa sekarang?</h2><p class="meta" style="margin:2px 0 0">Klik kartu di bawah untuk memilih jawaban siswa yang ingin diperiksa atau dinilai.</p></div><div class="chips" style="margin:0">' + filterChips + '</div></div>' +
          '<div class="grad-queue-list" role="list" aria-label="Daftar jawaban untuk diperiksa">' + queueCards + '</div>' +
        '</div>' +

        savedBanner +

        /* Workspace Pemeriksaan 2 Kolom (Desktop) / 1 Kolom (Layar Kecil) */
        '<div class="grading-workspace">' +
          /* Kolom Kiri: Pertanyaan & Jawaban Siswa */
          '<div class="panel grading-left">' +
            '<div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;flex-wrap:wrap">' +
              '<div><span class="meta">' + H.esc(q.student) + ' · Kelas ' + H.esc(q.cls) + '</span><h2 style="margin:2px 0 0">Soal ' + q.qNo + ' — ' + H.esc(q.qTypeLabel) + ' (Nilai maksimum: <span class="num">' + q.max + '</span> poin)</h2></div>' +
              '<div>' + (q.status === "DONE" ? H.st("positive", H.icon("circleCheck"), "Selesai dinilai (" + q.score + " / " + q.max + ")") : H.B.review("NEEDS_REVIEW", "")) + '</div>' +
            '</div>' +
            '<div class="question-prompt-box"><div class="ans-lbl">Pertanyaan Soal:</div><p style="font-size:15.5px;line-height:24px;margin:4px 0 0;color:var(--slate-900);font-weight:500">' + H.esc(q.prompt) + '</p></div>' +
            comparisonOrGuideHtml +
            (q.late ? '<div style="margin-top:10px">' + H.info("caution", "Jawaban diterima setelah akses ditutup (LATE). Guru menentukan perlakuan penilaiannya sesuai kebijakan ujian.") + '</div>' : "") +
          '</div>' +

          /* Kolom Kanan: Panel Pemberian Nilai Guru */
          '<div class="panel grading-right">' +
            '<h2 style="margin-top:0">Beri Nilai Guru</h2>' +
            '<p class="meta" style="margin-top:2px">Penilaian dilakukan langsung oleh Guru (tanpa penilaian otomatis AI). Penyimpanan pada prototipe ini bersifat simulasi di memori browser.</p>' +
            quickScoreHtml +
            '<div class="form-row-score" style="margin-top:12px">' +
              '<div style="width:100%"><label class="f" for="gs">Nilai yang diberikan (rentang <span class="num">0</span> sampai maks <span class="num">' + q.max + '</span>)</label>' +
              '<input id="gs" type="number" min="0" max="' + q.max + '" value="' + (q.score !== null ? q.score : "") + '" placeholder="0 – ' + q.max + '" style="width:100%;max-width:160px;font-size:16px;font-weight:600" ' + (ad ? "disabled" : "") + '></div>' +
              '<div style="width:100%"><label class="f" for="gnote">Komentar / umpan balik guru (opsional)</label>' +
              '<textarea id="gnote" rows="3" placeholder="Contoh: Penjelasan sudah mencakup evaporasi, kondensasi, dan presipitasi dengan baik…" ' + (ad ? "disabled" : "") + '>' + H.esc(q.note || "") + '</textarea></div>' +
            '</div>' +
            '<div class="err" id="ge" role="alert" style="margin-top:6px"></div>' +
            '<div class="grad-actions">' +
              '<button type="button" class="btn primary" onclick="A.gSave(false)" ' + (ad ? "disabled" : "") + ' data-online>Simpan nilai</button>' +
              '<button type="button" class="btn" onclick="A.gSave(true)" ' + (ad ? "disabled" : "") + ' data-online>Simpan & Lanjut →</button>' +
              '<button type="button" class="btn ghost" onclick="A.gNav(1)">Lewati</button>' +
              '<button type="button" class="btn ghost" onclick="A.gFail()" ' + (ad ? "disabled" : "") + '>Simulasi gagal simpan</button>' +
            '</div>' +
            '<p class="meta" style="margin:10px 0 0">Setiap penyimpanan dan perubahan nilai tercatat di riwayat audit (baseline §5.8).</p>' +
          '</div>' +
        '</div>' +
        H.openNote("OQ-12", "Batas kewenangan koreksi pada nilai yang sudah difinalisasi belum ditetapkan.") +
        H.openNote("OQ-15", "Aturan toleransi variasi pengetikan jawaban singkat belum ditetapkan; prototipe hanya menampilkan normalisasi sederhana (huruf kapital/spasi) dan meneruskan jawaban ambigu ke Perlu diperiksa.");
    })
  });
  window.gi_reset = function () { initGradingState(); H.render(); };

  /* ---------- W17 Publikasi Hasil ---------- */
  var expCls = "4A";
  A.expPickCls = function (c) { expCls = c; if (S.mon) S.mon.cls = c; H.render(); };
  P("/publication", {
    wf: "W17", title: "Publikasi Hasil",
    empty: ["Belum ada ujian yang menunggu publikasi.", "Semua hasil ujian siap pakai sudah dipublikasikan atau belum ada ujian siap pakai."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var unpubRows = [];
      (S.exams || []).forEach(function (e) {
        if (e.prep !== "READY" || !e.acc) return;
        Object.keys(e.acc).forEach(function (cls) {
          if (S.isPublished && S.isPublished(e.id, cls)) return;
          var stats = S.examClsStats ? S.examClsStats(e.id, cls) : { submitted: 0, ungradedStudents: 0 };
          var checkTxt = stats.submitted === 0
            ? '<span class="meta">Belum ada kiriman siswa</span>'
            : (stats.ungradedStudents > 0
                ? '<span class="st st-caution"><span class="st-ic">' + H.icon("fileSearch") + '</span><span class="st-tx"><b class="num">' + stats.ungradedStudents + '</b> siswa belum diperiksa</span></span>'
                : '<span class="st st-positive"><span class="st-ic">' + H.icon("circleCheck") + '</span><span class="st-tx"><b class="num">0</b> siswa belum diperiksa · Siap dipublikasikan</span></span>');
          unpubRows.push([
            "<b>" + H.esc(e.title) + '</b><div class="meta">' + H.esc(e.subject || "") + "</div>",
            "<b>Kelas " + H.esc(cls) + "</b>",
            checkTxt,
            tone("neutral", "Belum dipublikasikan"),
            '<div class="td-acts"><button type="button" class="btn primary" onclick="A.openExamResult(\'' + e.id + '\',\'' + cls + '\')">' + (ad ? "Lihat detail ujian" : "Buka detail ujian") + "</button></div>"
          ]);
        });
      });

      var listContent = unpubRows.length
        ? H.table(["Ujian", "Kelas", "Status Pemeriksaan", "Status Publikasi", "Aksi"], unpubRows)
        : '<div class="center"><h3>Semua hasil ujian sudah dipublikasikan.</h3><p>Tidak ada ujian lintas kelas yang menunggu publikasi saat ini.</p></div>';

      return H.head("W17", "Publikasi Hasil", "Daftar ujian lintas kelas yang hasilnya belum dipublikasikan ke siswa " + H.sample()) +
        '<p class="meta" style="margin:0 0 12px">Pilih <b>Buka detail ujian</b> untuk memeriksa nilai akhir siswa lalu memublikasikan hasil melalui tombol <b>Publikasi hasil</b> pada ujian terkait (status simulasi prototipe).</p>' +
        listContent +
        H.openNote("OQ-18 / OQ-12", "Kewenangan siapa yang berwenang memublikasikan hasil serta apakah Nilai Sementara Otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai belum ditetapkan.");
    })
  });
  A.expRun = function (kind, examId, clsArg) {
    var curCls = clsArg || (S.mon && S.mon.cls) || expCls || "4A";
    var exObj = null;
    if (examId && S.exams) {
      exObj = S.exams.filter(function (x) { return x.id === examId; })[0];
    }
    var curExTitle = exObj ? exObj.title : (curCls === "5A" ? "Ulangan IPAS Siklus Air" : curCls === "3A" ? "Evaluasi Bahasa Indonesia" : "Latihan Matematika Bab Pecahan");
    var curSubj = exObj ? (exObj.subject || "Mata Pelajaran") : (curCls === "5A" ? "IPAS" : curCls === "3A" ? "Bahasa Indonesia" : "Matematika");
    if (!S.online) {
      var sErr = document.getElementById("exs");
      if (sErr) {
        sErr.className = "note tone-critical";
        sErr.innerHTML = "<b>Gagal menyiapkan ekspor:</b> Tidak ada koneksi ke server. Data hasil ujian Kelas " + curCls + " tetap aman tersimpan.";
      }
      A.toast("Gagal ekspor: koneksi terputus.");
      return;
    }
    var filename, dataRows;
    if (kind === "rekap") {
      filename = "Rekap_Nilai_" + curCls + "_" + curSubj.replace(/\s+/g, "_") + ".csv";
      dataRows = [
        ["Nama", "Kelas", "Pelajaran", "Nilai"],
        ["Siswa Contoh B", curCls, curSubj, "85"],
        ["Siswa Contoh A", curCls, curSubj, "Belum final (menunggu pemeriksaan)"],
        ["Siswa Contoh D", curCls, curSubj, "Belum final (menunggu pemeriksaan)"]
      ];
    } else {
      filename = "Rincian_Jawaban_" + curCls + "_" + curSubj.replace(/\s+/g, "_") + ".csv";
      dataRows = [
        ["Nama", "No. soal", "Jawaban siswa", "Kunci"],
        ["Siswa Contoh B", "1", "B", "B"],
        ["Siswa Contoh B", "2", "A", "A"],
        ["Siswa Contoh A", "9", "Uap air naik dan membentuk awan…", "Pedoman esai guru"]
      ];
    }
    var csvText = dataRows.map(function (row) {
      return row.map(function (val) {
        var str = String(val == null ? "" : val).replace(/"/g, '""');
        return '"' + str + '"';
      }).join(",");
    }).join("\r\n");

    try {
      var blob = new Blob(["\uFEFF" + csvText], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(url); }, 500);
    } catch (err) {
      console.error("Unduhan gagal:", err);
    }

    var s = document.getElementById("exs");
    var label = kind === "rincian" ? "File 2 — Rincian jawaban siswa" : "File 1 — Rekap nilai siswa";
    if (s) {
      s.className = "note tone-positive";
      s.innerHTML = "<b>BERKAS BERHASIL DIUNDUH:</b> Mengunduh berkas <b>" + filename + "</b> (" + label + ") ke perangkat Anda. Data hasil ujian tetap aman tersimpan di sistem.";
    }
    A.toast("Berhasil mengunduh " + filename + " (" + curExTitle + ")");
  };
  A.pubDlg = function (c) {
    A.modal("Publikasikan Hasil Ujian Kelas " + c + "?", "<p style='margin-top:0'>Ringkasan kelengkapan saat ini: Perlu Diperiksa <b class='num'>2</b> · Terlambat menunggu keputusan <b class='num'>1</b> · Nilai Akhir selesai <b class='num'>24</b> dari <b class='num'>27</b>.</p>" + H.openNote("OQ-18", "Bentuk hasil yang akan tampil pada aplikasi Android siswa (H-1 hanya konfirmasi, H-2 nilai sementara berlabel, atau H-3 nilai akhir) mengikuti keputusan kebijakan nanti.") + '<p class="meta" style="margin-bottom:0">Konfirmasi di bawah hanya mengubah penanda di memori simulasi.</p>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.pubDo(\'' + c + "')\">Simulasikan Publikasi</button>");
  };
  A.pubDo = function (c) { S.pub[c] = true; A.close(); A.toast("SIMULASI: status publikasi berubah di memori."); H.render(); };

  /* ---------- W18 Remedial ---------- */
  function gfind(id) { return S.grants.filter(function (g) { return g.id === id; })[0]; }
  P("/remedial", {
    wf: "W18", title: "Izin Remedial", roles: ["teacher"], deniedMsg: "Izin remedial diberikan dan dikelola oleh akun Guru.",
    empty: ["Belum ada izin remedial.", "Guru dapat memberikan izin khusus untuk 1 siswa, 1 ujian, dan 1 percobaan tambahan."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = S.grants.map(function (g) {
        return ["<b>" + g.s + "</b>", g.c, g.e, '<span class="num">+1</span>', g.until, g.out ? "Diizinkan" : "Tidak", H.B.grant(g.st, g.out), '<div class="td-acts">' + (g.st === "ACTIVE" && !ad ? H.btn("Cabut Izin", "ghost", "A.gRevoke('" + g.id + "')", true) : '<button class="btn ghost" onclick="A.sim(\'riwayat izin remedial\')">' + (ad ? "Lihat" : "Riwayat") + "</button>") + "</div>"];
      });
      return H.head("W18", "Pengelolaan Izin Remedial", (ad ? "Mode pemantauan operasional lintas kelas (Admin)" : "Kewenangan penuh Guru: memberikan dan mencabut izin remedial sebelum digunakan tanpa persetujuan Admin") + " " + H.sample(), ad ? "" : H.btn("+ Beri Izin Remedial", "primary", "A.go('/remedial/new')", true)) +
        H.table(["Siswa", "Kelas", "Ujian", "Kuota", "Masa Berlaku", "Luar Jam", "Status Izin", "Aksi"], rows) +
        '<p class="meta" style="margin-top:10px">Dasar remedial (D-11, D-42): 1 izin hanya berlaku untuk 1 siswa pada roster, 1 ujian, dan 1 percobaan tambahan (dibuat sebagai record ExamAttempt baru tanpa menimpa nilai lama). Tidak membuka akses ujian bagi siswa lain.</p>';
    })
  });
  A.gRevoke = function (id) {
    A.modal("Cabut Izin Remedial?", "<p style='margin:0'>Izin ini belum digunakan oleh siswa dan akan diubah menjadi berstatus <b>Dicabut</b> (<code>REVOKED</code>).</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.gRevokeDo(\'' + id + "')\">Cabut Izin</button>");
  };
  A.gRevokeDo = function (id) { gfind(id).st = "REVOKED"; A.close(); A.toast("SIMULASI: izin remedial dicabut di memori."); H.render(); };

  P("/remedial/new", {
    wf: "W18", title: "Beri Izin Remedial", roles: ["teacher"], deniedMsg: "Pemberian izin remedial dilakukan oleh Guru. Admin memantau status dan riwayat izin.",
    render: R(function (S, H) {
      return H.head("W18", "Beri Izin Remedial", "Urutan alur baseline §9: pilih kelas → pilih siswa roster → pilih ujian → konfigurasi izin → tinjau ringkasan", H.btn("← Kembali ke Daftar", "", "A.go('/remedial')")) +
        '<div class="panel">' +
        '<div class="grid2"><div><label class="f" for="rc" style="margin-top:0"><span class="stepno">1</span><b>Pilih Kelompok Kelas</b></label><select id="rc" style="width:100%" onchange="A.rCls(this.value)">' + ["4A", "4B", "5A", "5B", "3A", "3B", "6A", "6B"].map(function (c) { return "<option value=\'" + c + "\'>Kelas " + c + "</option>"; }).join("") + '</select></div>' +
        '<div><label class="f" for="rs" style="margin-top:0"><span class="stepno">2</span><b>Pilih Siswa (Roster Admin)</b></label><select id="rs" style="width:100%" onchange="A.rSum()">' + remStuOpts("4A") + '</select></div></div>' +
        '<label class="f" for="re" style="margin-top:14px"><span class="stepno">3</span><b>Pilih Ujian</b></label><select id="re" style="width:100%;max-width:420px" onchange="A.rSum()"><option>Latihan Matematika Bab Pecahan</option><option>Ulangan IPAS Siklus Air</option></select>' +
        '<p style="margin:16px 0 6px"><span class="stepno">4</span><b>Aturan Izin &amp; Masa Berlaku</b> — Percobaan tambahan: <b class="num">+1 percobaan</b> (tetap)</p>' +
        '<div class="rem-opts">' +
        '<label class="inl"><input type="radio" name="rv" checked onchange="A.rSum()"> <span>Berlaku sampai akhir hari sekolah (' + H.esc(H.lockLabel()) + ', contoh visual)</span></label>' +
        '<div class="row"><label class="inl"><input type="radio" name="rv" onchange="A.rSum()"> <span>Berlaku sampai tanggal &amp; jam tertentu:</span></label><input type="text" id="rt" class="f-search" aria-label="Batas tanggal dan jam izin remedial" placeholder="mis. 21 Okt 15.00 WITA" oninput="A.rSum()"></div>' +
        '<label class="inl" style="margin-top:4px"><input type="checkbox" id="ro" onchange="A.rSum()"> <span>Izinkan pengerjaan di luar jam operasional sekolah <span class="meta">(default: nonaktif / tidak dicentang, D-42)</span></span></label>' +
        "</div>" +
        '<p style="margin:18px 0 8px"><span class="stepno">5</span><b>Ringkasan Izin Sebelum Konfirmasi</b></p><div id="rsum" style="padding:12px 14px;background:var(--slate-50);border:1px solid var(--border);border-radius:var(--radius-sm)"></div>' +
        '<div class="row act-btns" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn" onclick="A.go(\'/remedial\')">Batal</button><button class="btn primary right" id="rok" onclick="A.rSave()" data-online>Konfirmasi &amp; Simpan Izin</button></div></div>';
    })
  });
  function remStuOpts(c) {
    var list = Sim.roster(c);
    if (!list.length) return '<option value="">(Belum ada siswa di Kelas ' + c + ')</option>';
    return list.map(function (s) {
      return '<option value="' + H.esc(s.name) + '" data-sid="' + H.esc(s.sid) + '" data-uid="' + H.esc(s.uid) + '">' + H.esc(s.name) + ' (ID: ' + H.esc(s.sid) + ')</option>';
    }).join("");
  }
  A.rCls = function (c) {
    var el = document.getElementById("rs");
    if (el) el.innerHTML = remStuOpts(c);
    A.rSum();
  };
  A.rSum = function () {
    var rsEl = document.getElementById("rs");
    var s = rsEl ? rsEl.value : "", selOpt = rsEl && rsEl.options[rsEl.selectedIndex];
    var sid = selOpt ? selOpt.getAttribute("data-sid") : "";
    var uid = selOpt ? selOpt.getAttribute("data-uid") : "";
    var e = document.getElementById("re").value, c = document.getElementById("rc").value, o = document.getElementById("ro").checked;
    var until = document.querySelectorAll('input[name="rv"]')[0].checked ? "Akhir hari sekolah (" + H.lockLabel() + ")" : (document.getElementById("rt").value || "(isi tanggal/jam)");
    var dup = S.grants.some(function (g) {
      if (g.e !== e || g.st !== "ACTIVE") return false;
      var gUid = g.uid || (g.student ? g.student.uid : null);
      var gSid = g.sid || (g.student ? g.student.sid : null);
      if (gUid || gSid) {
        if (gUid && uid) return gUid === uid;
        if (gSid && sid) return gSid.toLowerCase() === sid.toLowerCase();
        return false;
      }
      return (g.s === s || g.studentName === s) && (g.c === c || !g.c);
    });
    document.getElementById("rsum").innerHTML = '<dl class="kv"><dt>Siswa Target</dt><dd><b>' + H.esc(s) + '</b> ' + (sid ? '<span class="meta mono">(ID: ' + H.esc(sid) + ')</span> ' : '') + '(Kelas ' + c + ')</dd><dt>Ujian</dt><dd>' + e + "</dd><dt>Kuota Percobaan</dt><dd class='num'>+1 percobaan baru (record terpisah)</dd><dt>Masa Berlaku</dt><dd>" + H.esc(until) + "</dd><dt>Akses Luar Jam</dt><dd>" + (o ? "Diizinkan (eksplisit)" : "Tidak diizinkan (mengikuti jam operasional)") + "</dd></dl><p class='meta' style='margin:8px 0 0'>Izin ini hanya membuka akses untuk siswa di atas dan TIDAK membuka ujian bagi siswa lain.</p>" +
      (dup ? H.info("caution", "<b>Pencegahan Izin Ganda:</b> Siswa ini sudah memiliki izin berstatus <b>Izin Aktif</b> untuk ujian tersebut. Cabut izin lama terlebih dahulu atau tinjau riwayatnya.") : "");
    document.getElementById("rok").disabled = dup || !S.online;
  };
  A.rSave = function () {
    var rsEl = document.getElementById("rs");
    var s = rsEl ? rsEl.value : "", selOpt = rsEl && rsEl.options[rsEl.selectedIndex];
    var sid = selOpt ? selOpt.getAttribute("data-sid") : "";
    var uid = selOpt ? selOpt.getAttribute("data-uid") : "";
    var e = document.getElementById("re").value, c = document.getElementById("rc").value;
    S.grants.unshift({ id: "g" + Date.now(), s: s, sid: sid, uid: uid, c: c, e: e, until: "Akhir hari sekolah", out: document.getElementById("ro").checked, st: "ACTIVE" });
    A.toast("SIMULASI: izin remedial tersimpan untuk " + s + (sid ? " (ID: " + sid + ")" : "") + "."); A.go("/remedial");
  };
  window.addEventListener("hashchange", function () { setTimeout(function () { if (document.getElementById("rsum")) A.rSum(); }, 0); });

  /* ---------- W19 Data master ---------- */
  var mt = "guru", mc = "4A", mrq = "", mStatus = "active", msel = {};
  A.mTab = function (t) { mt = t; H.render(); };
  A.mCls = function (c) { mc = c; msel = {}; H.render(); };
  A.mSearch = function (v) { mrq = v; H.render(); };
  A.mStatus = function (st) { mStatus = st; msel = {}; H.render(); };
  // Roster siswa disimpan pada Sim (bersama dengan layar Android). Setiap siswa punya SATU ID permanen (sid).
  P("/master", {
    wf: "W19", title: "Data Sekolah", roles: ["admin"], deniedMsg: "Data sekolah (akun Guru, kelas, siswa) dikelola oleh akun Admin.",
    empty: ["Belum ada data master.", "Admin mengelola akun guru, roster siswa per kelas, dan mata pelajaran."],
    render: R(function (S, H) {
      var ad = S.role === "admin", body = "";
      var lockText = '<span class="meta" style="display:inline-flex;align-items:center;gap:4px">' + H.icon("key") + " Dikelola Admin</span>";
      if (mt === "guru") {
        body = H.table(["Nama Guru", "Email", "Status", "Aksi"], [
          ["<b>Guru Contoh 1</b>", '<span class="mono">guru1@example.test</span>', tone("positive", "Aktif"), '<div class="td-acts">' + (ad ? '<button class="btn ghost" onclick="A.tReset()">Reset Sandi</button><button class="btn ghost" onclick="A.tOff()">Nonaktifkan</button>' : lockText) + "</div>"],
          ["<b>Guru Contoh 2</b>", '<span class="mono">guru2@example.test</span>', tone("neutral", "Nonaktif"), '<div class="td-acts">' + (ad ? '<button class="btn ghost" onclick="A.sim(\'akun guru diaktifkan\')">Aktifkan</button>' : lockText) + "</div>"]
        ]);
        if (ad) body = '<div class="row act-btns" style="margin-bottom:10px"><span class="meta">Akun baru dibuat dengan kata sandi sementara yang wajib diganti saat login pertama (R-07).</span><button class="btn primary right" onclick="A.tAdd()" data-online>+ Tambah Akun Guru</button></div>' + body;
      } else if (mt === "kelas") {
        var fullRoster = Sim.roster(mc, true);
        var activeCount = fullRoster.filter(function (s) { return s.isActive !== false && s.is_active !== false; }).length;
        var inactiveCount = fullRoster.filter(function (s) { return s.isActive === false || s.is_active === false; }).length;
        var list = mVisible();
        var nmList = fullRoster.filter(function (s) { return s.isActive !== false && s.is_active !== false; }).map(function (s) { return s.name; });
        var dup = nmList.filter(function (n, i) { return nmList.indexOf(n) !== i; });
        var masterClasses = (window.Sim && typeof Sim.classes === "function") ? Sim.classes() : ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"];
        var selCount = Object.keys(msel).length;
        var stLabel = mStatus === "active" ? "Aktif" : (mStatus === "inactive" ? "Nonaktif" : "Semua");
        var totalInStatus = mStatus === "active" ? activeCount : (mStatus === "inactive" ? inactiveCount : fullRoster.length);
        body = '<div class="filters">' +
          '<label class="meta" style="font-weight:600;color:var(--slate-700)">Kelas:</label>' +
          '<select aria-label="Pilih Kelas" onchange="A.mCls(this.value)">' + masterClasses.map(function (c) { return "<option value=\'" + c + "\'" + (c === mc ? " selected" : "") + ">Kelas " + c + "</option>"; }).join("") + '</select>' +
          '<label class="meta" style="font-weight:600;color:var(--slate-700);margin-left:6px">Status:</label>' +
          '<select aria-label="Filter Status Siswa" onchange="A.mStatus(this.value)">' +
            '<option value="active"' + (mStatus === "active" ? " selected" : "") + '>Aktif (' + activeCount + ')</option>' +
            '<option value="inactive"' + (mStatus === "inactive" ? " selected" : "") + '>Nonaktif (' + inactiveCount + ')</option>' +
            '<option value="all"' + (mStatus === "all" ? " selected" : "") + '>Semua (' + fullRoster.length + ')</option>' +
          '</select>' +
          '<input type="text" class="f-search" placeholder="Cari nama atau ID siswaâ€¦" aria-label="Cari siswa" value="' + H.esc(mrq) + '" oninput="A.mSearch(this.value)">' +
          (ad ? '<button class="btn' + (selCount ? " primary" : "") + ' right" onclick="A.mvAsk()" data-online>Pindahkan Kelas' + (selCount ? " (" + selCount + ")" : "") + '</button><button class="btn primary" onclick="A.sAdd()" data-online>+ Tambah Siswa ke Roster</button>' : "") +
          "</div>";
        if (!fullRoster.length) body += '<div class="center"><h2>Belum ada siswa terdaftar di Kelas ' + mc + ".</h2><p>" + (ad ? "Tambahkan nama siswa ke roster kelas ini agar dapat divalidasi saat ujian." : "Roster siswa dikelola oleh Admin sekolah.") + "</p></div>";
        else if (!list.length) {
          if (mStatus === "inactive" && !inactiveCount) body += '<div class="center"><h2>Tidak ada siswa nonaktif di Kelas ' + mc + '.</h2><p>Semua siswa di kelas ini berstatus aktif.</p></div>';
          else body += '<div class="center"><h2>Tidak ada siswa yang cocok dengan filter atau pencarian.</h2></div>';
        } else {
          if (dup.length) body += '<div class="note tone-caution" role="alert"><b>Peringatan Roster Kelas ' + mc + ':</b> Terdapat nama siswa yang sama persis di kelas ini (<b>' + H.esc(dup[0]) + '</b> Ã—2). Sesuai D-58, siswa dibedakan secara deterministik melalui ID Siswa permanen masing-masing saat verifikasi di Android maupun pemberian remedial.</div>';
          body += H.table((ad ? ['<input type="checkbox" aria-label="Pilih semua siswa pada daftar" onchange="A.mSelAll(this.checked)">'] : []).concat(["Nama Siswa", "ID Siswa", "Kelas", "Status", "Aksi"]), list.map(function (s) {
            var isAct = s.isActive !== false && s.is_active !== false;
            var stBadge = isAct ? tone("positive", "Aktif") : tone("neutral", "Nonaktif");
            var actBtns = isAct
              ? '<button class="btn ghost" onclick="A.mvSingleAsk(\'' + s.uid + '\')">Pindahkan Kelas</button><button class="btn ghost" onclick="A.sim(\'ubah nama siswa\')">Ubah</button><button class="btn ghost" onclick="A.sDelAsk(\'' + s.uid + '\')">Hapus</button>'
              : '<button class="btn ghost" onclick="A.sReactivate(\'' + s.uid + '\')">Aktifkan Kembali</button><button class="btn ghost" onclick="A.sDelAsk(\'' + s.uid + '\')">Hapus</button>';
            var cells = ["<b>" + H.esc(s.name) + "</b>", '<span class="mono">' + H.esc(s.sid) + "</span>", mc, stBadge, '<div class="td-acts">' + (ad ? actBtns : lockText) + "</div>"];
            return ad ? ['<input type="checkbox" aria-label="Pilih ' + H.esc(s.name) + " (" + H.esc(s.sid) + ')"' + (msel[s.uid] ? " checked" : "") + ' onchange="A.mSel(\'' + s.uid + '\',this.checked)">'].concat(cells) : cells;
          })) +
            '<div class="count">Menampilkan <span class="num">' + list.length + '</span> dari <span class="num">' + totalInStatus + "</span> siswa (" + stLabel + ") di Kelas " + mc + "</div>";
        }
        body += '<p class="meta" style="margin-top:8px">Sesuai batasan MVP (D-21, D-45, D-62): Penghapusan siswa dengan riwayat ujian secara otomatis menonaktifkan siswa tanpa merusak lembar jawaban dan nilai rekam akademik.</p>';
      } else {
        body = H.table(["Mata Pelajaran", "Ringkasan", "Status", "Aksi"], [
          ["<b>Matematika</b>", '<span class="num">12</span> soal · <span class="num">2</span> ujian', tone("positive", "Aktif"), '<div class="td-acts">' + (ad ? '<button class="btn ghost" onclick="A.sim(\'ubah mata pelajaran\')">Ubah</button>' : lockText) + "</div>"],
          ["<b>IPA</b>", '<span class="num">8</span> soal · <span class="num">1</span> ujian', tone("positive", "Aktif"), '<div class="td-acts">' + (ad ? '<button class="btn ghost" onclick="A.sim(\'ubah mata pelajaran\')">Ubah</button>' : lockText) + "</div>"],
          ["<b>IPS</b>", '<span class="num">4</span> soal · <span class="num">0</span> ujian', tone("positive", "Aktif"), '<div class="td-acts">' + (ad ? '<button class="btn ghost" onclick="A.sim(\'ubah mata pelajaran\')">Ubah</button>' : lockText) + "</div>"]
        ]);
        if (ad) body = '<div class="row act-btns" style="margin-bottom:10px"><span class="meta">Satu sistem mata pelajaran kanonis digunakan untuk Bank Soal dan Ujian (Baseline §19).</span><button class="btn primary right" onclick="A.sim(\'mata pelajaran ditambahkan\')" data-online>+ Tambah Mata Pelajaran</button></div>' + body;
      }
      return H.head("W19", "Data Master Sekolah", (ad ? "Kelola akun guru, roster siswa 8 kelas (3A–6B), dan mata pelajaran" : "Mode hanya lihat (Guru) — perubahan dikelola Admin") + " " + H.sample()) + H.tabs(mt, [["guru", "Akun Guru"], ["kelas", "Kelas & Roster Siswa (3A–6B)"], ["mapel", "Mata Pelajaran"]], "A.mTab") + body;
    })
  });
  A.tAdd = function () { A.modal("Tambah Akun Guru Baru", '<label class="f" style="margin-top:0">Nama Lengkap</label><input type="text" style="width:100%" placeholder="Nama lengkap beserta gelar…"><label class="f">Email / Identitas Login</label><input type="text" style="width:100%" placeholder="guru@example.test"><p class="meta" style="margin-bottom:0">Kata sandi sementara dibuat oleh sistem. Guru wajib menggantinya pada saat login pertama (W02).</p>', '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.close();A.sim(\'akun guru tidak dibuat di prototipe\')">Simpan Akun Guru</button>'); };
  A.tReset = function () { A.modal("Reset Kata Sandi Guru?", "<p style='margin:0'>Kata sandi sementara baru akan diterbitkan dan seluruh sesi aktif guru ini akan segera dicabut.</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.close();A.sim(\'sandi tidak direset di prototipe\')">Reset Kata Sandi</button>'); };
  A.tOff = function () { A.modal("Nonaktifkan Akun Guru?", "<p style='margin:0'>Sesi aktif guru ini akan dicabut dan akun tidak dapat digunakan masuk hingga diaktifkan kembali. Data soal dan riwayat pemeriksaan tetap terjaga (OQ-24).</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.close();A.sim(\'akun tidak diubah di prototipe\')">Nonaktifkan Akun</button>'); };
  A.sAdd = function () { A.modal("Tambah Siswa ke Roster Kelas " + mc, '<label class="f" style="margin-top:0" for="sn1">Nama Lengkap Siswa</label><input id="sn1" type="text" style="width:100%" placeholder="Ketik nama lengkap sesuai daftar resmi..."><label class="f" for="sid1">ID Siswa (Permanen)</label><input id="sid1" type="text" class="mono" style="width:100%" placeholder="mis. SD-1009" autocomplete="off"><div class="err" id="sae"></div><p class="meta" style="margin-bottom:0">Setiap siswa hanya memiliki satu ID permanen yang ditetapkan Admin. ID tetap sama bila siswa dipindah kelas dan dimasukkan siswa saat verifikasi di Android. ID bukan kata sandi dan bukan akun login.</p>', '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.sSave()">Simpan ke Roster</button>'); };
  A.sSave = function () {
    var r = Sim.addStudent({ name: document.getElementById("sn1").value, sid: document.getElementById("sid1").value, cls: mc });
    if (!r.ok) { document.getElementById("sae").textContent = r.err; return; }
    A.close(); A.toast("SIMULASI: " + r.rec.name + " (" + r.rec.sid + ") ditambahkan ke roster Kelas " + mc + "."); H.render();
  };

  /* ---------- T-04/T-05: pindah kelas & hapus siswa (roster Admin) ---------- */
  function getSysClasses() {
    return (window.Sim && typeof Sim.classes === "function") ? Sim.classes() : ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"];
  }
  var ALL_CLS = ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"];
  function mVisible() {
    var q = mrq.toLowerCase();
    return Sim.roster(mc, true).filter(function (s) {
      var isAct = s.isActive !== false && s.is_active !== false;
      if (mStatus === "active" && !isAct) return false;
      if (mStatus === "inactive" && isAct) return false;
      return !mrq || s.name.toLowerCase().indexOf(q) >= 0 || s.sid.toLowerCase().indexOf(q) >= 0;
    });
  }
  A.mSel = function (uid, on) { if (on) msel[uid] = true; else delete msel[uid]; H.render(); };
  A.mSelAll = function (on) { msel = {}; if (on) mVisible().forEach(function (s) { msel[s.uid] = true; }); H.render(); };
  A.mvSingleAsk = function (uid) {
    msel = {};
    msel[uid] = true;
    A.mvAsk();
  };
  S.audit = function (action, entity, detail) {
    S.auditExtra = S.auditExtra || [];
    S.auditExtra.unshift(["Baru saja (simulasi)", S.role === "admin" ? "Admin Contoh" : "Guru Contoh", action, entity, detail || ""]);
  };
  A.mvAsk = function () {
    var picked = Sim.roster(mc, true).filter(function (s) { return msel[s.uid]; });
    if (!picked.length) { A.toast("Pilih siswa yang ingin dipindahkan terlebih dahulu."); return; }
    var opts = getSysClasses().filter(function (c) { return c !== mc; }).map(function (c) { return '<option value="' + c + '">Kelas ' + c + "</option>"; }).join("");
    A.modal("Pindahkan Kelas Siswa",
      "<p style='margin:0 0 6px'><b>Siswa yang dipilih:</b></p>" +
      "<ul style='margin:0 0 12px;padding-left:20px'>" + picked.map(function (s) { return "<li><b>" + H.esc(s.name) + '</b> <span class="meta mono">(' + H.esc(s.sid) + ")</span> — Kelas Asal: <b>Kelas " + H.esc(mc) + "</b></li>"; }).join("") + "</ul>" +
      '<label class="f" for="mvc" style="margin-top:0;font-weight:600">Pilih Kelas Tujuan:</label>' +
      '<select id="mvc" style="width:100%;padding:8px;border-radius:var(--radius-sm);border:1px solid var(--border)">' + opts + "</select>" +
      '<p class="meta" style="margin:12px 0 0">Siswa dipindahkan tanpa mengubah ID Siswa maupun riwayat ujian yang telah dikerjakan. Siswa akan terdaftar di kelas tujuan untuk ujian berikutnya.</p>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.mvConfirmStep()">Lanjut ke Konfirmasi →</button>');
  };
  A.mvConfirmStep = function () {
    var toEl = document.getElementById("mvc");
    var to = toEl ? toEl.value : "";
    if (!to) return;
    var picked = Sim.roster(mc, true).filter(function (s) { return msel[s.uid]; });
    if (!picked.length) { A.close(); return; }

    A.modal("Konfirmasi Pemindahan Kelas",
      '<div class="box tone-neutral" style="margin:0 0 12px;padding:12px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--slate-50)">' +
        '<div><b>Nama Siswa:</b> ' + picked.map(function (s) { return H.esc(s.name) + ' <span class="mono">(' + H.esc(s.sid) + ')</span>'; }).join(", ") + '</div>' +
        '<div style="margin-top:6px"><b>Kelas Asal:</b> <span class="mono" style="font-weight:700">Kelas ' + H.esc(mc) + '</span></div>' +
        '<div style="margin-top:6px"><b>Kelas Tujuan:</b> <span class="mono" style="font-weight:700;color:var(--primary)">Kelas ' + H.esc(to) + '</span></div>' +
      '</div>' +
      '<p style="margin:0 0 10px">Apakah Anda yakin ingin memindahkan siswa tersebut ke kelas tujuan?</p>' +
      '<p class="meta" style="margin-bottom:0"><b>Perlindungan Data:</b> UUID internal dan Student ID permanen siswa tidak berubah. Riwayat nilai dan percobaan ujian sebelumnya tetap aman dan tidak akan hilang.</p>',
      '<button class="btn" onclick="A.mvAsk()">← Kembali</button><button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.mvDoConfirmed(\'' + H.esc(to) + '\')" data-online>Ya, Konfirmasi Pemindahan</button>');
  };
  A.mvDoConfirmed = function (to) {
    var valid = getSysClasses();
    if (!to || valid.indexOf(to) < 0 || to === mc) { A.toast("Kelas tujuan tidak valid."); return; }
    var ids = Object.keys(msel).filter(function (k) { return msel[k]; });
    var picked = Sim.roster(mc, true).filter(function (s) { return msel[s.uid]; });
    var n = Sim.moveStudents(ids, to);
    S.audit("Pindahkan " + n + " siswa: Kelas " + mc + " ke Kelas " + to, "Student", picked.map(function (s) { return s.name + " (" + s.sid + ")"; }).join(", "));
    var names = picked.map(function (s) { return s.name; }).join(", ");
    msel = {};
    A.close();
    A.toast("SIMULASI: " + names + " berhasil dipindahkan dari Kelas " + mc + " ke Kelas " + to + ".");
    H.render();
  };
  A.mvDo = function () {
    var toEl = document.getElementById("mvc");
    if (toEl && toEl.value) A.mvDoConfirmed(toEl.value);
    else A.mvConfirmStep();
  };
  function stuKeys(s) { return Object.keys(S.PART || {}).filter(function (k) { return k.split("|")[1] === s.cls; }); }
  function sameLink(s, g) {
    var gUid = g.uid || (g.student ? g.student.uid : null);
    var gSid = g.sid || (g.student ? g.student.sid : null);
    if (gUid || gSid) {
      if (gUid && s.uid) return gUid === s.uid;
      if (gSid && s.sid) return gSid.toLowerCase() === s.sid.toLowerCase();
      return false;
    }
    return (g.s === s.name || g.studentName === s.name) && (g.c === s.cls || g.classGroup === s.cls);
  }
  function stuRelated(s) {
    var att = Sim.attempts().filter(function (a) {
      var aUid = a.studentUid || a.uid;
      var aSid = a.studentId || a.sid;
      if (aUid || aSid) {
        if (aUid && s.uid) return aUid === s.uid;
        if (aSid && s.sid) return aSid.toLowerCase() === s.sid.toLowerCase();
        return false;
      }
      return a.name === s.name && a.cls === s.cls && a.status && a.status !== "NONE";
    }).length;
    stuKeys(s).forEach(function (k) {
      (S.PART[k] || []).forEach(function (row) {
        if (row.deleted) return;
        var rUid = row.studentUid || row.uid;
        var rSid = row.studentId || row.sid;
        if (rUid || rSid) {
          if (rUid && s.uid) { if (rUid === s.uid && row.att !== "NONE") att++; return; }
          if (rSid && s.sid) { if (rSid.toLowerCase() === s.sid.toLowerCase() && row.att !== "NONE") att++; return; }
          return;
        }
        if (row.n === s.name && row.att !== "NONE") att++;
      });
    });
    var simGrants = (window.Sim && Sim.grants) ? Sim.grants().filter(function (g) { return sameLink(s, g); }).length : 0;
    var sGrants = (S.grants || []).filter(function (g) { return sameLink(s, g); }).length;
    return {
      att: att,
      grants: simGrants + sGrants
    };
  }
  S.fixGrading = function () {
    var g = S.grading; if (!g) return;
    var ids = g.items.map(function (x) { return x.id; });
    if (g.curId !== "__ALL_DONE__" && ids.indexOf(g.curId) < 0) g.curId = ids.length ? ids[0] : "__ALL_DONE__";
    var rows = ((S.PART && S.PART["e2|5A"]) || []).filter(function (r) { return !r.deleted; });
    if (rows.length && !rows.some(function (r) { return r.n === g.detailStudent; })) g.detailStudent = (rows.filter(function (r) { return r.att === "SUBMITTED"; })[0] || rows[0]).n;
  };
  A.sDelAsk = function (uid) {
    var s = Sim.rosterAll().filter(function (x) { return x.uid === uid; })[0]; if (!s) return;
    var r = stuRelated(s);
    var hasHist = r.att > 0 || r.grants > 0 || (window.Sim && Sim.hasStudentHistory && Sim.hasStudentHistory(s));
    var isAct = s.isActive !== false && s.is_active !== false;

    if (hasHist) {
      var descPart = [];
      if (r.att > 0) descPart.push("<b class='num'>" + r.att + "</b> percobaan ujian tercatat");
      if (r.grants > 0) descPart.push("<b class='num'>" + r.grants + "</b> izin remedial tercatat");
      var descStr = descPart.length ? descPart.join(" dan ") : "rekam riwayat akademik / ujian";

      A.modal("Hapus Siswa dari Roster Aktif? (D-62 Data Protection)",
        "<p style='margin:0'><b>" + H.esc(s.name) + '</b> <span class="meta mono">' + H.esc(s.sid) + "</span> - Kelas " + s.cls + "</p>" +
        "<div class='note tone-info' style='margin:12px 0'><b>Perlindungan Data Rekam Akademik (D-62):</b> Siswa ini memiliki rekam akademik (" + descStr + "). Sesuai D-62, penghapusan dari daftar siswa aktif dilakukan dengan cara <b>menonaktifkan</b> siswa agar seluruh lembar jawaban, nilai, dan relasi remedial tetap utuh.</div>" +
        "<p style='margin:10px 0 4px'><b>Dampak bagi siswa:</b></p><ul style='margin:0 0 10px;padding-left:20px'>" +
        "<li>Siswa dinonaktifkan dari roster aktif Kelas " + s.cls + "</li>" +
        "<li>Siswa tidak dapat memulai ujian baru di aplikasi ujian</li>" +
        "<li><b>Seluruh rekam akademik, riwayat ujian, nilai, dan hak remedial siswa TETAP AMAN dan UTUH</b></li>" +
        "<li>Admin dan Guru tetap dapat melihat riwayat nilai siswa ini pada rekap hasil ujian dan audit log</li>" +
        "<li>Admin dapat mengaktifkan kembali siswa kapan saja melalui filter Siswa Nonaktif</li></ul>",
        '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.sDelDo(\'' + uid + '\')" data-online>Nonaktifkan Siswa (D-62)</button>');
    } else {
      A.modal("Hapus Siswa Secara Permanen? (D-62)",
        "<p style='margin:0'><b>" + H.esc(s.name) + '</b> <span class="meta mono">' + H.esc(s.sid) + "</span> - Kelas " + s.cls + "</p>" +
        "<p style='margin:10px 0'>Siswa ini <b>belum memiliki riwayat ujian, nilai, atau izin remedial</b>. Sesuai keputusan D-62, siswa tanpa riwayat ujian/remedial dapat dihapus secara permanen dari master data.</p>" +
        "<p class='meta' style='margin-bottom:0'>Tindakan ini akan menghapus data pendaftaran dan ID siswa. Tindakan ini tidak dapat dibatalkan.</p>",
        '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.sDelDo(\'' + uid + '\')" data-online>Hapus Siswa Permanen</button>');
    }
  };
  A.sDelDo = function (uid) {
    var s = Sim.rosterAll().filter(function (x) { return x.uid === uid; })[0];
    if (!s) { A.close(); return; }
    var r = stuRelated(s);
    var res = Sim.deleteStudent(uid);
    delete msel[uid];
    if (res.action === "deactivated") {
      // D-62 Soft delete: preserve ALL academic records (S.PART, S.grading, S.delStu, S.grants untouched)
      var detailHist = [];
      if (r.att > 0) detailHist.push(r.att + " percobaan ujian");
      if (r.grants > 0) detailHist.push(r.grants + " relasi remedial");
      var detailHistStr = detailHist.length ? detailHist.join(", ") : "riwayat akademik";
      S.audit("Nonaktifkan siswa (D-62): " + s.name + " (" + s.sid + ") - Kelas " + s.cls, "Student", "Status nonaktif. Riwayat aman: " + detailHistStr + " dipertahankan.");
      A.close();
      A.toast("SIMULASI: " + s.name + " dinonaktifkan dari roster aktif. Riwayat akademik (" + detailHistStr + ") tetap tersimpan aman (D-62).");
      H.render();
    } else if (res.action === "deleted") {
      // D-62 Hard delete for student with 0 history:
      S.grants = (S.grants || []).filter(function (g) { return !sameLink(s, g); });
      S.audit("Hapus permanen siswa (D-62): " + s.name + " (" + s.sid + ") - Kelas " + s.cls, "Student", "Siswa tanpa riwayat ujian dihapus permanen dari master data.");
      A.close();
      A.toast("SIMULASI: " + s.name + " (" + s.sid + ") dihapus permanen dari master data.");
      H.render();
    } else {
      A.close();
      H.render();
    }
  };
  A.sReactivate = function (uid) {
    var s = Sim.rosterAll().filter(function (x) { return x.uid === uid; })[0];
    if (!s) return;
    A.modal("Aktifkan Kembali Siswa?",
      "<p style='margin:0'><b>" + H.esc(s.name) + '</b> <span class="meta mono">' + H.esc(s.sid) + "</span> - Kelas " + s.cls + "</p>" +
      "<p style='margin:10px 0'>Siswa ini akan diaktifkan kembali ke roster aktif Kelas " + s.cls + ". Siswa akan dapat mengikuti ujian baru seperti biasa.</p>",
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.sReactivateDo(\'' + uid + '\')" data-online>Aktifkan Kembali</button>');
  };
  A.sReactivateDo = function (uid) {
    var s = Sim.rosterAll().filter(function (x) { return x.uid === uid; })[0];
    if (!s) { A.close(); return; }
    Sim.reactivateStudent(uid);
    S.audit("Aktifkan kembali siswa (D-62): " + s.name + " (" + s.sid + ") - Kelas " + s.cls, "Student", "Status diubah menjadi Aktif.");
    A.close();
    A.toast("SIMULASI: " + s.name + " (" + s.sid + ") berhasil diaktifkan kembali.");
    H.render();
  };
  /* ---------- W20 Sesi & profil ---------- */
  P("/settings", {
    wf: "W20", title: "Pengaturan", roles: ["admin"], deniedMsg: "Pengaturan sistem dan profil sekolah khusus akun Admin.",
    render: R(function (S, H) {
      var ad = S.role === "admin", d = ad ? "" : "disabled";
      return H.head("W20", "Pengaturan Operasional & Profil Sekolah", ad ? "Konfigurasi jam penguncian global (OperationalSession) dan identitas institusi (SchoolProfile)" : "Mode hanya lihat (Guru) — konfigurasi dikelola Admin", H.btn("Audit Log & Keamanan", "", "A.go('/audit')")) +
        '<div class="panel settings-card"><h2>Sesi Operasional Global (Satu Jam Penguncian untuk Seluruh Kelas)</h2>' +
        '<div class="settings-ses-status"><span class="settings-label">Status sesi saat ini:</span>' + H.B.session() + '</div>' +
        '<div class="settings-section">' +
          '<div class="settings-section-title">Pengaturan Jam Penguncian Otomatis</div>' +
          '<p class="settings-section-desc">Jam penguncian mencegah dimulainya ujian baru setelah batas waktu, tanpa memutus siswa yang sedang mengerjakan (D-07, D-43).</p>' +
          '<div class="settings-lock-row">' +
            '<div class="settings-lock-field">' +
              '<label class="f" for="lt" style="margin-top:0">Jam penguncian otomatis (' + H.C.tzLabel + ')</label>' +
              '<div class="settings-input-group">' +
                '<input id="lt" type="text" class="mono settings-time-input" value="' + H.esc(S.lockTime) + '" placeholder="16.00" ' + d + '>' +
                '<span class="sample">CONTOH VISUAL</span>' +
              '</div>' +
              '<div class="err" id="lte"></div>' +
            '</div>' +
            '<div class="settings-lock-act">' +
              '<button type="button" class="btn primary" ' + d + ' onclick="A.lockSave()" data-online>Simpan Jam Penguncian</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="settings-section settings-manual-sec">' +
          '<div class="settings-section-title">Tindakan Manual Sesi Operasional</div>' +
          '<p class="settings-section-desc">Gunakan tindakan darurat ini jika perlu membuka atau menutup akses seluruh kelas seketika di luar jadwal penguncian.</p>' +
          '<div class="settings-manual-actions">' +
            '<button type="button" class="btn warn" ' + d + ' onclick="A.sesClose()" data-online>Tutup Sesi untuk Seluruh Kelas</button>' +
            '<button type="button" class="btn" ' + d + ' onclick="A.sesOpen()" data-online>Buka Kembali Sesi</button>' +
          '</div>' +
        '</div>' +
        H.openNote("OQ-01", "Nilai default final jam penguncian sekolah belum dikonfirmasi pemilik proyek. Pukul 16.00 WITA hanya contoh visual sementara.") +
        H.info("neutral", "<b>Aturan Penguncian Operasional (D-07, D-43):</b> Jam penguncian mencegah dimulainya ujian baru setelah batas waktu, tetapi <b>tidak otomatis memutus siswa yang sedang mengerjakan (<code>IN_PROGRESS</code>)</b> dan tidak menghapus jawaban lokal. Penguncian ini bukan timer durasi per siswa.") +
        '</div>' +
        '<div class="panel settings-card"><h2>Profil Sekolah</h2>' +
        '<div class="grid2 settings-grid">' +
          '<div>' +
            '<label class="f" for="sn" style="margin-top:0">Nama Sekolah (<code>schoolName</code>)</label>' +
            '<input id="sn" type="text" class="f-input" style="width:100%" value="' + H.esc(S.schoolName) + '" placeholder="Nama sekolah" ' + d + '>' +
            '<div class="err" id="sne"></div>' +
          '</div>' +
          '<div>' +
            '<label class="f" for="stz" style="margin-top:0">Zona Waktu Sekolah (<code>timezone</code>)</label>' +
            '<select id="stz" class="f-input" style="width:100%" ' + d + '>' +
              '<option>Asia/Makassar (WITA — UTC+8)</option>' +
              '<option>Asia/Jakarta (WIB — UTC+7)</option>' +
              '<option>Asia/Jayapura (WIT — UTC+9)</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="settings-logo-section" style="margin-top:16px">' +
          '<label class="f" style="margin-top:0">Logo Sekolah (<code>logo_url</code>)</label>' +
          '<div class="settings-logo-row">' +
            '<div id="logoPrev" class="settings-logo-prev">' +
              (S.schoolLogo ? '<img src="' + H.esc(S.schoolLogo) + '" alt="Logo Sekolah" style="max-width:100%;max-height:100%;object-fit:contain">' : '<span class="meta" style="font-size:11px;text-align:center">Belum ada logo</span>') +
            '</div>' +
            (ad ? '<div class="stack"><input type="file" id="logoFile" accept="image/*" style="display:none" onchange="A.logoUpload(this)"><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" onclick="document.getElementById(\'logoFile\').click()">Unggah Logo</button>' + (S.schoolLogo ? '<button type="button" class="btn ghost" onclick="A.logoRemove()">Hapus</button>' : "") + '</div><span class="meta">Format PNG, JPG, atau SVG (maks 1 MB). Pratinjau langsung diperbarui di memori.</span></div>' : '<span class="meta">Logo dikelola Admin</span>') +
          '</div>' +
        '</div>' +
        '<p class="meta" style="margin:16px 0 0">Mengubah <code>schoolName</code> dan logo akan memperbarui tampilan identitas institusi pada antarmuka web, kop rekapitulasi, dan layar aplikasi siswa secara dinamis.</p>' +
        '<div class="settings-form-footer">' +
          '<button type="button" class="btn primary" ' + d + ' onclick="A.profSave()" data-online>Simpan Profil Sekolah</button>' +
        '</div></div>';
    })
  });
  A.lockSave = function () {
    var v = document.getElementById("lt").value.trim(), e = document.getElementById("lte");
    if (!/^([01]?\d|2[0-3])[.:][0-5]\d$/.test(v)) { e.textContent = "Jam penguncian harus berformat JJ.MM atau JJ:MM (mis. 16.00)."; return; }
    e.textContent = ""; S.lockTime = v.replace(":", "."); A.toast("SIMULASI: jam penguncian diperbarui di memori."); H.render();
  };
  A.profSave = function () {
    var v = document.getElementById("sn").value.trim(); if (!v) { document.getElementById("sne").textContent = "Nama sekolah tidak boleh kosong."; return; }
    document.getElementById("sne").textContent = ""; S.schoolName = v; A.toast("SIMULASI: schoolName diperbarui di memori."); H.render();
  };
  A.logoUpload = function (inp) {
    if (!inp.files || !inp.files[0]) return;
    var f = inp.files[0];
    if (f.size > 1048576) { A.toast("Ukuran file logo melebihi 1 MB."); return; }
    var r = new FileReader();
    r.onload = function (e) {
      S.schoolLogo = e.target.result;
      A.toast("SIMULASI: Logo sekolah berhasil diunggah."); H.render();
    };
    r.readAsDataURL(f);
  };
  A.logoRemove = function () {
    S.schoolLogo = "";
    A.toast("SIMULASI: Logo sekolah dihapus."); H.render();
  };
  A.sesClose = function () { A.modal("Tutup Sesi Operasional untuk Seluruh Kelas?", "<p style='margin:0'>Siswa baru tidak dapat memulai ujian biasa di kelas mana pun. Siswa yang <b>sedang mengerjakan tidak diputus</b> dan jawaban lokal tetap aman. Izin remedial aktif yang secara eksplisit mengizinkan pengerjaan di luar jam tetap berlaku.</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn warn" onclick="A.set(\'session\',\'LOCKED_MANUAL\');A.close()">Tutup Sesi Sekarang</button>'); };
  A.sesOpen = function () { S.session = "OPEN"; A.toast("SIMULASI: sesi operasional dibuka kembali di memori."); H.render(); };

  /* ---------- W21 Audit & keamanan ---------- */
  var at = "audit";
  A.aTab = function (t) { at = t; H.render(); };
  P("/audit", {
    wf: "W21", title: "Audit Log & Peristiwa Keamanan", roles: ["admin"], deniedMsg: "Audit log sistem khusus akun Admin. Guru melihat indikasi keamanan pada halaman pemantauan ujian.",
    empty: ["Belum ada catatan log.", "Catatan muncul secara otomatis saat terjadi tindakan operasional penting."],
    render: R(function (S, H) {
      var ad = S.role === "admin", body;
      if (at === "audit") {
        if (!ad) body = H.denied("Audit Log sistem global hanya dapat diakses oleh Admin. Guru dapat meninjau tab Peristiwa Keamanan ujian.");
        else body = H.table(["Waktu Server", "Aktor", "Tindakan", "Entitas", "Alasan / Detail"], (S.accessHistory.length ? S.accessHistory.map(function (x) { return [x[0], x[1], x[2], "ExamClassAccess", x[3] || "—"]; }) : []).concat((S.auditExtra || []).map(function (x) { return [x[0], x[1], H.esc(x[2]), x[3], H.esc(x[4] || "-")]; })).concat([
          ['<span class="mono">{waktu contoh}</span>', "Admin Contoh", "Konfigurasi jam penguncian (contoh)", "OperationalSession", "Penyesuaian jadwal ujian"],
          ['<span class="mono">{waktu contoh}</span>', "Guru Contoh", "Pemeriksaan &amp; simpan skor esai (contoh)", "Answer", "Pemeriksaan manual soal #9"]
        ])) + '<p class="meta" style="margin-top:8px">AuditLog bersifat append-only (hanya tambah, tidak dapat dihapus atau diubah melalui antarmuka).</p>';
      } else {
        body = H.table(["Waktu Terima", "Siswa", "Kelas", "Ujian", "Peristiwa", "Keterangan"], [
          ['<span class="mono">{waktu contoh}</span>', "<b>Siswa Contoh A</b>", "4A", "Latihan Matematika Bab Pecahan", tone("caution", "Perpindahan Aplikasi"), "Indikasi perpindahan fokus layar, bukan bukti pasti kecurangan"]
        ]) + H.openNote("OQ-17", "Mekanisme teknis deteksi perpindahan aplikasi pada Android belum ditetapkan.");
      }
      return H.head("W21", ad ? "Audit Log & Peristiwa Keamanan" : "Peristiwa Keamanan Ujian", "Jejak audit operasional dan indikasi keamanan pengerjaan ujian " + H.sample()) + H.tabs(at, [["audit", "Audit Log Sistem (Khusus Admin)"], ["sec", "Peristiwa Keamanan Ujian (SecurityEvent)"]], "A.aTab") + body;
    })
  });


  /* ---------- W23 Akun ---------- */
  P("/account", {
    wf: "W23", title: "Pengaturan Akun",
    render: R(function (S, H) {
      return H.head("W23", "Pengaturan Akun Pribadi", "Informasi akun pengguna dan pengelolaan kata sandi " + H.sample()) +
        '<div class="grid2"><div class="panel"><h2>Profil Akun</h2><dl class="kv"><dt>Nama Pengguna</dt><dd><b>' + (S.role === "admin" ? "Admin Contoh" : "Guru Contoh") + '</b></dd><dt>Identitas Login</dt><dd class="mono">pengguna.contoh@example.test</dd><dt>Peran Otorisasi</dt><dd>' + (S.role === "admin" ? tone("info", "ADMIN") : tone("neutral", "TEACHER (Guru — Melihat Semua Kelas)")) + '</dd></dl><hr style="border:0;border-top:1px solid var(--border);margin:16px 0"><h2 style="margin-top:0">Sesi Masuk</h2><p class="meta">Keluar dari sesi aktif pada perangkat peramban ini. Angka batas tidak aktif (idle timeout) dan batas usia sesi belum dikunci final (OQ-07).</p><button class="btn danger" onclick="A.go(\'/login\')">Keluar dari Akun (Logout)</button></div>' +
        '<div class="panel"><h2>Ubah Kata Sandi</h2><label class="f" style="margin-top:0">Kata sandi saat ini</label><input id="a0" type="password" style="width:100%"><label class="f">Kata sandi baru</label><input id="a1" type="password" style="width:100%"><label class="f">Ulangi kata sandi baru</label><input id="a2" type="password" style="width:100%"><div class="err" id="ae" role="alert"></div><div class="row" style="margin-top:16px"><button class="btn primary" onclick="A.accSave()" data-online>Simpan Kata Sandi Baru</button></div></div></div>';
    })
  });
  A.accSave = function () {
    var a = document.getElementById("a0").value, b = document.getElementById("a1").value, c = document.getElementById("a2").value, e = document.getElementById("ae");
    if (!a || !b) { e.textContent = "Isi kata sandi saat ini dan kata sandi baru."; return; } if (b !== c) { e.textContent = "Kedua kata sandi baru belum sama."; return; }
    e.textContent = ""; A.toast("SIMULASI: perubahan kata sandi tidak disimpan ke server.");
  };

  /* ---------- W24 Galeri state global ---------- */
  P("/states", {
    wf: "W24", title: "Galeri State Global",
    render: R(function (S, H) {
      return H.head("W24", "Galeri State Global", "Standar 5 keadaan wajib halaman (Empty, Loading, Error, Offline, Permission Denied) & dialog sesi " + H.sample()) +
        '<div class="grid2"><div class="panel"><h2>1. Offline / Gangguan Jaringan</h2><div class="banner tone-caution" style="border-radius:6px"><span aria-hidden="true" style="display:inline-flex">' + H.icon("warn") + '</span><span>Koneksi ke server terputus. Tindakan perubahan status ujian dinonaktifkan sementara.</span></div><div style="margin-top:12px"><button class="btn" onclick="A.set(\'online\',false)">Simulasikan Mode Offline Global</button></div></div>' +
        '<div class="panel"><h2>2. Akses Ditolak (Permission Denied)</h2>' + H.denied().replace('onclick="A.go(\'/dashboard\')"', 'onclick="A.sim(\'kembali ke ringkasan\')"') + "</div>" +
        '<div class="panel"><h2>3. Gangguan Server (Error State)</h2><div class="center" style="padding:24px 16px"><h3>Halaman belum bisa dimuat.</h3><p class="meta">Terjadi gangguan komunikasi dengan server, bukan pada datamu.</p><div style="margin-top:10px"><button class="btn primary" onclick="A.sim(\'coba lagi\')">Coba Lagi</button></div></div></div>' +
        '<div class="panel"><h2>4. Memuat Data (Skeleton Tanpa Layout Shift)</h2>' + H.skeleton(3) + "</div>" +
        '<div class="panel"><h2>5. Keadaan Kosong (Empty State)</h2><div class="center" style="padding:24px 16px"><h3>Belum ada data pada tampilan ini.</h3><p class="meta">Menampilkan penjelasan tenang beserta alasan dan tombol tindakan jika relevan.</p></div></div>' +
        '<div class="panel"><h2>6. Sesi Berakhir (Session Expired)</h2><p class="meta">Ditampilkan saat sesi tidak lagi valid di server, tanpa mengunci angka timeout yang masih berstatus rekomendasi (OQ-07).</p><button class="btn" onclick="A.sesEnd()">Tampilkan Dialog Sesi Berakhir</button></div></div>' +
        '<p class="meta">Anda juga dapat menguji setiap state secara langsung pada halaman mana pun menggunakan <b>Kontrol Simulasi</b> di bar bagian atas.</p>';
    })
  });
  A.sesEnd = function () { A.modal("Sesimu Telah Berakhir", "<p style='margin:0'>Sesi masuk Anda sudah tidak aktif. Silakan masuk kembali untuk melanjutkan pekerjaan.</p>", '<button class="btn primary" onclick="A.close();A.go(\'/login\')">Masuk Kembali</button>'); };
})();
