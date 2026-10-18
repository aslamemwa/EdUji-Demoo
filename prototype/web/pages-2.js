/* Halaman W13–W24 (prototipe; semua data adalah DATA CONTOH) */
(function () {
  var P = WebApp.page, S = S_get(), H;
  function R(fn) { return function (s, hh) { H = hh; return fn(s, hh); }; }
  function tone(t, x) { return '<span class="badge tone-' + t + '">' + x + "</span>"; }

  /* ---------- W13 Hasil ujian ---------- */
  var rf = "Semua";
  A.resF = function (v) { rf = v; H.render(); };
  P("/results", {
    wf: "W13", title: "Hasil Ujian",
    empty: ["Belum ada percobaan yang dikirim untuk ujian ini.", "Hasil muncul setelah siswa mengirim ujian dan server mengonfirmasi."],
    render: R(function (S, H) {
      var ro = '<button class="btn ghost" onclick="A.go(\'/results/detail\')">Lihat</button>';
      var all = [
        ["Siswa Contoh A", "Ke-1", "70/100 (otomatis)", H.B.review("NEEDS_REVIEW", 2), "Belum Final", '<button class="btn ghost" onclick="A.go(\'/grading\')">Periksa</button>', "review"],
        ["Siswa Contoh B", "Ke-1", "85/100 (otomatis)", H.B.review("DONE"), "<b class='num'>85/100</b> (Nilai Akhir)", ro, ""],
        ["Siswa Contoh D", "Ke-1", "60/100 (otomatis)", H.B.exc("PENDING"), "Belum Final", ro, "late"],
        ["Siswa Contoh C", "Ke-2 " + tone("info", "Remedial"), "90/100 (otomatis)", H.B.review("DONE"), "<b class='num'>90/100</b> (Nilai Akhir)", ro, "rem"]
      ];
      var rows = all.filter(function (r) { return rf === "Semua" || r[6] === rf; });
      var chips = [["Semua", "Semua"], ["review", "Perlu Diperiksa"], ["late", "Terlambat"], ["rem", "Remedial"]];
      return H.head("W13", "Hasil Ujian", "Ujian Contoh 1 · Kelas 4A " + H.sample(), H.btn("Ekspor…", "", "A.go('/publication')") + H.btn("Publikasi…", "", "A.go('/publication')")) +
        '<div class="chips">' + chips.map(function (c) { return '<button class="' + (rf === c[0] ? "on" : "") + '" onclick="A.resF(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") + "</div>" +
        (rows.length ? H.table(["Siswa", "Percobaan", "Nilai Sementara Otomatis", "Status Pemeriksaan", "Nilai Akhir", "Aksi"], rows.map(function (r) { return r.slice(0, 6); })) : '<div class="center"><h2>Tidak ada baris pada filter ini.</h2></div>') +
        '<p class="meta">Tiga kolom nilai dipisah dan tidak digabung. Nilai Akhir “Belum Final” sampai pemeriksaan dan keputusan pengecualian selesai. Status publikasi Kelas 4A: <b>' + (S.pub["4A"] ? "Dipublikasikan (simulasi)" : "Belum dipublikasikan") + "</b>.</p>" +
        H.openNote("OQ-18 / OQ-12", "Siapa yang memublikasikan dan apakah nilai sementara boleh dipublikasikan belum ditetapkan.");
    })
  });

  /* ---------- W14 Detail jawaban ---------- */
  P("/results/detail", {
    wf: "W14", title: "Detail Jawaban",
    render: R(function (S, H) {
      var x = S.exceptions[0], tch = S.role === "teacher";
      var act = x.st === "LATE_NEEDS_EXCEPTION" ? (tch ? H.btn("Ajukan Pengecualian Terlambat", "warn", "A.excForm('x1')", true) : '<span class="meta">Pengajuan dilakukan Guru.</span>') : H.B.exc(x.st);
      return H.head("W14", "Detail Jawaban", "Siswa Contoh D · Kelas 5A · Percobaan ke-1 · " + H.B.attempt("SUBMITTED") + " · diterima {waktu server} " + H.sample(), H.btn("← Hasil", "", "A.go('/results')")) +
        '<div class="panel row"><span>Nilai Sementara: <b class="num">60/100</b> (otomatis)</span>' + H.B.review("NEEDS_REVIEW", 2) + '<span>Nilai Akhir: <b>Belum Final</b></span></div>' +
        H.table(["No", "Soal", "Jawaban siswa", "Kunci (staf)", "Skor", "Penilaian", "Diterima"], [
          ["1", "Soal PG (contoh)", "B", "B", '<span class="num">2/2</span>', "Otomatis", "Tepat waktu"],
          ["7", "Jawaban singkat (contoh)", "“jawaban”", "[variasi]", "?", H.B.review("NEEDS_REVIEW", ""), "Tepat waktu"],
          ["9", "Esai (contoh)", "[teks siswa contoh]", "pedoman", "?", H.B.review("NEEDS_REVIEW", ""), H.B.exc("LATE_NEEDS_EXCEPTION")]
        ]) +
        '<p class="meta">“Diterima” memakai waktu server. Jam perangkat siswa bukan bukti waktu menjawab. Jawaban terlambat tetap tersimpan.</p>' +
        '<div class="row">' + act + '<button class="btn primary right" onclick="A.go(\'/grading\')">Mulai Periksa</button></div>' +
        '<h2>Riwayat koreksi</h2><p class="meta">Belum ada koreksi pada sesi prototipe ini.</p>';
    })
  });

  /* ---------- W15 Pemeriksaan ---------- */
  var gi = 0;
  var GQ = [
    ["Soal 9 (Esai, bobot 5)", "Ceritakan pengalamanmu saat liburan. (contoh)", "[Teks jawaban siswa contoh]", 5, false],
    ["Soal 7 (Jawaban singkat, bobot 2)", "Sebutkan ibu kota provinsi. (contoh)", "“Mataram” (contoh, tidak pasti cocok)", 2, false],
    ["Soal 9 (Esai, bobot 5)", "Jelaskan siklus air. (contoh)", "[Teks jawaban siswa contoh]", 5, true]
  ];
  A.gNav = function (d) { gi = Math.max(0, Math.min(GQ.length, gi + d)); H.render(); };
  A.gSave = function () {
    var q = GQ[gi], v = document.getElementById("gs").value, e = document.getElementById("ge");
    if (v === "" || isNaN(+v) || +v < 0) { e.textContent = "Isi skor berupa angka."; return; }
    if (+v > q[3]) { e.textContent = "Skor tidak boleh melebihi bobot soal (" + q[3] + ")."; return; }
    A.toast("SIMULASI: skor " + v + " tidak disimpan ke server."); A.gNav(1);
  };
  A.gFail = function () { document.getElementById("ge").textContent = "Skor belum tersimpan. Input dipertahankan. (simulasi gagal)"; };
  P("/grading", {
    wf: "W15", title: "Pemeriksaan Jawaban",
    empty: ["Semua jawaban sudah diperiksa.", "Tidak ada antrean Perlu Diperiksa."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      if (gi >= GQ.length) return H.head("W15", "Pemeriksaan Jawaban", "") + '<div class="center"><div style="font-size:32px">✔</div><h2>Semua jawaban sudah diperiksa.</h2><button class="btn primary" onclick="A.go(\'/results\')">Lihat Hasil</button> <button class="btn" onclick="gi_reset()">Ulangi demo</button></div>';
      var q = GQ[gi];
      return H.head("W15", "Pemeriksaan Jawaban", "Memeriksa " + (gi + 1) + " dari " + GQ.length + " · Kelas 5A " + H.sample(), H.btn("← Sebelumnya", "", "A.gNav(-1)") + H.btn("Berikutnya →", "", "A.gNav(1)")) +
        (ad ? H.info("neutral", "Admin hanya melihat. Pemeriksaan dilakukan Guru.") : "") +
        '<div class="panel"><h2>' + q[0] + "</h2><p>" + q[1] + '</p><p class="meta">Pedoman: [pedoman contoh]</p><div class="q">' + q[2] + (q[4] ? " " + H.B.exc("LATE_NEEDS_EXCEPTION") : "") + "</div>" +
        (q[4] ? H.info("caution", "Jawaban ini menunggu keputusan pengecualian. Skor dapat disimpan, nilai akhir belum final. Kelayakan masuk penilaian mengikuti keputusan Admin.") : "") +
        '<label class="f">Skor (maks ' + q[3] + ')</label><input id="gs" type="number" style="width:90px" ' + (ad ? "disabled" : "") + '><label class="f">Catatan guru</label><textarea rows="2" ' + (ad ? "disabled" : "") + '></textarea><div class="err" id="ge" role="alert"></div>' +
        '<div class="row" style="margin-top:12px"><button class="btn" onclick="A.gNav(1)">Lewati</button><button class="btn ghost" onclick="A.gFail()" ' + (ad ? "disabled" : "") + '>Simulasi gagal simpan</button><button class="btn primary right" onclick="A.gSave()" ' + (ad ? "disabled" : "") + ' data-online>Simpan Skor</button></div>' +
        '<p class="meta">Koreksi dicatat ke riwayat (baseline §5.8).</p></div>' +
        H.openNote("OQ-12", "Kewenangan koreksi pada nilai yang sudah final belum ditetapkan.") +
        H.openNote("OQ-15", "Aturan toleransi jawaban singkat belum ditetapkan; prototipe hanya menampilkan hasil klasifikasi Perlu Diperiksa.");
    })
  });
  window.gi_reset = function () { gi = 0; H.render(); };

  /* ---------- W16 Pengecualian terlambat ---------- */
  P("/exceptions", {
    wf: "W16", title: "Pengecualian Jawaban Terlambat",
    empty: ["Tidak ada pengajuan pengecualian.", "Pengajuan muncul bila ada jawaban terlambat per percobaan."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = S.exceptions.map(function (x) {
        var a = "";
        if (x.st === "LATE_NEEDS_EXCEPTION") a = ad ? '<span class="meta">Menunggu pengajuan Guru</span>' : H.btn("Ajukan", "warn", "A.excForm('" + x.id + "')", true);
        else if (x.st === "PENDING") a = ad ? H.btn("Putuskan", "primary", "A.excDecide('" + x.id + "')", true) : '<span class="meta">Menunggu Admin</span>';
        else a = H.btn("Lihat", "ghost", "A.excView('" + x.id + "')");
        return [x.s, x.c, '<span class="num">' + x.late + "</span>", H.B.exc(x.st), a];
      });
      return H.head("W16", "Pengecualian Jawaban Terlambat", (ad ? "Admin memutuskan" : "Guru mengajukan") + " · per percobaan (ExamAttempt) " + H.sample()) +
        H.table(["Siswa", "Kelas", "Jawaban terlambat", "Status", "Aksi"], rows) +
        '<p class="meta">Jawaban tetap tersimpan apa pun keputusannya. Rincian dampak ke nilai akhir mengikuti kebijakan yang disetujui.</p>';
    })
  });
  function find(id) { return S.exceptions.filter(function (x) { return x.id === id; })[0]; }
  A.excForm = function (id) {
    var x = find(id);
    A.modal("Ajukan pengecualian", "<p>" + x.s + " · " + x.c + " · jawaban terlambat: <b>" + x.late + '</b></p><label class="f">Alasan (wajib)</label><textarea id="xr" rows="3"></textarea><div class="err" id="xe"></div>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.excSubmit(\'' + id + "')\">Ajukan</button>");
  };
  A.excSubmit = function (id) {
    var r = document.getElementById("xr").value.trim(); if (!r) { document.getElementById("xe").textContent = "Alasan wajib diisi."; return; }
    var x = find(id); x.st = "PENDING"; x.reason = r; A.close(); A.toast("SIMULASI: pengajuan tercatat di memori."); H.render();
  };
  A.excDecide = function (id) {
    var x = find(id);
    A.modal("Putuskan pengecualian", "<p>" + x.s + " · " + x.c + '</p><p class="meta">Pengaju: Guru Contoh · alasan: “' + H.esc(x.reason) + '”</p>' + H.info("neutral", "Keputusan ini dicatat di Audit Log dan tidak bisa diubah diam-diam.") + '<label class="f">Alasan keputusan (wajib)</label><textarea id="xd" rows="3"></textarea><div class="err" id="xe"></div>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.excDo(\'' + id + "','REJECTED')\">Tolak</button><button class=\"btn primary\" onclick=\"A.excDo('" + id + "','APPROVED')\">Setujui</button>");
  };
  A.excDo = function (id, st) {
    var r = document.getElementById("xd").value.trim(); if (!r) { document.getElementById("xe").textContent = "Alasan keputusan wajib diisi."; return; }
    var x = find(id); x.st = st; x.dec = r; A.close(); A.toast("SIMULASI: keputusan tercatat di memori."); H.render();
  };
  A.excView = function (id) { var x = find(id); A.modal("Detail pengecualian", "<dl class='kv'><dt>Siswa</dt><dd>" + x.s + "</dd><dt>Status</dt><dd>" + H.B.exc(x.st) + "</dd><dt>Alasan pengajuan</dt><dd>" + H.esc(x.reason || "—") + "</dd><dt>Alasan keputusan</dt><dd>" + H.esc(x.dec || "—") + "</dd></dl>"); };

  /* ---------- W17 Publikasi & Ekspor (varian P-2) ---------- */
  P("/publication", {
    wf: "W17", title: "Publikasi Hasil & Ekspor",
    empty: ["Belum ada data untuk dipublikasikan atau diekspor.", "Data tersedia setelah ada percobaan yang dikirim."],
    render: R(function (S, H) {
      var rows = Object.keys(S.pub).map(function (c) {
        return [c, "Ujian Contoh " + (c === "5A" ? "2" : "1"), "Perlu Diperiksa: 2 · Terlambat menunggu keputusan: 1 · Nilai Akhir: 24 dari 27", S.pub[c] ? tone("info", "Dipublikasikan (simulasi)") : tone("neutral", "Belum dipublikasikan"), S.pub[c] ? "—" : '<button class="btn ghost" onclick="A.pubDlg(\'' + c + "')\">Publikasikan…</button>"];
      });
      return H.head("W17", "Publikasi Hasil & Ekspor", "Varian tata letak P-2 (halaman tersendiri) " + H.sample()) +
        H.openNote("OQ-18 / OQ-12", "Kewenangan publikasi belum ditetapkan, sehingga kedua peran melihat halaman ini sama. P-2 hanya keputusan tata letak. Apakah nilai sementara boleh dipublikasikan sebelum pemeriksaan selesai juga belum ditetapkan.") +
        "<h2>Publikasi per kelas dan ujian</h2>" + H.table(["Kelas", "Ujian", "Ringkasan fakta", "Status publikasi", "Aksi"], rows) +
        '<h2>Ekspor Excel</h2><div class="panel"><label><input type="radio" name="ex" checked> Ringkasan nilai</label><br><label><input type="radio" name="ex"> Detail jawaban (kunci sesuai kewenangan, skor, status pemeriksaan)</label>' +
        '<p class="meta">Kop berkas memakai ' + H.esc(S.schoolName) + " dan " + H.esc(S.appName) + ". Ekspor hanya memuat data yang boleh diakses perannya.</p>" +
        '<div class="row"><button class="btn primary" onclick="A.expRun()" data-online>Unduh Excel</button><span id="exs" class="meta"></span></div></div>';
    })
  });
  A.expRun = function () { var s = document.getElementById("exs"); s.textContent = "Menyiapkan berkas…"; setTimeout(function () { s.textContent = "SIMULASI: tidak ada berkas yang dibuat."; }, 900); };
  A.pubDlg = function (c) {
    A.modal("Publikasikan hasil Kelas " + c + "?", "<p>Ringkasan fakta: Perlu Diperiksa 2 · Terlambat menunggu keputusan 1 · Nilai Akhir 24 dari 27.</p>" + H.openNote("OQ-18", "Apa yang terlihat siswa (hanya konfirmasi, nilai sementara berlabel, atau nilai akhir) mengikuti keputusan nanti. Android prototipe menampilkan ketiga bentuknya sebagai demo.") + '<p class="meta">Konfirmasi di bawah hanya mengubah label di memori.</p>',
      '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.pubDo(\'' + c + "')\">Simulasikan Publikasi</button>");
  };
  A.pubDo = function (c) { S.pub[c] = true; A.close(); A.toast("SIMULASI: status publikasi berubah di memori saja."); H.render(); };

  /* ---------- W18 Remedial ---------- */
  function gfind(id) { return S.grants.filter(function (g) { return g.id === id; })[0]; }
  P("/remedial", {
    wf: "W18", title: "Remedial",
    empty: ["Belum ada izin remedial.", "Guru dapat memberi izin untuk satu siswa dan satu ujian."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = S.grants.map(function (g) {
        return [g.s, g.c, g.e, '<span class="num">1</span>', g.until, g.out ? "Ya" : "Tidak", H.B.grant(g.st, g.out), g.st === "ACTIVE" && !ad ? H.btn("Cabut", "ghost", "A.gRevoke('" + g.id + "')", true) : '<button class="btn ghost" onclick="A.sim(\'riwayat izin\')">' + (ad ? "Lihat" : "Riwayat") + "</button>"];
      });
      return H.head("W18", "Remedial", (ad ? "Mode pantau (Admin)" : "Guru memberi dan mencabut izin") + " " + H.sample(), ad ? "" : H.btn("+ Beri Izin Remedial", "primary", "A.go('/remedial/new')", true)) +
        H.table(["Siswa (roster)", "Kelas", "Ujian", "Percobaan tambahan", "Berlaku sampai", "Luar jam", "Status", "Aksi"], rows) +
        '<p class="meta">Izin hanya untuk 1 siswa, 1 ujian, 1 percobaan tambahan. Tidak membuka ujian untuk siswa lain.</p>';
    })
  });
  A.gRevoke = function (id) {
    A.modal("Cabut izin remedial?", "<p>Izin dapat dicabut hanya sebelum digunakan.</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.gRevokeDo(\'' + id + "')\">Cabut Izin</button>");
  };
  A.gRevokeDo = function (id) { gfind(id).st = "REVOKED"; A.close(); A.toast("SIMULASI: izin dicabut di memori."); H.render(); };

  P("/remedial/new", {
    wf: "W18", title: "Beri Izin Remedial", roles: ["teacher"], deniedMsg: "Pemberian izin remedial dilakukan Guru. Admin memantau.",
    render: R(function (S, H) {
      return H.head("W18", "Beri Izin Remedial", "Alur: kelas → siswa → ujian → izin → ringkasan → konfirmasi", H.btn("← Batal", "", "A.go('/remedial')")) +
        '<div class="panel"><p><span class="stepno">1</span><b>Kelas</b></p><select id="rc" onchange="A.rSum()"><option>4A</option><option>5A</option></select>' +
        '<p><span class="stepno">2</span><b>Siswa</b> (dari roster, satu orang)</p><select id="rs" onchange="A.rSum()"><option>Siswa Contoh A</option><option>Siswa Contoh C</option><option>Siswa Kembar (penanda sementara #1)</option><option>Siswa Kembar (penanda sementara #2)</option></select>' +
        H.openNote("OQ-31", "Cara membedakan dua siswa bernama sama belum ditetapkan. Penanda “#1/#2” hanya agar prototipe dapat memilih, bukan aturan.") +
        '<p><span class="stepno">3</span><b>Ujian</b></p><select id="re" onchange="A.rSum()"><option>Ujian Contoh 1</option><option>Ujian Contoh 2</option></select>' +
        '<p><span class="stepno">4</span><b>Izin</b> — percobaan tambahan: <b class="num">1</b> (tetap)</p>' +
        '<label><input type="radio" name="rv" checked onchange="A.rSum()"> Sampai akhir hari sekolah (' + H.esc(H.lockLabel()) + ', contoh)</label><br><label><input type="radio" name="rv" onchange="A.rSum()"> Sampai tanggal/jam</label> <input type="text" id="rt" placeholder="mis. 21 Okt 15.00" style="width:160px">' +
        '<br><label style="margin-top:6px;display:inline-block"><input type="checkbox" id="ro" onchange="A.rSum()"> Izinkan di luar jam operasional <span class="meta">(default: tidak dicentang)</span></label>' +
        '<p><span class="stepno">5</span><b>Ringkasan</b></p><div id="rsum"></div><div class="row" style="margin-top:12px"><button class="btn primary right" id="rok" onclick="A.rSave()" data-online>Konfirmasi & Simpan</button></div></div>';
    })
  });
  A.rSum = function () {
    var s = document.getElementById("rs").value, e = document.getElementById("re").value, c = document.getElementById("rc").value, o = document.getElementById("ro").checked;
    var until = document.querySelectorAll('input[name="rv"]')[0].checked ? "akhir hari sekolah" : (document.getElementById("rt").value || "(isi tanggal/jam)");
    var dup = S.grants.some(function (g) { return g.s === s && g.e === e && g.st === "ACTIVE"; });
    document.getElementById("rsum").innerHTML = '<dl class="kv"><dt>Siswa</dt><dd>' + H.esc(s) + " (" + c + ")</dd><dt>Ujian</dt><dd>" + e + "</dd><dt>Percobaan</dt><dd>+1</dd><dt>Berlaku sampai</dt><dd>" + until + "</dd><dt>Luar jam</dt><dd>" + (o ? "Ya" : "Tidak") + "</dd></dl><p class='meta'>Izin ini TIDAK membuka ujian untuk siswa lain.</p>" +
      (dup ? H.info("caution", "⚠ Siswa ini sudah punya izin Aktif untuk ujian ini. Cabut izin lama dahulu atau lihat riwayatnya. Penyimpanan dinonaktifkan agar tidak ada izin ganda.") : "");
    document.getElementById("rok").disabled = dup || !S.online;
  };
  A.rSave = function () {
    var s = document.getElementById("rs").value, e = document.getElementById("re").value, c = document.getElementById("rc").value;
    S.grants.unshift({ id: "g" + Date.now(), s: s, c: c, e: e, until: "Akhir hari sekolah", out: document.getElementById("ro").checked, st: "ACTIVE" });
    A.toast("SIMULASI: izin tersimpan di memori. Hanya untuk " + s + " dan ujian ini."); A.go("/remedial");
  };
  /* isi ringkasan awal setelah render halaman ini */
  window.addEventListener("hashchange", function () { setTimeout(function () { if (document.getElementById("rsum")) A.rSum(); }, 0); });

  /* ---------- W19 Data master ---------- */
  var mt = "guru", mc = "4A";
  A.mTab = function (t) { mt = t; H.render(); };
  A.mCls = function (c) { mc = c; H.render(); };
  var ROSTER = { "4A": ["Siswa Contoh A", "Siswa Contoh B", "Siswa Kembar", "Siswa Kembar", "Siswa Contoh C"], "6B": [] };
  P("/master", {
    wf: "W19", title: "Data Master",
    empty: ["Belum ada data master.", "Admin menambahkan guru, siswa roster, dan mata pelajaran."],
    render: R(function (S, H) {
      var ad = S.role === "admin", body = "";
      if (mt === "guru") {
        body = H.table(["Nama", "Email", "Status akun", "Aksi"], [["Guru Contoh 1", "guru1@example.test", tone("positive", "● Aktif"), ad ? '<button class="btn ghost" onclick="A.tReset()">Reset Sandi</button><button class="btn ghost" onclick="A.tOff()">Nonaktifkan</button>' : "🔒 Dikelola Admin"], ["Guru Contoh 2", "guru2@example.test", tone("neutral", "○ Nonaktif"), ad ? '<button class="btn ghost" onclick="A.sim(\'diaktifkan\')">Aktifkan</button>' : "🔒 Dikelola Admin"]]);
        if (ad) body = '<div class="row" style="margin-bottom:8px"><button class="btn primary right" onclick="A.tAdd()" data-online>+ Tambah Guru</button></div>' + body;
      } else if (mt === "kelas") {
        var list = ROSTER[mc] || [];
        var dup = list.filter(function (n, i) { return list.indexOf(n) !== i; });
        body = '<div class="filters"><select aria-label="Kelas" onchange="A.mCls(this.value)">' + ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"].map(function (c) { return "<option" + (c === mc ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select>" + (ad ? '<button class="btn primary right" onclick="A.sAdd()" data-online>+ Tambah Siswa</button>' : "") + "</div>";
        if (!list.length) body += '<div class="center"><h2>Belum ada siswa di Kelas ' + mc + ".</h2><p>" + (ad ? "Tambahkan satu per satu." : "Admin yang menambahkan siswa.") + "</p></div>";
        else {
          body += '<div class="count">Menampilkan ' + list.length + " dari " + list.length + " siswa di Kelas " + mc + "</div>" + H.table(["Nama lengkap", "Kelas", "Status", "Aksi"], list.map(function (n) { return [n, mc, tone("positive", "● Aktif"), ad ? '<button class="btn ghost" onclick="A.sim(\'ubah siswa\')">Ubah</button><button class="btn ghost" onclick="A.sim(\'dinonaktifkan/diarsipkan (kandidat, OQ-24)\')">Nonaktifkan</button>' : "—"]; }));
          if (dup.length) body += '<div class="note tone-caution" role="alert">⚠ Ada ' + dup.length + " nama yang sama di kelas ini: <b>" + H.esc(dup[0]) + '</b> ×2. Peringatan hanya memberi tahu; sistem tidak memaksa nama unik dan tidak memilih salah satu.</div>' + H.openNote("OQ-31", "Mekanisme penyelesaian nama ganda dan apakah full_name wajib unik belum ditetapkan.");
        }
        body += '<p class="meta">Tidak ada kolom nomor absen, PIN, atau QR.</p>';
      } else {
        body = H.table(["Nama", "Dipakai di", "Aksi"], [["Matematika", "12 soal · 2 ujian", ad ? '<button class="btn ghost" onclick="A.sim(\'ubah mapel\')">Ubah</button>' : "—"], ["IPA", "8 soal · 1 ujian", ad ? '<button class="btn ghost" onclick="A.sim(\'ubah mapel\')">Ubah</button>' : "—"]]);
        if (ad) body = '<div class="row" style="margin-bottom:8px"><button class="btn primary right" onclick="A.sim(\'mapel ditambahkan\')" data-online>+ Tambah Mapel</button></div>' + body;
      }
      return H.head("W19", "Data Master", (ad ? "Admin: kelola" : "Guru: hanya lihat, 🔒 dikelola Admin") + " " + H.sample()) + H.tabs(mt, [["guru", "Guru"], ["kelas", "Kelas & Siswa"], ["mapel", "Mata Pelajaran"]], "A.mTab") + body;
    })
  });
  A.tAdd = function () { A.modal("Tambah guru", '<label class="f">Nama</label><input type="text" style="width:100%"><label class="f">Email</label><input type="text" style="width:100%"><p class="meta">Kata sandi sementara dibuat sistem. Guru wajib menggantinya saat masuk pertama.</p>', '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.close();A.sim(\'akun guru tidak dibuat\')">Simpan</button>'); };
  A.tReset = function () { A.modal("Reset kata sandi?", "<p>Sesi guru ini akan dicabut.</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.close();A.sim(\'sandi tidak direset\')">Reset</button>'); };
  A.tOff = function () { A.modal("Nonaktifkan akun?", "<p>Sesi guru ini akan dicabut.</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn danger" onclick="A.close();A.sim(\'akun tidak diubah\')">Nonaktifkan</button>'); };
  A.sAdd = function () { A.modal("Tambah siswa ke roster", '<label class="f">Nama lengkap</label><input type="text" style="width:100%"><p class="meta">Siswa hanya dibuat oleh Admin, tidak dari ketikan siswa di aplikasi.</p>', '<button class="btn" onclick="A.close()">Batal</button><button class="btn primary" onclick="A.close();A.sim(\'siswa tidak ditambahkan\')">Simpan</button>'); };

  /* ---------- W20 Sesi & profil ---------- */
  P("/settings", {
    wf: "W20", title: "Pengaturan Operasional & Profil Sekolah",
    render: R(function (S, H) {
      var ad = S.role === "admin", d = ad ? "" : "disabled";
      return H.head("W20", "Pengaturan Operasional", ad ? "Khusus Admin" : "Guru: hanya lihat, 🔒 Dikelola Admin") +
        '<div class="panel"><h2>Sesi Operasional (satu jam kunci untuk seluruh kelas)</h2><p>Status sekarang: ' + H.B.session() + "</p>" +
        '<label class="f">Jam penguncian otomatis (' + H.C.tzLabel + ')</label><input id="lt" type="text" value="' + H.esc(S.lockTime) + '" style="width:100px" ' + d + '> <span class="sample">CONTOH VISUAL</span><div class="err" id="lte"></div>' +
        H.openNote("OQ-01", "Nilai default jam sekolah belum dikonfirmasi. 16.00 hanya contoh.") +
        H.info("neutral", "ⓘ Penguncian hanya mencegah ujian baru dimulai. Siswa yang sedang mengerjakan tidak diputus. Ini bukan timer durasi per siswa. Izin remedial yang eksplisit mengizinkan luar jam tetap berlaku.") +
        '<div class="row"><button class="btn warn" ' + d + ' onclick="A.sesClose()" data-online>Tutup Sesi untuk Seluruh Kelas</button><button class="btn" ' + d + ' onclick="A.sesOpen()" data-online>Buka Kembali Sesi</button><button class="btn primary right" ' + d + ' onclick="A.lockSave()" data-online>Simpan</button></div></div>' +
        '<div class="panel"><h2>Profil Sekolah</h2><label class="f">Nama sekolah (schoolName)</label><input id="sn" type="text" style="width:60%" value="' + H.esc(S.schoolName) + '" ' + d + '><div class="err" id="sne"></div>' +
        '<label class="f">Zona waktu</label><select ' + d + "><option>Asia/Makassar (WITA)</option><option>Asia/Jakarta (WIB)</option><option>Asia/Jayapura (WIT)</option></select>" +
        '<label class="f">Nama aplikasi (appName), hanya baca</label><input type="text" value="' + H.esc(S.appName) + '" disabled><p class="meta">appName dari konfigurasi produk, schoolName dari profil sekolah. Perubahan tampil di header, aplikasi Android, dan kop ekspor.</p>' +
        '<div class="row"><button class="btn primary right" ' + d + ' onclick="A.profSave()" data-online>Simpan Profil</button></div></div>' +
        H.openNote("OQ-13", "Apakah peran selain Admin boleh mengubah SchoolProfile belum ditetapkan. Dokumen memakai default hanya Admin.") +
        '<p class="meta">Pembukaan ujian otomatis terjadwal tidak dirancang (OQ-16).</p>';
    })
  });
  A.lockSave = function () {
    var v = document.getElementById("lt").value.trim(), e = document.getElementById("lte");
    if (!/^([01]?\d|2[0-3])[.:][0-5]\d$/.test(v)) { e.textContent = "Jam penguncian harus berformat jam:menit, mis. 16.00."; return; }
    S.lockTime = v.replace(":", "."); A.toast("SIMULASI: jam kunci berubah di memori saja."); H.render();
  };
  A.profSave = function () {
    var v = document.getElementById("sn").value.trim(); if (!v) { document.getElementById("sne").textContent = "Nama sekolah tidak boleh kosong."; return; }
    S.schoolName = v; A.toast("SIMULASI: schoolName berubah di memori saja."); H.render();
  };
  A.sesClose = function () { A.modal("Tutup sesi untuk seluruh kelas?", "<p>Siswa baru tidak dapat memulai ujian biasa. Siswa yang <b>sedang mengerjakan tidak diputus</b> dan jawaban lokal tetap aman. Izin remedial yang eksplisit mengizinkan luar jam tetap berlaku.</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn warn" onclick="A.set(\'session\',\'LOCKED_MANUAL\');A.close()">Tutup Sesi</button>'); };
  A.sesOpen = function () { S.session = "OPEN"; A.toast("SIMULASI: sesi dibuka kembali di memori."); H.render(); };

  /* ---------- W21 Audit & keamanan ---------- */
  var at = "audit";
  A.aTab = function (t) { at = t; H.render(); };
  P("/audit", {
    wf: "W21", title: "Audit Log & Keamanan",
    empty: ["Belum ada catatan.", "Catatan muncul saat ada perubahan penting."],
    render: R(function (S, H) {
      var ad = S.role === "admin", body;
      if (at === "audit") {
        if (!ad) body = H.denied("Audit Log global khusus Admin. Guru hanya melihat riwayat terkait tugasnya dan Peristiwa Keamanan.");
        else body = H.table(["Waktu", "Aktor", "Tindakan", "Objek", "Alasan"], (S.accessHistory.length ? S.accessHistory.map(function (x) { return [x[0], x[1], x[2], "Akses kelas", x[3] || "—"]; }) : []).concat([["{waktu contoh}", "Admin Contoh", "Ubah jam kunci (contoh)", "OperationalSession", "—"], ["{waktu contoh}", "Guru Contoh", "Koreksi skor (contoh)", "Answer", "Contoh"]])) + '<p class="meta">Log hanya baca (append-only).</p>';
      } else {
        body = H.table(["Waktu", "Siswa (roster)", "Kelas", "Ujian", "Jenis", "Catatan"], [["{waktu contoh}", "Siswa Contoh A", "4A", "Ujian Contoh 1", "Pindah aplikasi", "Indikasi, bukan bukti kecurangan"]]) + H.openNote("OQ-17", "Mekanisme deteksi belum ditetapkan.");
      }
      return H.head("W21", ad ? "Audit Log & Keamanan" : "Keamanan Ujian", "Data contoh " + H.sample()) + H.tabs(at, [["audit", "Audit Log (Admin)"], ["sec", "Peristiwa Keamanan"]], "A.aTab") + body;
    })
  });

  /* ---------- W22 Notifikasi ---------- */
  var nu = false;
  A.nFilter = function (v) { nu = v; H.render(); };
  A.nRead = function (id, go) { S.notifs.forEach(function (n) { if (n.id === id) n.read = true; }); if (go) A.go(go); else H.render(); };
  A.nAll = function () { S.notifs.forEach(function (n) { n.read = true; }); H.render(); };
  P("/notifications", {
    wf: "W22", title: "Pusat Notifikasi",
    empty: ["Belum ada notifikasi.", "Notifikasi muncul saat ada kejadian terkait peranmu."],
    render: R(function (S, H) {
      var l = S.notifs.filter(function (n) { return !nu || !n.read; });
      return H.head("W22", "Notifikasi", S.notifs.filter(function (n) { return !n.read; }).length + " belum dibaca " + H.sample(), H.btn("Tandai semua dibaca", "", "A.nAll()", true)) +
        '<label class="meta"><input type="checkbox" ' + (nu ? "checked" : "") + ' onchange="A.nFilter(this.checked)"> Hanya belum dibaca</label>' +
        (l.length ? '<div class="panel" style="padding:0;margin-top:8px">' + l.map(function (n) { return '<div class="row" style="padding:10px 16px;border-bottom:1px solid var(--border)"><span aria-hidden="true">' + (n.read ? "○" : "●") + "</span><div><b>" + n.t + '</b><br><span class="meta">' + n.d + " · {waktu contoh}</span></div>" + (n.read ? "" : '<button class="btn ghost right" onclick="A.nRead(\'' + n.id + "')\" data-online>Tandai dibaca</button>") + '<button class="btn ghost" onclick="A.nRead(\'' + n.id + "','" + n.to + "')\">Buka →</button></div>"; }).join("") + "</div>" : '<div class="center"><h2>Tidak ada notifikasi belum dibaca.</h2></div>') +
        '<p class="meta">Rekomendasi: polling ±20 detik saat web terbuka dan refresh saat panel dibuka (R-08). Prototipe tidak melakukan polling. Status dibaca disimpan server di produk nyata.</p>';
    })
  });

  /* ---------- W23 Akun ---------- */
  P("/account", {
    wf: "W23", title: "Pengaturan Akun",
    render: R(function (S, H) {
      return H.head("W23", "Pengaturan Akun", H.sample()) +
        '<div class="panel"><h2>Profil</h2><dl class="kv"><dt>Nama</dt><dd>' + (S.role === "admin" ? "Admin Contoh" : "Guru Contoh") + "</dd><dt>Email</dt><dd>pengguna.contoh@example.test</dd><dt>Peran</dt><dd>" + (S.role === "admin" ? "Admin" : "Guru") + "</dd></dl></div>" +
        '<div class="panel"><h2>Ubah kata sandi</h2><label class="f">Sandi lama</label><input id="a0" type="password"><label class="f">Sandi baru</label><input id="a1" type="password"><label class="f">Ulangi</label><input id="a2" type="password"><div class="err" id="ae" role="alert"></div><div class="row" style="margin-top:10px"><button class="btn primary" onclick="A.accSave()" data-online>Simpan</button></div></div>' +
        '<div class="panel"><h2>Sesi</h2><p class="meta">Keluar dari perangkat ini. Angka batas sesi belum ditetapkan (OQ-07).</p><button class="btn" onclick="A.go(\'/login\')">Keluar</button></div>';
    })
  });
  A.accSave = function () {
    var a = document.getElementById("a0").value, b = document.getElementById("a1").value, c = document.getElementById("a2").value, e = document.getElementById("ae");
    if (!a || !b) { e.textContent = "Isi sandi lama dan baru."; return; } if (b !== c) { e.textContent = "Kedua sandi baru belum sama."; return; }
    e.textContent = ""; A.toast("SIMULASI: sandi tidak disimpan.");
  };

  /* ---------- W24 Galeri state global ---------- */
  P("/states", {
    wf: "W24", title: "Galeri State Global",
    render: R(function (S, H) {
      return H.head("W24", "Galeri State Global", "Pola state yang dipakai di semua halaman " + H.sample()) +
        '<div class="grid2"><div class="panel"><h2>Offline</h2><div class="banner tone-caution">⚠ Koneksi ke server terputus. Tindakan yang mengubah status ujian dinonaktifkan sementara sampai koneksi pulih.</div><button class="btn" style="margin-top:8px" onclick="A.set(\'online\',false)">Terapkan offline ke seluruh prototipe</button></div>' +
        '<div class="panel"><h2>Akses ditolak</h2>' + H.denied().replace('onclick="A.go(\'/dashboard\')"', 'onclick="A.sim(\'kembali ke ringkasan\')"') + "</div>" +
        '<div class="panel"><h2>Error server</h2><div class="center" style="padding:12px"><h3>Terjadi gangguan di server, bukan di datamu.</h3><button class="btn primary" onclick="A.sim(\'coba lagi\')">Coba Lagi</button></div></div>' +
        '<div class="panel"><h2>Loading (skeleton)</h2>' + H.skeleton(3) + "</div>" +
        '<div class="panel"><h2>Kosong</h2><div class="center" style="padding:12px"><h3>Belum ada data.</h3><p>Penjelasan tenang dan tombol aksi bila relevan.</p></div></div>' +
        '<div class="panel"><h2>Sesi berakhir</h2><p class="meta">Tanpa angka timeout (OQ-07).</p><button class="btn" onclick="A.sesEnd()">Simulasikan sesi berakhir</button></div></div>' +
        '<p class="meta">Gunakan juga Kontrol Demo di atas (State halaman, Koneksi, Sesi operasional) pada halaman mana pun.</p>';
    })
  });
  A.sesEnd = function () { A.modal("Sesimu berakhir", "<p>Masuk kembali untuk melanjutkan.</p>", '<button class="btn primary" onclick="A.close();A.go(\'/login\')">Masuk</button>'); };
})();
