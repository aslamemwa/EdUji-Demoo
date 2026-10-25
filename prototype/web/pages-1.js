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
  A.login = function (role) { S.role = role; S.loginState = "normal"; S.collapsed = true; if (A.resetAcc) A.resetAcc(); A.go("/dashboard"); };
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
    A.toast("SIMULASI: sandi tidak disimpan ke mana pun."); S.role = "teacher"; if (A.resetAcc) A.resetAcc(); A.go("/dashboard");
  };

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
    wf: "W06", title: "Bank Soal", roles: ["teacher"], deniedMsg: "Bank soal adalah bahan kerja Guru. Akun Admin tidak membuat atau mengedit soal.",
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
    wf: "W07", title: "Buat Soal", roles: ["teacher"], deniedMsg: "Soal dibuat dan diedit oleh akun Guru. Akun Admin fokus pada pengaturan, kontrol akses, dan pemantauan.",
    render: R(function (S, H) {
      return H.head("W07", "Buat Soal", "Formulir dan model data yang sama digunakan dari Bank Soal", H.btn("← Kembali ke Bank Soal", "", "A.go('/questions')")) +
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
    wf: "W08", title: "Pratinjau Soal", roles: ["teacher"], deniedMsg: "Pratinjau soal tersedia di akun Guru.",
    render: R(function (S, H) {
      return H.head("W08", "Pratinjau Soal", "Simulasi keterbacaan soal seperti yang tampil pada perangkat siswa " + H.sample(), H.btn("← Kembali ke Bank Soal", "", "A.go('/questions')")) +
        '<div class="grid2"><div class="panel"><h2>Tampilan Layar Siswa (Tanpa Timer Durasi)</h2><div style="font-size:16px;line-height:26px;font-weight:500;margin:10px 0 14px;color:var(--slate-900)">Berapa hasil 12 × 4? <span class="meta">(contoh)</span></div>' +
        ["A. 36", "B. 48", "C. 52", "D. 44"].map(function (o) { return '<div class="q">' + o + "</div>"; }).join("") + '</div>' +
        '<div class="panel"><h2>Kunci &amp; Metadata (Khusus Staf)</h2><dl class="kv"><dt>Tipe Soal</dt><dd>Pilihan Ganda</dd><dt>Kunci Jawaban</dt><dd><b class="mono">B (48)</b></dd><dt>Bobot Nilai</dt><dd class="num">2</dd><dt>Digunakan pada</dt><dd><span class="num">2</span> ujian</dd></dl><p class="meta" style="margin-top:14px">Panel kunci jawaban ini hanya terlihat oleh Guru dan Admin yang berwenang.</p></div></div>';
    })
  });

})();
