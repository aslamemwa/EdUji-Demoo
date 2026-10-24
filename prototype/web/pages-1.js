/*
 * Halaman W01–W12 (Prototipe Tahap 3 — "Clean Slate & Calm Precision")
 * Seluruh data adalah DATA CONTOH. Mempertahankan 100% aturan baseline & pemisahan 5 sumbu status.
 */
(function () {
  var P = WebApp.page, S = S_get();
  var H = WebApp.H;
  function h() { return H || (H = window.__H || WebApp.H); }
  window.__H = H;

  function R(fn) { return function (s, hh) { H = hh; window.__H = hh; return fn(s, hh); }; }

  /* ---------- W01 Login ---------- */
  P("/login", {
    bare: true, wf: "W01", title: "Login",
    render: R(function (S, H) {
      var st = S.loginState, off = st === "offline";
      var msg = "";
      if (st === "error") msg = '<div class="note tone-critical" role="alert">Email atau kata sandi tidak cocok.</div>';
      if (st === "nonaktif") msg = '<div class="note tone-critical" role="alert">Akunmu dinonaktifkan. Hubungi Admin sekolah.</div>';
      if (off) msg = '<div class="note tone-caution" role="alert">Tidak ada koneksi. Masuk membutuhkan koneksi ke server.</div>';
      var chips = [["normal", "Normal"], ["loading", "Loading"], ["error", "Kredensial salah"], ["nonaktif", "Akun nonaktif"], ["offline", "Offline"]];
      var initial = (S.appName || "E").charAt(0).toUpperCase();
      return '<div class="auth"><div class="card">' +
        '<div class="row" style="justify-content:space-between;margin-bottom:14px"><div class="brand"><span class="brand-mark">' + H.esc(initial) + '</span><span>' + H.esc(S.appName) + '</span></div><div><span class="wf">W01</span>' + H.sample() + '</div></div>' +
        '<h1>' + H.esc(S.schoolName) + '</h1><p class="meta" style="margin:0 0 14px">Portal Administrasi &amp; Guru</p>' + msg +
        '<label class="f" for="em">Email / Nama pengguna</label><input id="em" type="text" style="width:100%" value="pengguna.contoh@example.test">' +
        '<label class="f" for="pw">Kata sandi</label><input id="pw" type="password" style="width:100%" value="contoh-bukan-sandi-asli">' +
        '<label style="display:flex;align-items:center;gap:8px;margin:12px 0;font-size:13px;color:var(--text-secondary)"><input type="checkbox" checked> Tetap masuk di perangkat ini</label>' +
        '<button class="btn primary" style="width:100%" ' + (st === "loading" || off ? "disabled" : "") + ' onclick="A.login(\'admin\')">' + (st === "loading" ? "Memeriksa…" : "Masuk sebagai Admin (simulasi)") + "</button>" +
        '<button class="btn" style="width:100%;margin-top:8px" ' + (st === "loading" || off ? "disabled" : "") + ' onclick="A.login(\'teacher\')">Masuk sebagai Guru (simulasi)</button>' +
        '<button class="btn ghost" style="width:100%;margin-top:6px" onclick="A.go(\'/change-password\')">Simulasi: login pertama dengan sandi sementara (W02)</button>' +
        '<p class="meta" style="margin:14px 0 10px">Lupa kata sandi? Hubungi Admin sekolah. Tidak ada reset mandiri (rekomendasi, OQ-07).</p>' +
        '<div style="border-top:1px solid var(--border);padding-top:10px"><div class="chips" aria-label="Kontrol demo state login"><span class="meta">State:</span>' + chips.map(function (c) { return '<button class="' + (st === c[0] ? "on" : "") + '" onclick="A.loginState(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") + "</div>" +
        '<p class="meta" style="margin:4px 0 0">Simulasi antarmuka tanpa autentikasi nyata. Angka timeout sesi belum ditetapkan (OQ-07).</p></div></div></div>';
    })
  });
  A.login = function (role) { S.role = role; S.loginState = "normal"; A.go("/dashboard"); };
  A.loginState = function (s) { S.loginState = s; H.render(); };

  /* ---------- W02 Ganti sandi pertama ---------- */
  P("/change-password", {
    bare: true, wf: "W02", title: "Ganti Kata Sandi Pertama",
    render: R(function (S, H) {
      return '<div class="auth"><div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="wf">W02</span>' + H.sample() + "</div><h1>Buat kata sandi baru</h1>" +
        '<p class="meta" style="margin:4px 0 14px">Kamu masuk menggunakan kata sandi sementara dari Admin. Buat kata sandi baru terlebih dahulu; halaman lain terkunci sampai selesai.</p>' +
        '<label class="f" for="p1">Kata sandi baru</label><input id="p1" type="password" style="width:100%">' +
        '<label class="f" for="p2">Ulangi kata sandi baru</label><input id="p2" type="password" style="width:100%">' +
        '<div id="pe" class="err" role="alert"></div><p class="meta" style="margin:10px 0 14px">Aturan kompleksitas kata sandi mengacu pada SECURITY.md.</p>' +
        '<div class="row"><button class="btn" onclick="A.go(\'/login\')">← Kembali</button><button class="btn primary right" onclick="A.pwSave()">Simpan &amp; Lanjut</button></div></div></div>';
    })
  });
  A.pwSave = function () {
    var a = document.getElementById("p1").value, b = document.getElementById("p2").value, e = document.getElementById("pe");
    if (!a) { e.textContent = "Kata sandi baru tidak boleh kosong."; return; }
    if (a !== b) { e.textContent = "Kedua kata sandi belum sama."; return; }
    A.toast("SIMULASI: sandi tidak disimpan ke mana pun."); S.role = "teacher"; A.go("/dashboard");
  };

  /* ---------- W04 / W05 Dashboard (Tanpa Kartu Angka Dekoratif — Patuh Baseline §5.2 & §22) ---------- */
  P("/dashboard", {
    wf: "W04/W05", title: "Ringkasan",
    empty: ["Belum ada ujian terdaftar.", "Guru atau Admin dapat membuat wadah ujian di modul Wadah Ujian."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      if (ad) {
        return H.head("W04", "Ringkasan Operasional", "Pusat kendali operasional ujian sekolah " + H.sample(), H.btn("Kontrol Akses Kelas", "primary", "A.go('/exams/access')")) +
          '<div class="panel"><div class="row"><div>' + H.B.session() + '</div><button class="btn ghost right" onclick="A.go(\'/settings\')">Ubah di Pengaturan →</button></div>' +
          '<p class="meta" style="margin:8px 0 0">Penguncian operasional mencegah ujian baru dimulai setelah jam batas, tetapi tidak memutus siswa yang sedang mengerjakan. Bukan timer durasi per siswa.</p></div>' +
          "<h2>Perlu Tindakan Operasional (3)</h2>" +
          '<div class="act-list">' + [
            ["clock", "2 pengajuan pengecualian jawaban terlambat menunggu keputusan Admin", "/exceptions", "Tinjau Pengajuan"],
            ["shield", "1 peristiwa keamanan baru tercatat (indikasi perpindahan aplikasi, bukan bukti kecurangan)", "/audit", "Lihat Catatan"],
            ["key", "1 kelas ujian (Kelas 5A · IPA) berada pada status Akses Ditutup sementara", "/exams/access", "Kelola Akses"]
          ].map(function (r) {
            return '<div class="act-row"><span class="act-ic" aria-hidden="true">' + H.icon(r[0]) + '</span><span style="flex:1">' + r[1] + '</span><button class="btn ghost right" onclick="A.go(\'' + r[2] + "')\">" + r[3] + " →</button></div>";
          }).join("") + "</div>" +
          "<h2>Status Ujian per Kelas</h2>" +
          H.table(["Kelas", "Ujian (Mata Pelajaran)", "Akses Kelas", "Sedang Mengerjakan", "Sudah Mengirim", "Aksi"], [
            ["<b>4A</b>", "Ujian Contoh 1 (Matematika)", H.B.access("OPEN"), '<span class="num">9</span>', '<span class="num">18</span>', '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Kelola Akses</button>'],
            ["<b>4B</b>", "Ujian Contoh 1 (Matematika)", H.B.access("NOT_OPEN"), "—", "—", '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Buka Akses…</button>'],
            ["<b>5A</b>", "Ujian Contoh 2 (IPA)", H.B.access("ACCESS_CLOSED"), '<span class="num">2</span>', '<span class="num">27</span>', '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Kelola Akses</button>']
          ]);
      }
      var activeGrants = S.grants.filter(function (g) { return g.st === "ACTIVE"; }).length;
      var unreadCount = S.notifs.filter(function (n) { return !n.read; }).length;
      return H.head("W05", "Ringkasan Guru", "Antrean pemeriksaan jawaban, wadah ujian, dan remedial lintas kelas " + H.sample(), H.btn("+ Buat Soal", "", "A.go('/questions/new')", true) + H.btn("+ Buat Wadah Ujian", "primary", "A.go('/exams/new')", true)) +
        "<h2>Antrean Perlu Diperiksa &amp; Pengecualian</h2>" +
        H.table(["Kelas", "Ujian", "Jawaban Perlu Diperiksa", "Status Jawaban Terlambat", "Aksi"], [
          ["<b>5A</b>", "Ujian Contoh 2 (IPA)", H.B.review("NEEDS_REVIEW", '<span class="num">12</span>') + ' <span class="meta">(esai)</span>', H.B.exc("LATE_NEEDS_EXCEPTION"), '<button class="btn primary" style="height:30px;padding:0 10px;font-size:12px" onclick="A.go(\'/grading\')">Mulai Periksa</button> <button class="btn ghost" onclick="A.go(\'/exceptions\')">Ajukan Pengecualian</button>'],
          ["<b>4A</b>", "Ujian Contoh 1 (Matematika)", H.B.review("NEEDS_REVIEW", '<span class="num">2</span>') + ' <span class="meta">(isian singkat)</span>', '<span class="meta">Tepat waktu</span>', '<button class="btn ghost" onclick="A.go(\'/grading\')">Periksa</button>']
        ]) +
        "<h2>Ringkasan Modul &amp; Pintasan Kerja</h2>" +
        H.table(["Modul Kerja", "Status &amp; Ringkasan Operasional", "Keterangan", "Tindakan Cepat"], [
          ["<b>Wadah Ujian</b>", '<span class="num">4</span> wadah ujian terdaftar', '2 Belum Dibuka · 1 Sedang Dibuka · 1 Selesai', '<button class="btn ghost" onclick="A.go(\'/exams\')">Lihat Wadah Ujian →</button>'],
          ["<b>Bank Soal</b>", '<span class="num">86</span> butir soal tersimpan', "Pilihan Ganda, Benar/Salah, Jawaban Singkat, Esai", '<button class="btn ghost" onclick="A.go(\'/questions\')">Buka Bank Soal →</button>'],
          ["<b>Izin Remedial</b>", '<span class="num">' + activeGrants + "</span> izin berstatus Aktif", "Terikat 1 siswa roster, 1 ujian, 1 percobaan tambahan", '<button class="btn ghost" onclick="A.go(\'/remedial\')">Kelola Remedial →</button>'],
          ["<b>Pusat Notifikasi</b>", '<span class="num">' + unreadCount + "</span> pemberitahuan belum dibaca", "Pengiriman ujian, antrean periksa, &amp; keputusan pengecualian", '<button class="btn ghost" onclick="A.go(\'/notifications\')">Buka Notifikasi →</button>']
        ]) +
        '<p class="meta" style="margin-top:10px">Guru dapat melihat seluruh kelompok kelas (3A–6B) sesuai ketentuan baseline §3.2.</p>';
    })
  });

  /* ---------- W06 Bank Soal ---------- */
  var QS = [
    ["Berapa hasil 12 × 4? (contoh)", "Pilihan Ganda", "Matematika", 2, 2],
    ["Bumi mengelilingi Matahari. (contoh)", "Benar/Salah", "IPA", 1, 1],
    ["Sebutkan ibu kota provinsi tempat sekolah ini. (contoh)", "Jawaban Singkat", "IPS", 2, 0],
    ["Ceritakan pengalamanmu saat liburan. (contoh)", "Esai", "Bahasa Indonesia", 5, 1],
    ["Hasil 100 − 37 adalah… (contoh)", "Pilihan Ganda", "Matematika", 2, 3],
    ["Air mendidih pada suhu 100°C. (contoh)", "Benar/Salah", "IPA", 1, 0]
  ];
  var qf = { type: "Semua", q: "" };
  A.qFilter = function (k, v) { qf[k] = v; H.render(); };
  P("/questions", {
    wf: "W06", title: "Bank Soal",
    empty: ["Bank soal masih kosong.", "Buat soal pertama melalui tombol + Buat Soal (khusus Guru)."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = QS.filter(function (q) { return (qf.type === "Semua" || q[1] === qf.type) && q[0].toLowerCase().indexOf(qf.q.toLowerCase()) >= 0; });
      var types = ["Semua", "Pilihan Ganda", "Benar/Salah", "Jawaban Singkat", "Esai"];
      var body = H.head("W06", "Bank Soal", ad ? "Mode hanya lihat (Admin) " + H.sample() : "Repositori soal lintas mata pelajaran yang dapat dipakai ulang " + H.sample(), ad ? "" : H.btn("+ Buat Soal", "primary", "A.go('/questions/new')", true)) +
        '<div class="filters"><input type="text" placeholder="Cari teks pertanyaan…" aria-label="Cari soal" value="' + H.esc(qf.q) + '" onchange="A.qFilter(\'q\',this.value)" style="min-width:240px"><select aria-label="Filter Tipe Soal" onchange="A.qFilter(\'type\',this.value)">' +
        types.map(function (t) { return "<option" + (t === qf.type ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select></div>";
      if (!rows.length) return body + '<div class="center"><h2>Tidak ada soal yang cocok dengan filter.</h2><p>Coba kata kunci lain atau tampilkan seluruh tipe soal.</p><div style="margin-top:12px"><button class="btn" onclick="A.qFilter(\'type\',\'Semua\');qf_reset()">Hapus Filter</button></div></div>';
      return body + H.table(["Pertanyaan (Cuplikan)", "Tipe Soal", "Mata Pelajaran", "Bobot", "Dipakai di", "Aksi"], rows.map(function (q) {
        return [H.esc(q[0]), q[1], q[2], '<span class="num">' + q[3] + "</span>", '<span class="num">' + q[4] + "</span> ujian", '<button class="btn ghost" onclick="A.go(\'/questions/preview\')">Pratinjau</button>' + (ad ? "" : ' <button class="btn ghost" onclick="A.go(\'/questions/new\')">Edit</button>')];
      })) + '<div class="count">Menampilkan <span class="num">' + rows.length + '</span> dari <span class="num">' + QS.length + "</span> soal (contoh)</div>" +
        H.openNote("OQ-25", "Aturan edit soal yang sudah dipakai ujian dan snapshot versi belum ditetapkan. Hanya penanda “Dipakai di N ujian” yang ditampilkan.");
    })
  });
  window.qf_reset = function () { qf.q = ""; H.render(); };

  /* ---------- W07 Form soal ---------- */
  P("/questions/new", {
    wf: "W07", title: "Buat Soal", roles: ["teacher"], deniedMsg: "Bank soal dikelola oleh Guru. Admin hanya melihat daftar dan pratinjau soal (matriks hak akses D-44).",
    render: R(function (S, H) {
      return H.head("W07", "Buat Soal", "Formulir dan model data yang sama digunakan dari Bank Soal maupun saat menyusun wadah ujian", H.btn("← Kembali ke Bank Soal", "", "A.go('/questions')")) +
        '<div class="panel"><div class="row" style="padding-bottom:12px;border-bottom:1px solid var(--border)"><b style="font-size:13px;color:var(--slate-700)">Tipe Soal:</b>' + [["pg", "Pilihan Ganda"], ["bs", "Benar/Salah"], ["js", "Jawaban Singkat"], ["es", "Esai"]].map(function (t, i) { return '<label style="display:inline-flex;align-items:center;gap:6px;margin-right:10px;font-size:13.5px"><input type="radio" name="qt" value="' + t[0] + '"' + (i === 0 ? " checked" : "") + ' onchange="A.qType(this.value)"> ' + t[1] + "</label>"; }).join("") + "</div>" +
        '<div class="row" style="gap:16px;margin-top:8px"><div><label class="f" style="margin-top:4px">Mata pelajaran</label><select style="min-width:180px"><option>Matematika</option><option>IPA</option><option>IPS</option><option>Bahasa Indonesia</option></select></div><div><label class="f" style="margin-top:4px">Bobot nilai</label><input type="number" value="2" style="width:90px"></div></div>' +
        '<label class="f">Teks Pertanyaan</label><textarea id="qtext" rows="3" placeholder="Tuliskan pertanyaan dengan kalimat yang jelas untuk siswa SD…"></textarea><div class="err" id="qe1"></div>' +
        '<label class="f">Lampiran gambar (opsional)</label><div class="row"><button class="btn" onclick="A.sim(\'unggah gambar tidak berjalan\')" data-online>Pilih berkas…</button><button class="btn ghost" onclick="A.qUpFail()">Simulasi gagal unggah</button><span class="meta">Disimpan di penyimpanan berkas; database hanya menyimpan referensi (D-18).</span></div><div class="err" id="qe3"></div>' +
        '<div id="sec-pg" style="margin-top:14px"><label class="f">Pilihan jawaban (tandai satu kunci jawaban yang benar)</label>' + ["A", "B", "C", "D"].map(function (l) { return '<div class="row" style="margin-bottom:8px"><input type="radio" name="key" aria-label="Kunci ' + l + '"> <b class="mono" style="width:18px">' + l + '</b> <input type="text" placeholder="Teks pilihan ' + l + '…" style="flex:1"></div>'; }).join("") + "</div>" +
        '<div id="sec-bs" style="display:none;margin-top:14px"><label class="f">Kunci Jawaban Benar/Salah</label><div class="row" style="gap:16px"><label><input type="radio" name="bs"> Benar</label><label><input type="radio" name="bs"> Salah</label></div></div>' +
        '<div id="sec-js" style="display:none;margin-top:14px"><label class="f">Jawaban singkat yang diterima</label><div class="row"><input type="text" style="width:60%" placeholder="Ketik jawaban baku…"><button class="btn ghost" onclick="A.sim(\'variasi ditambahkan\')">+ Tambah variasi</button></div>' + H.openNote("OQ-15", "Aturan normalisasi/toleransi variasi pengetikan belum ditetapkan. Jawaban siswa yang tidak pasti cocok akan ditandai Perlu Diperiksa (NEEDS_REVIEW).") + "</div>" +
        '<div id="sec-es" style="display:none;margin-top:14px"><label class="f">Pedoman penilaian esai (opsional, khusus guru)</label><textarea rows="2" placeholder="Pokok jawaban yang diharapkan…"></textarea><p class="meta">Jawaban esai diperiksa manual oleh Guru tanpa penilaian AI (D-16).</p></div>' +
        '<p class="meta" style="margin-top:12px">Kunci jawaban dilindungi di server dan tidak pernah dikirim ke aplikasi Android siswa.</p>' +
        '<div class="row" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn" onclick="A.go(\'/questions\')">Batal</button><button class="btn" onclick="A.go(\'/questions/preview\')">Pratinjau</button><button class="btn primary right" onclick="A.qSave()" data-online>Simpan Soal</button></div></div>';
    })
  });
  var qtype = "pg";
  A.qType = function (v) { qtype = v; ["pg", "bs", "js", "es"].forEach(function (k) { document.getElementById("sec-" + k).style.display = k === v ? "" : "none"; }); };
  A.qUpFail = function () { document.getElementById("qe3").textContent = "Gambar belum terunggah. Periksa koneksi jaringan lalu coba lagi. (simulasi)"; };
  A.qSave = function () {
    var t = document.getElementById("qtext").value.trim(), e = document.getElementById("qe1"); e.textContent = "";
    if (!t) { e.textContent = "Pertanyaan tidak boleh kosong."; return; }
    if (qtype === "pg" && !document.querySelector('input[name="key"]:checked')) { e.textContent = "Soal Pilihan Ganda wajib memiliki satu kunci jawaban."; return; }
    A.toast("SIMULASI: soal tidak disimpan ke database."); A.go("/questions");
  };

  /* ---------- W08 Pratinjau ---------- */
  P("/questions/preview", {
    wf: "W08", title: "Pratinjau Soal",
    render: R(function (S, H) {
      return H.head("W08", "Pratinjau Soal", "Simulasi keterbacaan soal seperti yang tampil pada perangkat siswa " + H.sample(), H.btn("← Kembali ke Bank Soal", "", "A.go('/questions')")) +
        '<div class="grid2"><div class="panel"><h2>Tampilan Layar Siswa (Tanpa Timer Durasi)</h2><div style="font-size:16px;line-height:26px;font-weight:500;margin:10px 0 14px;color:var(--slate-900)">Berapa hasil 12 × 4? <span class="meta">(contoh)</span></div>' +
        ["A. 36", "B. 48", "C. 52", "D. 44"].map(function (o) { return '<div class="q">' + o + "</div>"; }).join("") + '</div>' +
        '<div class="panel"><h2>Kunci &amp; Metadata (Khusus Staf)</h2><dl class="kv"><dt>Tipe Soal</dt><dd>Pilihan Ganda</dd><dt>Kunci Jawaban</dt><dd><b class="mono">B (48)</b></dd><dt>Bobot Nilai</dt><dd class="num">2</dd><dt>Digunakan pada</dt><dd><span class="num">2</span> wadah ujian</dd></dl><p class="meta" style="margin-top:14px">Panel kunci jawaban ini hanya terlihat oleh Guru dan Admin yang berwenang.</p></div></div>';
    })
  });

  /* ---------- W09 Daftar wadah ujian ---------- */
  P("/exams", {
    wf: "W09", title: "Wadah Ujian",
    empty: ["Belum ada wadah ujian.", "Guru atau Admin dapat membuat wadah ujian baru. Menyimpan wadah tidak otomatis membuka akses siswa."],
    render: R(function (S, H) {
      var A2 = H.B.access;
      return H.head("W09", "Wadah Ujian", "Konfigurasi metadata ujian dan ringkasan status akses per kelas " + H.sample(), H.btn("+ Buat Wadah Ujian", "primary", "A.go('/exams/new')", true)) +
        H.table(["Judul Ujian", "Mata Pelajaran", "Kelas Target", "Jumlah Soal", "Status Akses per Kelas (ExamClassAccess)", "Aksi"], [
          ["<b>Ujian Contoh 1</b>", "Matematika", "4A, 4B", '<span class="num">20</span>', '<div class="row" style="gap:6px"><span class="mono" style="font-size:12px">4A</span>' + A2(S.access["4A"]) + '<span class="mono" style="font-size:12px;margin-left:4px">4B</span>' + A2(S.access["4B"]) + "</div>", '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Detail &amp; Akses →</button>'],
          ["<b>Ujian Contoh 2</b>", "IPA", "5A, 5B", '<span class="num">15</span>', '<div class="row" style="gap:6px"><span class="mono" style="font-size:12px">5A</span>' + A2(S.access["5A"]) + '<span class="mono" style="font-size:12px;margin-left:4px">5B</span>' + A2(S.access["5B"]) + "</div>", '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Detail &amp; Akses →</button>'],
          ["<b>Ujian Contoh 3</b>", "Matematika", "3A", '<span class="num">10</span>', '<div class="row" style="gap:6px"><span class="mono" style="font-size:12px">3A</span>' + A2(S.access["3A"]) + "</div>", '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Detail &amp; Akses →</button>']
        ]) + '<div class="count">Menampilkan <span class="num">3</span> dari <span class="num">3</span> wadah ujian (contoh)</div>';
    })
  });

  /* ---------- W10 Form wadah ujian ---------- */
  var exOpened = false;
  A.exOpened = function (v) { exOpened = v; H.render(); };
  P("/exams/new", {
    wf: "W10", title: "Buat Wadah Ujian",
    render: R(function (S, H) {
      var cls = ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"];
      return H.head("W10", "Buat Wadah Ujian", "Dapat dibuat oleh Guru maupun Admin (status awal seluruh kelas target: Belum Dibuka / NOT_OPEN)", H.btn("← Kembali", "", "A.go('/exams')")) +
        '<div class="panel"><div class="grid2"><div><label class="f" style="margin-top:0">Judul Ujian</label><input id="et" type="text" placeholder="Mis. Evaluasi Tengah Semester Matematika…" style="width:100%"><div class="err" id="ee"></div></div>' +
        '<div><label class="f" style="margin-top:0">Mata Pelajaran</label><select style="width:100%"><option>Matematika</option><option>IPA</option><option>IPS</option><option>Bahasa Indonesia</option></select></div></div>' +
        '<label class="f">Kelompok Kelas Target (3A–6B)</label><div class="row" style="gap:12px">' + cls.map(function (c) { return '<label style="display:inline-flex;align-items:center;gap:5px;font-weight:500"><input type="checkbox" class="ecls" value="' + c + '"> ' + c + "</label>"; }).join("") + "</div>" +
        '<h2>Susunan Soal Ujian</h2><div class="row"><button class="btn" onclick="A.exQ(\'Soal dari Bank Soal (contoh)\')">+ Ambil dari Bank Soal</button><button class="btn" onclick="A.exQ(\'Soal baru (contoh)\')">+ Buat Soal Baru (W07)</button></div><ol id="exq" style="margin:10px 0;padding-left:20px;line-height:24px"></ol>' +
        H.info("info", "<b>Pemisahan Wadah Ujian &amp; Pembukaan Akses (D-40):</b> Menyimpan wadah ujian <b>tidak membuka akses siswa</b>. Status awal setiap kelas target adalah <b>Belum Dibuka</b> (<code>NOT_OPEN</code>). Hanya Admin yang berwenang membuka akses operasional.") +
        (exOpened ? H.openNote("OQ-12", "Ujian ini sudah pernah dibuka. Batas perubahan susunan soal setelah ujian berjalan belum ditetapkan; kontrol edit mengikuti keputusan nanti.") : "") +
        '<div class="row" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border)"><label class="meta" style="display:inline-flex;align-items:center;gap:6px"><input type="checkbox" ' + (exOpened ? "checked" : "") + ' onchange="A.exOpened(this.checked)"> Demo: tampilkan banner ketika ujian sudah dibuka (OQ-12)</label><button class="btn right" onclick="A.go(\'/exams\')">Batal</button><button class="btn primary" onclick="A.exSave()" data-online>Simpan Wadah Ujian</button></div></div>';
    })
  });
  A.exQ = function (t) { var o = document.getElementById("exq"), li = document.createElement("li"); li.textContent = t; o.appendChild(li); };
  A.exSave = function () {
    var t = document.getElementById("et").value.trim(), n = document.querySelectorAll(".ecls:checked").length, q = document.querySelectorAll("#exq li").length, e = document.getElementById("ee");
    if (!t || !n || !q) { e.textContent = "Isi judul ujian, pilih minimal satu kelas target, dan tambahkan minimal satu soal."; return; }
    A.toast("SIMULASI: wadah ujian tersimpan dengan status awal kelas Belum Dibuka."); A.go("/exams");
  };

  /* ---------- W11 Kontrol akses ---------- */
  var ATT = { "3A": "—", "4A": "9 / 18", "4B": "—", "5A": "2 / 27", "5B": "0 / 29" };
  P("/exams/access", {
    wf: "W11", title: "Detail & Kontrol Akses Ujian",
    empty: ["Belum ada ujian untuk dikontrol.", "Buat wadah ujian terlebih dahulu di menu Wadah Ujian."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = Object.keys(S.access).map(function (c) {
        var st = S.access[c], a = "";
        if (!ad) a = '<span class="meta" style="display:inline-flex;align-items:center;gap:5px">' + H.icon("key") + " Hanya Admin yang dapat mengubah akses</span>";
        else if (st === "NOT_OPEN") a = H.btn("Buka Akses", "primary", "A.acc('" + c + "','open')", true);
        else if (st === "OPEN") a = H.btn("Tutup Sementara", "warn", "A.acc('" + c + "','close')", true) + " " + H.btn("Selesaikan…", "ghost", "A.acc('" + c + "','finish')", true);
        else if (st === "ACCESS_CLOSED") a = H.btn("Buka Kembali", "", "A.acc('" + c + "','reopen')", true) + " " + H.btn("Selesaikan…", "ghost", "A.acc('" + c + "','finish')", true);
        else a = H.btn("Riwayat", "ghost", "A.accHist()") + " " + H.btn("Tindakan Khusus…", "ghost", "A.acc('" + c + "','special')", true);
        return ["<b>" + c + "</b>", H.B.access(st), '<span class="num">' + ATT[c] + "</span>", a];
      });
      return H.head("W11", "Detail & Kontrol Akses Ujian", "Ujian Contoh 1 · Matematika · 20 soal " + H.sample(), H.btn("Pratinjau Soal", "", "A.go('/questions/preview')") + H.btn("Pemantauan Pengerjaan →", "", "A.go('/monitoring')")) +
        '<div class="panel row"><b>Sesi operasional global:</b> ' + H.B.session() + '<span class="meta">Dievaluasi terpisah bersama status akses kelas, izin remedial, dan riwayat percobaan (D-46).</span></div>' +
        (ad ? "" : H.info("neutral", "Kamu masuk sebagai <b>Guru</b>: status akses tiap kelas ditampilkan dalam mode hanya-baca (D-40).")) +
        "<h2>Kontrol Akses per Kelompok Kelas (ExamClassAccess)</h2>" + H.table(["Kelas", "Status Akses Kelas", "Percobaan (Sedang Mengerjakan / Terkirim)", "Tindakan Operasional" + (ad ? " (Admin)" : "")], rows) +
        '<h2>Riwayat Perubahan Akses</h2><div id="hist">' + histHtml(S, H) + "</div>";
    })
  });
  function histHtml(S, H) {
    if (!S.accessHistory.length) return '<div class="panel"><p class="meta" style="margin:0">Belum ada perubahan status akses pada sesi simulasi ini.</p></div>';
    return H.table(["Waktu", "Aktor", "Tindakan", "Alasan Audit"], S.accessHistory.map(function (x) { return [x[0], x[1], x[2], x[3] || "—"]; }));
  }
  A.accHist = function () { A.modal("Riwayat Perubahan Akses", histHtml(S, h())); };
  var TXT = {
    open: ["Buka Akses Kelas (Belum Dibuka → Sedang Dibuka)", "Buka akses Kelas <b>{c}</b> untuk ujian ini? Siswa tetap dievaluasi terhadap jam penguncian operasional (<b>{lock}</b>, contoh).", "Buka Akses", "primary"],
    close: ["Tutup Sementara (Sedang Dibuka → Akses Ditutup)", "Siswa baru tidak dapat memulai ujian. Siswa yang sedang mengerjakan: jawaban lokal tetap aman dan jawaban yang tiba dicatat terlambat.", "Tutup Sementara", "warn"],
    reopen: ["Buka Kembali Akses (Akses Ditutup → Sedang Dibuka)", "Buka kembali akses ujian untuk Kelas <b>{c}</b>?", "Buka Kembali", "primary"],
    finish: ["Selesaikan Ujian Secara Permanen", "Tindakan ini mengubah status kelas menjadi <b>Selesai</b> (<code>COMPLETED</code>). Jawaban yang tiba setelahnya tetap disimpan dan dicatat untuk ditinjau lewat pengecualian.", "Selesaikan Permanen", "danger"],
    special: ["Tindakan Khusus pada Ujian Selesai (COMPLETED)", 'Khusus Admin (OQ-09 / D-34). Wajib menyertakan alasan yang akan dicatat secara permanen di Audit Log.<label class="f">Alasan tindakan khusus (wajib)</label><textarea id="why" rows="3" placeholder="Tuliskan alasan operasional…"></textarea><div class="err" id="whye"></div>', "Konfirmasi & Catat Audit", "danger"]
  };
  A.acc = function (c, act) {
    var t = TXT[act];
    A.modal(t[0], "<p style='margin:0'>" + t[1].replace("{c}", c).replace("{lock}", h().lockLabel()) + "</p>", '<button class="btn" onclick="A.close()">Batal</button><button class="btn ' + t[3] + '" onclick="A.accDo(\'' + c + "','" + act + "')\">" + t[2] + "</button>");
  };
  A.accDo = function (c, act) {
    var why = "";
    if (act === "special") { var w = document.getElementById("why"); why = w.value.trim(); if (!why) { document.getElementById("whye").textContent = "Alasan wajib diisi untuk tindakan khusus."; return; } }
    var nx = { open: "OPEN", close: "ACCESS_CLOSED", reopen: "OPEN", finish: "COMPLETED" }[act];
    if (nx) S.access[c] = nx;
    S.accessHistory.unshift(["Baru saja (simulasi)", "Admin Contoh", "Kelas " + c + ": " + act, why]);
    A.close(); A.toast("SIMULASI: " + (act === "special" ? "tindakan khusus dicatat ke riwayat; status tidak diubah oleh prototipe" : "status akses berubah di memori")); h().render();
  };

  /* ---------- W12 Pemantauan ---------- */
  var mf = "Semua";
  A.monF = function (v) { mf = v; H.render(); };
  P("/monitoring", {
    wf: "W12", title: "Pemantauan Pengerjaan Ujian",
    empty: ["Belum ada siswa yang memulai ujian ini.", "Pemantauan hanya menampilkan status percobaan ujian (ExamAttempt), bukan fitur absensi kehadiran sekolah."],
    render: R(function (S, H) {
      var rows = [
        ["Siswa Contoh A", "IN_PROGRESS", "12 / 20", '<span class="badge tone-caution">' + H.icon("shield") + " 1 indikasi pindah aplikasi (bukan bukti)</span>", ""],
        ["Siswa Contoh B", "SUBMITTED", "20 / 20", "", "late"],
        ["Siswa Contoh C", "NONE", "—", "", ""],
        ["Siswa Contoh D", "SUBMITTED", "20 / 20", "", ""],
        ["Siswa Contoh E", "NONE", "—", "", ""]
      ].filter(function (r) { return mf === "Semua" || r[1] === mf; });
      var chips = [["Semua", "Semua Status (5)"], ["NONE", "Belum Mulai (2)"], ["IN_PROGRESS", "Sedang Mengerjakan (1)"], ["SUBMITTED", "Sudah Dikirim (2)"]];
      return H.head("W12", "Pemantauan Pengerjaan Ujian", "Memantau progres ExamAttempt siswa per kelas (bukan absensi kehadiran sekolah, D-44) " + H.sample(), H.btn("Segarkan Data", "", "A.sim('data pemantauan dimuat ulang')", true)) +
        '<div class="panel row"><b>Kelas 4A</b> · Ujian Contoh 1 (Matematika) · Status Akses Kelas: ' + H.B.access(S.access["4A"]) + '<span class="meta right">Belum Mulai: <b class="num">2</b> · Sedang Mengerjakan: <b class="num">1</b> · Sudah Dikirim: <b class="num">2</b></span></div>' +
        '<div class="chips">' + chips.map(function (c) { return '<button class="' + (mf === c[0] ? "on" : "") + '" onclick="A.monF(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") + "</div>" +
        (rows.length ? H.table(["Siswa (Roster Kelas 4A)", "Status Percobaan (ExamAttempt)", "Soal Terjawab (Diterima Server)", "Catatan &amp; Indikasi"], rows.map(function (r) { return [r[0], H.B.attempt(r[1]), '<span class="num">' + r[2] + "</span>", (r[4] ? H.B.exc("LATE_NEEDS_EXCEPTION") + " " : "") + (r[3] || '<span class="meta">—</span>')]; })) : '<div class="center"><h2>Tidak ada siswa pada filter status ini.</h2></div>') +
        H.openNote("OQ-17", "Mekanisme teknis deteksi perpindahan aplikasi di Android belum ditetapkan. Peringatan dicatat sebagai indikasi (SecurityEvent), bukan bukti pasti kecurangan.");
    })
  });
})();
