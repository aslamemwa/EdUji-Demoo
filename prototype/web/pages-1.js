/* Halaman W01–W12 (prototipe; semua data adalah DATA CONTOH) */
(function () {
  var P = WebApp.page, S = S_get();
  var H;
  function h() { return H || (H = window.__H); }
  window.__H = null;

  /* Ambil helper dari render pertama (core meneruskan H sebagai argumen kedua). */
  function R(fn) { return function (s, hh) { H = hh; window.__H = hh; return fn(s, hh); }; }

  /* ---------- W01 Login ---------- */
  P("/login", {
    bare: true, wf: "W01", title: "Login",
    render: R(function (S, H) {
      var st = S.loginState, off = st === "offline";
      var msg = "";
      if (st === "error") msg = '<div class="err" role="alert">Email atau kata sandi tidak cocok.</div>';
      if (st === "nonaktif") msg = '<div class="note tone-critical" role="alert">Akunmu dinonaktifkan. Hubungi Admin sekolah.</div>';
      if (off) msg = '<div class="note tone-caution" role="alert">Tidak ada koneksi. Masuk butuh koneksi ke server.</div>';
      var chips = [["normal", "Normal"], ["loading", "Loading"], ["error", "Kredensial salah"], ["nonaktif", "Akun nonaktif"], ["offline", "Offline"]];
      return '<div class="auth"><div class="card"><div class="meta" style="margin-bottom:8px"><span class="wf">W01</span>' + H.sample() + '</div>' +
        '<div style="font-weight:700">' + H.esc(S.appName) + "</div><h1>" + H.esc(S.schoolName) + '</h1><p class="meta">Masuk untuk Admin dan Guru</p>' + msg +
        '<label class="f" for="em">Email / Nama pengguna</label><input id="em" type="text" style="width:100%" value="pengguna.contoh@example.test">' +
        '<label class="f" for="pw">Kata sandi</label><input id="pw" type="password" style="width:100%" value="contoh-bukan-sandi-asli">' +
        '<label style="display:block;margin:10px 0"><input type="checkbox" checked> Tetap masuk di perangkat ini</label>' +
        '<button class="btn primary" style="width:100%" ' + (st === "loading" || off ? "disabled" : "") + ' onclick="A.login(\'admin\')">' + (st === "loading" ? "Memeriksa…" : "Masuk sebagai Admin (simulasi)") + "</button>" +
        '<button class="btn" style="width:100%;margin-top:8px" ' + (st === "loading" || off ? "disabled" : "") + ' onclick="A.login(\'teacher\')">Masuk sebagai Guru (simulasi)</button>' +
        '<button class="btn ghost" style="margin-top:8px" onclick="A.go(\'/change-password\')">Simulasi: login pertama dengan sandi sementara</button>' +
        '<p class="meta">Lupa kata sandi? Hubungi Admin sekolah. Tidak ada reset mandiri (rekomendasi, OQ-07).</p>' +
        '<div class="chips" aria-label="Kontrol demo state login"><span class="meta">Demo state:</span>' + chips.map(function (c) { return '<button class="' + (st === c[0] ? "on" : "") + '" onclick="A.loginState(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") + "</div>" +
        '<p class="meta">Tombol di atas hanya simulasi; tidak ada autentikasi nyata. Angka timeout sesi belum ditetapkan (OQ-07).</p></div></div>';
    })
  });
  A.login = function (role) { S.role = role; S.loginState = "normal"; A.go("/dashboard"); };
  A.loginState = function (s) { S.loginState = s; H.render(); };

  /* ---------- W02 Ganti sandi pertama ---------- */
  P("/change-password", {
    bare: true, wf: "W02", title: "Ganti Kata Sandi Pertama",
    render: R(function (S, H) {
      return '<div class="auth"><div class="card"><div class="meta"><span class="wf">W02</span>' + H.sample() + "</div><h1>Buat kata sandi baru</h1>" +
        '<p>Kamu masuk dengan kata sandi sementara. Buat kata sandi baru dulu. Halaman lain terkunci sampai selesai.</p>' +
        '<label class="f">Sandi baru</label><input id="p1" type="password" style="width:100%"><label class="f">Ulangi sandi baru</label><input id="p2" type="password" style="width:100%">' +
        '<div id="pe" class="err" role="alert"></div><p class="meta">Aturan sandi akan ditetapkan di SECURITY.md (belum final).</p>' +
        '<button class="btn primary" style="width:100%" onclick="A.pwSave()">Simpan & Lanjut</button></div></div>';
    })
  });
  A.pwSave = function () {
    var a = document.getElementById("p1").value, b = document.getElementById("p2").value, e = document.getElementById("pe");
    if (!a) { e.textContent = "Sandi baru tidak boleh kosong."; return; }
    if (a !== b) { e.textContent = "Kedua sandi belum sama."; return; }
    A.toast("SIMULASI: sandi tidak disimpan ke mana pun."); S.role = "teacher"; A.go("/dashboard");
  };

  /* ---------- W04 / W05 Dashboard ---------- */
  P("/dashboard", {
    wf: "W04/W05", title: "Ringkasan",
    empty: ["Belum ada ujian.", "Guru atau Admin dapat membuat wadah ujian di Wadah Ujian."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      if (ad) {
        return H.head("W04", "Ringkasan Operasional", "Data contoh " + H.sample()) +
          '<div class="panel"><div class="row"><div>' + H.B.session() + '</div><button class="btn right" onclick="A.go(\'/settings\')">Ubah di Pengaturan →</button></div>' +
          '<p class="meta" style="margin:8px 0 0">Penguncian mencegah ujian baru dimulai. Tidak memutus yang sedang mengerjakan. Bukan timer durasi per siswa.</p></div>' +
          "<h2>Perlu tindakan (3)</h2>" +
          '<div class="panel" style="padding:0">' + [
            ["2 pengajuan pengecualian jawaban terlambat menunggu keputusanmu", "/exceptions", "Tinjau"],
            ["1 peristiwa keamanan baru (indikasi, bukan bukti kecurangan)", "/audit", "Lihat"],
            ["1 ujian kelas 5A berstatus Akses Ditutup", "/exams/access", "Buka"]
          ].map(function (r) { return '<div class="row" style="padding:10px 16px;border-bottom:1px solid var(--border)">▸ ' + r[0] + '<button class="btn ghost right" onclick="A.go(\'' + r[1] + "')\">" + r[2] + "</button></div>"; }).join("") + "</div>" +
          "<h2>Ujian per kelas</h2>" +
          H.table(["Kelas", "Ujian (Mapel)", "Akses", "Sedang kerja", "Sudah kirim", "Aksi"], [
            ["4A", "Ujian Contoh 1 (Matematika)", H.B.access("OPEN"), '<span class="num">9</span>', '<span class="num">18</span>', '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Kelola</button>'],
            ["4B", "Ujian Contoh 1 (Matematika)", H.B.access("NOT_OPEN"), "—", "—", '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Buka…</button>'],
            ["5A", "Ujian Contoh 2 (IPA)", H.B.access("ACCESS_CLOSED"), '<span class="num">2</span>', '<span class="num">27</span>', '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Kelola</button>']
          ]);
      }
      return H.head("W05", "Ringkasan", "Data contoh " + H.sample()) +
        "<h2>Perlu diperiksa</h2>" +
        H.table(["Kelas", "Ujian", "Perlu Diperiksa", "Terlambat", "Aksi"], [
          ["5A", "Ujian Contoh 2", H.B.review("NEEDS_REVIEW", '<span class="num">12</span>') + " (esai)", H.B.exc("LATE_NEEDS_EXCEPTION"), '<button class="btn ghost" onclick="A.go(\'/grading\')">Periksa</button>']
        ]) +
        '<div class="grid2" style="margin-top:16px"><div class="panel"><h2>Wadah ujian milikku</h2><p class="num">4</p><p class="meta">2 Belum Dibuka · 1 Sedang Dibuka · 1 Selesai</p><button class="btn" onclick="A.go(\'/exams\')">Lihat Wadah Ujian</button></div>' +
        '<div class="panel"><h2>Bank soal</h2><p class="num">86 soal</p><button class="btn primary" onclick="A.go(\'/questions/new\')">+ Buat Soal</button></div>' +
        '<div class="panel"><h2>Remedial aktif</h2><p class="num">' + S.grants.filter(function (g) { return g.st === "ACTIVE"; }).length + ' izin Aktif</p><button class="btn" onclick="A.go(\'/remedial\')">Kelola</button></div>' +
        '<div class="panel"><h2>Notifikasi belum dibaca</h2><p class="num">' + S.notifs.filter(function (n) { return !n.read; }).length + '</p><button class="btn" onclick="A.go(\'/notifications\')">Buka</button></div></div>' +
        '<p class="meta">Guru melihat semua kelas (baseline §3.2).</p>';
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
    empty: ["Bank soal masih kosong.", "Buat soal pertama dari tombol + Buat Soal (khusus Guru)."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = QS.filter(function (q) { return (qf.type === "Semua" || q[1] === qf.type) && q[0].toLowerCase().indexOf(qf.q.toLowerCase()) >= 0; });
      var types = ["Semua", "Pilihan Ganda", "Benar/Salah", "Jawaban Singkat", "Esai"];
      var body = H.head("W06", "Bank Soal", ad ? "Hanya lihat (Admin) " + H.sample() : "Data contoh " + H.sample(), ad ? "" : H.btn("+ Buat Soal", "primary", "A.go('/questions/new')", true)) +
        '<div class="filters"><input type="text" placeholder="Cari soal…" aria-label="Cari soal" value="' + H.esc(qf.q) + '" onchange="A.qFilter(\'q\',this.value)"><select aria-label="Tipe" onchange="A.qFilter(\'type\',this.value)">' +
        types.map(function (t) { return "<option" + (t === qf.type ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select></div>";
      if (!rows.length) return body + '<div class="center"><h2>Tidak ada soal yang cocok dengan filter.</h2><button class="btn" onclick="A.qFilter(\'type\',\'Semua\');qf_reset()">Hapus Filter</button></div>';
      return body + H.table(["Soal (cuplikan)", "Tipe", "Mapel", "Bobot", "Dipakai di", "Aksi"], rows.map(function (q) {
        return [H.esc(q[0]), q[1], q[2], '<span class="num">' + q[3] + "</span>", q[4] + " ujian", '<button class="btn ghost" onclick="A.go(\'/questions/preview\')">Pratinjau</button>' + (ad ? "" : ' <button class="btn ghost" onclick="A.go(\'/questions/new\')">Edit</button>')];
      })) + '<div class="count">Menampilkan ' + rows.length + " dari " + QS.length + " (contoh)</div>" +
        H.openNote("OQ-25", "Aturan edit soal yang sudah dipakai ujian dan snapshot versi belum ditetapkan. Hanya penanda “Dipakai di N ujian” yang ditampilkan.");
    })
  });
  window.qf_reset = function () { qf.q = ""; H.render(); };

  /* ---------- W07 Form soal ---------- */
  P("/questions/new", {
    wf: "W07", title: "Buat Soal", roles: ["teacher"], deniedMsg: "Bank soal dikelola Guru. Admin hanya melihat (matriks hak akses D-44).",
    render: R(function (S, H) {
      return H.head("W07", "Buat Soal", "Formulir yang sama dipakai dari Bank Soal dan wadah ujian") +
        '<div class="panel"><div class="row"><b>Tipe:</b>' + [["pg", "Pilihan Ganda"], ["bs", "Benar/Salah"], ["js", "Jawaban Singkat"], ["es", "Esai"]].map(function (t, i) { return '<label><input type="radio" name="qt" value="' + t[0] + '"' + (i === 0 ? " checked" : "") + ' onchange="A.qType(this.value)"> ' + t[1] + "</label>"; }).join("") + "</div>" +
        '<label class="f">Mata pelajaran</label><select><option>Matematika</option><option>IPA</option><option>IPS</option></select> <label class="f" style="display:inline">Bobot</label> <input type="number" value="2" style="width:70px">' +
        '<label class="f">Pertanyaan</label><textarea id="qtext" rows="3"></textarea><div class="err" id="qe1"></div>' +
        '<label class="f">Lampiran gambar (opsional)</label><button class="btn" onclick="A.sim(\'unggah gambar tidak berjalan\')" data-online>Pilih berkas…</button> <button class="btn ghost" onclick="A.qUpFail()">Simulasi gagal unggah</button><div class="err" id="qe3"></div>' +
        '<div id="sec-pg"><label class="f">Pilihan jawaban (pilih satu kunci)</label>' + ["A", "B", "C", "D"].map(function (l) { return '<div class="row" style="margin-bottom:6px"><input type="radio" name="key" aria-label="Kunci ' + l + '"> <b>' + l + '</b> <input type="text" style="flex:1"></div>'; }).join("") + "</div>" +
        '<div id="sec-bs" style="display:none"><label class="f">Jawaban benar</label><label><input type="radio" name="bs"> Benar</label> <label><input type="radio" name="bs"> Salah</label></div>' +
        '<div id="sec-js" style="display:none"><label class="f">Jawaban yang diterima</label><input type="text" style="width:60%"> <button class="btn ghost" onclick="A.sim(\'variasi ditambahkan\')">+ Tambah variasi</button>' + H.openNote("OQ-15", "Aturan normalisasi/toleransi jawaban singkat belum ditetapkan. Soal yang tidak pasti ditandai Perlu Diperiksa.") + "</div>" +
        '<div id="sec-es" style="display:none"><label class="f">Pedoman penilaian (opsional)</label><textarea rows="2"></textarea><p class="meta">Esai diperiksa guru. Tanpa penilaian AI.</p></div>' +
        '<p class="meta">Kunci jawaban hanya tampil untuk staf berwenang dan tidak pernah dikirim ke aplikasi siswa.</p>' +
        '<div class="row" style="margin-top:12px"><button class="btn" onclick="A.go(\'/questions\')">Batal</button><button class="btn" onclick="A.go(\'/questions/preview\')">Pratinjau</button><button class="btn primary right" onclick="A.qSave()" data-online>Simpan Soal</button></div></div>';
    })
  });
  var qtype = "pg";
  A.qType = function (v) { qtype = v; ["pg", "bs", "js", "es"].forEach(function (k) { document.getElementById("sec-" + k).style.display = k === v ? "" : "none"; }); };
  A.qUpFail = function () { document.getElementById("qe3").textContent = "Gambar belum terunggah. Cek koneksi lalu coba lagi. (simulasi)"; };
  A.qSave = function () {
    var t = document.getElementById("qtext").value.trim(), e = document.getElementById("qe1"); e.textContent = "";
    if (!t) { e.textContent = "Pertanyaan tidak boleh kosong."; return; }
    if (qtype === "pg" && !document.querySelector('input[name="key"]:checked')) { e.textContent = "PG harus punya satu kunci jawaban."; return; }
    A.toast("SIMULASI: soal tidak disimpan ke database."); A.go("/questions");
  };

  /* ---------- W08 Pratinjau ---------- */
  P("/questions/preview", {
    wf: "W08", title: "Pratinjau Soal",
    render: R(function (S, H) {
      return H.head("W08", "Pratinjau Soal", "Tampilan seperti dilihat siswa " + H.sample(), H.btn("← Kembali", "", "A.go('/questions')")) +
        '<div class="grid2"><div class="panel"><p class="meta">Tampilan siswa (tanpa timer)</p><div style="font-size:16px;line-height:26px;margin-bottom:12px">Berapa hasil 12 × 4? <span class="meta">(contoh)</span></div>' +
        ["A. 36", "B. 48", "C. 52", "D. 44"].map(function (o) { return '<div class="q">' + o + "</div>"; }).join("") + '</div>' +
        '<div class="panel"><h2>Kunci & bobot (khusus staf)</h2><dl class="kv"><dt>Tipe</dt><dd>Pilihan Ganda</dd><dt>Kunci</dt><dd>B</dd><dt>Bobot</dt><dd class="num">2</dd><dt>Dipakai di</dt><dd>2 ujian</dd></dl></div></div>';
    })
  });

  /* ---------- W09 Daftar wadah ujian ---------- */
  P("/exams", {
    wf: "W09", title: "Wadah Ujian",
    empty: ["Belum ada wadah ujian.", "Guru atau Admin dapat membuat wadah ujian. Membuat wadah tidak membuka akses siswa."],
    render: R(function (S, H) {
      var A2 = H.B.access;
      return H.head("W09", "Wadah Ujian", "Data contoh " + H.sample(), H.btn("+ Buat Wadah Ujian", "primary", "A.go('/exams/new')", true)) +
        H.table(["Judul", "Mapel", "Kelas target", "Soal", "Akses per kelas (ringkas)", "Aksi"], [
          ["Ujian Contoh 1", "Matematika", "4A, 4B", '<span class="num">20</span>', "4A " + A2(S.access["4A"]) + " 4B " + A2(S.access["4B"]), '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Detail</button>'],
          ["Ujian Contoh 2", "IPA", "5A, 5B", '<span class="num">15</span>', "5A " + A2(S.access["5A"]) + " 5B " + A2(S.access["5B"]), '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Detail</button>'],
          ["Ujian Contoh 3", "Matematika", "3A", '<span class="num">10</span>', "3A " + A2(S.access["3A"]), '<button class="btn ghost" onclick="A.go(\'/exams/access\')">Detail</button>']
        ]) + '<div class="count">Menampilkan 3 dari 3 (contoh)</div>';
    })
  });

  /* ---------- W10 Form wadah ujian ---------- */
  var exOpened = false;
  A.exOpened = function (v) { exOpened = v; H.render(); };
  P("/exams/new", {
    wf: "W10", title: "Buat Wadah Ujian",
    render: R(function (S, H) {
      var cls = ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"];
      return H.head("W10", "Buat Wadah Ujian", "Guru atau Admin") +
        '<div class="panel"><label class="f">Judul</label><input id="et" type="text" style="width:60%"><div class="err" id="ee"></div>' +
        '<label class="f">Mata pelajaran</label><select><option>Matematika</option><option>IPA</option></select>' +
        '<label class="f">Kelas target</label><div class="row">' + cls.map(function (c) { return '<label><input type="checkbox" class="ecls" value="' + c + '"> ' + c + "</label>"; }).join("") + "</div>" +
        '<h2>Susunan soal</h2><div class="row"><button class="btn" onclick="A.exQ(\'Soal dari Bank Soal (contoh)\')">+ Ambil dari Bank Soal</button><button class="btn" onclick="A.exQ(\'Soal baru (contoh)\')">+ Buat Soal Baru</button></div><ol id="exq"></ol>' +
        H.info("info", "ⓘ <b>Menyimpan wadah ujian TIDAK membuka akses siswa.</b> Status awal tiap kelas: ○ Belum Dibuka. Hanya Admin yang membuka akses.") +
        (exOpened ? H.openNote("OQ-12", "Ujian ini sudah dibuka. Batas perubahan soal setelah ujian berjalan belum ditetapkan; kontrol edit menunggu keputusan.") : "") +
        '<div class="row"><label class="meta"><input type="checkbox" ' + (exOpened ? "checked" : "") + ' onchange="A.exOpened(this.checked)"> Demo: tampilkan contoh ujian yang sudah dibuka</label><button class="btn right" onclick="A.go(\'/exams\')">Batal</button><button class="btn primary" onclick="A.exSave()" data-online>Simpan Wadah Ujian</button></div></div>';
    })
  });
  A.exQ = function (t) { var o = document.getElementById("exq"), li = document.createElement("li"); li.textContent = t; o.appendChild(li); };
  A.exSave = function () {
    var t = document.getElementById("et").value.trim(), n = document.querySelectorAll(".ecls:checked").length, q = document.querySelectorAll("#exq li").length, e = document.getElementById("ee");
    if (!t || !n || !q) { e.textContent = "Isi judul, pilih minimal satu kelas target dan satu soal."; return; }
    A.toast("SIMULASI: wadah ujian tersimpan. Belum dibuka untuk siswa."); A.go("/exams");
  };

  /* ---------- W11 Kontrol akses ---------- */
  var ATT = { "3A": "—", "4A": "9 / 18", "4B": "—", "5A": "2 / 27", "5B": "0 / 29" };
  P("/exams/access", {
    wf: "W11", title: "Detail & Kontrol Akses Ujian",
    empty: ["Belum ada ujian untuk dikontrol.", "Buat wadah ujian terlebih dahulu."],
    render: R(function (S, H) {
      var ad = S.role === "admin";
      var rows = Object.keys(S.access).map(function (c) {
        var st = S.access[c], a = "";
        if (!ad) a = '<span class="meta">🔒 Hanya Admin yang dapat mengubah akses</span>';
        else if (st === "NOT_OPEN") a = H.btn("Buka Akses", "primary", "A.acc('" + c + "','open')", true);
        else if (st === "OPEN") a = H.btn("Tutup Sementara", "warn", "A.acc('" + c + "','close')", true) + " " + H.btn("Selesaikan…", "ghost", "A.acc('" + c + "','finish')", true);
        else if (st === "ACCESS_CLOSED") a = H.btn("Buka Kembali", "", "A.acc('" + c + "','reopen')", true) + " " + H.btn("Selesaikan…", "ghost", "A.acc('" + c + "','finish')", true);
        else a = H.btn("Riwayat", "ghost", "A.accHist()") + " " + H.btn("Tindakan Khusus…", "ghost", "A.acc('" + c + "','special')", true);
        return [c, H.B.access(st), '<span class="num">' + ATT[c] + "</span>", a];
      });
      return H.head("W11", "Detail & Kontrol Akses Ujian", "Ujian Contoh 1 · Matematika · 20 soal " + H.sample(), H.btn("Pratinjau", "", "A.go('/questions/preview')") + H.btn("Pemantauan →", "", "A.go('/monitoring')")) +
        '<div class="panel row"><b>Sesi operasional:</b> ' + H.B.session() + '<span class="meta">Sumbu terpisah dari status akses kelas di tabel di bawah.</span></div>' +
        (ad ? "" : H.info("neutral", "Kamu Guru: status akses hanya bisa dilihat.")) +
        "<h2>Akses per kelas</h2>" + H.table(["Kelas", "Akses", "Percobaan (Mengerjakan / Terkirim)", "Aksi" + (ad ? " (Admin)" : "")], rows) +
        '<h2>Riwayat perubahan akses</h2><div id="hist">' + histHtml(S, H) + "</div>";
    })
  });
  function histHtml(S, H) {
    if (!S.accessHistory.length) return '<p class="meta">Belum ada perubahan pada sesi prototipe ini.</p>';
    return H.table(["Waktu", "Aktor", "Tindakan", "Alasan"], S.accessHistory.map(function (x) { return [x[0], x[1], x[2], x[3] || "—"]; }));
  }
  A.accHist = function () { A.modal("Riwayat akses", histHtml(S, h())); };
  var TXT = {
    open: ["Buka Akses (Belum Dibuka → Sedang Dibuka)", "Buka akses Kelas {c} untuk ujian ini? Siswa tetap dibatasi jam penguncian (<b>{lock}</b>, contoh).", "Buka", "primary"],
    close: ["Tutup Sementara (Sedang Dibuka → Akses Ditutup)", "Siswa baru tidak bisa mulai. Yang sedang mengerjakan: jawaban lokal tetap aman dan jawaban yang tiba dicatat terlambat.", "Tutup", "warn"],
    reopen: ["Buka Kembali (Akses Ditutup → Sedang Dibuka)", "Buka kembali akses Kelas {c}?", "Buka Kembali", "primary"],
    finish: ["Selesaikan Permanen", "⚠ Tindakan ini permanen. Jawaban yang tiba setelahnya dicatat untuk ditinjau lewat pengecualian.", "Selesaikan", "danger"],
    special: ["Tindakan Khusus untuk Selesai", 'Hanya Admin. Alasan wajib dan dicatat di Audit Log.<label class="f">Alasan</label><textarea id="why" rows="3"></textarea><div class="err" id="whye"></div>', "Lanjutkan", "danger"]
  };
  A.acc = function (c, act) {
    var t = TXT[act];
    A.modal(t[0], t[1].replace("{c}", c).replace("{lock}", h().lockLabel()), '<button class="btn" onclick="A.close()">Batal</button><button class="btn ' + t[3] + '" onclick="A.accDo(\'' + c + "','" + act + "')\">" + t[2] + "</button>");
  };
  A.accDo = function (c, act) {
    var why = "";
    if (act === "special") { var w = document.getElementById("why"); why = w.value.trim(); if (!why) { document.getElementById("whye").textContent = "Alasan wajib diisi."; return; } }
    var nx = { open: "OPEN", close: "ACCESS_CLOSED", reopen: "OPEN", finish: "COMPLETED" }[act];
    if (nx) S.access[c] = nx;
    S.accessHistory.unshift(["baru saja (simulasi)", "Admin Contoh", c + ": " + act, why]);
    A.close(); A.toast("SIMULASI: " + (act === "special" ? "tindakan khusus dicatat; status tidak diubah oleh prototipe" : "status berubah di memori saja")); h().render();
  };

  /* ---------- W12 Pemantauan ---------- */
  var mf = "Semua";
  A.monF = function (v) { mf = v; H.render(); };
  P("/monitoring", {
    wf: "W12", title: "Pemantauan Pengerjaan Ujian",
    empty: ["Belum ada siswa yang memulai ujian ini.", "Pemantauan hanya menampilkan status percobaan, bukan absensi."],
    render: R(function (S, H) {
      var rows = [
        ["Siswa Contoh A", "IN_PROGRESS", "12/20", "⚠ 1 peringatan pindah aplikasi (indikasi, bukan bukti)", ""],
        ["Siswa Contoh B", "SUBMITTED", "20/20", "", "late"],
        ["Siswa Contoh C", "NONE", "—", "", ""],
        ["Siswa Contoh D", "SUBMITTED", "20/20", "", ""],
        ["Siswa Contoh E", "NONE", "—", "", ""]
      ].filter(function (r) { return mf === "Semua" || r[1] === mf; });
      var chips = [["Semua", "Semua"], ["NONE", "Belum Mulai"], ["IN_PROGRESS", "Sedang Mengerjakan"], ["SUBMITTED", "Sudah Dikirim"]];
      return H.head("W12", "Pemantauan Pengerjaan Ujian", "Status percobaan (ExamAttempt). Bukan absensi. " + H.sample(), H.btn("Segarkan", "", "A.sim('data dimuat ulang')", true)) +
        '<div class="panel row"><b>Kelas 4A</b> · Ujian Contoh 1 · Akses: ' + H.B.access(S.access["4A"]) + '</div>' +
        '<div class="chips">' + chips.map(function (c) { return '<button class="' + (mf === c[0] ? "on" : "") + '" onclick="A.monF(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") + "</div>" +
        (rows.length ? H.table(["Siswa (roster)", "Percobaan", "Terjawab (diterima server)", "Catatan"], rows.map(function (r) { return [r[0], H.B.attempt(r[1]), '<span class="num">' + r[2] + "</span>", (r[4] ? H.B.exc("LATE_NEEDS_EXCEPTION") + " " : "") + r[3]]; })) : '<div class="center"><h2>Tidak ada siswa pada filter ini.</h2></div>') +
        H.openNote("OQ-17", "Mekanisme deteksi perpindahan aplikasi belum ditetapkan. Peringatan hanya indikasi.");
    })
  });
})();
