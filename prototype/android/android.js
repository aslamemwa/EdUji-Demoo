/* Prototipe layar Android siswa (SIMULASI HTML). State hanya di memori. Tanpa jaringan nyata.
   "Sinkronisasi" di sini adalah simulasi berpenghitung waktu, BUKAN sinkronisasi nyata. */
(function () {
  var C = window.PROTO_CONFIG;
  var D = window.D = {};
  var T = null, TT = null;
  var st;
  function fresh() {
    return { screen: "A01", cls: null, grp: null, exam: null, name: "", nres: null, qi: 0, ans: {}, online: true, locked: false,
      remedial: "NONE", variant: "H1", pstate: "normal", ov: null, sub: null, closedKind: "closed", toast: "", sending: false, sendFail: false, late: false, viaRem: false,
      appName: st ? st.appName : C.appName, schoolName: st ? st.schoolName : C.schoolName };
  }
  st = fresh();
  var SCR = [["A01", "Memuat"], ["A02", "Pilih kelas"], ["A03", "Pilih kelompok"], ["A04", "Daftar ujian"], ["A05", "Identitas"], ["A06", "Petunjuk"], ["A07", "Pengerjaan"], ["A08", "Peta & sinkron"], ["A09", "Konfirmasi kirim"], ["A10", "Hasil pengiriman"], ["A11", "Sesi ditutup"], ["A12", "Akses remedial"], ["A13", "Akses ditutup"], ["A14", "Offline / error"], ["A15", "Pemulihan restart"], ["A16", "Server tak validasi"]];
  var EX = [
    { id: 1, t: "Ujian Contoh 1", m: "Matematika", k: "OPEN" },
    { id: 2, t: "Ujian Contoh 2", m: "IPA", k: "NOT_OPEN" },
    { id: 3, t: "Ujian Contoh 3", m: "IPS", k: "ACCESS_CLOSED" },
    { id: 4, t: "Ujian Contoh 4", m: "Bahasa Indonesia", k: "COMPLETED" }
  ];
  var Q = [
    { t: "pg", q: "Berapa hasil 12 × 4? (soal contoh)", o: ["36", "48", "52", "44"] },
    { t: "bs", q: "Bumi mengelilingi Matahari. (soal contoh)" },
    { t: "js", q: "Sebutkan warna bendera Indonesia yang di atas. (soal contoh)" },
    { t: "es", q: "Ceritakan kegiatan favoritmu di sekolah. (soal contoh)" }
  ];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- komponen status (dipisah per sumbu) ---------- */
  function accessBadge(k) { var m = { NOT_OPEN: ["neutral", "○", "Belum Dibuka"], OPEN: ["positive", "●", "Sedang Dibuka"], ACCESS_CLOSED: ["caution", "◐", "Akses Ditutup"], COMPLETED: ["info", "■", "Selesai"] }[k]; return '<span class="badge tone-' + m[0] + '"><span aria-hidden="true">' + m[1] + "</span>" + m[2] + "</span>"; }
  function overall() {
    var ks = Object.keys(st.ans); if (!ks.length) return "SYNCED";
    var s = ks.map(function (k) { return st.ans[k].s; });
    if (s.indexOf("SYNC_FAILED") >= 0) return "SYNC_FAILED"; if (s.indexOf("SYNCING") >= 0) return "SYNCING"; if (s.indexOf("LOCAL_ONLY") >= 0) return "LOCAL_ONLY"; return "SYNCED";
  }
  function unsynced() { return Object.keys(st.ans).filter(function (k) { return st.ans[k].s !== "SYNCED"; }).length; }
  function pill() {
    var o = overall(), m = { LOCAL_ONLY: ["caution", "📱", "Tersimpan di Perangkat"], SYNCING: ["caution", "⟳", "Menyinkronkan…"], SYNCED: ["positive", "☁✓", "Tersinkron ke Server"], SYNC_FAILED: ["caution", "☁!", "Belum Terkirim"] }[o];
    return '<button class="pillb tone-' + m[0] + '" id="pill" aria-label="Status pengiriman jawaban: ' + m[2] + '. Buka peta soal." onclick="D.ov(\'map\')"><span aria-hidden="true">' + m[1] + "</span>" + m[2] + "</button>";
  }
  function pillNote() { return overall() === "SYNCED" ? "" : '<div class="help" id="pnote">Jawabanmu aman tersimpan di perangkat ini dan akan otomatis dikirim saat sinyal kembali.</div>'; }
  function retryBtn() { return unsynced() > 0 ? '<button class="big" onclick="D.retry()" title="Hanya mencoba ulang pengiriman jawaban yang belum dikonfirmasi server. Tidak membuat percobaan baru, tidak menggandakan jawaban, tidak menghapus data lokal.">Kirim Ulang Sekarang</button><div class="help center">Hanya mengirim ulang jawaban yang belum dikonfirmasi server.</div>' : ""; }
  function offBanner() { return st.online ? "" : '<div class="banner tone-caution" role="alert">Tidak ada sinyal. Jawabanmu tetap aman di perangkat ini.</div>'; }
  function top(back, title) { return '<div class="top">' + (back ? '<button class="back" aria-label="Kembali" onclick="D.go(\'' + back + "')\">←</button>" : "") + (title ? '<div class="help"><b>' + title + "</b></div>" : "") + "</div>"; }
  function skel(n) { var o = ""; for (var i = 0; i < n; i++) o += '<div class="skel"></div>'; return '<div aria-busy="true" aria-label="Memuat">' + o + "</div>"; }
  function errBox(msg, fn) { return '<div class="center"><div class="bigicon">⚠</div><div class="title">' + msg + '</div><button class="big primary" onclick="D.state(\'normal\')">Coba Lagi</button></div>'; }
  function note(txt) { return '<div class="opennote"><b>CATATAN DESAIN (tidak tampil di aplikasi):</b> ' + txt + "</div>"; }

  /* ---------- layar ---------- */
  var S = {};
  S.A01 = function () {
    if (st.pstate === "error") return '<div class="center" style="margin-top:80px"><div class="bigicon">📶</div><div class="title">Belum bisa terhubung. Coba lagi ya.</div><button class="big primary" onclick="D.state(\'normal\')">Coba Lagi</button>' + (Object.keys(st.ans).length ? '<button class="big" onclick="D.go(\'A15\')">Lanjutkan Ujian</button>' : "") + "</div>";
    return '<div class="center" style="margin-top:120px"><div style="font-weight:700;font-size:22px">' + esc(st.appName) + '</div><div class="help">' + esc(st.schoolName) + '</div><div class="bigicon" style="margin-top:24px" aria-hidden="true">⏳</div><div>Menyiapkan…</div></div>';
  };
  S.A02 = function () {
    var b = st.pstate === "loading" ? skel(2) : st.pstate === "error" ? errBox("Belum bisa dimuat. Coba lagi ya.") : '<div class="grid2">' + [3, 4, 5, 6].map(function (n) { return '<button class="big" onclick="D.pickCls(' + n + ')">Kelas ' + n + "</button>"; }).join("") + "</div>";
    return '<div class="help"><b>' + esc(st.schoolName) + '</b></div><div class="title">Kamu kelas berapa?</div>' + offBanner() + (st.online ? "" : '<div class="help">Perlu sinyal untuk melihat ujian.</div>') + b;
  };
  S.A03 = function () {
    return top("A02", "Kelas " + (st.cls || 4)) + '<div class="title">Kelompokmu yang mana?</div><button class="big" onclick="D.pickGrp(\'A\')">Kelompok A</button><button class="big" onclick="D.pickGrp(\'B\')">Kelompok B</button>';
  };
  S.A04 = function () {
    var cl = "Kelas " + (st.cls || 4) + (st.grp || "A");
    var body;
    if (st.pstate === "loading") body = skel(3);
    else if (st.pstate === "error") body = errBox("Daftar ujian belum bisa dimuat.");
    else if (st.pstate === "empty") body = '<div class="center"><div class="bigicon">📭</div><div class="title">Belum ada ujian untuk ' + cl + " saat ini.</div></div>";
    else body = EX.map(function (e) {
      var msg = { NOT_OPEN: "Ujian belum dimulai", ACCESS_CLOSED: "Akses ujian ditutup", COMPLETED: "Ujian sudah selesai" }[e.k] || "";
      return '<div class="card"><div style="font-weight:700">' + e.t + '</div><div class="help">' + e.m + " · " + Q.length + " soal (contoh)</div><div style=\"margin:6px 0\">" + accessBadge(e.k) + "</div>" + (msg ? '<div class="help">' + msg + "</div>" : "") +
        (e.k === "OPEN" ? '<button class="big primary" onclick="D.pickExam(' + e.id + ')">Pilih Ujian Ini</button>' : '<button class="big" disabled>Pilih Ujian Ini</button>') + "</div>";
    }).join("");
    return top("A03", cl) + '<div class="banner tone-positive"><span aria-hidden="true">●</span> Sesi Operasional Aktif</div>' + offBanner() + '<div class="title">Pilih ujianmu</div>' + body +
      '<div class="help">Status Sedang Dibuka belum menjamin bisa mulai. Server memeriksa setelah namamu dicocokkan.</div>';
  };
  S.A05 = function () {
    var r = "", n = esc(st.name);
    if (st.nres === "EMPTY") r = '<div class="box tone-caution" role="alert">Ketik namamu dulu ya.</div>';
    if (st.nres === "NF") r = '<div class="box tone-caution" role="alert">Nama “' + n + '” belum ditemukan di daftar siswa Kelas ' + (st.cls || 4) + (st.grp || "A") + '. Coba periksa ejaan namamu. Jika masih belum bisa, panggil Bapak/Ibu Guru ya.</div><button class="big primary" onclick="D.fixName()">Perbaiki Ejaan Nama</button>';
    if (st.nres === "AMBIG") r = '<div class="box tone-caution" role="alert">Ada lebih dari satu siswa bernama “' + n + '” di Kelas ' + (st.cls || 4) + (st.grp || "A") + '. Aplikasi tidak memilihkan untukmu. Kamu belum bisa mulai sampai ini dibereskan.</div><button class="big primary" onclick="D.fixName()">Kembali, Ubah Nama</button>' + note("<b>OQ-31 TERBUKA:</b> cara membereskan nama ganda belum ditetapkan. Prototipe tidak menampilkan daftar nama, pilihan acak, nomor absen, PIN, atau QR.");
    if (st.nres === "USED") r = '<div class="box tone-info">Kamu sudah pernah mengirim ujian ini. Kalau kamu akan ikut ujian ulang (remedial), minta izin dulu kepada Bapak/Ibu Guru.</div><button class="big primary" onclick="D.go(\'A04\')">Kembali ke Daftar Ujian</button>';
    var showBtn = !st.nres || st.nres === "EMPTY";
    return top(st.viaRem ? "A12" : "A04", st.exam ? st.exam.t : "") + '<div class="title">Siapa namamu?</div><div class="help">Ketik namamu seperti di daftar siswa kelas.</div>' + offBanner() +
      '<input class="input" id="nm" aria-label="Nama lengkap" placeholder="Nama lengkap" value="' + n + '" oninput="D.typeName(this.value)" style="margin-top:8px">' + r +
      (showBtn ? '<button class="big primary" onclick="D.next()">Lanjut</button><div class="help center">Namamu tidak dipakai sebagai kata sandi.</div>' : "") +
      (st.pstate === "loading" ? '<div class="help center">Memeriksa…</div>' : "");
  };
  S.A06 = function () {
    return top("A05", st.exam ? st.exam.t : "") + '<div class="title">Sebelum mulai</div><div class="help">' + (st.exam ? st.exam.m : "") + " · " + Q.length + ' soal (contoh)</div><div class="card" style="margin-top:8px">• Jawabanmu tersimpan otomatis di perangkat ini.<br>• Jawabanmu dikirim ke server saat ada sinyal.<br>• Jawaban baru dianggap terkirim setelah ada tanda berhasil.<br>• Kamu bisa kembali ke soal sebelumnya.<br>• Tidak ada batas waktu per orang. Kerjakan dengan tenang.<br>• Jangan pindah ke aplikasi lain selama ujian.</div><button class="big primary" onclick="D.start()">Mulai Ujian</button>' + note("<b>OQ-17 TERBUKA:</b> mekanisme deteksi pindah aplikasi belum ditetapkan; poin terakhir hanya imbauan umum.");
  };
  S.A07 = function () {
    var q = Q[st.qi], a = st.ans[st.qi], ans = a ? a.v : "", done = Object.keys(st.ans).length, ar = "";
    if (st.pstate === "loading") ar = skel(2);
    else if (q.t === "pg") ar = q.o.map(function (o, i) { var L = "ABCD"[i], sel = ans === L; return '<button class="opt' + (sel ? " sel" : "") + '" aria-pressed="' + sel + '" onclick="D.ans(\'' + L + '\')"><span class="ltr">' + (sel ? "✓" : L) + "</span>" + o + "</button>"; }).join("");
    else if (q.t === "bs") ar = ["Benar", "Salah"].map(function (o) { var sel = ans === o; return '<button class="opt' + (sel ? " sel" : "") + '" aria-pressed="' + sel + '" onclick="D.ans(\'' + o + '\')"><span class="ltr">' + (sel ? "✓" : "○") + "</span>" + o + "</button>"; }).join("");
    else if (q.t === "js") ar = '<input class="input" aria-label="Jawabanmu" placeholder="Ketik jawabanmu" value="' + esc(ans) + '" oninput="D.txt(this.value)">';
    else ar = '<textarea class="input" aria-label="Jawabanmu" placeholder="Tulis jawabanmu" oninput="D.txt(this.value)">' + esc(ans) + "</textarea>";
    var last = st.qi === Q.length - 1;
    return '<div class="top" style="justify-content:space-between;margin-bottom:2px"><div class="help"><b>Soal ' + (st.qi + 1) + " dari " + Q.length + ' (contoh)</b></div><div class="help" id="qdone">Terjawab: <b>' + done + "/" + Q.length + '</b></div></div><div class="prog" role="progressbar" aria-valuenow="' + done + '" aria-valuemin="0" aria-valuemax="' + Q.length + '"><i id="qprog" style="width:' + (done / Q.length * 100) + '%"></i></div>' +
      '<div class="top" style="justify-content:space-between">' + pill() + '<button class="pillb tone-neutral" onclick="D.ov(\'map\')" aria-label="Peta soal">▦ Peta</button></div><div id="pnote-wrap">' + pillNote() + "</div>" +
      '<div class="qcard" style="margin-top:8px">' + q.q + "</div>" + ar + '<div class="help" style="font-size:12px;margin:2px 0 8px">Simulasi prototipe: penyimpanan perangkat &amp; sinkronisasi server disimulasikan di memori peramban.</div>' +
      '<div class="qnav"><button class="big" ' + (st.qi === 0 ? "disabled" : "") + ' onclick="D.nav(-1)">← Sebelumnya</button><button class="big primary" onclick="D.nav(1)">' + (last ? "Periksa & Kirim" : "Berikutnya →") + "</button></div>";
  };
  S.A10 = function () {
    if (st.sub === "WAIT" && unsynced() === 0) st.sub = "OK";
    if (st.sub === "WAIT") return '<div class="center" style="margin-top:20px"><div class="bigicon">⏳</div><div class="title">Jawabanmu belum tersinkron</div><div>Jawabanmu aman di perangkat ini. Belum dihitung terkirim. Aplikasi mencoba lagi otomatis saat ada sinyal.</div><div style="margin:10px 0">' + pill() + "</div></div>" + offBanner() + retryBtn() + '<div class="help center">Jangan hapus data aplikasi dulu.</div>';
    var res;
    if (st.pstate === "loading") res = skel(1);
    else if (st.pstate === "error") res = '<div class="box tone-caution">Hasil belum bisa dimuat. Pengirimanmu tetap aman.</div><button class="big" onclick="D.state(\'normal\')">Coba Lagi</button>';
    else if (st.variant === "H1") res = '<div class="card center"><b>Hasilmu belum tersedia.</b><div class="help">Guru masih memeriksa.</div></div>';
    else if (st.variant === "H2") res = '<div class="card center"><div class="help">Nilai Sementara (otomatis) <span class="sample">DATA CONTOH</span></div><div style="font-size:34px;font-weight:700" class="num">70 / 100</div><div class="help">Masih sementara. Guru belum selesai memeriksa.</div></div>';
    else res = '<div class="card center"><div class="help">Nilai Akhir <span class="sample">DATA CONTOH</span></div><div style="font-size:34px;font-weight:700" class="num">85 / 100</div><div class="help">Sudah diperiksa guru.</div></div>';
    return '<div class="center" style="margin-top:10px"><div class="bigicon" style="color:var(--positive-fg)">✔</div><div class="title">Jawabanmu berhasil dikirim</div><div class="help">' + (st.exam ? st.exam.t : "Ujian Contoh 1") + ' · Kelas 4A (contoh)<br>Diterima server: {waktu server}</div></div>' +
      (st.late ? '<div class="box tone-info">Jawabanmu diterima setelah akses ditutup. Guru dan Admin akan memeriksanya.</div>' : "") + res +
      '<button class="big primary" onclick="D.finish()">Selesai</button>' + note("<b>OQ-18 / OQ-12 TERBUKA:</b> bentuk hasil (H-1/H-2/H-3), siapa yang memicu, dan kapan tampil belum ditetapkan. Pilihan di Kontrol Demo hanya untuk meninjau tampilan.");
  };
  S.A11 = function () {
    var rem = st.remedial === "ACTIVE" ? '<div class="card"><b>Ujian Remedialmu</b><div class="help">Ujian Contoh 1 · Matematika</div><div style="margin:6px 0"><span class="badge tone-positive">✔ Izin Aktif</span></div><button class="big primary" onclick="D.go(\'A12\')">Lihat Ujian Ulangmu</button></div>' : st.remedial === "EXPIRED" ? '<div class="box tone-neutral">Izin ujian ulang sudah tidak berlaku. Tanyakan ke Bapak/Ibu Guru.</div>' : "";
    return '<div class="center" style="margin-top:30px"><div class="bigicon">🌙</div><div class="title">Hari ini ujian sudah ditutup</div><div>Sesi ujian sekolah sudah selesai untuk hari ini. Tidak ada ujian yang bisa dimulai sekarang.</div></div>' + rem + '<button class="big" onclick="D.go(\'A02\')">Kembali</button>';
  };
  S.A12 = function () {
    if (st.remedial === "ACTIVE") return top("A02", "") + '<div class="title">Ujian ulang untukmu</div><div class="help">Kamu punya izin ujian ulang:</div><div class="card" style="margin-top:8px"><b>Ujian Contoh 1 · Matematika</b><div class="help">Izin ujian ulang: 1 kali</div><div style="margin:6px 0"><span class="badge tone-positive"><span aria-hidden="true">✔</span> Izin Aktif</span></div><button class="big primary" onclick="D.remStart()">Mulai Ujian Ulang</button></div><div class="help">Hanya ujian yang diizinkan untukmu yang tampil di sini. Server tetap memeriksa izin setelah namamu dicocokkan.</div>';
    return top("A02", "") + '<div class="title">Ujian ulang untukmu</div><div class="box tone-neutral">' + (st.remedial === "EXPIRED" ? "Izin ujian ulang sudah tidak berlaku. Tanyakan ke Bapak/Ibu Guru." : "Kamu belum punya izin ujian ulang.") + "</div>";
  };
  S.A13 = function () {
    var comp = st.closedKind === "completed";
    return '<div class="center" style="margin-top:10px"><div class="bigicon">🔒</div><div class="title">' + (comp ? "Ujian sudah selesai" : "Akses ujian ditutup") + "</div><div>" + (comp ? "Ujian ini sudah diselesaikan oleh sekolah." : "Akses ujian ini ditutup oleh sekolah.") + '</div></div><div class="box tone-positive">✔ Jawabanmu aman. Tidak ada yang dihapus. Jawaban yang sudah ada di perangkat akan dikirim ke server dan diperiksa Bapak/Ibu Guru.</div><div class="center">' + pill() + "</div>" + offBanner() + (unsynced() > 0 ? '<button class="big" onclick="D.retry()" title="Hanya mencoba ulang pengiriman jawaban yang belum dikonfirmasi server.">Kirim ke Server Sekarang</button>' : "") + '<div class="help center">Jawabanmu belum dihitung terkirim sampai server mengonfirmasi.</div><button class="big" onclick="D.go(\'A02\')">Tutup</button>';
  };
  S.A14 = function () {
    return '<div class="title">Kondisi gangguan</div><div class="help">Contoh pesan untuk gangguan umum.</div>' +
      '<div class="card"><b>Offline di daftar</b><div class="banner tone-caution" style="margin-top:6px">Tidak ada sinyal. Daftar terakhir dimuat {waktu}.</div></div>' +
      '<div class="card"><b>Offline saat mengerjakan</b><div class="help">Hanya penanda pengiriman berubah. Soal tetap berjalan.</div><div style="margin-top:6px"><span class="pillb tone-caution">📱 Tersimpan di Perangkat</span></div></div>' +
      '<div class="card"><b>Server sibuk</b><div class="help">Server sedang sibuk. Coba lagi sebentar ya.</div><button class="big" onclick="D.toastMsg(\'Simulasi: coba lagi\')">Coba Lagi</button></div>' +
      '<div class="card"><b>Data di perangkat tidak terbaca</b><div class="help">Ada masalah pada data di perangkat ini. Jangan hapus aplikasi. Panggil Bapak/Ibu Guru.</div></div>' + note("Pemulihan data lokal rusak menunggu kebijakan ARCHITECTURE.");
  };
  S.A15 = function () {
    var n = Object.keys(st.ans).length;
    return '<div class="center" style="margin-top:20px"><div class="bigicon">🔄</div><div class="title">Ujian ' + (st.exam ? st.exam.t : "Ujian Contoh 1") + " belum selesai</div><div>Kamu masih mengerjakan ujian ini.<br>Jawaban di perangkat ini: <b>" + n + ' soal</b>.</div><div style="margin:10px 0">' + pill() + '</div></div><button class="big primary" onclick="D.resume()">Lanjutkan Ujian</button><button class="big" onclick="D.go(\'A02\')">Kembali ke Awal</button><div class="help center">Jawabanmu tetap tersimpan.</div>';
  };
  S.A16 = function () {
    return '<div class="center" style="margin-top:40px"><div class="bigicon">📶</div><div class="title">Belum bisa memulai ujian</div><div>Aplikasi belum bisa memeriksa ke server. Ujian baru belum bisa dimulai tanpa pemeriksaan itu. Kalau kamu sedang mengerjakan ujian, jawabanmu tetap aman.</div></div>' + offBanner() + '<button class="big primary" onclick="D.retry16()">Coba Lagi</button>';
  };

  /* ---------- overlay: A08, A09, dialog ---------- */
  function overlay() {
    var o = st.ov; if (!o) return "";
    var done = Object.keys(st.ans).length;
    if (o === "map") {
      var c = {}; Object.keys(st.ans).forEach(function (k) { c[st.ans[k].s] = (c[st.ans[k].s] || 0) + 1; });
      return '<div class="ov" onclick="if(event.target===this)D.ov(null)"><div class="sheet" role="dialog" aria-label="Peta soal"><div style="display:flex;justify-content:space-between"><div class="title" style="margin:0">Peta Soal</div><button class="back" aria-label="Tutup" onclick="D.ov(null)">✕</button></div><div class="help">Sudah dijawab ' + done + " · Belum dijawab " + (Q.length - done) + '</div><div class="nums">' + Q.map(function (q, i) { return '<button class="' + (st.ans[i] ? "done " : "") + (i === st.qi ? "cur" : "") + '" aria-label="Soal ' + (i + 1) + (st.ans[i] ? ", sudah dijawab" : ", belum dijawab") + '" onclick="D.jumpQ(' + i + ')">' + (i + 1) + (st.ans[i] ? "✓" : "") + "</button>"; }).join("") + '</div><div class="help">✓ dijawab · kotak tebal = soal sekarang</div><div class="title" style="font-size:18px;margin-top:8px">Status pengiriman jawaban</div>' +
        [["SYNCED", "☁✓ Tersinkron ke Server", "positive"], ["LOCAL_ONLY", "📱 Tersimpan di Perangkat", "caution"], ["SYNCING", "⟳ Menyinkronkan…", "caution"], ["SYNC_FAILED", "☁! Belum Terkirim", "caution"]].map(function (x) { return c[x[0]] ? '<div style="margin:4px 0"><span class="pillb tone-' + x[2] + '">' + x[1] + "</span> " + c[x[0]] + " jawaban</div>" : ""; }).join("") +
        retryBtn() + '<div class="help">Jawaban di perangkat belum dianggap terkirim resmi sampai server mengonfirmasi.</div></div></div>';
    }
    if (o === "confirm") {
      var blank = Q.map(function (q, i) { return st.ans[i] ? null : i + 1; }).filter(Boolean);
      return '<div class="ov mid"><div class="sheet" role="dialog" aria-label="Konfirmasi pengiriman"><div class="title">Kirim ujian sekarang?</div><div>Kamu menjawab ' + done + " dari " + Q.length + " soal.</div>" + (blank.length ? '<div class="box tone-caution">⚠ ' + blank.length + " soal belum dijawab: " + blank.join(", ") + "</div>" : "") + (unsynced() > 0 ? '<div class="help">' + unsynced() + " jawaban masih menunggu dikirim ke server. Aplikasi akan mengirimnya dulu.</div>" : "") + '<div class="help">Pengiriman dianggap berhasil setelah server mengonfirmasi.</div>' + (st.sendFail ? '<div class="box tone-caution" role="alert">Belum berhasil terkirim. Jawabanmu aman.</div>' : "") +
        '<button class="big" ' + (st.sending ? "disabled" : "") + ' onclick="D.ov(null)">Periksa Lagi</button><button class="big primary" ' + (st.sending ? "disabled" : "") + ' onclick="D.send()">' + (st.sending ? "Mengirim…" : st.sendFail ? "Coba Lagi" : "Ya, Kirim") + "</button></div></div>";
    }
    if (o === "exit") return '<div class="ov mid"><div class="sheet" role="dialog"><div class="title">Keluar dari ujian?</div><div>Jawabanmu tetap tersimpan.</div><button class="big primary" onclick="D.ov(null)">Tetap di Ujian</button><button class="big" onclick="D.ov(null);D.go(\'A15\')">Keluar</button></div></div>';
    if (o === "switch") return '<div class="ov mid"><div class="sheet" role="dialog"><div class="title">Kamu sempat membuka aplikasi lain</div><div>Kerjakan ujian di sini saja ya. Jawabanmu tidak hilang.</div><button class="big primary" onclick="D.ov(null)">Lanjut</button>' + note("<b>OQ-17 TERBUKA:</b> mekanisme deteksi belum ditetapkan. Pesan tidak menuduh curang.") + "</div></div>";
    return "";
  }

  /* ---------- aksi ---------- */
  function clr() { if (T) { clearTimeout(T); T = null; } }
  function cur() { return st.screen === "A07" && st.ov === "map" ? "A08" : st.screen === "A07" && st.ov === "confirm" ? "A09" : st.screen; }
  function renderPhone() {
    var h = S[st.screen] ? S[st.screen]() : "";
    $("screen").innerHTML = '<div class="sbar"><span>Simulasi</span><span>' + (st.online ? "▮▮▮ sinyal" : "✕ tanpa sinyal") + '</span></div><div class="body">' + h + "</div>" + overlay() + (st.toast ? '<div class="toast" role="status">' + st.toast + "</div>" : "");
    if (st.screen === "A01" && st.pstate === "normal" && !T) T = setTimeout(function () { T = null; if (st.screen === "A01") D.go("A02"); }, 1300);
  }
  function render() { renderPhone(); renderCtl(); }
  function live() {
    var a = document.activeElement;
    if (a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT") && $("screen").contains(a)) { var p = $("pill"); if (p) p.outerHTML = pill(); renderCtl(); return; }
    render();
  }
  D.go = function (s) { clr(); st.screen = s; st.ov = null; st.nres = null; if (s === "A05" && !st.exam) st.exam = EX[0]; render(); };
  D.state = function (v) { st.pstate = v; clr(); render(); };
  D.toastMsg = function (m) { st.toast = m; render(); clearTimeout(TT); TT = setTimeout(function () { st.toast = ""; render(); }, 2200); };
  D.pickCls = function (n) { st.cls = n; D.go("A03"); };
  D.pickGrp = function (g) { st.grp = g; if (st.locked) D.go("A11"); else D.go("A04"); };
  D.pickExam = function (id) { st.exam = EX.filter(function (e) { return e.id === id; })[0]; st.viaRem = false; st.name = ""; D.go("A05"); };
  D.typeName = function (v) { st.name = v; if (st.nres) { st.nres = null; renderPhone(); var i = $("nm"); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } } };
  D.fixName = function () { st.nres = null; render(); var i = $("nm"); if (i) i.focus(); };
  D.next = function () {
    var n = st.name.trim().toLowerCase();
    if (!n) { st.nres = "EMPTY"; render(); return; }
    if (!st.online) { D.go("A16"); return; }
    if (st.locked && st.remedial !== "ACTIVE") { D.go("A11"); return; }
    if (n === "siswa kembar") st.nres = "AMBIG";
    else if (n === "siswa contoh dikirim") { if (st.remedial === "ACTIVE") { D.go("A06"); return; } st.nres = "USED"; }
    else if (n === "siswa contoh a" || n === "siswa contoh b") { D.go("A06"); return; }
    else st.nres = "NF";
    render();
  };
  D.start = function () { st.qi = 0; st.sub = null; D.go("A07"); };
  D.nav = function (d) { var n = st.qi + d; if (n >= Q.length) { st.sendFail = st.sendFail; D.ov("confirm"); return; } st.qi = Math.max(0, n); render(); };
  D.ov = function (o) { st.ov = o; render(); };
  D.jumpQ = function (i) { st.qi = i; st.ov = null; render(); };
  function setAns(v) {
    var i = st.qi, a = { v: v, s: st.online ? "SYNCING" : "LOCAL_ONLY" }; st.ans[i] = a;
    if (st.online) setTimeout(function () { if (st.ans[i] === a && a.s === "SYNCING" && st.online) { a.s = "SYNCED"; live(); } }, 700);
  }
  D.ans = function (v) { setAns(v); render(); };
  function updProg() { var done = Object.keys(st.ans).length, d = $("qdone"), pr = $("qprog"), pn = $("pnote-wrap"); if (d) d.innerHTML = "Terjawab: <b>" + done + "/" + Q.length + "</b>"; if (pr) { pr.style.width = (done / Q.length * 100) + "%"; pr.parentNode.setAttribute("aria-valuenow", done); } if (pn) pn.innerHTML = pillNote(); }
  D.txt = function (v) { if (!v) { delete st.ans[st.qi]; } else setAns(v); var p = $("pill"); if (p) p.outerHTML = pill(); updProg(); renderCtl(); };
  D.retry = function () {
    if (unsynced() === 0) return;
    var ks = Object.keys(st.ans).filter(function (k) { return st.ans[k].s !== "SYNCED"; });
    if (!st.online) { ks.forEach(function (k) { st.ans[k].s = "SYNC_FAILED"; }); D.toastMsg("Belum ada sinyal. Menunggu sinyal untuk mencoba lagi."); return; }
    ks.forEach(function (k) { st.ans[k].s = "SYNCING"; });
    render(); setTimeout(function () { ks.forEach(function (k) { if (st.ans[k] && st.ans[k].s === "SYNCING" && st.online) st.ans[k].s = "SYNCED"; }); live(); }, 1200);
  };
  D.send = function () {
    if (st.sendFail) { st.sending = true; render(); setTimeout(function () { st.sending = false; st.sendFail = false; D.send(); }, 400); return; }
    st.sending = true; render();
    setTimeout(function () {
      st.sending = false;
      if (st.online) { Object.keys(st.ans).forEach(function (k) { st.ans[k].s = "SYNCED"; }); st.sub = "OK"; } else st.sub = "WAIT";
      st.ov = null; D.go("A10");
    }, 900);
  };
  D.finish = function () { st.ans = {}; st.sub = null; st.exam = null; st.name = ""; D.go("A02"); };
  D.remStart = function () { st.exam = EX[0]; st.viaRem = true; st.name = ""; D.go("A05"); };
  D.resume = function () { var f = 0; for (var i = 0; i < Q.length; i++) if (!st.ans[i]) { f = i; break; } st.qi = f; st.exam = st.exam || EX[0]; D.go("A07"); };
  D.retry16 = function () { if (st.online) D.go("A04"); else D.toastMsg("Masih belum ada sinyal."); };

  /* ---------- kontrol demo ---------- */
  function sel(id, val, opts, fn) { return '<select aria-label="' + id + '" onchange="' + fn + '(this.value)">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(val) === String(o[0]) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>"; }
  D.setOnline = function (v) {
    st.online = v === "true";
    var ks = Object.keys(st.ans);
    if (st.online) { var p = ks.filter(function (k) { return st.ans[k].s !== "SYNCED"; }); p.forEach(function (k) { st.ans[k].s = "SYNCING"; }); if (p.length) setTimeout(function () { p.forEach(function (k) { if (st.ans[k] && st.ans[k].s === "SYNCING" && st.online) st.ans[k].s = "SYNCED"; }); live(); }, 1500); }
    else ks.forEach(function (k) { if (st.ans[k].s === "SYNCING") st.ans[k].s = "LOCAL_ONLY"; });
    render();
  };
  D.set = function (k, v) { st[k] = v; render(); };
  D.name = function (n) { st.name = n; if (st.screen === "A05") { st.nres = null; render(); } else D.toastMsg("Nama demo diisi. Buka A05 untuk mencobanya."); };
  D.mkPending = function () { var n = Object.keys(st.ans).length; if (n >= Q.length) { D.toastMsg("Semua soal contoh sudah punya jawaban."); return; } for (var i = 0; i < Q.length; i++) if (!st.ans[i]) { st.ans[i] = { v: i === 2 ? "Merah" : "contoh", s: "LOCAL_ONLY" }; break; } render(); };
  D.reset = function () { clr(); st = fresh(); render(); };
  function ensureAns() { if (!Object.keys(st.ans).length) { st.ans[0] = { v: "B", s: "SYNCED" }; st.ans[1] = { v: "Benar", s: "SYNCED" }; } if (!st.exam) st.exam = EX[0]; }
  D.jump = function (id) {
    clr(); st.nres = null; st.ov = null; st.pstate = st.pstate === "error" && id !== "A01" ? "normal" : st.pstate;
    if (id === "A03" && !st.cls) st.cls = 4;
    if (["A04", "A05", "A06"].indexOf(id) >= 0) { st.cls = st.cls || 4; st.grp = st.grp || "A"; st.exam = st.exam || EX[0]; }
    if (["A07", "A08", "A09", "A13", "A15"].indexOf(id) >= 0) { ensureAns(); st.cls = st.cls || 4; st.grp = st.grp || "A"; }
    if (id === "A07" || id === "A08" || id === "A09") { st.screen = "A07"; st.ov = id === "A08" ? "map" : id === "A09" ? "confirm" : null; render(); return; }
    if (id === "A10") { ensureAns(); st.sub = st.online ? "OK" : "WAIT"; if (st.sub === "WAIT" && unsynced() === 0) st.ans[Object.keys(st.ans).length] = { v: "contoh", s: "LOCAL_ONLY" }; }
    if (id === "A12" && st.remedial === "NONE") st.remedial = "ACTIVE";
    st.screen = id; render();
  };
  function renderCtl() {
    var c = cur(), f = document.activeElement, keep = f && $("ctl").contains(f) && f.tagName === "INPUT";
    if (keep) return;
    $("ctl").innerHTML = '<div class="demohd">KONTROL DEMO — bukan bagian produk</div>' +
      "<h2>Loncat ke layar (A01–A16)</h2><div class=\"jump\">" + SCR.map(function (s) { return '<button class="' + (c === s[0] ? "on" : "") + '" onclick="D.jump(\'' + s[0] + "')\">" + s[0] + " " + s[1] + "</button>"; }).join("") + "</div>" +
      "<h2>Kondisi simulasi</h2>" +
      "<label>Koneksi " + sel("online", st.online, [["true", "Online"], ["false", "Offline"]], "D.setOnline") + "</label>" +
      "<label>Sesi operasional (server) " + sel("locked", st.locked, [["false", "Aktif"], ["true", "Terkunci"]], "D.setLocked") + "</label>" +
      "<label>Izin remedial siswa " + sel("remedial", st.remedial, [["NONE", "Tidak ada"], ["ACTIVE", "Izin Aktif"], ["EXPIRED", "Kedaluwarsa"]], "D.setRem") + "</label>" +
      "<label>State layar (A01–A04, A10) " + sel("pstate", st.pstate, [["normal", "Normal"], ["loading", "Loading"], ["empty", "Kosong"], ["error", "Error"]], "D.state") + "</label>" +
      "<label>Akses ditutup (A13) " + sel("closedKind", st.closedKind, [["closed", "Akses Ditutup"], ["completed", "Selesai"]], "D.setCK") + "</label>" +
      "<label>Varian hasil (A10) " + sel("variant", st.variant, [["H1", "H-1 hanya konfirmasi"], ["H2", "H-2 nilai sementara"], ["H3", "H-3 nilai akhir"]], "D.setVar") + "</label>" +
      '<div class="opennote"><b>TERBUKA OQ-18/OQ-12:</b> varian hasil hanya untuk meninjau tampilan, bukan aturan.</div>' +
      '<label><input type="checkbox" ' + (st.late ? "checked" : "") + ' onchange="D.set(\'late\',this.checked)"> A10: jawaban diterima setelah akses ditutup</label>' +
      '<label><input type="checkbox" ' + (st.sendFail ? "checked" : "") + ' onchange="D.set(\'sendFail\',this.checked)"> Simulasi gagal kirim sekali (A09)</label>' +
      "<h2>Nama demo untuk A05</h2><div>" + [["Siswa Contoh A", "cocok"], ["Siswa Kembar", "nama ganda"], ["Siswa Contoh Dikirim", "sudah kirim"], ["Siswa Tidak Ada", "tak ditemukan"]].map(function (n) { return '<button class="dbtn" onclick="D.name(\'' + n[0] + "')\">" + n[0] + " (" + n[1] + ")</button>"; }).join("") + '</div><div class="help" style="font-size:12px">Hanya pemicu demo. Aturan pencocokan sebenarnya ada di server.</div>' +
      "<h2>Peristiwa</h2><button class=\"dbtn\" onclick=\"D.jump('A15')\">Simulasi restart aplikasi</button><button class=\"dbtn\" onclick=\"D.sim13()\">Simulasi admin menutup akses</button><button class=\"dbtn\" onclick=\"D.ov('exit')\">Back sistem</button><button class=\"dbtn\" onclick=\"D.ov('switch')\">Kembali dari aplikasi lain</button><button class=\"dbtn\" onclick=\"D.mkPending()\">Buat jawaban belum tersinkron</button><button class=\"dbtn\" onclick=\"D.reset()\">Reset prototipe</button>" +
      "<h2>Konfigurasi terpisah</h2><label>appName <input type=\"text\" value=\"" + esc(st.appName) + "\" oninput=\"D.cfg('appName',this.value)\"></label><label>schoolName <input type=\"text\" value=\"" + esc(st.schoolName) + "\" oninput=\"D.cfg('schoolName',this.value)\"></label>" +
      '<div class="help" style="font-size:12px;margin-top:8px"><b>Belum tersinkron: ' + unsynced() + " jawaban.</b> Tombol Kirim Ulang hanya muncul bila angka ini &gt; 0. Sinkronisasi di sini hanya simulasi berpenghitung waktu. Jam penguncian sengaja tidak ditampilkan di layar siswa.</div>" +
      '<p><a href="../index.html">← Beranda prototipe</a></p>';
  }
  D.setLocked = function (v) { st.locked = v === "true"; render(); };
  D.setRem = function (v) { st.remedial = v; render(); };
  D.setCK = function (v) { st.closedKind = v; render(); };
  D.setVar = function (v) { st.variant = v; render(); };
  D.sim13 = function () { ensureAns(); D.go("A13"); };
  D.cfg = function (k, v) { st[k] = v; renderPhone(); }; try { var qp = new URLSearchParams(location.search); if (qp.get("jump")) setTimeout(function () { D.jump(qp.get("jump")); }, 0); } catch (e) {}
  render();
})();
