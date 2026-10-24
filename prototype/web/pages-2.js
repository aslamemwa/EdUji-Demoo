/*
 * Halaman W13–W24 (Prototipe Tahap 3 — "Clean Slate & Calm Precision")
 * Seluruh data adalah DATA CONTOH. Mempertahankan pembedaan 3 komponen nilai (D-47) & 5 sumbu status (D-48).
 */
(function () {
  var P = WebApp.page, S = S_get(), H = WebApp.H;
  function R(fn) { return function (s, hh) { H = hh; return fn(s, hh); }; }
  function tone(t, x) { return '<span class="badge tone-' + t + '">' + x + "</span>"; }

  /* ---------- W13 Hasil ujian ---------- */
  var rf = "Semua";
  A.resF = function (v) { rf = v; H.render(); };
  P("/results", {
    wf: "W13", title: "Hasil Ujian",
    empty: ["Belum ada percobaan yang dikirim untuk ujian ini.", "Hasil muncul setelah siswa mengirim ujian dan server memberikan konfirmasi resmi."],
    render: R(function (S, H) {
      var ro = '<button class="btn ghost" onclick="A.go(\'/results/detail\')">Lihat Detail</button>';
      var all = [
        ["Siswa Contoh A", '<span class="num">Ke-1</span>', '<span class="num">70 / 100</span> <span class="meta">(otomatis)</span>', H.B.review("NEEDS_REVIEW", '<span class="num">2</span>'), '<span class="meta">Belum Final</span>', '<button class="btn ghost" onclick="A.go(\'/grading\')">Periksa</button> ' + ro, "review"],
        ["Siswa Contoh B", '<span class="num">Ke-1</span>', '<span class="num">85 / 100</span> <span class="meta">(otomatis)</span>', H.B.review("DONE"), '<b class="num">85 / 100</b> <span class="meta">(Nilai Akhir)</span>', ro, ""],
        ["Siswa Contoh D", '<span class="num">Ke-1</span>', '<span class="num">60 / 100</span> <span class="meta">(otomatis)</span>', H.B.exc("PENDING"), '<span class="meta">Belum Final</span>', ro, "late"],
        ["Siswa Contoh C", '<span class="num">Ke-2</span> ' + tone("info", "Remedial"), '<span class="num">90 / 100</span> <span class="meta">(otomatis)</span>', H.B.review("DONE"), '<b class="num">90 / 100</b> <span class="meta">(Nilai Akhir)</span>', ro, "rem"]
      ];
      var rows = all.filter(function (r) { return rf === "Semua" || r[6] === rf; });
      var chips = [["Semua", "Semua Percobaan (4)"], ["review", "Perlu Diperiksa"], ["late", "Terlambat"], ["rem", "Percobaan Remedial"]];
      return H.head("W13", "Hasil Ujian", "Ujian Contoh 1 (Matematika) · Kelas 4A " + H.sample(), H.btn("Ekspor Excel…", "", "A.go('/publication')") + H.btn("Publikasi Hasil…", "primary", "A.go('/publication')")) +
        '<div class="chips">' + chips.map(function (c) { return '<button class="' + (rf === c[0] ? "on" : "") + '" onclick="A.resF(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") + "</div>" +
        (rows.length ? H.table(["Siswa (Roster)", "Percobaan", "Nilai Sementara Otomatis", "Status Pemeriksaan / Pengecualian", "Nilai Akhir", "Aksi"], rows.map(function (r) { return r.slice(0, 6); })) : '<div class="center"><h2>Tidak ada percobaan pada filter ini.</h2></div>') +
        '<p class="meta" style="margin-top:10px">Tiga kolom penilaian dipisahkan secara tegas (D-47): Nilai Sementara Otomatis tidak boleh dianggap sama dengan Nilai Akhir. Status publikasi Kelas 4A saat ini: <b>' + (S.pub["4A"] ? "Dipublikasikan (simulasi)" : "Belum dipublikasikan") + "</b>.</p>" +
        H.openNote("OQ-18 / OQ-12", "Siapa yang berwenang memublikasikan hasil (Guru vs Admin) dan apakah nilai sementara otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai belum ditetapkan.");
    })
  });

  /* ---------- W14 Detail jawaban ---------- */
  P("/results/detail", {
    wf: "W14", title: "Detail Jawaban",
    render: R(function (S, H) {
      var x = S.exceptions[0], tch = S.role === "teacher";
      var act = x.st === "LATE_NEEDS_EXCEPTION" ? (tch ? H.btn("Ajukan Pengecualian Terlambat", "warn", "A.excForm('x1')", true) : '<span class="meta">Pengajuan pengecualian dilakukan oleh Guru.</span>') : H.B.exc(x.st);
      return H.head("W14", "Detail Jawaban Percobaan", "Siswa Contoh D · Kelas 5A · Percobaan ke-1 · diterima {waktu server} " + H.sample(), H.btn("← Kembali ke Hasil", "", "A.go('/results')")) +
        '<div class="panel row" style="justify-content:space-between"><div class="row" style="gap:16px"><span>Status Percobaan: ' + H.B.attempt("SUBMITTED") + '</span><span>Nilai Sementara Otomatis: <b class="num">60 / 100</b></span><span>Pemeriksaan: ' + H.B.review("NEEDS_REVIEW", '<span class="num">2</span>') + '</span><span>Nilai Akhir: <b>Belum Final</b></span></div></div>' +
        H.table(["No", "Soal (Cuplikan)", "Jawaban Siswa", "Kunci / Pedoman (Staf)", "Skor", "Status Penilaian", "Waktu Terima Server"], [
          ['<span class="num">1</span>', "Soal Pilihan Ganda (contoh)", '<b class="mono">B</b>', '<span class="mono">B</span>', '<span class="num">2 / 2</span>', "Otomatis", "Tepat waktu"],
          ['<span class="num">7</span>', "Jawaban singkat (contoh)", "“jawaban”", "[variasi kunci]", "?", H.B.review("NEEDS_REVIEW", ""), "Tepat waktu"],
          ['<span class="num">9</span>', "Soal Esai (contoh)", "[teks jawaban siswa contoh]", "Pedoman penilaian staf", "?", H.B.review("NEEDS_REVIEW", ""), H.B.exc("LATE_NEEDS_EXCEPTION")]
        ]) +
        '<p class="meta" style="margin-top:8px">Kolom “Waktu Terima Server” menggunakan waktu otoritatif server (UTC/WITA). Jam perangkat siswa tidak dipercaya sebagai bukti waktu menjawab (D-10). Jawaban terlambat tetap disimpan utuh.</p>' +
        '<div class="row" style="margin-top:12px">' + act + '<button class="btn primary right" onclick="A.go(\'/grading\')">Mulai Periksa Jawaban →</button></div>' +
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
      if (gi >= GQ.length) return H.head("W15", "Pemeriksaan Jawaban", "") + '<div class="center"><h2>Semua jawaban pada antrean contoh telah diperiksa.</h2><p>Nilai akhir dapat dihitung setelah seluruh jawaban NEEDS_REVIEW dan keputusan pengecualian selesai.</p><div style="margin-top:14px"><button class="btn primary" onclick="A.go(\'/results\')">Lihat Hasil Ujian</button> <button class="btn" onclick="gi_reset()">Ulangi Demo Pemeriksaan</button></div></div>';
      var q = GQ[gi];
      return H.head("W15", "Pemeriksaan Jawaban Manual", "Memeriksa item <span class='num'>" + (gi + 1) + "</span> dari <span class='num'>" + GQ.length + "</span> · Kelas 5A " + H.sample(), H.btn("← Sebelumnya", "", "A.gNav(-1)") + H.btn("Berikutnya →", "", "A.gNav(1)")) +
        (ad ? H.info("neutral", "Kamu masuk sebagai <b>Admin</b> (mode lihat). Pemeriksaan jawaban esai dan <code>NEEDS_REVIEW</code> dilakukan oleh Guru.") : "") +
        '<div class="panel"><h2>' + q[0] + "</h2><p style='font-size:15px;line-height:24px;margin:6px 0'>" + q[1] + '</p><p class="meta">Pedoman penilaian staf: [pedoman contoh]</p>' +
        '<div class="q"><div class="row" style="justify-content:space-between;margin-bottom:4px"><span class="meta">Jawaban Siswa:</span>' + (q[4] ? H.B.exc("LATE_NEEDS_EXCEPTION") : '<span class="meta">Diterima tepat waktu</span>') + "</div><div>" + q[2] + "</div></div>" +
        (q[4] ? H.info("caution", "Jawaban ini tiba setelah akses ditutup dan menunggu keputusan pengecualian. Skor pemeriksaan tetap dapat disimpan, namun kelayakan masuk ke Nilai Akhir mengikuti keputusan Admin (D-35).") : "") +
        '<div class="row" style="gap:16px;align-items:flex-start"><div><label class="f">Skor diberikan (maks <span class="num">' + q[3] + '</span>)</label><input id="gs" type="number" style="width:110px" ' + (ad ? "disabled" : "") + '></div><div style="flex:1"><label class="f">Catatan pemeriksaan guru (opsional)</label><textarea rows="2" placeholder="Catatan koreksi…" ' + (ad ? "disabled" : "") + '></textarea></div></div><div class="err" id="ge" role="alert"></div>' +
        '<div class="row" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn" onclick="A.gNav(1)">Lewati</button><button class="btn ghost" onclick="A.gFail()" ' + (ad ? "disabled" : "") + '>Simulasi gagal simpan</button><button class="btn primary right" onclick="A.gSave()" ' + (ad ? "disabled" : "") + ' data-online>Simpan Skor</button></div>' +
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
        if (x.st === "LATE_NEEDS_EXCEPTION") a = ad ? '<span class="meta">Menunggu pengajuan dari Guru</span>' : H.btn("Ajukan Pengecualian", "warn", "A.excForm('" + x.id + "')", true);
        else if (x.st === "PENDING") a = ad ? H.btn("Putuskan…", "primary", "A.excDecide('" + x.id + "')", true) : '<span class="meta">Menunggu keputusan Admin</span>';
        else a = H.btn("Lihat Detail", "ghost", "A.excView('" + x.id + "')");
        return ["<b>" + x.s + "</b>", x.c, '<span class="num">' + x.late + "</span> butir", H.B.exc(x.st), a];
      });
      return H.head("W16", "Pengecualian Jawaban Terlambat", (ad ? "Admin menyetujui atau menolak pengajuan dengan alasan wajib & AuditLog" : "Guru mengajukan pengecualian per percobaan ujian (ExamAttempt)") + " " + H.sample()) +
        H.table(["Siswa (Roster)", "Kelas", "Jawaban Terlambat", "Status Pengecualian", "Aksi"], rows) +
        '<p class="meta" style="margin-top:10px">Sesuai D-33 &amp; D-35: Jawaban terlambat tidak pernah dihapus dan tetap tersimpan di server apa pun hasil keputusannya. Keputusan menentukan apakah percobaan dapat diproses lebih lanjut ke Nilai Akhir.</p>';
    })
  });
  function find(id) { return S.exceptions.filter(function (x) { return x.id === id; })[0]; }
  A.excForm = function (id) {
    var x = find(id);
    A.modal("Ajukan Pengecualian Jawaban Terlambat", "<p style='margin-top:0'>Percobaan: <b>" + x.s + "</b> · Kelas " + x.c + " · Jumlah jawaban terlambat: <b class='num'>" + x.late + '</b></p><label class="f">Alasan pengajuan oleh Guru (wajib)</label><textarea id="xr" rows="3" placeholder="Jelaskan kendala yang dialami siswa di kelas…"></textarea><div class="err" id="xe"></div>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.excSubmit(\'' + id + "')\">Kirim Pengajuan</button>");
  };
  A.excSubmit = function (id) {
    var r = document.getElementById("xr").value.trim(); if (!r) { document.getElementById("xe").textContent = "Alasan pengajuan wajib diisi."; return; }
    var x = find(id); x.st = "PENDING"; x.reason = r; A.close(); A.toast("SIMULASI: pengajuan pengecualian tercatat di memori."); H.render();
  };
  A.excDecide = function (id) {
    var x = find(id);
    A.modal("Putuskan Pengajuan Pengecualian", "<p style='margin-top:0'>Percobaan: <b>" + x.s + "</b> · Kelas " + x.c + '</p><p class="meta">Diajukan oleh: Guru Contoh · Alasan: “' + H.esc(x.reason) + '”</p>' + H.info("neutral", "Keputusan ini wajib menyertakan alasan dan akan dicatat secara permanen di Audit Log (D-35).") + '<label class="f">Alasan keputusan Admin (wajib)</label><textarea id="xd" rows="3" placeholder="Tuliskan dasar persetujuan atau penolakan…"></textarea><div class="err" id="xe"></div>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.excDo(\'' + id + "','REJECTED')\">Tolak Pengecualian</button><button class=\"btn primary\" onclick=\"A.excDo('" + id + "','APPROVED')\">Setujui Pengecualian</button>");
  };
  A.excDo = function (id, st) {
    var r = document.getElementById("xd").value.trim(); if (!r) { document.getElementById("xe").textContent = "Alasan keputusan wajib diisi."; return; }
    var x = find(id); x.st = st; x.dec = r; A.close(); A.toast("SIMULASI: keputusan dicatat di memori."); H.render();
  };
  A.excView = function (id) { var x = find(id); A.modal("Detail Pengecualian Jawaban Terlambat", "<dl class='kv'><dt>Siswa</dt><dd>" + x.s + " (Kelas " + x.c + ")</dd><dt>Status</dt><dd>" + H.B.exc(x.st) + "</dd><dt>Alasan Pengajuan Guru</dt><dd>" + H.esc(x.reason || "—") + "</dd><dt>Alasan Keputusan Admin</dt><dd>" + H.esc(x.dec || "—") + "</dd></dl>"); };

  /* ---------- W17 Publikasi & Ekspor (varian P-2) ---------- */
  P("/publication", {
    wf: "W17", title: "Publikasi Hasil & Ekspor",
    empty: ["Belum ada data untuk dipublikasikan atau diekspor.", "Data tersedia setelah terdapat percobaan ujian yang dikirim."],
    render: R(function (S, H) {
      var rows = Object.keys(S.pub).map(function (c) {
        return ["<b>" + c + "</b>", "Ujian Contoh " + (c === "5A" ? "2 (IPA)" : "1 (Matematika)"), "Perlu Diperiksa: <span class='num'>2</span> · Terlambat menunggu keputusan: <span class='num'>1</span> · Nilai Akhir siap: <span class='num'>24 / 27</span>", S.pub[c] ? tone("info", "Dipublikasikan (simulasi)") : tone("neutral", "Belum dipublikasikan"), S.pub[c] ? '<span class="meta">Sudah dipublikasikan</span>' : '<button class="btn ghost" onclick="A.pubDlg(\'' + c + "')\">Publikasikan…</button>"];
      });
      return H.head("W17", "Publikasi Hasil & Ekspor Laporan", "Tata letak halaman tersendiri (Varian P-2) " + H.sample()) +
        H.openNote("OQ-18 / OQ-12", "Kewenangan siapa yang berwenang memublikasikan hasil serta apakah Nilai Sementara Otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai belum ditetapkan. Varian P-2 hanya keputusan tata letak halaman.") +
        "<h2>Status Publikasi Hasil per Kelas &amp; Ujian</h2>" + H.table(["Kelas", "Ujian", "Ringkasan Kelengkapan Pemeriksaan", "Status Publikasi", "Aksi"], rows) +
        '<h2>Ekspor Laporan Excel (Baseline §5.12)</h2><div class="panel"><div style="display:flex;flex-direction:column;gap:8px"><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="radio" name="ex" checked> 1. Ekspor Ringkasan Nilai (daftar siswa, percobaan, nilai sementara, nilai akhir)</label><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="radio" name="ex"> 2. Ekspor Detail Jawaban (butir jawaban siswa, kunci sesuai kewenangan peran, skor per soal, status pemeriksaan)</label></div>' +
        '<p class="meta" style="margin:12px 0">Kop berkas ekspor memuat identitas institusi <b>' + H.esc(S.schoolName) + "</b> dan produk <b>" + H.esc(S.appName) + "</b> secara terpisah (D-03). Isi ekspor mengikuti hak akses peran pengguna.</p>" +
        '<div class="row"><button class="btn primary" onclick="A.expRun()" data-online>Unduh Berkas Excel (.xlsx)</button><span id="exs" class="meta"></span></div></div>';
    })
  });
  A.expRun = function () { var s = document.getElementById("exs"); s.textContent = "Menyiapkan berkas ekspor…"; setTimeout(function () { s.textContent = "SIMULASI: prototipe statis tidak membuat berkas unduhan."; }, 900); };
  A.pubDlg = function (c) {
    A.modal("Publikasikan Hasil Ujian Kelas " + c + "?", "<p style='margin-top:0'>Ringkasan kelengkapan saat ini: Perlu Diperiksa <b class='num'>2</b> · Terlambat menunggu keputusan <b class='num'>1</b> · Nilai Akhir selesai <b class='num'>24</b> dari <b class='num'>27</b>.</p>" + H.openNote("OQ-18", "Bentuk hasil yang akan tampil pada aplikasi Android siswa (H-1 hanya konfirmasi, H-2 nilai sementara berlabel, atau H-3 nilai akhir) mengikuti keputusan kebijakan nanti.") + '<p class="meta" style="margin-bottom:0">Konfirmasi di bawah hanya mengubah penanda di memori simulasi.</p>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.pubDo(\'' + c + "')\">Simulasikan Publikasi</button>");
  };
  A.pubDo = function (c) { S.pub[c] = true; A.close(); A.toast("SIMULASI: status publikasi berubah di memori."); H.render(); };

  /* ---------- W18 Remedial ---------- */
  function gfind(id) { return S.grants.filter(function (g) { return g.id === id; })[0]; }
  P("/remedial", {
    wf: "W18", title: "Pengelolaan Izin Remedial",
    empty: ["Belum ada izin remedial.", "Guru dapat memberikan izin khusus untuk 1 siswa, 1 ujian, dan 1 percobaan tambahan."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = S.grants.map(function (g) {
        return ["<b>" + g.s + "</b>", g.c, g.e, '<span class="num">+1</span>', g.until, g.out ? "Diizinkan" : "Tidak", H.B.grant(g.st, g.out), g.st === "ACTIVE" && !ad ? H.btn("Cabut Izin", "ghost", "A.gRevoke('" + g.id + "')", true) : '<button class="btn ghost" onclick="A.sim(\'riwayat izin remedial\')">' + (ad ? "Lihat" : "Riwayat") + "</button>"];
      });
      return H.head("W18", "Pengelolaan Izin Remedial", (ad ? "Mode pemantauan operasional lintas kelas (Admin)" : "Guru memberikan dan mencabut izin remedial sebelum digunakan (D-42)") + " " + H.sample(), ad ? "" : H.btn("+ Beri Izin Remedial", "primary", "A.go('/remedial/new')", true)) +
        H.table(["Siswa (Roster)", "Kelas", "Ujian", "Percobaan Tambahan", "Masa Berlaku", "Luar Jam Operasional", "Status Izin", "Aksi"], rows) +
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
        '<div class="grid2"><div><p style="margin:0 0 6px"><span class="stepno">1</span><b>Pilih Kelompok Kelas</b></p><select id="rc" style="width:100%" onchange="A.rSum()"><option>4A</option><option>4B</option><option>5A</option><option>5B</option></select></div>' +
        '<div><p style="margin:0 0 6px"><span class="stepno">2</span><b>Pilih Siswa (Satu Siswa dari Roster Admin)</b></p><select id="rs" style="width:100%" onchange="A.rSum()"><option>Siswa Contoh A</option><option>Siswa Contoh C</option><option>Siswa Kembar (penanda sementara #1)</option><option>Siswa Kembar (penanda sementara #2)</option></select></div></div>' +
        H.openNote("OQ-31", "Mekanisme spesifik untuk membedakan dua siswa bernama sama di kelas yang sama belum ditetapkan. Penanda “#1/#2” hanya contoh visual agar form dapat diuji.") +
        '<p style="margin:14px 0 6px"><span class="stepno">3</span><b>Pilih Ujian</b></p><select id="re" style="width:100%;max-width:420px" onchange="A.rSum()"><option>Ujian Contoh 1</option><option>Ujian Contoh 2</option></select>' +
        '<p style="margin:16px 0 6px"><span class="stepno">4</span><b>Aturan Izin &amp; Masa Berlaku</b> — Percobaan tambahan: <b class="num">+1 percobaan</b> (tetap)</p>' +
        '<div style="padding-left:30px;display:flex;flex-direction:column;gap:8px">' +
        '<label style="display:flex;align-items:center;gap:8px"><input type="radio" name="rv" checked onchange="A.rSum()"> Berlaku sampai akhir hari sekolah (' + H.esc(H.lockLabel()) + ', contoh visual)</label>' +
        '<div class="row"><label style="display:flex;align-items:center;gap:8px"><input type="radio" name="rv" onchange="A.rSum()"> Berlaku sampai tanggal &amp; jam tertentu:</label><input type="text" id="rt" placeholder="mis. 21 Okt 15.00 WITA" style="width:190px" oninput="A.rSum()"></div>' +
        '<label style="display:flex;align-items:center;gap:8px;margin-top:4px"><input type="checkbox" id="ro" onchange="A.rSum()"> Izinkan pengerjaan di luar jam operasional sekolah <span class="meta">(default: nonaktif / tidak dicentang, D-42)</span></label>' +
        "</div>" +
        '<p style="margin:18px 0 8px"><span class="stepno">5</span><b>Ringkasan Izin Sebelum Konfirmasi</b></p><div id="rsum" style="padding:12px 14px;background:var(--slate-50);border:1px solid var(--border);border-radius:var(--radius-sm)"></div>' +
        '<div class="row" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn" onclick="A.go(\'/remedial\')">Batal</button><button class="btn primary right" id="rok" onclick="A.rSave()" data-online>Konfirmasi &amp; Simpan Izin</button></div></div>';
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
  var mt = "guru", mc = "4A";
  A.mTab = function (t) { mt = t; H.render(); };
  A.mCls = function (c) { mc = c; H.render(); };
  var ROSTER = { "4A": ["Siswa Contoh A", "Siswa Contoh B", "Siswa Kembar", "Siswa Kembar", "Siswa Contoh C"], "6B": [] };
  P("/master", {
    wf: "W19", title: "Data Master Sekolah",
    empty: ["Belum ada data master.", "Admin mengelola akun guru, roster siswa per kelas, dan mata pelajaran."],
    render: R(function (S, H) {
      var ad = S.role === "admin", body = "";
      var lockText = '<span class="meta" style="display:inline-flex;align-items:center;gap:4px">' + H.icon("key") + " Dikelola Admin</span>";
      if (mt === "guru") {
        body = H.table(["Nama Lengkap Guru", "Identitas Login / Email", "Status Akun", "Aksi"], [
          ["<b>Guru Contoh 1</b>", "guru1@example.test", tone("positive", "Aktif"), ad ? '<button class="btn ghost" onclick="A.tReset()">Reset Sandi</button> <button class="btn ghost" onclick="A.tOff()">Nonaktifkan</button>' : lockText],
          ["<b>Guru Contoh 2</b>", "guru2@example.test", tone("neutral", "Nonaktif"), ad ? '<button class="btn ghost" onclick="A.sim(\'akun guru diaktifkan\')">Aktifkan</button>' : lockText]
        ]);
        if (ad) body = '<div class="row" style="margin-bottom:10px"><span class="meta">Akun baru dibuat dengan kata sandi sementara yang wajib diganti saat login pertama (R-07).</span><button class="btn primary right" onclick="A.tAdd()" data-online>+ Tambah Akun Guru</button></div>' + body;
      } else if (mt === "kelas") {
        var list = ROSTER[mc] || [];
        var dup = list.filter(function (n, i) { return list.indexOf(n) !== i; });
        body = '<div class="filters"><label class="meta" style="font-weight:600;color:var(--slate-700)">Kelompok Kelas:</label><select aria-label="Pilih Kelas" onchange="A.mCls(this.value)">' + ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"].map(function (c) { return "<option value='" + c + "'" + (c === mc ? " selected" : "") + ">Kelas " + c + "</option>"; }).join("") + "</select>" + (ad ? '<button class="btn primary right" onclick="A.sAdd()" data-online>+ Tambah Siswa ke Roster</button>' : "") + "</div>";
        if (!list.length) body += '<div class="center"><h2>Belum ada siswa terdaftar di Kelas ' + mc + ".</h2><p>" + (ad ? "Tambahkan nama siswa ke roster kelas ini agar dapat divalidasi saat ujian." : "Roster siswa dikelola oleh Admin sekolah.") + "</p></div>";
        else {
          if (dup.length) body += '<div class="note tone-caution" role="alert"><b>Peringatan Roster Kelas ' + mc + ':</b> Terdapat nama siswa yang sama persis di kelas ini (<b>' + H.esc(dup[0]) + '</b> ×2). Sesuai D-45, aplikasi Android tidak akan memilih identitas secara diam-diam saat siswa mengetik nama tersebut.</div>' + H.openNote("OQ-31", "Mekanisme spesifik penyelesaian nama ganda pada roster kelas yang sama (tanpa mewajibkan full_name unik secara sepihak dan tanpa nomor absen/PIN/QR) belum ditetapkan.");
          body += H.table(["Nama Lengkap Siswa (Roster)", "Kelompok Kelas", "Status Roster", "Aksi"], list.map(function (n) { return ["<b>" + H.esc(n) + "</b>", mc, tone("positive", "Aktif"), ad ? '<button class="btn ghost" onclick="A.sim(\'ubah nama siswa\')">Ubah</button> <button class="btn ghost" onclick="A.sim(\'dinonaktifkan/diarsipkan (kandidat, OQ-24)\')">Nonaktifkan</button>' : lockText]; })) +
            '<div class="count">Menampilkan <span class="num">' + list.length + '</span> dari <span class="num">' + list.length + "</span> siswa di Kelas " + mc + "</div>";
        }
        body += '<p class="meta" style="margin-top:8px">Sesuai batasan MVP (D-21, D-45): Tidak ada kolom nomor absensi, PIN, kata sandi siswa, atau QR code.</p>';
      } else {
        body = H.table(["Nama Mata Pelajaran", "Keterkaitan Data", "Status", "Aksi"], [
          ["<b>Matematika</b>", '<span class="num">12</span> soal · <span class="num">2</span> wadah ujian', tone("positive", "Aktif"), ad ? '<button class="btn ghost" onclick="A.sim(\'ubah mata pelajaran\')">Ubah</button>' : lockText],
          ["<b>IPA</b>", '<span class="num">8</span> soal · <span class="num">1</span> wadah ujian', tone("positive", "Aktif"), ad ? '<button class="btn ghost" onclick="A.sim(\'ubah mata pelajaran\')">Ubah</button>' : lockText],
          ["<b>IPS</b>", '<span class="num">4</span> soal · <span class="num">0</span> wadah ujian', tone("positive", "Aktif"), ad ? '<button class="btn ghost" onclick="A.sim(\'ubah mata pelajaran\')">Ubah</button>' : lockText]
        ]);
        if (ad) body = '<div class="row" style="margin-bottom:10px"><span class="meta">Satu sistem mata pelajaran kanonis digunakan untuk Bank Soal dan Wadah Ujian (Baseline §19).</span><button class="btn primary right" onclick="A.sim(\'mata pelajaran ditambahkan\')" data-online>+ Tambah Mata Pelajaran</button></div>' + body;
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
    wf: "W20", title: "Pengaturan Operasional & Profil Sekolah",
    render: R(function (S, H) {
      var ad = S.role === "admin", d = ad ? "" : "disabled";
      return H.head("W20", "Pengaturan Operasional & Profil Sekolah", ad ? "Konfigurasi jam penguncian global (OperationalSession) dan identitas institusi (SchoolProfile)" : "Mode hanya lihat (Guru) — konfigurasi dikelola Admin") +
        '<div class="panel"><h2>Sesi Operasional Global (Satu Jam Penguncian untuk Seluruh Kelas)</h2><p style="margin:6px 0 12px">Status sesi saat ini: ' + H.B.session() + "</p>" +
        '<label class="f">Jam penguncian otomatis (' + H.C.tzLabel + ')</label><div class="row"><input id="lt" type="text" class="mono" value="' + H.esc(S.lockTime) + '" style="width:110px" ' + d + '><span class="sample">CONTOH VISUAL</span></div><div class="err" id="lte"></div>' +
        H.openNote("OQ-01", "Nilai default final jam penguncian sekolah belum dikonfirmasi pemilik proyek. Pukul 16.00 WITA hanya contoh visual sementara.") +
        H.info("neutral", "<b>Aturan Penguncian Operasional (D-07, D-43):</b> Jam penguncian mencegah dimulainya ujian baru setelah batas waktu, tetapi <b>tidak otomatis memutus siswa yang sedang mengerjakan (<code>IN_PROGRESS</code>)</b> dan tidak menghapus jawaban lokal. Penguncian ini bukan timer durasi per siswa.") +
        '<div class="row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn warn" ' + d + ' onclick="A.sesClose()" data-online>Tutup Sesi untuk Seluruh Kelas</button><button class="btn" ' + d + ' onclick="A.sesOpen()" data-online>Buka Kembali Sesi</button><button class="btn primary right" ' + d + ' onclick="A.lockSave()" data-online>Simpan Jam Penguncian</button></div></div>' +
        '<div class="panel"><h2>Profil Sekolah (SchoolProfile — Terpisah dari appName)</h2>' +
        '<div class="grid2"><div><label class="f" style="margin-top:0">Nama Sekolah (<code>schoolName</code>)</label><input id="sn" type="text" style="width:100%" value="' + H.esc(S.schoolName) + '" ' + d + '><div class="err" id="sne"></div></div>' +
        '<div><label class="f" style="margin-top:0">Zona Waktu Sekolah (<code>timezone</code>)</label><select style="width:100%" ' + d + "><option>Asia/Makassar (WITA — UTC+8)</option><option>Asia/Jakarta (WIB — UTC+7)</option><option>Asia/Jayapura (WIT — UTC+9)</option></select></div></div>" +
        '<label class="f">Nama Produk Aplikasi (<code>appName</code> — Konfigurasi Produk, Hanya Baca)</label><input type="text" value="' + H.esc(S.appName) + '" disabled style="max-width:260px">' +
        '<p class="meta" style="margin:8px 0 0">Sesuai D-03 &amp; D-38: <code>appName</code> dan <code>schoolName</code> wajib dipisahkan. Mengubah <code>schoolName</code> akan memperbarui tampilan header web, layar sambutan Android, dan kop ekspor Excel tanpa mengubah kode.</p>' +
        '<div class="row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn primary right" ' + d + ' onclick="A.profSave()" data-online>Simpan Profil Sekolah</button></div></div>' +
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
    wf: "W21", title: "Audit Log & Peristiwa Keamanan",
    empty: ["Belum ada catatan log.", "Catatan muncul secara otomatis saat terjadi tindakan operasional penting."],
    render: R(function (S, H) {
      var ad = S.role === "admin", body;
      if (at === "audit") {
        if (!ad) body = H.denied("Audit Log sistem global hanya dapat diakses oleh Admin. Guru dapat meninjau tab Peristiwa Keamanan ujian.");
        else body = H.table(["Waktu Server (UTC/WITA)", "Aktor", "Tindakan", "Entitas Target", "Alasan / Detail"], (S.accessHistory.length ? S.accessHistory.map(function (x) { return [x[0], x[1], x[2], "ExamClassAccess", x[3] || "—"]; }) : []).concat([
          ['<span class="mono">{waktu contoh}</span>', "Admin Contoh", "Konfigurasi jam penguncian (contoh)", "OperationalSession", "Penyesuaian jadwal ujian"],
          ['<span class="mono">{waktu contoh}</span>', "Guru Contoh", "Pemeriksaan &amp; simpan skor esai (contoh)", "Answer", "Pemeriksaan manual soal #9"]
        ])) + '<p class="meta" style="margin-top:8px">AuditLog bersifat append-only (hanya tambah, tidak dapat dihapus atau diubah melalui antarmuka).</p>';
      } else {
        body = H.table(["Waktu Terima Server", "Siswa (Roster)", "Kelas", "Ujian", "Jenis Peristiwa", "Keterangan"], [
          ['<span class="mono">{waktu contoh}</span>', "<b>Siswa Contoh A</b>", "4A", "Ujian Contoh 1", tone("caution", "Perpindahan Aplikasi"), "Indikasi perpindahan fokus layar, bukan bukti pasti kecurangan"]
        ]) + H.openNote("OQ-17", "Mekanisme teknis deteksi perpindahan aplikasi pada Android belum ditetapkan.");
      }
      return H.head("W21", ad ? "Audit Log & Peristiwa Keamanan" : "Peristiwa Keamanan Ujian", "Jejak audit operasional dan indikasi keamanan pengerjaan ujian " + H.sample()) + H.tabs(at, [["audit", "Audit Log Sistem (Khusus Admin)"], ["sec", "Peristiwa Keamanan Ujian (SecurityEvent)"]], "A.aTab") + body;
    })
  });

  /* ---------- W22 Notifikasi ---------- */
  var nu = false;
  A.nFilter = function (v) { nu = v; H.render(); };
  A.nRead = function (id, go) { S.notifs.forEach(function (n) { if (n.id === id) n.read = true; }); if (go) A.go(go); else H.render(); };
  A.nAll = function () { S.notifs.forEach(function (n) { n.read = true; }); H.render(); };
  P("/notifications", {
    wf: "W22", title: "Pusat Notifikasi",
    empty: ["Belum ada notifikasi.", "Pemberitahuan akan muncul saat terdapat kejadian operasional yang relevan dengan peran Anda."],
    render: R(function (S, H) {
      var l = S.notifs.filter(function (n) { return !nu || !n.read; });
      var unreadCnt = S.notifs.filter(function (n) { return !n.read; }).length;
      return H.head("W22", "Pusat Notifikasi", '<span class="num">' + unreadCnt + "</span> pemberitahuan belum dibaca " + H.sample(), H.btn("Tandai Semua Dibaca", "", "A.nAll()", true)) +
        '<div class="filters"><label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:500;color:var(--slate-700)"><input type="checkbox" ' + (nu ? "checked" : "") + ' onchange="A.nFilter(this.checked)"> Tampilkan hanya yang belum dibaca</label></div>' +
        (l.length ? '<div class="act-list">' + l.map(function (n) {
          return '<div class="act-row" style="background:' + (n.read ? "var(--bg-surface)" : "var(--slate-50)") + '">' +
            '<span style="color:' + (n.read ? "var(--slate-400)" : "var(--info-fg)") + ';display:inline-flex">' + H.icon(n.read ? "dotRing" : "dot") + "</span>" +
            '<div style="flex:1"><b>' + H.esc(n.t) + '</b><div class="meta">' + H.esc(n.d) + " · <span class='mono'>{waktu contoh}</span></div></div>" +
            (n.read ? "" : '<button class="btn ghost" onclick="A.nRead(\'' + n.id + "')\" data-online>Tandai dibaca</button>") +
            '<button class="btn ghost" onclick="A.nRead(\'' + n.id + "','" + n.to + "')\">Buka Konteks →</button></div>";
        }).join("") + "</div>" : '<div class="center"><h2>Tidak ada notifikasi yang belum dibaca.</h2></div>') +
        '<p class="meta">Rekomendasi arsitektur (R-08): polling server sekitar setiap 20 detik saat website terbuka dan segarkan saat panel dibuka. Status baca disimpan di server dengan ID stabil yang idempoten.</p>';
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
