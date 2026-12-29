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

  /* ---------- W01 Login (Nucleus UI Split-Screen & Logo Baru EdUji) ---------- */
  var EDUJI_LOGO_SVG = '<svg class="eduji-logo-svg login-svg" viewBox="0 0 30 26" width="28" height="24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<rect x="0" y="1" width="28" height="5.5" rx="1" fill="#0D1526"/>' +
    '<rect x="0" y="10.25" width="17.5" height="5.5" rx="1" fill="#0D1526"/>' +
    '<rect x="0" y="19.5" width="12.5" height="5.5" rx="1" fill="#0D1526"/>' +
  '</svg>';

  var LOGIN_SVG = '<svg class="login-svg" viewBox="0 0 380 260" width="100%" height="auto" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ilustrasi suasana ruang kerja guru dengan pencahayaan hangat matahari sore">' +
    '<defs>' +
      '<linearGradient id="warmSky" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#FDE68A" stop-opacity="0.95"/>' +
        '<stop offset="50%" stop-color="#F59E0B" stop-opacity="0.85"/>' +
        '<stop offset="100%" stop-color="#986448" stop-opacity="0.6"/>' +
      '</linearGradient>' +
      '<linearGradient id="sunBeam" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#FDE68A" stop-opacity="0.45"/>' +
        '<stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>' +
      '</linearGradient>' +
      '<linearGradient id="deskGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
        '<stop offset="0%" stop-color="#2A1810"/>' +
        '<stop offset="50%" stop-color="#5B4334"/>' +
        '<stop offset="100%" stop-color="#2A1810"/>' +
      '</linearGradient>' +
      '<linearGradient id="wallGrad" x1="0%" y1="0%" x2="0%" y2="100%">' +
        '<stop offset="0%" stop-color="#2A1810"/>' +
        '<stop offset="100%" stop-color="#130B08"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<rect x="0" y="0" width="380" height="260" rx="16" fill="url(#wallGrad)"/>' +
    '<path d="M42 20C42 20 64 8 98 8C132 8 154 20 154 20V150H42V20Z" fill="url(#warmSky)"/>' +
    '<path d="M42 20C42 20 64 8 98 8C132 8 154 20 154 20V150H42V20Z" stroke="#130B08" stroke-width="4" fill="none"/>' +
    '<line x1="98" y1="8" x2="98" y2="150" stroke="#130B08" stroke-width="3"/>' +
    '<line x1="42" y1="75" x2="154" y2="75" stroke="#130B08" stroke-width="3"/>' +
    '<polygon points="42,75 154,20 340,240 180,260" fill="url(#sunBeam)"/>' +
    '<rect x="290" y="30" width="72" height="180" rx="4" fill="#2A1810" stroke="#5B4334" stroke-width="2"/>' +
    '<line x1="290" y1="80" x2="362" y2="80" stroke="#5B4334" stroke-width="2"/>' +
    '<line x1="290" y1="130" x2="362" y2="130" stroke="#5B4334" stroke-width="2"/>' +
    '<rect x="298" y="42" width="12" height="38" rx="2" fill="#986448"/>' +
    '<rect x="312" y="48" width="10" height="32" rx="2" fill="#F59E0B"/>' +
    '<rect x="324" y="40" width="14" height="40" rx="2" fill="#4D5E3E"/>' +
    '<rect x="340" y="45" width="12" height="35" rx="2" fill="#FDE68A"/>' +
    '<rect x="298" y="92" width="14" height="38" rx="2" fill="#F59E0B"/>' +
    '<rect x="314" y="96" width="12" height="34" rx="2" fill="#986448"/>' +
    '<rect x="328" y="90" width="10" height="40" rx="2" fill="#5B4334"/>' +
    '<rect x="340" y="94" width="14" height="36" rx="2" fill="#4D5E3E"/>' +
    '<rect x="20" y="150" width="340" height="18" rx="4" fill="url(#deskGrad)"/>' +
    '<rect x="40" y="168" width="16" height="80" fill="#2A1810"/>' +
    '<rect x="324" y="168" width="16" height="80" fill="#2A1810"/>' +
    '<path d="M52 150L56 128H76L80 150H52Z" fill="#986448"/>' +
    '<ellipse cx="66" cy="128" rx="10" ry="3" fill="#5B4334"/>' +
    '<path d="M66 126Q56 108 44 112Q54 122 66 126Z" fill="#4D5E3E"/>' +
    '<path d="M66 124Q64 96 76 98Q74 114 66 124Z" fill="#5E734C"/>' +
    '<path d="M67 125Q82 108 92 116Q78 124 67 125Z" fill="#4D5E3E"/>' +
    '<path d="M66 123Q52 92 48 98Q56 112 66 123Z" fill="#5E734C"/>' +
    '<rect x="98" y="136" width="16" height="14" rx="3" fill="#986448"/>' +
    '<path d="M114 139Q120 143 114 147" stroke="#986448" stroke-width="2" fill="none"/>' +
    '<path d="M103 132Q101 126 105 122" stroke="#FDE68A" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.7"/>' +
    '<path d="M109 130Q107 124 111 120" stroke="#FDE68A" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.6"/>' +
    '<path d="M170 110Q160 150 162 210H184Q182 150 178 110Z" fill="#2A1810"/>' +
    '<path d="M178 135C190 128 214 128 226 135L238 210H166L178 135Z" fill="#5B4334"/>' +
    '<path d="M192 131L202 148L212 131" stroke="#F59E0B" stroke-width="2.5" fill="none"/>' +
    '<circle cx="202" cy="112" r="14" fill="#986448"/>' +
    '<path d="M190 112C190 102 196 95 204 95C214 95 218 102 218 112C214 110 208 109 202 110C196 110 192 111 190 112Z" fill="#130B08"/>' +
    '<path d="M190 112Q186 122 188 130" stroke="#130B08" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M182 158L204 168L220 160" stroke="#986448" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g transform="translate(196 132) rotate(10)">' +
      '<rect x="0" y="0" width="54" height="38" rx="4" fill="#130B08" stroke="#F59E0B" stroke-width="1.5"/>' +
      '<rect x="3" y="3" width="48" height="32" rx="2" fill="#FFFFFF"/>' +
      '<rect x="6" y="6" width="18" height="4" rx="2" fill="#3221F5"/>' +
      '<circle cx="10" cy="18" r="5" fill="#EDF2FF" stroke="#3221F5" stroke-width="1.5"/>' +
      '<path d="M8 18L10 20L13 16" stroke="#3221F5" stroke-width="1.2" stroke-linecap="round"/>' +
      '<rect x="18" y="14" width="28" height="3" rx="1.5" fill="#475569"/>' +
      '<rect x="18" y="20" width="22" height="3" rx="1.5" fill="#94A3B8"/>' +
      '<rect x="6" y="27" width="42" height="4" rx="2" fill="#E2E8F0"/>' +
      '<rect x="6" y="27" width="32" height="4" rx="2" fill="#F59E0B"/>' +
    '</g>' +
    '<rect x="256" y="144" width="36" height="6" rx="1" fill="#FFFFFF" opacity="0.9"/>' +
    '<rect x="254" y="146" width="38" height="4" rx="1" fill="#FDE68A" opacity="0.9"/>' +
  '</svg>';

 P("/login", {
    bare: true, wf: "W01", title: "Login",
    render: R(function (S, H) {
      var st = S.loginState, off = st === "offline";
      var msg = "";
      if (st === "error") msg = '<div class="note tone-critical" role="alert" style="margin-bottom:16px">Email atau kata sandi tidak cocok.</div>';
      if (st === "nonaktif") msg = '<div class="note tone-critical" role="alert" style="margin-bottom:16px">Akunmu dinonaktifkan. Hubungi Admin sekolah.</div>';
      if (off) msg = '<div class="note tone-caution" role="alert" style="margin-bottom:16px">Tidak ada koneksi. Masuk membutuhkan koneksi ke server.</div>';
      var chips = [["normal", "Normal"], ["loading", "Loading"], ["error", "Kredensial salah"], ["nonaktif", "Akun nonaktif"], ["offline", "Offline"]];
      var dis = (st === "loading" || off) ? "disabled" : "";

      return '<style>' +
        '.auth{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px 16px;box-sizing:border-box;overflow-y:auto;}' +
        '.auth-shell{width:100%;max-width:440px;margin:0 auto;}' +
        '.auth-card{width:100%;max-width:100%;padding:28px 24px;box-sizing:border-box;}' +
        '@media(max-width:480px){' +
          '.auth{padding:16px 12px;align-items:flex-start;}' +
          '.auth-card{padding:20px 16px;border-radius:12px;}' +
          '.auth-card h1{font-size:21px !important;}' +
        '}' +
      '</style>' +
      '<div class="auth">' +
        '<div class="auth-shell">' +
          '<div class="auth-illo" style="display:none" aria-hidden="true">' + LOGIN_SVG + '</div>' +
          '<div class="card auth-card">' +
            '<div class="row" style="justify-content:space-between;align-items:flex-start;margin-bottom:4px">' +
              '<div class="login-brand" style="display:inline-flex;align-items:center;gap:12px">' +
                '<div class="eduji-mark" style="display:inline-flex;align-items:center">' + EDUJI_LOGO_SVG + '</div>' +
                '<span class="eduji-wordmark" style="font-size:26px;font-weight:800;color:#0D1526;letter-spacing:-0.03em;line-height:1">EdUji</span>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:6px"><span class="wf">W01</span>' + H.sample() + '</div>' +
            '</div>' +
            '<div class="login-school-tag" style="margin-top:6px;font-size:12px;font-weight:600;color:#475569">' +
              H.esc(S.schoolName) + ' · Portal Administrasi &amp; Guru' +
            '</div>' +
            '<h1 style="font-size:24px;line-height:1.25;font-weight:700;color:#0D1526;letter-spacing:-0.02em;margin:22px 0 8px">Masuk ke Akun Anda</h1>' +
            '<p class="sub" style="font-size:13.5px;line-height:1.55;color:#64748B;margin:0 0 22px">Silakan masukkan email dan kata sandi Anda untuk mengakses dashboard <b>' + H.esc(S.schoolName) + '</b>.</p>' +
            msg +
            '<div class="field-grp" style="margin-bottom:16px">' +
              '<label class="f login-label" for="em" style="display:block;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#334155;margin:0 0 6px">EMAIL</label>' +
              '<input id="em" type="text" class="nucleus-field" value="pengguna.contoh@example.test" placeholder="nama@sekolah.sch.id" style="width:100%;height:44px;padding:0 14px;border:1px solid #CBD5E1;border-radius:8px;background:#FFFFFF;font-size:14px;color:#0D1526;box-sizing:border-box" />' +
            '</div>' +
            '<div class="field-grp" style="margin-bottom:14px">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin:0 0 6px">' +
                '<label class="f login-label" for="pw" style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#334155;margin:0">KATA SANDI</label>' +
                '<span class="login-forgot" style="font-size:12px;font-weight:600;color:#334155;cursor:help" title="Hubungi Admin sekolah. Tidak ada reset mandiri (OQ-07).">Lupa Kata Sandi?</span>' +
              '</div>' +
              '<input id="pw" type="password" class="nucleus-field" value="contoh-bukan-sandi-asli" placeholder="••••••••" style="width:100%;height:44px;padding:0 14px;border:1px solid #CBD5E1;border-radius:8px;background:#FFFFFF;font-size:14px;color:#0D1526;box-sizing:border-box" />' +
            '</div>' +
            '<label class="login-remember" style="display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:#475569;margin:0 0 18px;cursor:pointer">' +
              '<input type="checkbox" checked style="width:16px;height:16px;accent-color:#0D1526;border-radius:4px" />' +
              '<span>Ingat Saya <span class="meta" style="font-size:12px;color:#64748B">(Tetap masuk di perangkat ini)</span></span>' +
            '</label>' +
            '<button type="button" class="btn primary login-btn-main" style="width:100%;height:44px;border-radius:8px;background:#0D1526;border-color:#0D1526;color:#FFFFFF;font-size:14px;font-weight:600;justify-content:center;box-sizing:border-box" ' + dis + ' onclick="A.login(\'admin\')">' +
              (st === "loading" ? "Memeriksa…" : "Masuk sebagai Admin (simulasi)") +
            '</button>' +
            '<button type="button" class="btn login-btn-secondary" style="width:100%;height:42px;margin-top:8px;border-radius:8px;background:#FFFFFF;border:1px solid #CBD5E1;color:#0D1526;font-size:13.5px;font-weight:600;justify-content:center;box-sizing:border-box" ' + dis + ' onclick="A.login(\'teacher\')">' +
              'Masuk sebagai Guru (simulasi)' +
            '</button>' +
            '<button type="button" class="btn ghost auth-tmp-btn" style="width:100%;margin-top:6px;font-size:12px;color:#475569;justify-content:center" onclick="A.go(\'/change-password\')">' +
              'Simulasi: login pertama dengan sandi sementara (W02)' +
            '</button>' +
            '<div style="text-align:center;margin-top:22px;font-size:12.5px;color:#64748B">' +
              'Butuh bantuan? <b style="color:#0D1526;font-weight:600">Hubungi Admin Sekolah</b> <span class="meta">(tanpa reset mandiri, OQ-07)</span>' +
            '</div>' +
            '<div class="auth-demo-chips" style="border-top:1px dashed #E2E8F0;padding-top:14px;margin-top:20px">' +
              '<div class="chips" aria-label="Kontrol demo state login">' +
                '<span class="meta">State:</span>' +
                chips.map(function (c) { return '<button type="button" class="' + (st === c[0] ? "on" : "") + '" onclick="A.loginState(\'' + c[0] + "')\">" + c[1] + "</button>"; }).join("") +
              '</div>' +
              '<p class="meta" style="margin:6px 0 0;font-size:11.5px;color:#94A3B8;text-align:center">Simulasi antarmuka tanpa autentikasi nyata. Angka timeout sesi belum ditetapkan (OQ-07).</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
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
        '<div class="filters"><input type="text" class="f-search" placeholder="Cari teks pertanyaan…" aria-label="Cari soal" value="' + H.esc(qf.q) + '" oninput="A.qFilter(\'q\',this.value)" onchange="A.qFilter(\'q\',this.value)"><select aria-label="Filter Tipe Soal" onchange="A.qFilter(\'type\',this.value)">' +
        types.map(function (t) { return "<option" + (t === qf.type ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select></div>";
      if (!rows.length) return body + '<div class="center"><h2>Tidak ada soal yang cocok dengan filter.</h2><p>Coba kata kunci lain atau tampilkan seluruh tipe soal.</p><div style="margin-top:12px"><button class="btn" onclick="A.qFilter(\'type\',\'Semua\');qf_reset()">Hapus Filter</button></div></div>';
      return body + H.table(["Pertanyaan", "Tipe Soal", "Mata Pelajaran", "Poin", "Dipakai di", "Aksi"], rows.map(function (q) {
        return ["<b>" + H.esc(q[0]) + "</b>", q[1], q[2], '<span class="num">' + q[3] + "</span>", '<span class="num">' + q[4] + "</span> ujian", '<div class="td-acts"><button class="btn ghost" onclick="A.go(\'/questions/preview\')">Pratinjau</button>' + (ad ? "" : '<button class="btn ghost" onclick="A.go(\'/questions/new\')">Edit</button>') + "</div>"];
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
        '<div class="row" style="gap:16px;margin-top:8px"><div style="flex:1;min-width:160px;max-width:280px"><label class="f" for="qsubj" style="margin-top:4px">Mata pelajaran</label><select id="qsubj" style="width:100%"><option>Matematika</option><option>IPA</option><option>IPS</option><option>Bahasa Indonesia</option></select></div><div><label class="f" for="qw" style="margin-top:4px">Poin</label><input id="qw" type="number" min="1" max="100" value="5" style="width:90px"></div><label class="inl" style="margin-top:26px"><input id="qreq_bank" type="checkbox" checked> Wajib diisi</label></div>' +
        '<label class="f" for="qtext">Teks Pertanyaan</label><textarea id="qtext" rows="3" placeholder="Tuliskan pertanyaan dengan kalimat yang jelas untuk siswa SD…"></textarea><div class="err" id="qe1"></div>' +
        '<label class="f">Lampiran gambar (opsional)</label><div class="row"><button class="btn" onclick="A.sim(\'unggah gambar tidak berjalan\')" data-online>Pilih berkas…</button><button class="btn ghost" onclick="A.qUpFail()">Simulasi gagal unggah</button><span class="meta">Disimpan di penyimpanan berkas; database hanya menyimpan referensi (D-18).</span></div><div class="err" id="qe3"></div>' +
        '<div id="sec-pg" style="margin-top:14px"><label class="f">Pilihan jawaban (tandai satu kunci jawaban yang benar)</label>' + ["A", "B", "C", "D"].map(function (l) { return '<div class="row opt-row" style="margin-bottom:8px"><input type="radio" name="key" aria-label="Kunci ' + l + '"> <b class="mono opt-l">' + l + '</b> <input type="text" aria-label="Teks pilihan ' + l + '" placeholder="Teks pilihan ' + l + '…" style="flex:1;min-width:0"></div>'; }).join("") + "</div>" +
        '<div id="sec-bs" style="display:none;margin-top:14px"><label class="f">Kunci Jawaban Benar/Salah</label><div class="row" style="gap:16px"><label class="inl"><input type="radio" name="bs"> Benar</label><label class="inl"><input type="radio" name="bs"> Salah</label></div></div>' +
        '<div id="sec-js" style="display:none;margin-top:14px"><label class="f" for="qjs">Jawaban singkat yang diterima</label><div class="row"><input id="qjs" type="text" class="f-search" placeholder="Ketik jawaban baku…"><button class="btn ghost" onclick="A.sim(\'variasi ditambahkan\')">+ Tambah variasi</button></div>' + H.openNote("D-64", "Penilaian otomatis menggunakan normalisasi trim + case-insensitive dengan tanda baca dipertahankan. Guru dapat memasukkan beberapa alternatif jawaban benar (D-64). Jawaban yang tidak cocok masuk ke antrean pemeriksaan guru.") + "</div>" +
        '<div id="sec-es" style="display:none;margin-top:14px"><label class="f" for="qes">Pedoman penilaian esai (opsional, khusus guru)</label><textarea id="qes" rows="2" placeholder="Pokok jawaban yang diharapkan…"></textarea><p class="meta">Jawaban esai diperiksa manual oleh Guru tanpa penilaian AI (D-16).</p></div>' +
        '<p class="meta" style="margin-top:12px">Kunci jawaban dilindungi di server dan tidak pernah dikirim ke aplikasi Android siswa.</p>' +
        '<div class="row act-btns" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border)"><button class="btn" onclick="A.go(\'/questions\')">Batal</button><button class="btn" onclick="A.go(\'/questions/preview\')">Pratinjau</button><button class="btn primary right" onclick="A.qSave()" data-online>Simpan Soal</button></div></div>';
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
