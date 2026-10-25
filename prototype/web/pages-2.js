/*
 * Halaman W13–W24 (Prototipe Tahap 3 — "Clean Slate & Calm Precision")
 * Seluruh data adalah DATA CONTOH. Mempertahankan pembedaan 3 komponen nilai (D-47) & 5 sumbu status (D-48).
 */
(function () {
  var P = WebApp.page, S = S_get(), H = WebApp.H;
  function R(fn) { return function (s, hh) { H = hh; return fn(s, hh); }; }
  function tone(t, x) { return H.st(t, H.icon("dot"), x); }

  /* ---------- W13 Hasil ujian ---------- */
  var rf = "Semua";
  A.resF = function (v) { rf = v; H.render(); };
  P("/results", {
    wf: "W13", title: "Hasil Ujian",
    empty: ["Belum ada percobaan yang dikirim untuk ujian ini.", "Hasil muncul setelah siswa mengirim ujian dan server memberikan konfirmasi resmi."],
    render: R(function (S, H) {
      var ro = '<button class="btn ghost" onclick="A.go(\'/results/detail\')">Lihat Detail</button>';
      var all = [
        ["<b>Siswa Contoh A</b>", '<span class="num">Ke-1</span>', '<span class="num">70 / 100</span> <span class="meta">(otomatis)</span>', H.B.review("NEEDS_REVIEW", '<span class="num">2</span>'), '<span class="meta">Belum Final</span>', '<div class="td-acts"><button class="btn ghost" onclick="A.go(\'/grading\')">Periksa</button>' + ro + "</div>", "review"],
        ["<b>Siswa Contoh B</b>", '<span class="num">Ke-1</span>', '<span class="num">85 / 100</span> <span class="meta">(otomatis)</span>', H.B.review("DONE"), '<b class="num">85 / 100</b> <span class="meta">(Nilai Akhir)</span>', '<div class="td-acts">' + ro + "</div>", ""],
        ["<b>Siswa Contoh D</b>", '<span class="num">Ke-1</span>', '<span class="num">60 / 100</span> <span class="meta">(otomatis)</span>', H.B.exc("PENDING"), '<span class="meta">Belum Final</span>', '<div class="td-acts">' + ro + "</div>", "late"],
        ["<b>Siswa Contoh C</b>", '<span class="num">Ke-2</span> ' + tone("info", "Remedial"), '<span class="num">90 / 100</span> <span class="meta">(otomatis)</span>', H.B.review("DONE"), '<b class="num">90 / 100</b> <span class="meta">(Nilai Akhir)</span>', '<div class="td-acts">' + ro + "</div>", "rem"]
      ];
      var rows = all.filter(function (r) { return rf === "Semua" || r[6] === rf; });
      var chips = [["Semua", "Semua Percobaan (4)"], ["review", "Perlu Diperiksa"], ["late", "Terlambat"], ["rem", "Percobaan Remedial"]];
      return H.head("W13", "Hasil Ujian", "Latihan Matematika Bab Pecahan · Kelas 4A " + H.sample(), H.btn("← Kembali ke " + H.monLabel(), "ghost", "A.go('/monitoring')") + H.btn("Ekspor Excel…", "", "A.go('/publication')") + H.btn("Publikasi Hasil…", "primary", "A.go('/publication')")) +
        '<div class="chips">' + chips.map(function (c) { return '<button class="' + (rf === c[0] ? "on" : "") + '" onclick="A.resF(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") + "</div>" +
        (rows.length ? H.table(["Siswa", "Percobaan", "Nilai Sementara Otomatis", "Pemeriksaan / Pengecualian", "Nilai Akhir", "Aksi"], rows.map(function (r) { return r.slice(0, 6); })) : '<div class="center"><h2>Tidak ada percobaan pada filter ini.</h2></div>') +
        '<p class="meta" style="margin-top:10px">Tiga kolom penilaian dipisahkan secara tegas (D-47): Nilai Sementara Otomatis tidak boleh dianggap sama dengan Nilai Akhir. Status publikasi Kelas 4A saat ini: <b>' + (S.pub["4A"] ? "Dipublikasikan (simulasi)" : "Belum dipublikasikan") + "</b>.</p>" +
        H.openNote("OQ-18 / OQ-12", "Siapa yang berwenang memublikasikan hasil (Guru vs Admin) dan apakah nilai sementara otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai belum ditetapkan.");
    })
  });

  /* ---------- W14 Detail jawaban ---------- */
  P("/results/detail", {
    wf: "W14", title: "Detail Jawaban",
    render: R(function (S, H) {
      var x = S.exceptions[0], tch = S.role === "teacher";
      var act = x.st === "LATE_NEEDS_EXCEPTION" ? (tch ? H.btn("Putuskan Pengecualian", "warn", "A.excDecide('x1')", true) : '<span class="meta">Pengecualian terlambat ditangani oleh Guru.</span>') : H.B.exc(x.st);
      return H.head("W14", "Detail Jawaban Percobaan", "Siswa Contoh D · Kelas 5A · Percobaan ke-1 · diterima {waktu server} " + H.sample(), H.btn("← Kembali ke " + H.monLabel(), "", "A.go('/monitoring')") + H.btn("Tabel Hasil (W13)", "ghost", "A.go('/results')")) +
        '<div class="panel sum-strip"><span class="sum-item">Status Percobaan: ' + H.B.attempt("SUBMITTED") + '</span><span class="sum-item">Nilai Sementara Otomatis: <b class="num">60 / 100</b></span><span class="sum-item">Pemeriksaan: ' + H.B.review("NEEDS_REVIEW", '<span class="num">2</span>') + '</span><span class="sum-item">Nilai Akhir: <b>Belum Final</b></span></div>' +
        H.table(["No", "Soal", "Jawaban Siswa", "Kunci / Pedoman", "Skor", "Status Penilaian", "Waktu Terima Server"], [
          ['<span class="num">1</span>', "Soal Pilihan Ganda (contoh)", '<b class="mono">B</b>', '<span class="mono">B</span>', '<span class="num">2 / 2</span>', "Otomatis", "Tepat waktu"],
          ['<span class="num">7</span>', "Jawaban singkat (contoh)", "“jawaban”", "[variasi kunci]", "?", H.B.review("NEEDS_REVIEW", ""), "Tepat waktu"],
          ['<span class="num">9</span>', "Soal Esai (contoh)", "[teks jawaban siswa contoh]", "Pedoman penilaian staf", "?", H.B.review("NEEDS_REVIEW", ""), H.B.exc("LATE_NEEDS_EXCEPTION")]
        ]) +
        '<p class="meta" style="margin-top:8px">Kolom “Waktu Terima Server” menggunakan waktu otoritatif server (UTC/WITA). Jam perangkat siswa tidak dipercaya sebagai bukti waktu menjawab (D-10). Jawaban terlambat tetap disimpan utuh.</p>' +
        '<div class="row act-btns" style="margin-top:12px">' + act + '<button class="btn primary right" onclick="A.go(\'/grading\')">Mulai Periksa Jawaban →</button></div>' +
        '<h2>Riwayat Koreksi Nilai</h2><div class="panel"><p class="meta" style="margin:0">Belum ada koreksi nilai pada sesi simulasi ini.</p></div>';
    })
  });

  /* ---------- W15 Pemeriksaan ---------- */
  var gi = 0;
  var GQ = [
    ["Soal 9 (Esai, bobot maks 5)", "Ceritakan pengalamanmu saat liburan. (contoh)", "[Teks jawaban esai siswa contoh]", 5, false],
    ["Soal 7 (Jawaban Singkat, bobot maks 2)", "Sebutkan ibu kota provinsi. (contoh)", "“Mataram” (contoh variasi yang memerlukan konfirmasi guru)", 2, false],
    ["Soal 9 (Esai, bobot maks 5)", "Jelaskan proses siklus air secara singkat. (contoh)", "[Teks jawaban esai siswa contoh]", 5, true]
  ];
  A.gNav = function (d) { gi = Math.max(0, Math.min(GQ.length, gi + d)); H.render(); };
  A.gSave = function () {
    var q = GQ[gi], v = document.getElementById("gs").value, e = document.getElementById("ge");
    if (v === "" || isNaN(+v) || +v < 0) { e.textContent = "Masukkan skor berupa angka yang valid."; return; }
    if (+v > q[3]) { e.textContent = "Skor tidak boleh melebihi bobot soal (" + q[3] + ")."; return; }
    A.toast("SIMULASI: skor " + v + " dicatat di memori."); A.gNav(1);
  };
  A.gFail = function () { document.getElementById("ge").textContent = "Skor belum tersimpan ke server. Input Anda tetap dipertahankan. (simulasi gagal)"; };
  P("/grading", {
    wf: "W15", title: "Pemeriksaan Jawaban",
    empty: ["Semua jawaban sudah diperiksa.", "Tidak ada antrean jawaban berstatus Perlu Diperiksa (NEEDS_REVIEW)."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      if (gi >= GQ.length) return H.head("W15", "Pemeriksaan Jawaban", "") + '<div class="center"><h2>Semua jawaban pada antrean contoh telah diperiksa.</h2><p>Nilai akhir dapat dihitung setelah seluruh jawaban NEEDS_REVIEW dan keputusan pengecualian selesai.</p><div class="act-group" style="justify-content:center;margin-top:14px"><button class="btn primary" onclick="A.go(\'/results\')">Lihat Hasil Ujian</button><button class="btn" onclick="gi_reset()">Ulangi Demo Pemeriksaan</button></div></div>';
      var q = GQ[gi];
      return H.head("W15", "Pemeriksaan Jawaban Manual", "Memeriksa item <span class='num'>" + (gi + 1) + "</span> dari <span class='num'>" + GQ.length + "</span> · Kelas 5A " + H.sample(), H.btn("← Kembali ke " + H.monLabel(), "ghost", "A.go('/monitoring')") + H.btn("← Sebelumnya", "", "A.gNav(-1)") + H.btn("Berikutnya →", "", "A.gNav(1)")) +
        (ad ? H.info("neutral", "Kamu masuk sebagai <b>Admin</b> (mode lihat). Pemeriksaan jawaban esai dan <code>NEEDS_REVIEW</code> dilakukan oleh Guru.") : "") +
        '<div class="panel"><h2>' + q[0] + "</h2><p style='font-size:15px;line-height:24px;margin:6px 0'>" + q[1] + '</p><p class="meta">Pedoman penilaian staf: [pedoman contoh]</p>' +
        '<div class="q"><div class="row" style="justify-content:space-between;margin-bottom:4px"><span class="meta">Jawaban Siswa:</span>' + (q[4] ? H.B.exc("LATE_NEEDS_EXCEPTION") : '<span class="meta">Diterima tepat waktu</span>') + "</div><div>" + q[2] + "</div></div>" +
        (q[4] ? H.info("caution", "Jawaban ini tiba setelah akses ditutup dan menunggu keputusan pengecualian. Skor pemeriksaan tetap dapat disimpan, namun kelayakan masuk ke Nilai Akhir mengikuti keputusan Admin (D-35).") : "") +
        '<div class="form-row-score"><div><label class="f" for="gs">Skor diberikan (maks <span class="num">' + q[3] + '</span>)</label><input id="gs" type="number" style="width:110px" ' + (ad ? "disabled" : "") + '></div><div style="flex:1;min-width:200px"><label class="f" for="gnote">Catatan pemeriksaan guru (opsional)</label><textarea id="gnote" rows="2" placeholder="Catatan koreksi…" ' + (ad ? "disabled" : "") + '></textarea></div></div><div class="err" id="ge" role="alert"></div>' +
        '<div class="row act-btns" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn" onclick="A.gNav(1)">Lewati</button><button class="btn ghost" onclick="A.gFail()" ' + (ad ? "disabled" : "") + '>Simulasi gagal simpan</button><button class="btn primary right" onclick="A.gSave()" ' + (ad ? "disabled" : "") + ' data-online>Simpan Skor</button></div>' +
        '<p class="meta" style="margin:8px 0 0">Setiap penyimpanan dan koreksi nilai dicatat ke riwayat audit (baseline §5.8).</p></div>' +
        H.openNote("OQ-12", "Batas kewenangan koreksi pada nilai yang sudah difinalisasi belum ditetapkan.") +
        H.openNote("OQ-15", "Aturan toleransi variasi pengetikan jawaban singkat belum ditetapkan; prototipe hanya menampilkan hasil klasifikasi Perlu Diperiksa.");
    })
  });
  window.gi_reset = function () { gi = 0; H.render(); };

  /* ---------- W16 Pengecualian terlambat ---------- */
  P("/exceptions", {
    wf: "W16", title: "Pengecualian Jawaban Terlambat",
    empty: ["Tidak ada pengajuan pengecualian.", "Pengajuan muncul apabila terdapat jawaban yang tiba setelah akses ditutup pada suatu ExamAttempt."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = S.exceptions.map(function (x) {
        var a = "";
        if (x.st === "LATE_NEEDS_EXCEPTION") a = ad ? '<span class="meta">Menunggu keputusan Guru</span>' : H.btn("Putuskan Pengecualian", "warn", "A.excDecide('" + x.id + "')", true);
        else a = H.btn("Lihat Detail", "ghost", "A.excView('" + x.id + "')");
        return ["<b>" + x.s + "</b>", x.c, '<span class="num">' + x.late + "</span> butir", H.B.exc(x.st), '<div class="td-acts">' + a + "</div>"];
      });
      return H.head("W16", "Pengecualian Jawaban Terlambat", (ad ? "Mode pemantauan operasional pengecualian jawaban terlambat (kewenangan penuh Guru)" : "Kewenangan penuh Guru: memutuskan pengecualian jawaban terlambat per percobaan ujian (ExamAttempt) tanpa persetujuan Admin") + " " + H.sample(), H.btn("← Kembali ke " + H.monLabel(), "", "A.go('/monitoring')")) +
        H.table(["Siswa", "Kelas", "Jawaban Terlambat", "Status Pengecualian", "Aksi"], rows) +
        '<p class="meta" style="margin-top:10px">Penanganan dan keputusan pengecualian jawaban terlambat merupakan kewenangan penuh Guru tanpa persetujuan Admin. Jawaban terlambat tetap tersimpan di server dan keputusan Guru menentukan apakah percobaan diproses ke Nilai Akhir.</p>';
    })
  });
  function find(id) { return S.exceptions.filter(function (x) { return x.id === id; })[0]; }
  A.excDecide = function (id) {
    var x = find(id);
    A.modal("Putuskan Pengecualian Jawaban Terlambat", "<p style='margin-top:0'>Percobaan: <b>" + x.s + "</b> · Kelas " + x.c + " · Jumlah jawaban terlambat: <b class='num'>" + x.late + '</b> butir</p>' + H.info("neutral", "Sebagai Guru, keputusan Anda menentukan apakah jawaban terlambat siswa diterima atau ditolak, tanpa memerlukan persetujuan Admin.") + '<label class="f" for="xd">Alasan keputusan Guru (wajib)</label><textarea id="xd" rows="3" placeholder="Tuliskan dasar pertimbangan persetujuan atau penolakan…"></textarea><div class="err" id="xe"></div>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.excDo(\'' + id + "','REJECTED')\">Tolak Jawaban Terlambat</button><button class=\"btn primary\" onclick=\"A.excDo('" + id + "','APPROVED')\">Setujui Jawaban Terlambat</button>");
  };
  A.excDo = function (id, st) {
    var r = document.getElementById("xd").value.trim(); if (!r) { document.getElementById("xe").textContent = "Alasan keputusan Guru wajib diisi."; return; }
    var x = find(id); x.st = st; x.dec = r; x.decBy = "Guru"; A.close(); A.toast("SIMULASI: keputusan pengecualian (" + (st === "APPROVED" ? "Disetujui" : "Ditolak") + ") oleh Guru tercatat."); H.render();
  };
  A.excView = function (id) { var x = find(id); A.modal("Detail Pengecualian Jawaban Terlambat", "<dl class='kv'><dt>Siswa</dt><dd>" + x.s + " (Kelas " + x.c + ")</dd><dt>Status</dt><dd>" + H.B.exc(x.st) + "</dd><dt>Alasan Keputusan Guru</dt><dd>" + H.esc(x.dec || "Disetujui oleh Guru") + "</dd></dl>"); };

  /* ---------- W17 Publikasi & Ekspor (varian P-2) ---------- */
  var expCls = "4A";
  A.expPickCls = function (c) { expCls = c; if (S.mon) S.mon.cls = c; H.render(); };
  P("/publication", {
    wf: "W17", title: "Publikasi Hasil & Ekspor",
    empty: ["Belum ada data untuk dipublikasikan atau diekspor.", "Data tersedia setelah terdapat percobaan ujian yang dikirim."],
    render: R(function (S, H) {
      var curCls = (S.mon && S.mon.cls) || expCls || "4A";
      var curExTitle = curCls === "5A" ? "Ulangan IPAS Siklus Air" : curCls === "3A" ? "Evaluasi Bahasa Indonesia" : "Latihan Matematika Bab Pecahan";
      var curSubj = curCls === "5A" ? "IPAS" : curCls === "3A" ? "Bahasa Indonesia" : "Matematika";
      var rows = Object.keys(S.pub).map(function (c) {
        return ["<b>" + c + "</b>", (c === "5A" ? "Ulangan IPAS Siklus Air" : "Latihan Matematika Bab Pecahan"), "Perlu Diperiksa: <span class='num'>2</span> · Terlambat diputuskan Guru: <span class='num'>1</span> · Nilai Akhir siap: <span class='num'>24 / 27</span>", S.pub[c] ? tone("info", "Dipublikasikan (simulasi)") : tone("neutral", "Belum dipublikasikan"), '<div class="td-acts">' + (S.pub[c] ? '<span class="meta">Sudah dipublikasikan</span>' : '<button class="btn ghost" onclick="A.pubDlg(\'' + c + "')\">Publikasikan…</button>") + "</div>"];
      });
      var rekapPreview = H.table(["Nama", "Kelas", "Pelajaran", "Nilai"], [
        ["Siswa Contoh B", curCls, curSubj, '<b class="num">85</b>'],
        ["Siswa Contoh A", curCls, curSubj, '<span class="meta">Belum final (menunggu pemeriksaan)</span>'],
        ["Siswa Contoh D", curCls, curSubj, '<span class="meta">Belum final (menunggu keputusan Guru)</span>']
      ]);
      var rincianPreview = H.table(["Nama", "No. soal", "Jawaban siswa", "Kunci"], [
        ["Siswa Contoh B", '<span class="num">1</span>', '<span class="mono">B</span>', '<span class="mono">B</span>'],
        ["Siswa Contoh B", '<span class="num">2</span>', '<span class="mono">A</span>', '<span class="mono">A</span>'],
        ["Siswa Contoh A", '<span class="num">9</span>', "Uap air naik dan membentuk awan…", "Pedoman esai guru"]
      ]);
      return H.head("W17", "Publikasi Hasil & Ekspor Laporan", "Konteks aktif: Kelas " + curCls + " — " + curExTitle + " " + H.sample(), H.btn("← Kembali ke " + H.monLabel(), "", "A.go('/monitoring')")) +
        '<div class="panel ctx-panel"><div class="ctx-panel-main"><div class="act-group"><span class="f-label" style="margin:0">Konteks Kelas &amp; Ujian:</span>' +
        ["3A", "4A", "5A"].map(function (c) { return '<button type="button" class="btn ' + (curCls === c ? "primary" : "ghost") + '" onclick="A.expPickCls(\'' + c + '\')">Kelas ' + c + "</button>"; }).join("") +
        '</div><span class="meta">Ujian terpilih: <b>' + H.esc(curExTitle) + "</b> (" + H.esc(curSubj) + ")</span></div></div>" +
        '<h2>Dua File Ekspor Excel Terpisah (Baseline §5.12 &amp; D-20)</h2>' +
        '<p class="meta" style="margin:0 0 10px">Guru mengunduh kedua file secara terpisah sesuai kebutuhan. Mengunduh file ekspor <b>tidak menghapus hasil ujian</b> atau mengubah data yang tersimpan di sistem. Kop berkas memuat identitas institusi <b>' + H.esc(S.schoolName) + "</b> dan produk <b>" + H.esc(S.appName) + "</b> secara terpisah (D-03).</p>" +
        '<div class="grid2">' +
        '<div class="panel" id="exp-file-1"><h3 style="margin:0 0 4px;font-size:14.5px">File 1 — Rekap nilai siswa</h3><p class="meta" style="margin:0 0 10px">Kolom wajib baseline: <code>Nama</code>, <code>Kelas</code>, <code>Pelajaran</code>, <code>Nilai</code>.</p>' + rekapPreview +
        '<div class="row act-btns" style="margin-top:12px"><button type="button" class="btn primary" id="btnExpRekap" onclick="A.expRun(\'rekap\')" data-online>Unduh Rekap Nilai (.csv)</button></div></div>' +
        '<div class="panel" id="exp-file-2"><h3 style="margin:0 0 4px;font-size:14.5px">File 2 — Rincian jawaban siswa</h3><p class="meta" style="margin:0 0 10px">Kolom wajib baseline: <code>Nama</code>, <code>No. soal</code>, <code>Jawaban siswa</code>, <code>Kunci</code>.</p>' + rincianPreview +
        '<div class="row act-btns" style="margin-top:12px"><button type="button" class="btn primary" id="btnExpRincian" onclick="A.expRun(\'rincian\')" data-online>Unduh Rincian Jawaban (.csv)</button></div></div>' +
        "</div>" +
        '<div id="exs" class="note tone-neutral" role="status" style="margin:4px 0 18px">Pilih salah satu tombol unduh di atas untuk mengunduh berkas Excel terpisah untuk <b>Kelas ' + curCls + " — " + H.esc(curExTitle) + "</b>.</div>" +
        "<h2>Status Publikasi Hasil per Kelas &amp; Ujian</h2>" + H.table(["Kelas", "Ujian", "Kelengkapan Pemeriksaan", "Status Publikasi", "Aksi"], rows) +
        H.openNote("OQ-18 / OQ-12", "Kewenangan siapa yang berwenang memublikasikan hasil serta apakah Nilai Sementara Otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai belum ditetapkan. Varian P-2 hanya keputusan tata letak halaman.");
    })
  });
  A.expRun = function (kind) {
    var curCls = (S.mon && S.mon.cls) || expCls || "4A";
    var curExTitle = curCls === "5A" ? "Ulangan IPAS Siklus Air" : curCls === "3A" ? "Evaluasi Bahasa Indonesia" : "Latihan Matematika Bab Pecahan";
    var curSubj = curCls === "5A" ? "IPAS" : curCls === "3A" ? "Bahasa Indonesia" : "Matematika";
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
        ["Siswa Contoh D", curCls, curSubj, "Belum final (menunggu keputusan Guru)"]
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
    A.toast("Berhasil mengunduh " + filename);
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
        '<div class="grid2"><div><label class="f" for="rc" style="margin-top:0"><span class="stepno">1</span><b>Pilih Kelompok Kelas</b></label><select id="rc" style="width:100%" onchange="A.rSum()"><option>4A</option><option>4B</option><option>5A</option><option>5B</option></select></div>' +
        '<div><label class="f" for="rs" style="margin-top:0"><span class="stepno">2</span><b>Pilih Siswa (Satu Siswa dari Roster Admin)</b></label><select id="rs" style="width:100%" onchange="A.rSum()"><option>Siswa Contoh A</option><option>Siswa Contoh C</option><option>Siswa Kembar (penanda sementara #1)</option><option>Siswa Kembar (penanda sementara #2)</option></select></div></div>' +
        H.openNote("OQ-31", "Mekanisme spesifik untuk membedakan dua siswa bernama sama di kelas yang sama belum ditetapkan. Penanda “#1/#2” hanya contoh visual agar form dapat diuji.") +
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
  A.rSum = function () {
    var s = document.getElementById("rs").value, e = document.getElementById("re").value, c = document.getElementById("rc").value, o = document.getElementById("ro").checked;
    var until = document.querySelectorAll('input[name="rv"]')[0].checked ? "Akhir hari sekolah (" + H.lockLabel() + ")" : (document.getElementById("rt").value || "(isi tanggal/jam)");
    var dup = S.grants.some(function (g) { return g.s === s && g.e === e && g.st === "ACTIVE"; });
    document.getElementById("rsum").innerHTML = '<dl class="kv"><dt>Siswa Target</dt><dd><b>' + H.esc(s) + "</b> (Kelas " + c + ")</dd><dt>Ujian</dt><dd>" + e + "</dd><dt>Kuota Percobaan</dt><dd class='num'>+1 percobaan baru (record terpisah)</dd><dt>Masa Berlaku</dt><dd>" + H.esc(until) + "</dd><dt>Akses Luar Jam</dt><dd>" + (o ? "Diizinkan (eksplisit)" : "Tidak diizinkan (mengikuti jam operasional)") + "</dd></dl><p class='meta' style='margin:8px 0 0'>Izin ini hanya membuka akses untuk siswa di atas dan TIDAK membuka ujian bagi siswa lain.</p>" +
      (dup ? H.info("caution", "<b>Pencegahan Izin Ganda:</b> Siswa ini sudah memiliki izin berstatus <b>Izin Aktif</b> untuk ujian tersebut. Cabut izin lama terlebih dahulu atau tinjau riwayatnya.") : "");
    document.getElementById("rok").disabled = dup || !S.online;
  };
  A.rSave = function () {
    var s = document.getElementById("rs").value, e = document.getElementById("re").value, c = document.getElementById("rc").value;
    S.grants.unshift({ id: "g" + Date.now(), s: s, c: c, e: e, until: "Akhir hari sekolah", out: document.getElementById("ro").checked, st: "ACTIVE" });
    A.toast("SIMULASI: izin remedial tersimpan untuk " + s + "."); A.go("/remedial");
  };
  window.addEventListener("hashchange", function () { setTimeout(function () { if (document.getElementById("rsum")) A.rSum(); }, 0); });

  /* ---------- W19 Data master ---------- */
  var mt = "guru", mc = "4A", mrq = "";
  A.mTab = function (t) { mt = t; H.render(); };
  A.mCls = function (c) { mc = c; H.render(); };
  A.mSearch = function (v) { mrq = v; H.render(); };
  var ROSTER = { "4A": ["Siswa Contoh A", "Siswa Contoh B", "Siswa Kembar", "Siswa Kembar", "Siswa Contoh C"], "6B": [] };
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
        var allList = ROSTER[mc] || [];
        var list = allList.filter(function (n) { return !mrq || n.toLowerCase().indexOf(mrq.toLowerCase()) >= 0; });
        var dup = allList.filter(function (n, i) { return allList.indexOf(n) !== i; });
        body = '<div class="filters"><label class="meta" style="font-weight:600;color:var(--slate-700)">Kelas:</label><select aria-label="Pilih Kelas" onchange="A.mCls(this.value)">' + ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"].map(function (c) { return "<option value='" + c + "'" + (c === mc ? " selected" : "") + ">Kelas " + c + "</option>"; }).join("") + '</select><input type="text" class="f-search" placeholder="Cari nama siswa…" aria-label="Cari siswa" value="' + H.esc(mrq) + '" oninput="A.mSearch(this.value)">' + (ad ? '<button class="btn primary right" onclick="A.sAdd()" data-online>+ Tambah Siswa ke Roster</button>' : "") + "</div>";
        if (!allList.length) body += '<div class="center"><h2>Belum ada siswa terdaftar di Kelas ' + mc + ".</h2><p>" + (ad ? "Tambahkan nama siswa ke roster kelas ini agar dapat divalidasi saat ujian." : "Roster siswa dikelola oleh Admin sekolah.") + "</p></div>";
        else if (!list.length) body += '<div class="center"><h2>Tidak ada siswa yang cocok dengan pencarian.</h2></div>';
        else {
          if (dup.length) body += '<div class="note tone-caution" role="alert"><b>Peringatan Roster Kelas ' + mc + ':</b> Terdapat nama siswa yang sama persis di kelas ini (<b>' + H.esc(dup[0]) + '</b> ×2). Sesuai D-45, aplikasi Android tidak akan memilih identitas secara diam-diam saat siswa mengetik nama tersebut.</div>' + H.openNote("OQ-31", "Mekanisme spesifik penyelesaian nama ganda pada roster kelas yang sama (tanpa mewajibkan full_name unik secara sepihak dan tanpa nomor absen/PIN/QR) belum ditetapkan.");
          body += H.table(["Nama Siswa", "Kelas", "Status", "Aksi"], list.map(function (n) { return ["<b>" + H.esc(n) + "</b>", mc, tone("positive", "Aktif"), '<div class="td-acts">' + (ad ? '<button class="btn ghost" onclick="A.sim(\'ubah nama siswa\')">Ubah</button><button class="btn ghost" onclick="A.sim(\'dinonaktifkan/diarsipkan (kandidat, OQ-24)\')">Nonaktifkan</button>' : lockText) + "</div>"]; })) +
            '<div class="count">Menampilkan <span class="num">' + list.length + '</span> dari <span class="num">' + allList.length + "</span> siswa di Kelas " + mc + "</div>";
        }
        body += '<p class="meta" style="margin-top:8px">Sesuai batasan MVP (D-21, D-45): Tidak ada kolom nomor absensi, PIN, kata sandi siswa, atau QR code.</p>';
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
  A.sAdd = function () { A.modal("Tambah Siswa ke Roster Kelas " + mc, '<label class="f" style="margin-top:0">Nama Lengkap Siswa</label><input type="text" style="width:100%" placeholder="Ketik nama lengkap sesuai daftar resmi…"><p class="meta" style="margin-bottom:0">Record Student hanya dibuat oleh Admin melalui roster ini, tidak pernah dibuat otomatis dari ketikan bebas siswa di Android (D-36).</p>', '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.close();A.sim(\'siswa tidak ditambahkan di prototipe\')">Simpan ke Roster</button>'); };

  /* ---------- W20 Sesi & profil ---------- */
  P("/settings", {
    wf: "W20", title: "Pengaturan", roles: ["admin"], deniedMsg: "Pengaturan sistem dan profil sekolah khusus akun Admin.",
    render: R(function (S, H) {
      var ad = S.role === "admin", d = ad ? "" : "disabled";
      return H.head("W20", "Pengaturan Operasional & Profil Sekolah", ad ? "Konfigurasi jam penguncian global (OperationalSession) dan identitas institusi (SchoolProfile)" : "Mode hanya lihat (Guru) — konfigurasi dikelola Admin", H.btn("Audit Log & Keamanan", "", "A.go('/audit')")) +
        '<div class="panel"><h2>Sesi Operasional Global (Satu Jam Penguncian untuk Seluruh Kelas)</h2><p style="margin:6px 0 12px">Status sesi saat ini: ' + H.B.session() + "</p>" +
        '<label class="f" for="lt">Jam penguncian otomatis (' + H.C.tzLabel + ')</label><div class="row"><input id="lt" type="text" class="mono" value="' + H.esc(S.lockTime) + '" style="width:110px" ' + d + '><span class="sample">CONTOH VISUAL</span></div><div class="err" id="lte"></div>' +
        H.openNote("OQ-01", "Nilai default final jam penguncian sekolah belum dikonfirmasi pemilik proyek. Pukul 16.00 WITA hanya contoh visual sementara.") +
        H.info("neutral", "<b>Aturan Penguncian Operasional (D-07, D-43):</b> Jam penguncian mencegah dimulainya ujian baru setelah batas waktu, tetapi <b>tidak otomatis memutus siswa yang sedang mengerjakan (<code>IN_PROGRESS</code>)</b> dan tidak menghapus jawaban lokal. Penguncian ini bukan timer durasi per siswa.") +
        '<div class="row act-btns" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border)"><div class="act-group"><button class="btn warn" ' + d + ' onclick="A.sesClose()" data-online>Tutup Sesi untuk Seluruh Kelas</button><button class="btn" ' + d + ' onclick="A.sesOpen()" data-online>Buka Kembali Sesi</button></div><button class="btn primary right" ' + d + ' onclick="A.lockSave()" data-online>Simpan Jam Penguncian</button></div></div>' +
        '<div class="panel"><h2>Profil Sekolah (SchoolProfile — Terpisah dari appName)</h2>' +
        '<div class="grid2"><div><label class="f" for="sn" style="margin-top:0">Nama Sekolah (<code>schoolName</code>)</label><input id="sn" type="text" style="width:100%" value="' + H.esc(S.schoolName) + '" ' + d + '><div class="err" id="sne"></div></div>' +
        '<div><label class="f" for="stz" style="margin-top:0">Zona Waktu Sekolah (<code>timezone</code>)</label><select id="stz" style="width:100%" ' + d + "><option>Asia/Makassar (WITA — UTC+8)</option><option>Asia/Jakarta (WIB — UTC+7)</option><option>Asia/Jayapura (WIT — UTC+9)</option></select></div></div>" +
        '<label class="f" for="sap">Nama Produk Aplikasi (<code>appName</code> — Konfigurasi Produk, Hanya Baca)</label><input id="sap" type="text" value="' + H.esc(S.appName) + '" disabled style="width:100%;max-width:260px">' +
        '<p class="meta" style="margin:8px 0 0">Sesuai D-03 &amp; D-38: <code>appName</code> dan <code>schoolName</code> wajib dipisahkan. Mengubah <code>schoolName</code> akan memperbarui tampilan header web, layar sambutan Android, dan kop ekspor Excel tanpa mengubah kode.</p>' +
        '<div class="row act-btns" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn primary right" ' + d + ' onclick="A.profSave()" data-online>Simpan Profil Sekolah</button></div></div>' +
        H.openNote("OQ-13", "Apakah peran selain Admin boleh mengubah SchoolProfile belum ditetapkan; saat ini menggunakan default khusus Admin.");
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
        else body = H.table(["Waktu Server", "Aktor", "Tindakan", "Entitas", "Alasan / Detail"], (S.accessHistory.length ? S.accessHistory.map(function (x) { return [x[0], x[1], x[2], "ExamClassAccess", x[3] || "—"]; }) : []).concat([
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
