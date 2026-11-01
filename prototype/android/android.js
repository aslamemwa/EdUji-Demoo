/* Prototipe layar Android siswa (SIMULASI HTML). State hanya di memori. Tanpa jaringan nyata.
   "Sinkronisasi" di sini adalah simulasi berpenghitung waktu, BUKAN sinkronisasi nyata. */
(function () {
  var C = window.PROTO_CONFIG;
  var D = window.D = {};
  var T = null, TT = null;
  var st;
  function fresh() {
    return { screen: "A01", cls: null, grp: null, exam: null, name: "", sid: "", stuUid: null, nres: null, qi: 0, ans: {}, online: true, locked: false,
      remedial: "NONE", variant: "H1", pstate: "normal", ov: null, sub: null, closedKind: "closed", toast: "", sending: false, sendFail: false, attemptId: null, submitted: false, anim: false, late: false, viaRem: false, saving: false,
      verified: false, selUid: null, selName: "", selCls: null, idErr: null, nameErr: null,
      appName: st ? st.appName : C.appName, schoolName: st ? st.schoolName : C.schoolName };
  }
  st = fresh();
  var SCR = [["A01", "Memuat"], ["A02", "Pilih kelas"], ["A03", "Pilih kelompok"], ["A03B", "Pilih nama"], ["A05", "Identitas & ID"], ["A00", "Beranda Siswa"], ["A04", "Daftar ujian"], ["A06", "Petunjuk"], ["A07", "Pengerjaan"], ["A08", "Peta & sinkron"], ["A09", "Konfirmasi kirim"], ["A10", "Hasil pengiriman"], ["A11", "Sesi ditutup"], ["A12", "Akses remedial"], ["A13", "Akses ditutup"], ["A14", "Offline / error"], ["A15", "Pemulihan restart"], ["A16", "Server tak validasi"], ["A17", "Hasil ujian"]];

  function getSystemClasses() {
    if (window.Sim && typeof Sim.classes === "function") {
      var cls = Sim.classes();
      if (Array.isArray(cls)) return cls;
    }
    return [];
  }
  function getSystemGrades() {
    var classes = getSystemClasses(), grades = {};
    classes.forEach(function (c) {
      var m = String(c).match(/^(\d+)/);
      if (m) grades[m[1]] = true;
    });
    return Object.keys(grades).map(Number).sort(function (a, b) { return a - b; });
  }
  function getRombelsForGrade(grade) {
    var prefix = String(grade);
    return getSystemClasses().filter(function (c) {
      return String(c).indexOf(prefix) === 0;
    });
  }
  // Cadangan bila layar siswa dibuka sendiri (tanpa Web Guru/Admin di peramban yang sama).
  var DEF_Q = [
    { id: "s1", t: "pg", text: "Berapa hasil 12 × 4? (soal contoh)", opts: ["36", "48", "52", "44"], optIds: ["s1a", "s1b", "s1c", "s1d"], points: 5, required: true },
    { id: "s2", t: "bs", text: "Bumi mengelilingi Matahari. (soal contoh)", points: 5, required: true },
    { id: "s3", t: "js", text: "Sebutkan warna bendera Indonesia yang di atas. (soal contoh)", points: 5, required: true },
    { id: "s4", t: "es", text: "Ceritakan kegiatan favoritmu di sekolah. (soal contoh)", points: 10, required: true }
  ];
  var DEF_EX = [
    { id: 1, examId: "e1", t: "Latihan Matematika Bab Pecahan", m: "Matematika", k: "OPEN" },
    { id: 2, examId: "e3", t: "Evaluasi Bahasa Indonesia", m: "Bahasa Indonesia", k: "NOT_OPEN" },
    { id: 3, examId: "e2", t: "Ulangan IPAS Siklus Air", m: "IPA", k: "ACCESS_CLOSED" },
    { id: 4, examId: "e5", t: "Latihan IPS Lingkungan", m: "IPS", k: "COMPLETED" }
  ];
  var Q = [], ARR = [];
  // Daftar ujian untuk kelas yang dipilih: menggabungkan ujian baru yang dibuka di sisi Web (tanpa kunci jawaban) dengan daftar contoh.
  function exList() {
    var cl = (st.cls || 4) + (st.grp || "A"), pub = window.Sim ? Sim.exams() : [];
    var customOpen = pub.filter(function (e) {
      return e.custom && e.prep === "READY" && e.acc && e.acc[cl] && (cl !== "4A" || e.acc[cl].st === "OPEN");
    }).map(function (e) {
      return { id: e.id, examId: e.id, t: e.title, m: "Ujian Sekolah", k: e.acc[cl].st, n: e.qs.length, src: e };
    });
    return customOpen.concat(DEF_EX);
  }
  function firstEx() { return exList()[0] || DEF_EX[0]; }
  // Menyusun soal untuk satu percobaan (pengacakan stabil berbasis id soal/pilihan + seed percobaan).
  function loadExam(ex, seed) {
    var src = (ex && ex.src) || { qs: DEF_Q, settings: {} };
    ARR = Sim.arrange(src, seed);
    Q = ARR.map(function (a) {
      var q = a.q, o = { id: q.id, t: q.t, q: q.html ? Rich.sanitize(q.html) : esc(q.text || ""), points: q.points != null && q.points !== "" ? Number(q.points) : (q.t === "es" ? 10 : 5), required: q.required !== false };
      if (q.t === "pg") {
        o.oi = a.optOrder; o.o = a.optOrder.map(function (j) { return q.opts[j] || "…"; });
        o.oid = a.optOrder.map(function (j) { return (q.optIds && q.optIds[j]) || String(j); });
        o.oimg = a.optOrder.map(function (j) { return (q.optImgs && q.optImgs[j]) || null; });
        o.oimgSize = a.optOrder.map(function (j) { return (q.optImgSizes && q.optImgSizes[j]) || null; });
      }
      return o;
    });
  }
  function imgHtml(q, i) {
    var s = q.oimg && q.oimg[i];
    var w = q.oimgSize && q.oimgSize[i];
    var st = w ? ' style="width:' + w + 'px;max-width:100%;height:auto;"' : '';
    return s && /^data:image\/(png|jpeg|gif|webp);base64,/.test(s) ? '<img class="opt-img" src="' + s + '"' + st + ' alt="">' : "";
  }
  // Mencatat jawaban (diurutkan sesuai susunan siswa) ke penyimpanan simulasi; pilihan dipetakan ke id pilihan asli.
  function recordAns() {
    if (!st.attemptId) return null;
    var answers = {};
    Object.keys(st.ans).forEach(function (k) {
      var q = Q[+k], v = st.ans[k].v; if (!q) return;
      if (q.t === "pg") { var ix = "ABCDE".indexOf(v); answers[q.id] = { optId: q.oid[ix], optIndex: q.oi[ix] }; } else answers[q.id] = { value: v };
    });
    return Sim.updateAttempt(st.attemptId, { answered: Object.keys(st.ans).length, answers: answers });
  }
  function markSubmitted() {
    if (!st.attemptId || st.submitted) return; st.submitted = true;
    var nrev = Q.filter(function (q) { return q.t === "es" || q.t === "js"; }).length;
    Sim.updateAttempt(st.attemptId, { status: "SUBMITTED", submittedAt: new Date().toISOString(), answered: Object.keys(st.ans).length, review: nrev });
  }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };

  var WARN_TRI = '<svg class="warn-tri" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';

  /* ---------- komponen status (dipisah per sumbu) ---------- */
  var ICONS_ACCESS = {
    lockClosed: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    circleCheck: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>'
  };
  function accessBadge(k) {
    var m = {
      NOT_OPEN: ["neutral", ICONS_ACCESS.lockClosed, "Belum dimulai"],
      OPEN: ["positive", ICONS_ACCESS.clock, "Sedang berlangsung"],
      ACCESS_CLOSED: ["caution", ICONS_ACCESS.lockClosed, "Akses Ditutup"],
      COMPLETED: ["info", ICONS_ACCESS.circleCheck, "Selesai"]
    }[k] || ["neutral", ICONS_ACCESS.lockClosed, "Belum dimulai"];
    return '<span class="exam-st st-' + m[0] + '"><span class="exam-st-ic" aria-hidden="true">' + m[1] + '</span><span class="exam-st-tx">' + m[2] + "</span></span>";
  }
  function overall() {
    var ks = Object.keys(st.ans); if (!ks.length) return "SYNCED";
    var s = ks.map(function (k) { return st.ans[k].s; });
    if (s.indexOf("SYNC_FAILED") >= 0) return "SYNC_FAILED"; if (s.indexOf("SYNCING") >= 0) return "SYNCING"; if (s.indexOf("LOCAL_ONLY") >= 0) return "LOCAL_ONLY"; return "SYNCED";
  }
  function unsynced() { return Object.keys(st.ans).filter(function (k) { return st.ans[k].s !== "SYNCED"; }).length; }
  function pill() {
    var o = overall(), m = { LOCAL_ONLY: ["caution", "📱", "Tersimpan di Perangkat"], SYNCING: ["caution", "⟳", "Menyinkronkan jawaban…"], SYNCED: ["positive", "☁✓", "Tersinkron ke Server"], SYNC_FAILED: ["caution", "☁!", "Belum Terkirim"] }[o];
    return '<button class="pillb tone-' + m[0] + '" id="pill" aria-label="Status pengiriman jawaban: ' + m[2] + '. Buka peta soal." onclick="D.ov(\'map\')"><span aria-hidden="true">' + m[1] + "</span>" + m[2] + "</button>";
  }
  function pillNote() {
    if (st.saving) return '<div class="proc-state" id="pnote" role="status"><span aria-hidden="true">💾</span> Menyimpan jawaban… Jawabanmu aman tersimpan di perangkat ini.</div>';
    var o = overall();
    if (o === "SYNCING") return '<div class="proc-state" id="pnote" role="status"><span aria-hidden="true">⟳</span> Menyinkronkan jawaban… Jawabanmu aman tersimpan di perangkat ini.</div>';
    return o === "SYNCED" ? "" : '<div class="help" id="pnote">Jawabanmu aman tersimpan di perangkat ini dan akan otomatis dikirim saat sinyal kembali.</div>';
  }
  function retryBtn() { return unsynced() > 0 ? '<button class="big" onclick="D.retry()" title="Hanya mencoba ulang pengiriman jawaban yang belum dikonfirmasi server. Tidak membuat percobaan baru, tidak menggandakan jawaban, tidak menghapus data lokal.">Kirim Ulang Sekarang</button><div class="help center">Hanya mengirim ulang jawaban yang belum dikonfirmasi server (tanpa membuat percobaan baru).</div>' : ""; }
  function offBanner() { return st.online ? "" : '<div class="banner tone-caution warn-row" role="alert">' + WARN_TRI + "<span>Tidak ada sinyal. Jawabanmu tetap aman di perangkat ini.</span></div>"; }
  function top(back, title) { return '<div class="top">' + (back ? '<button class="back" aria-label="Kembali" onclick="D.go(\'' + back + "')\">←</button>" : "") + (title ? '<div class="help"><b>' + title + "</b></div>" : "") + "</div>"; }
  function skel(n, label) { var o = ""; for (var i = 0; i < n; i++) o += '<div class="skel"></div>'; return '<div aria-busy="true" aria-label="Memuat"><div class="proc-state" role="status"><span aria-hidden="true">⏳</span> ' + (label || "Memuat ujian…") + "</div>" + o + "</div>"; }
  function errBox(msg, fn) { return '<div class="center"><div class="bigicon" style="color:var(--caution-fg)">' + WARN_TRI.replace('width="20" height="20"', 'width="44" height="44"') + '</div><div class="title">' + msg + '</div><button class="big primary" onclick="D.state(\'normal\')">Coba Lagi</button></div>'; }
  function note(txt) { return '<div class="opennote"><b>CATATAN DESAIN (tidak tampil di aplikasi):</b> ' + txt + "</div>"; }

  function isExamPub(att) {
    if (st.simPub !== undefined && st.simPub !== null) return !!st.simPub;
    var cl = (att && att.cls) || ((st.cls || 4) + (st.grp || "A"));
    var eid = att && (att.examId || att.id);
    if (window.parent && window.parent.S && window.parent.S.isPublished) {
      return !!window.parent.S.isPublished(eid, cl);
    }
    if (window.Sim && typeof Sim.isPublished === "function") {
      return !!Sim.isPublished(eid, cl);
    }
    return false;
  }

  /* ---------- layar ---------- */
  var S = {};
  S.A01 = function () {
    if (st.pstate === "error") return '<div class="center" style="margin-top:80px"><div class="bigicon" style="color:var(--caution-fg)">' + WARN_TRI.replace('width="20" height="20"', 'width="44" height="44"') + '</div><div class="title">Belum bisa terhubung. Coba lagi ya.</div><button class="big primary" onclick="D.state(\'normal\')">Coba Lagi</button>' + (Object.keys(st.ans).length ? '<button class="big" onclick="D.go(\'A15\')">Lanjutkan Ujian</button>' : "") + "</div>";
    return '<div class="center" style="margin-top:110px"><div style="font-weight:700;font-size:22px">' + esc(st.appName) + '</div><div class="help">' + esc(st.schoolName) + '</div><div class="bigicon" style="margin-top:24px" aria-hidden="true">⏳</div><div class="proc-state" role="status">Memuat ujian…</div><div class="help">Menyiapkan ruang ujian siswa…</div></div>';
  };
  S.A00 = function () {
    var cl = (st.cls || 4) + (st.grp || "A");
    var studentName = st.name || "Siswa";
    var myAtts = st.stuUid ? Sim.attempts().filter(function (a) { return a.studentUid === st.stuUid; }) : [];

    // Card Notifikasi Status Pengumuman Hasil Pelajaran (Sudah / Belum Dipublikasikan Guru)
    var notifCard = "";
    if (myAtts.length > 0) {
      var nPub = myAtts.filter(function (a) { return isExamPub(a); }).length;
      var rows = myAtts.map(function (att) {
        var pub = isExamPub(att);
        var subj = att.examTitle || "Ujian Sekolah";
        return '<div style="padding:10px;margin-top:6px;border-radius:var(--radius-sm);background:var(--slate-50);border:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:8px">' +
          '<div>' +
            '<div style="font-weight:700;font-size:14px">' + esc(subj) + '</div>' +
            '<div class="help" style="font-size:12px;margin-top:2px">' +
              (pub ? '<span style="color:var(--positive-fg);font-weight:600">Bapak/Ibu Guru sudah mengumumkan nilai resmi.</span>' :
                     '<span>Sedang diperiksa Guru (nilai resmi belum dirilis).</span>') +
            '</div>' +
          '</div>' +
          '<div style="text-align:right;flex-shrink:0">' +
            (pub ? '<span class="badge tone-positive" style="font-size:11px;font-weight:700;display:inline-block">✔ SUDAH DIPUBLIKASIKAN</span>' :
                   '<span class="badge tone-caution" style="font-size:11px;font-weight:700;display:inline-block">⏳ BELUM DIPUBLIKASIKAN</span>') +
          '</div>' +
        '</div>';
      }).join("");

      notifCard = '<div class="card notif-card" style="margin-top:10px;border-top:3px solid var(--primary)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">' +
          '<div style="font-weight:700;font-size:15px;display:flex;align-items:center;gap:6px">' +
            '<span aria-hidden="true">📢</span> Status Pengumuman Hasil Pelajaran' +
          '</div>' +
          '<span class="badge tone-neutral" style="font-size:11px">' + nPub + ' dari ' + myAtts.length + ' Diumumkan</span>' +
        '</div>' +
        '<div class="help" style="font-size:12px">Notifikasi status publikasi nilai per pelajaran dari Bapak/Ibu Guru:</div>' +
        rows +
        '<button class="big' + (nPub > 0 ? ' primary' : '') + '" style="margin-top:10px" onclick="D.go(\'A17\')">' +
          (nPub > 0 ? 'Buka Nilai yang Sudah Diumumkan →' : 'Lihat Detail Bukti Pengiriman →') +
        '</button>' +
      '</div>';
    } else {
      notifCard = '<div class="card notif-card" style="margin-top:10px;background:var(--slate-50)">' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          '<span aria-hidden="true" style="font-size:18px">📢</span>' +
          '<span style="font-weight:700;font-size:14px">Notifikasi Pengumuman Hasil Pelajaran</span>' +
        '</div>' +
        '<div class="help" style="margin-top:6px;font-size:12px">' +
          'Kamu belum mengumpulkan ujian. Kartu notifikasi ini akan menampilkan status per mata pelajaran apakah nilaimu <b>Sudah Dipublikasikan</b> atau <b>Belum Dipublikasikan</b> oleh Guru setelah kamu mengerjakan ujian.' +
        '</div>' +
      '</div>';
    }

    return '<div class="card" style="margin-top:4px;padding:14px;border-left:4px solid var(--primary)">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
        '<div>' +
          '<div class="help">Selamat belajar,</div>' +
          '<div class="title" style="margin:2px 0 4px;font-size:20px">' + esc(studentName) + '</div>' +
          '<span class="badge tone-positive" style="font-size:12px">Kelas ' + esc(cl) + '</span>' +
        '</div>' +
        '<button class="pillb tone-neutral" style="font-size:12px;padding:4px 8px" onclick="D.switchStudent()" title="Ganti siswa atau keluar dengan aman">Ganti Siswa ↩</button>' +
      '</div>' +
    '</div>' +
    offBanner() +
    notifCard +
    '<div class="title" style="margin-top:14px;font-size:18px">Pilih Layanan</div>' +
    '<div class="card" style="margin-top:8px">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
        '<div style="font-size:28px" aria-hidden="true">📝</div>' +
        '<div><div style="font-weight:700;font-size:16px">Ujian Sekolah</div><div class="help">Kerjakan ujian yang dibuka untuk kelasmu.</div></div>' +
      '</div>' +
      '<button class="big primary" style="margin-top:10px" onclick="D.go(\'A04\')">Buka Daftar Ujian →</button>' +
    '</div>' +
    '<div class="card" style="margin-top:10px">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
        '<div style="font-size:28px" aria-hidden="true">📊</div>' +
        '<div><div style="font-weight:700;font-size:16px">Lihat Hasil</div><div class="help">Lihat riwayat ujian dan nilai yang sudah diumumkan.</div></div>' +
      '</div>' +
      '<button class="big" style="margin-top:10px" onclick="D.go(\'A17\')">Lihat Hasil Ujian →</button>' +
    '</div>';
  };
  S.A02 = function () {
    var grades = getSystemGrades();
    var b;
    if (st.pstate === "loading") b = skel(2, "Memuat kelas…");
    else if (st.pstate === "error") b = errBox("Belum bisa dimuat. Coba lagi ya.");
    else if (!grades.length) b = '<div class="center" style="margin-top:30px"><div class="bigicon">🏫</div><div class="title">Belum ada data kelas pada sistem</div><div class="help">Hubungi Administrator atau Bapak/Ibu Guru untuk menyiapkan kelas.</div></div>';
    else b = '<div class="grid2">' + grades.map(function (n) { return '<button class="big" onclick="D.pickCls(' + n + ')">Kelas ' + n + "</button>"; }).join("") + "</div>";
    return '<div class="help"><b>' + esc(st.schoolName) + '</b></div><div class="title">Kamu kelas berapa?</div>' + offBanner() + (st.online ? "" : '<div class="help">Perlu sinyal untuk melihat ujian.</div>') + b;
  };
  S.A03 = function () {
    var grade = st.cls || 4;
    var rombels = getRombelsForGrade(grade);
    var body;
    if (!rombels.length) {
      body = '<div class="box tone-neutral" style="margin-top:8px">Belum ada rombel untuk Kelas ' + grade + '. Hubungi Bapak/Ibu Guru.</div>';
    } else {
      body = rombels.map(function (rc) {
        var grp = rc.replace(/^\d+/, "");
        return '<button class="big" onclick="D.selectRombel(\'' + esc(grp) + '\')">Kelompok ' + esc(grp) + ' (' + esc(rc) + ')</button>';
      }).join("");
    }
    return top("A02", "Kelas " + grade) + '<div class="title">Kelompokmu yang mana?</div>' + body;
  };
  S.A03B = function () {
    var cl = (st.cls || 4) + (st.grp || "A");
    var list = window.Sim ? Sim.roster(cl) : [];
    var body;
    if (!list.length) {
      body = '<div class="box tone-neutral" style="margin-top:8px">Belum ada nama siswa untuk Kelas ' + esc(cl) + '. Tanyakan ke Bapak/Ibu Guru.</div>';
    } else {
      var names = list.map(function (s) { return s.name; });
      var dupNames = names.filter(function (n, i) { return names.indexOf(n) !== i; });
      var dupBanner = dupNames.length ? '<div class="banner tone-caution warn-row" role="alert" style="margin-bottom:8px">' + WARN_TRI + '<span>Ada siswa dengan nama yang sama di kelas ini. Pilih namamu, lalu gunakan ID Siswa unikmu pada langkah berikutnya (D-58).</span></div>' : "";
      var err = st.nameErr ? '<div class="box tone-caution warn-row" role="alert">' + WARN_TRI + '<span>' + esc(st.nameErr) + '</span></div>' : "";
      body = dupBanner + '<div class="help" style="margin-bottom:6px">Pilih namamu dari daftar berikut:</div><div class="stu-list" style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto">' +
        list.map(function (s) {
          var isSel = st.selUid === s.uid;
          return '<button class="big' + (isSel ? ' primary' : '') + '" style="text-align:left;padding:12px 14px;margin:0" onclick="D.pickStudent(\'' + esc(s.uid) + '\')">' +
            '<span style="font-weight:700">' + esc(s.name) + '</span>' +
            '</button>';
        }).join("") + '</div>' + err +
        '<button class="big primary" style="margin-top:12px" onclick="D.nextName()">Lanjut</button>';
    }
    return top("A03", "Kelas " + (st.cls || 4) + (st.grp || "A")) + '<div class="title">Siapa namamu?</div>' + offBanner() + body;
  };
  S.A04 = function () {
    var cl = "Kelas " + (st.cls || 4) + (st.grp || "A");
    var backTarget = st.verified ? "A00" : "A03";
    var body;
    if (st.pstate === "loading") body = skel(3, "Memuat ujian…");
    else if (st.pstate === "error") body = errBox("Daftar ujian belum bisa dimuat.");
    else if (st.pstate === "empty") body = '<div class="center"><div class="bigicon">📭</div><div class="title">Belum ada ujian untuk ' + cl + " saat ini.</div></div>";
    else if (!exList().length) body = '<div class="center"><div class="title">Belum ada ujian siap untuk ' + cl + '.</div></div>'; else body = exList().map(function (e) {
      var myAtt = st.stuUid ? Sim.attempts().filter(function (a) { return a.studentUid === st.stuUid && (String(a.examId) === String(e.id) || a.examId === e.examId); })[0] : null;
      var isSubmitted = myAtt && myAtt.status === "SUBMITTED";
      var actBtn;
      if (isSubmitted) {
        actBtn = '<button class="big" onclick="D.go(\'A17\')">Sudah Dikerjakan (Lihat Hasil)</button>';
      } else if (e.k === "OPEN" && !st.locked) {
        actBtn = '<button class="big primary" onclick="D.pickExam(\'' + e.id + '\')">Pilih Ujian Ini</button>';
      } else if (e.k === "OPEN" && st.locked && st.remedial === "ACTIVE") {
        actBtn = '<button class="big primary" onclick="D.pickExam(\'' + e.id + '\')">Ikuti Ujian (Izin Remedial)</button>';
      } else {
        actBtn = '<button class="big" disabled>Pilih Ujian Ini</button>';
      }
      return '<div class="card"><div style="font-weight:700">' + e.t + '</div><div class="help">' + (e.m || "Ujian Sekolah") + " · " + (e.n || Q.length) + ' soal (contoh)</div><div style="margin:6px 0">' + accessBadge(e.k) + "</div>" + actBtn + "</div>";
    }).join("");
    var sessBanner = st.locked ?
      '<div class="banner tone-caution warn-row"><span aria-hidden="true">🔒</span> Sesi Operasional Ditutup' + (st.remedial === "ACTIVE" ? ' (Izin Remedial Aktif)' : '') + '</div>' :
      '<div class="banner tone-positive"><span aria-hidden="true">●</span> Sesi Operasional Aktif</div>';
    return top(backTarget, cl) + sessBanner + offBanner() + '<div class="title">Pilih ujianmu</div>' + body +
      '<div class="help">Status Sedang berlangsung belum menjamin bisa mulai. Pemeriksaan akhir dilakukan server (belum ada di prototipe ini).</div>';
  };
  S.A05 = function () {
    var cl = (st.cls || 4) + (st.grp || "A"), list = Sim.roster(cl);
    if (st.selUid) {
      var s = list.filter(function (x) { return x.uid === st.selUid; })[0];
      var selName = s ? s.name : (st.selName || st.name);
      var err = st.idErr ? '<div class="box tone-caution warn-row" role="alert" style="margin-top:8px">' + WARN_TRI + '<span>' + esc(st.idErr) + '</span></div>' : "";
      return top("A03B", selName) + '<div class="title">Masukkan ID Siswa</div>' +
        '<div class="help">Hai <b>' + esc(selName) + '</b>, masukkan ID Siswamu untuk memastikan ini benar kamu.</div>' + offBanner() +
        '<label class="help" for="sid" style="margin-top:10px;display:block">ID Siswa (Permanen)</label>' +
        '<input class="input mono" id="sid" aria-label="ID Siswa" placeholder="mis. SD-1001" autocomplete="off" value="' + esc(st.sid) + '" oninput="D.typeSid(this.value)">' +
        err +
        '<button class="big primary" style="margin-top:12px" onclick="D.verifyStudent()">Verifikasi &amp; Masuk</button>' +
        '<div class="help center" style="margin-top:8px">ID Siswa diberikan oleh sekolah dan bukan kata sandi. Kamu tetap bisa mengikuti ujian meski menggunakan HP teman.</div>';
    }
    var msg = { EMPTY: "Ketik namamu dulu ya (atau pilih dari daftar).", NOID: "Masukkan ID Siswamu dulu ya.", MISMATCH: "Nama dan ID Siswa tidak cocok. Periksa lagi, atau tanyakan ke Bapak/Ibu Guru." }[st.nres];
    var r = msg ? '<div class="box tone-caution warn-row" role="alert">' + WARN_TRI + "<span>" + msg + "</span></div>" : "";
    var body;
    if (!list.length) body = '<div class="box tone-neutral" style="margin-top:8px">Belum ada nama siswa untuk Kelas ' + cl + ". Tanyakan ke Bapak/Ibu Guru.</div>";
    else body = '<label class="help" for="nm" style="margin-top:8px;display:block">Pilih namamu</label><select class="input" id="nm" aria-label="Pilih namamu" onchange="D.pickName(this.value)"><option value="">Pilih namamu...</option>' +
      list.map(function (s) { return '<option value="' + esc(s.uid) + '"' + (st.stuUid === s.uid ? " selected" : "") + ">" + esc(s.name) + "</option>"; }).join("") + "</select>" +
      '<label class="help" for="sid" style="margin-top:10px;display:block">Masukkan ID Siswamu</label><input class="input" id="sid" aria-label="ID Siswa" placeholder="ID Siswa" autocomplete="off" value="' + esc(st.sid) + '" oninput="D.typeSid(this.value)">' + r +
      '<button class="big primary" onclick="D.next()">Lanjut</button><div class="help center">ID Siswa dipakai untuk memastikan ini benar kamu. ID Siswa bukan kata sandi.</div>';
    return top(st.viaRem ? "A12" : "A04", st.exam ? st.exam.t : "") + '<div class="title">Siapa kamu?</div><div class="help">Pilih namamu, lalu masukkan ID Siswamu. Nama ini akan terlihat oleh Bapak/Ibu Guru.</div>' + offBanner() + body +
      (st.pstate === "loading" ? '<div class="proc-state center">Memuat ujian...</div>' : "");
  };
  S.A17 = function () {
    var backTarget = st.verified ? "A00" : "A02";
    var studentName = st.name || "Siswa";
    var myAtts = st.stuUid ? Sim.attempts().filter(function (a) { return a.studentUid === st.stuUid; }) : [];
    var body;
    if (!myAtts.length) {
      body = '<div class="center" style="margin-top:40px"><div class="bigicon">📭</div><div class="title">Belum ada hasil ujian</div><div class="help">Kamu belum memiliki riwayat ujian yang sudah dikirim.</div></div>';
    } else {
      body = myAtts.map(function (att) {
        var isPub = isExamPub(att);
        var ex = exList().filter(function (e) { return String(e.id) === String(att.examId) || e.examId === String(att.examId); })[0];
        var subj = (ex && ex.m) ? ex.m : (att.examTitle || "Ujian Sekolah");
        var finalScoreVal = att.score != null ? att.score : (att.finalScore != null ? att.finalScore : 85);
        var provScoreVal = att.provisionalScore != null ? att.provisionalScore : (att.autoScore != null ? att.autoScore : null);
        var attId = att.id || att.examId;

        if (isPub) {
          return '<div class="card" style="margin-top:10px;padding:16px">' +
            '<div style="font-weight:700;font-size:18px;color:var(--slate-900)">' + esc(subj) + '</div>' +
            '<div style="font-size:32px;font-weight:800;color:var(--primary);margin:10px 0">' + esc(finalScoreVal) + ' / 100</div>' +
            '<button class="big primary" style="margin-top:6px" onclick="D.showResultDetail(\'' + esc(attId) + '\')">Lihat Detail Hasil</button>' +
          '</div>';
        } else {
          var scoreHtml = provScoreVal != null ?
            '<div style="font-size:30px;font-weight:800;color:var(--slate-800);margin:8px 0">' + esc(provScoreVal) + ' / 100</div>' :
            '<div style="font-size:15px;font-weight:600;color:var(--slate-600);margin:8px 0">Sedang diperiksa Guru</div>';

          return '<div class="card" style="margin-top:10px;padding:16px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center">' +
              '<div style="font-weight:700;font-size:18px;color:var(--slate-900)">' + esc(subj) + '</div>' +
              '<span class="badge tone-caution" style="font-size:11px;font-weight:600;padding:2px 8px">Nilai sementara</span>' +
            '</div>' +
            scoreHtml +
            '<button class="big" style="margin-top:6px" onclick="D.showResultDetail(\'' + esc(attId) + '\')">Lihat Detail Hasil</button>' +
          '</div>';
        }
      }).join("");
    }
    return top(backTarget, "Hasil Ujian") + '<div class="title">Hasil Ujian Saya</div>' +
      '<div class="help">Riwayat hasil ujian untuk <b>' + esc(studentName) + '</b></div>' + offBanner() + body;
  };
  S.A06 = function () {
    return top("A05", st.exam ? st.exam.t : "") + '<div class="title">Sebelum mulai</div><div class="help">' + (st.exam ? st.exam.m : "") + " · " + Q.length + ' soal (contoh)</div><div class="card" style="margin-top:8px">• Jawabanmu tersimpan otomatis di perangkat ini.<br>• Jawabanmu dikirim ke server saat ada sinyal.<br>• Jawaban baru dianggap terkirim setelah ada tanda berhasil.<br>• Kamu bisa kembali ke soal sebelumnya.<br>• Tidak ada batas waktu per orang. Kerjakan dengan tenang.</div>' +
      '<div class="box tone-caution warn-row" role="note">' + WARN_TRI + '<span><b>Penting:</b> Jangan pindah ke aplikasi atau layar lain selama ujian berlangsung.</span></div>' +
      '<button class="big primary" onclick="D.start()">Mulai Ujian</button>' +
      note("<b>OQ-17 TERBUKA &amp; BATASAN TEKNIS:</b> Di prototipe simulasi ini, perpindahan aplikasi/tab memunculkan peringatan simulasi. Penguncian penuh tingkat sistem operasi Android memerlukan kapabilitas level aplikasi/OS pada aplikasi Android asli.");
  };
  S.A07 = function () {
    var q = Q[st.qi], a = st.ans[st.qi], ans = a ? a.v : "", done = Object.keys(st.ans).length, ar = "";
    if (st.pstate === "loading") ar = skel(2, "Memuat ujian…");
    else if (q.t === "pg") ar = q.o.map(function (o, i) { var L = "ABCDE"[i], sel = ans === L; return '<button class="opt' + (sel ? " sel" : "") + '" aria-pressed="' + sel + '" onclick="D.ans(\'' + L + '\')"><span class="ltr">' + (sel ? "✓" : L) + '</span><span class="otxt" dir="auto">' + esc(o) + imgHtml(q, i) + "</span></button>"; }).join("");
    else if (q.t === "bs") ar = ["Benar", "Salah"].map(function (o) { var sel = ans === o; return '<button class="opt' + (sel ? " sel" : "") + '" aria-pressed="' + sel + '" onclick="D.ans(\'' + o + '\')"><span class="ltr">' + (sel ? "✓" : "○") + "</span>" + o + "</button>"; }).join("");
    else if (q.t === "js") ar = '<input class="input" aria-label="Jawabanmu" placeholder="Ketik jawabanmu" value="' + esc(ans) + '" oninput="D.txt(this.value)">';
    else ar = '<textarea class="input" aria-label="Jawabanmu" placeholder="Tulis jawabanmu" oninput="D.txt(this.value)">' + esc(ans) + "</textarea>";
    var last = st.qi === Q.length - 1, anim = st.anim; st.anim = false;
    return '<div class="top" style="justify-content:space-between;margin-bottom:2px"><div class="help"><b>Soal ' + (st.qi + 1) + " dari " + Q.length + ' (contoh)</b> · Poin: <b class="num">' + (q.points || 5) + '</b>' + (q.required !== false ? ' · <span style="color:var(--caution-fg);font-weight:600">Wajib diisi</span>' : '') + '</div><div class="help" id="qdone">Terjawab: <b>' + done + "/" + Q.length + '</b></div></div><div class="prog" role="progressbar" aria-valuenow="' + done + '" aria-valuemin="0" aria-valuemax="' + Q.length + '"><i id="qprog" style="width:' + (done / Q.length * 100) + '%"></i></div>' +
      '<div class="top" style="justify-content:space-between">' + pill() + '<button class="pillb tone-neutral" onclick="D.ov(\'map\')" aria-label="Peta soal">▦ Peta</button></div>' + offBanner() + '<div id="pnote-wrap">' + pillNote() + "</div>" +
      '<div class="qcard' + (anim ? " enter" : "") + '" style="margin-top:8px">' + q.q + "</div>" + ar + '<div class="help" style="font-size:12px;margin:2px 0 8px">Simulasi prototipe: penyimpanan perangkat &amp; sinkronisasi server disimulasikan di memori peramban.</div>' +
      '<div class="qnav"><button class="big" ' + (st.qi === 0 ? "disabled" : "") + ' onclick="D.nav(-1)">← Sebelumnya</button><button class="big primary" onclick="D.nav(1)">' + (last ? "Periksa & Kirim" : "Berikutnya →") + "</button></div>";
  };
  S.A10 = function () {
    if (st.sub === "WAIT" && unsynced() === 0) st.sub = "OK";
    if (st.sub === "OK") markSubmitted();
    if (st.sub === "WAIT") return '<div class="center" style="margin-top:20px"><div class="bigicon" style="color:var(--caution-fg)">' + WARN_TRI.replace('width="20" height="20"', 'width="44" height="44"') + '</div><div class="title">Jawabanmu belum tersinkron</div><div>Jawabanmu aman di perangkat ini. Belum dihitung terkirim. Aplikasi mencoba lagi otomatis saat ada sinyal.</div><div style="margin:10px 0">' + pill() + "</div></div>" + offBanner() + retryBtn() + '<div class="help center">Jangan hapus data aplikasi dulu.</div>';
    var res;
    if (st.pstate === "loading") res = skel(1, "Memuat ujian…");
    else if (st.pstate === "error") res = '<div class="box tone-caution warn-row">' + WARN_TRI + '<span>Hasil belum bisa dimuat. Pengirimanmu tetap aman.</span></div><button class="big" onclick="D.state(\'normal\')">Coba Lagi</button>';
    else if (st.variant === "H1") res = '<div class="card center"><b>Hasilmu belum tersedia.</b><div class="help">Guru masih memeriksa.</div></div>';
    else if (st.variant === "H2") res = '<div class="card center"><div class="help">Nilai Sementara (otomatis) <span class="sample">DATA CONTOH</span></div><div style="font-size:34px;font-weight:700" class="num">70 / 100</div><div class="help">Masih sementara. Guru belum selesai memeriksa. Nilai akhir dapat berubah.</div></div>';
    else res = '<div class="card center"><div class="help">Nilai Akhir <span class="sample">DATA CONTOH</span></div><div style="font-size:34px;font-weight:700" class="num">85 / 100</div><div class="help">Sudah diperiksa guru.</div></div>';
    return '<div class="center" style="margin-top:10px"><div class="bigicon" style="color:var(--positive-fg)">✔</div><div class="title">Jawabanmu berhasil dikirim</div><div class="help">' + (st.exam ? st.exam.t : "Ujian Contoh 1") + ' · Kelas 4A (contoh)<br>Diterima server: {waktu server}</div></div>' +
      (st.late ? '<div class="box tone-info">Jawabanmu diterima setelah akses ditutup. Jawaban yang memerlukan pemeriksaan manual akan diperiksa oleh Guru.</div>' : "") + res +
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
    return '<div class="title">Kondisi gangguan &amp; status proses</div><div class="help">Contoh tampilan state proses dan peringatan untuk siswa:</div>' +
      '<div class="card"><b> Tiga status proses utama</b><div class="proc-state" style="margin-top:6px"><span aria-hidden="true">⏳</span> Memuat ujian…</div><div class="proc-state" style="margin-top:4px"><span aria-hidden="true">💾</span> Menyimpan jawaban…</div><div class="proc-state" style="margin-top:4px"><span aria-hidden="true">⟳</span> Menyinkronkan jawaban…</div></div>' +
      '<div class="card"><b>Offline di daftar</b><div class="banner tone-caution warn-row" style="margin-top:6px">' + WARN_TRI + '<span>Tidak ada sinyal. Daftar terakhir dimuat {waktu}.</span></div></div>' +
      '<div class="card"><b>Offline saat mengerjakan</b><div class="help">Hanya penanda pengiriman berubah. Soal tetap berjalan dan jawaban disimpan lokal.</div><div style="margin-top:6px"><span class="pillb tone-caution">📱 Tersimpan di Perangkat</span></div></div>' +
      '<div class="card"><b>Server sibuk</b><div class="box tone-caution warn-row">' + WARN_TRI + '<span>Server sedang sibuk. Coba lagi sebentar ya.</span></div><button class="big" onclick="D.toastMsg(\'Simulasi: coba lagi\')">Coba Lagi</button></div>' +
      '<div class="card"><b>Data di perangkat tidak terbaca</b><div class="box tone-caution warn-row">' + WARN_TRI + '<span>Ada masalah pada data di perangkat ini. Jangan hapus aplikasi. Panggil Bapak/Ibu Guru.</span></div></div>' + note("Pemulihan data lokal rusak menunggu kebijakan ARCHITECTURE.");
  };
  S.A15 = function () {
    var n = Object.keys(st.ans).length;
    return '<div class="center" style="margin-top:20px"><div class="bigicon">🔄</div><div class="title">Ujian ' + (st.exam ? st.exam.t : "Ujian Contoh 1") + " belum selesai</div><div>Kamu masih mengerjakan ujian ini.<br>Jawaban di perangkat ini: <b>" + n + ' soal</b>.</div><div style="margin:10px 0">' + pill() + '</div></div><button class="big primary" onclick="D.resume()">Lanjutkan Ujian</button><button class="big" onclick="D.go(\'A02\')">Kembali ke Awal</button><div class="help center">Jawabanmu tetap tersimpan.</div>';
  };
  S.A16 = function () {
    return '<div class="center" style="margin-top:40px"><div class="bigicon" style="color:var(--caution-fg)">' + WARN_TRI.replace('width="20" height="20"', 'width="44" height="44"') + '</div><div class="title">Belum bisa memulai ujian</div><div>Aplikasi belum bisa memeriksa ke server. Ujian baru belum bisa dimulai tanpa pemeriksaan itu. Kalau kamu sedang mengerjakan ujian, jawabanmu tetap aman.</div></div>' + offBanner() + '<button class="big primary" onclick="D.retry16()">Coba Lagi</button>';
  };

  /* ---------- overlay: A08, A09, dialog ---------- */
  function overlay() {
    var o = st.ov; if (!o) return "";
    var done = Object.keys(st.ans).length;
    if (o === "map") {
      var c = {}; Object.keys(st.ans).forEach(function (k) { c[st.ans[k].s] = (c[st.ans[k].s] || 0) + 1; });
      return '<div class="ov" onclick="if(event.target===this)D.ov(null)"><div class="sheet" role="dialog" aria-label="Peta soal"><div style="display:flex;justify-content:space-between"><div class="title" style="margin:0">Peta Soal</div><button class="back" aria-label="Tutup" onclick="D.ov(null)">✕</button></div><div class="help">Sudah dijawab ' + done + " · Belum dijawab " + (Q.length - done) + '</div><div class="nums">' + Q.map(function (q, i) { return '<button class="' + (st.ans[i] ? "done " : "") + (i === st.qi ? "cur" : "") + '" aria-label="Soal ' + (i + 1) + (st.ans[i] ? ", sudah dijawab" : ", belum dijawab") + '" onclick="D.jumpQ(' + i + ')">' + (i + 1) + (st.ans[i] ? "✓" : "") + "</button>"; }).join("") + '</div><div class="help">✓ dijawab · kotak tebal = soal sekarang</div><div class="title" style="font-size:18px;margin-top:8px">Status pengiriman jawaban</div>' +
        [["SYNCED", "☁✓ Tersinkron ke Server", "positive"], ["LOCAL_ONLY", "📱 Tersimpan di Perangkat", "caution"], ["SYNCING", "⟳ Menyinkronkan jawaban…", "caution"], ["SYNC_FAILED", "☁! Belum Terkirim", "caution"]].map(function (x) { return c[x[0]] ? '<div style="margin:4px 0"><span class="pillb tone-' + x[2] + '">' + x[1] + "</span> " + c[x[0]] + " jawaban</div>" : ""; }).join("") +
        retryBtn() + '<div class="help">Jawaban di perangkat belum dianggap terkirim resmi sampai server mengonfirmasi.</div></div></div>';
    }
    if (o === "confirm") {
      var blank = Q.map(function (q, i) { return st.ans[i] ? null : i + 1; }).filter(Boolean);
      var reqBlank = Q.map(function (q, i) { return (q.required !== false && (!st.ans[i] || !String(st.ans[i].v || "").trim())) ? i + 1 : null; }).filter(Boolean);
      return '<div class="ov mid"><div class="sheet" role="dialog" aria-label="Konfirmasi pengiriman"><div class="title">Kirim ujian sekarang?</div><div>Kamu menjawab ' + done + " dari " + Q.length + " soal.</div>" +
        (blank.length ? '<div class="box tone-caution warn-row">' + WARN_TRI + "<span>" + blank.length + " soal belum dijawab: " + blank.join(", ") + "</span></div>" : "") +
        (st.reqErr && reqBlank.length ? '<div class="box tone-caution warn-row" role="alert">' + WARN_TRI + '<span>Soal wajib diisi belum lengkap (nomor ' + reqBlank.join(", ") + '). Isi dulu ya sebelum mengirim.</span></div>' : "") +
        (unsynced() > 0 ? '<div class="help">' + unsynced() + " jawaban masih menunggu dikirim ke server. Aplikasi akan mengirimnya dulu.</div>" : "") + '<div class="help">Pengiriman dianggap berhasil setelah server mengonfirmasi.</div>' + (st.sendFail ? '<div class="box tone-caution warn-row" role="alert">' + WARN_TRI + "<span>Belum berhasil terkirim. Jawabanmu aman.</span></div>" : "") +
        '<button class="big" ' + (st.sending ? "disabled" : "") + ' onclick="D.ov(null)">Periksa Lagi</button><button class="big primary" ' + (st.sending ? "disabled" : "") + ' onclick="D.send()">' + (st.sending ? "Menyinkronkan jawaban…" : st.sendFail ? "Coba Lagi" : "Ya, Kirim") + "</button></div></div>";
    }
    if (o === "exit") return '<div class="ov mid"><div class="sheet" role="dialog" aria-label="Peringatan keluar ujian"><div class="box tone-caution warn-row" role="alert">' + WARN_TRI + '<span><b>Peringatan:</b> Kamu menekan tombol keluar dari layar ujian.</span></div><div class="title">Keluar dari ujian?</div><div>Jawabanmu tetap tersimpan di perangkat ini. Sebaiknya selesaikan ujian terlebih dahulu.</div><button class="big primary" onclick="D.ov(null)">Tetap di Ujian</button><button class="big" onclick="D.ov(null);D.go(\'A15\')">Keluar</button></div></div>';
    if (o === "switch") return '<div class="ov mid"><div class="sheet" role="dialog" aria-label="Peringatan pindah aplikasi"><div class="box tone-caution warn-row" role="alert">' + WARN_TRI + '<span><b>Peringatan:</b> Kamu terdeteksi keluar dari layar ujian atau membuka aplikasi/tab lain.</span></div><div class="title">Kamu sempat membuka aplikasi lain</div><div>Kerjakan ujian di sini saja ya. Jawabanmu tetap aman dan tidak hilang.</div><button class="big primary" onclick="D.ov(null)">Lanjut Kerjakan</button>' + note("<b>OQ-17 TERBUKA &amp; BATASAN TEKNIS:</b> Penguncian penuh sistem operasi Android memerlukan kapabilitas level aplikasi/OS pada implementasi Android asli. Pesan tidak menuduh curang.") + "</div></div>";
    if (o === "resultDetail") {
      var attId = st.viewAttId;
      var att = Sim.attempts().filter(function (a) { return String(a.id) === String(attId) || String(a.examId) === String(attId); })[0];
      if (!att) return "";
      var isPub = isExamPub(att);
      var ex = exList().filter(function (e) { return String(e.id) === String(att.examId) || e.examId === String(att.examId); })[0];
      var subj = (ex && ex.m) ? ex.m : (att.examTitle || "Ujian Sekolah");
      var pendingReviews = att.review || 0;
      var submittedTime = att.submittedAt ? new Date(att.submittedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WITA" : "Tersimpan";
      var finalScoreVal = att.score != null ? att.score : (att.finalScore != null ? att.finalScore : 85);
      var provScoreVal = att.provisionalScore != null ? att.provisionalScore : (att.autoScore != null ? att.autoScore : 70);

      return '<div class="ov mid" onclick="if(event.target===this)D.ov(null)"><div class="sheet" role="dialog" aria-label="Detail Hasil Ujian">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
          '<div class="title" style="margin:0;font-size:18px">Detail Hasil Ujian</div>' +
          '<button class="back" aria-label="Tutup" onclick="D.ov(null)">✕</button>' +
        '</div>' +
        '<div style="font-weight:700;font-size:16px;color:var(--slate-900)">' + esc(subj) + '</div>' +
        (att.examTitle && att.examTitle !== subj ? '<div class="help" style="font-size:12px;margin-top:2px">' + esc(att.examTitle) + '</div>' : '') +
        '<div class="box tone-neutral" style="margin:10px 0;font-size:13px">' +
          '<div><b>Terkirim:</b> ' + esc(submittedTime) + '</div>' +
          '<div style="margin-top:4px"><b>Soal Terjawab:</b> ' + (att.answered || 0) + ' soal</div>' +
        '</div>' +
        (isPub ?
          '<div class="box tone-positive" style="margin-top:8px">' +
            '<div style="font-size:12px;font-weight:700">NILAI RESMI DIUMUMKAN</div>' +
            '<div style="font-size:28px;font-weight:800;margin:4px 0">' + esc(finalScoreVal) + ' / 100</div>' +
            '<div class="help">Nilai resmi telah dipublikasikan oleh sekolah.</div>' +
          '</div>' :
          '<div class="box tone-caution" style="margin-top:8px">' +
            '<div style="font-size:12px;font-weight:700">NILAI SEMENTARA OTOMATIS</div>' +
            '<div style="font-size:26px;font-weight:800;margin:4px 0">' + esc(provScoreVal) + ' / 100</div>' +
            (pendingReviews > 0 ?
              '<div class="help" style="margin-top:4px">Masih ada <b>' + pendingReviews + ' soal esai</b> yang sedang menunggu pemeriksaan Guru (D-47, D-54).</div>' :
              '<div class="help" style="margin-top:4px">Sedang menunggu pemeriksaan dan pengumuman resmi oleh Guru.</div>') +
          '</div>'
        ) +
        '<button class="big primary" style="margin-top:14px" onclick="D.ov(null)">Tutup</button>' +
      '</div></div>';
    }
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
    if (a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT") && $("screen").contains(a)) { var p = $("pill"); if (p) p.outerHTML = pill(); updProg(); renderCtl(); return; }
    render();
  }
  D.go = function (s) { clr(); st.screen = s; st.ov = null; st.nres = null; if (s === "A05" && !st.exam) st.exam = firstEx(); render(); };
  D.state = function (v) { st.pstate = v; clr(); render(); };
  D.toastMsg = function (m, ms) { st.toast = m; render(); clearTimeout(TT); TT = setTimeout(function () { st.toast = ""; render(); }, ms || 2200); };
  D.pickCls = function (n) { st.cls = n; D.go("A03"); };
  D.selectRombel = function (g) {
    st.grp = g;
    if (st.locked) D.go("A11");
    else D.go("A03B");
  };
  D.pickRombel = D.selectRombel;
  D.pickGrp = function (g) { st.grp = g; if (st.locked) D.go("A11"); else D.go("A04"); };
  D.pickStudent = function (uid) {
    var cl = (st.cls || 4) + (st.grp || "A");
    var s = Sim.roster(cl).filter(function (x) { return x.uid === uid; })[0];
    if (s) {
      st.selUid = s.uid;
      st.selName = s.name;
      st.nameErr = null;
      renderPhone();
    }
  };
  D.nextName = function () {
    if (!st.selUid) {
      st.nameErr = "Pilih namamu dari daftar dulu ya.";
      renderPhone();
      return;
    }
    st.nameErr = null;
    st.idErr = null;
    st.sid = "";
    D.go("A05");
  };
  D.verifyStudent = function () {
    var cl = (st.cls || 4) + (st.grp || "A");
    var anyS = (window.Sim && Sim.rosterAll ? Sim.rosterAll() : []).filter(function (x) { return x.uid === st.selUid; })[0];
    if (anyS && (anyS.isActive === false || anyS.is_active === false)) {
      st.idErr = "Akun siswa berstatus nonaktif. Hubungi Admin atau Guru.";
      renderPhone();
      return;
    }
    var s = Sim.roster(cl).filter(function (x) { return x.uid === st.selUid; })[0];
    if (!st.sid.trim()) {
      st.idErr = "Masukkan ID Siswamu dulu ya.";
      renderPhone();
      return;
    }
    if (!s || s.sid.toLowerCase() !== st.sid.trim().toLowerCase()) {
      st.idErr = "Nama dan ID Siswa tidak cocok. Periksa lagi, atau tanyakan ke Bapak/Ibu Guru.";
      renderPhone();
      return;
    }
    st.idErr = null;
    st.stuUid = s.uid;
    st.name = s.name;
    st.sid = s.sid;
    st.verified = true;
    D.go("A00");
  };
  D.switchStudent = function () {
    if (st.attemptId && !st.submitted) {
      st.saving = false;
      var savedRec = recordAns();
      if (!savedRec) {
        D.toastMsg("Gagal menyimpan jawaban ke perangkat. Jangan keluar, hubungi Guru.");
        return false;
      }
      D.toastMsg("Jawaban ujianmu tersimpan aman di perangkat.");
    }
    st.stuUid = null;
    st.name = "";
    st.sid = "";
    st.verified = false;
    st.selUid = null;
    st.selName = "";
    st.idErr = null;
    st.nameErr = null;
    st.attemptId = null;
    st.submitted = false;
    st.ans = {};
    st.exam = null;
    st.sub = null;
    st.saving = false;
    st.reqErr = false;
    st.sendFail = false;
    D.go("A02");
    return true;
  };
  D.pickExam = function (id) {
    st.exam = exList().filter(function (e) { return String(e.id) === String(id) || e.examId === String(id); })[0] || DEF_EX[0];
    loadExam(st.exam, "preview");
    st.viaRem = false;
    if (st.verified && st.stuUid) {
      D.go("A06");
    } else {
      st.name = ""; st.sid = ""; st.stuUid = null; D.go("A05");
    }
  };
  D.pickName = function (uid) {
    var cl = (st.cls || 4) + (st.grp || "A"), s = Sim.roster(cl).filter(function (x) { return x.uid === uid; })[0];
    st.stuUid = s ? s.uid : null; st.name = s ? s.name : "";
    if (st.nres) { st.nres = null; renderPhone(); }
  };
  D.typeName = function (v) {
    st.name = v;
    var cl = (st.cls || 4) + (st.grp || "A");
    var list = Sim.roster(cl);
    var found = list.filter(function (s) { return s.name.toLowerCase() === v.toLowerCase(); })[0];
    if (!found && v.trim()) {
      var sidGen = "SD-" + (2000 + Sim.rosterAll().length + 1);
      var added = Sim.addStudent({ name: v.trim(), sid: sidGen, cls: cl });
      if (added && added.ok) found = added.rec;
    }
    if (found) {
      st.stuUid = found.uid;
      st.sid = found.sid;
    }
    if (st.nres) st.nres = null;
    renderPhone();
  };
  D.typeSid = function (v) { st.sid = v; if (st.nres) { st.nres = null; renderPhone(); var i = $("sid"); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } } };
  D.next = function () {
    var cl = (st.cls || 4) + (st.grp || "A");
    if (!st.stuUid && !st.name.trim()) { st.nres = "EMPTY"; render(); return; }
    if (!st.stuUid && st.name.trim()) {
      var s = Sim.roster(cl).filter(function (x) { return x.name.toLowerCase() === st.name.trim().toLowerCase(); })[0];
      if (s) { st.stuUid = s.uid; st.sid = s.sid; }
      else {
        var inact = (window.Sim && Sim.rosterAll ? Sim.rosterAll() : []).filter(function (x) { return x.cls === cl && x.name.toLowerCase() === st.name.trim().toLowerCase() && (x.isActive === false || x.is_active === false); })[0];
        if (inact) {
          st.idErr = "Akun siswa berstatus nonaktif. Hubungi Admin atau Guru.";
          st.nres = "MISMATCH";
          renderPhone();
          return;
        }
        var added = Sim.addStudent({ name: st.name.trim(), sid: "SD-" + (2000 + Sim.rosterAll().length + 1), cls: cl });
        if (added && added.ok) { st.stuUid = added.rec.uid; st.sid = added.rec.sid; }
      }
    }
    if (!st.sid.trim()) { st.nres = "NOID"; render(); return; }
    var s = Sim.roster(cl).filter(function (x) { return x.uid === st.stuUid; })[0];
    if (!s || s.sid.toLowerCase() !== st.sid.trim().toLowerCase()) { st.nres = "MISMATCH"; render(); return; }
    if (!st.online) { D.go("A16"); return; }
    if (st.locked && st.remedial !== "ACTIVE") { D.go("A11"); return; }
    D.go("A06");
  };
  D.start = function () {
    var curStu = (window.Sim && Sim.rosterAll ? Sim.rosterAll() : []).filter(function (x) { return x.uid === st.stuUid || (st.sid && x.sid === st.sid.trim()); })[0];
    if (curStu && (curStu.isActive === false || curStu.is_active === false)) {
      D.toastMsg("Siswa berstatus nonaktif. Tidak dapat memulai ujian baru.");
      D.go("A00");
      return;
    }
    var ex = st.exam || firstEx(), rec = Sim.addAttempt({ name: st.name.trim(), cls: (st.cls || 4) + (st.grp || "A"), examId: ex.examId || ex.id, examTitle: ex.t, total: 0 });
    Sim.updateAttempt(rec.id, { studentUid: st.stuUid, studentId: st.sid.trim() }); st.attemptId = rec.id; st.submitted = false; loadExam(ex, rec.id); Sim.updateAttempt(rec.id, { total: Q.length });
    st.qi = 0; st.sub = null; st.ans = {}; D.go("A07");
  };
  D.nav = function (d) { st.anim = true; var n = st.qi + d; if (n >= Q.length) { st.sendFail = st.sendFail; D.ov("confirm"); return; } st.qi = Math.max(0, n); render(); };
  D.ov = function (o) { st.ov = o; st.reqErr = false; render(); };
  D.showResultDetail = function (attId) { st.viewAttId = attId; st.ov = "resultDetail"; render(); };
  D.jumpQ = function (i) { st.anim = true; st.qi = i; st.ov = null; render(); };
  function setAns(v) {
    var i = st.qi, a = { v: v, s: st.online ? "SYNCING" : "LOCAL_ONLY" }; st.ans[i] = a; st.saving = true; st.reqErr = false;
    setTimeout(function () { if (st.saving) { st.saving = false; updProg(); } }, 260);
    if (st.online) setTimeout(function () { if (st.ans[i] === a && a.s === "SYNCING" && st.online) { a.s = "SYNCED"; live(); } }, 700);
    recordAns();
  }
  D.ans = function (v) { setAns(v); D.toastMsg(st.online ? "Menyimpan jawaban… Tersimpan di perangkat" : "Menyimpan jawaban… Menunggu sinyal.", 1300); };
  function updProg() { var done = Object.keys(st.ans).length, d = $("qdone"), pr = $("qprog"), pn = $("pnote-wrap"); if (d) d.innerHTML = "Terjawab: <b>" + done + "/" + Q.length + "</b>"; if (pr) { pr.style.width = (done / Q.length * 100) + "%"; pr.parentNode.setAttribute("aria-valuenow", done); } if (pn) pn.innerHTML = pillNote(); }
  D.txt = function (v) { if (!v) { delete st.ans[st.qi]; recordAns(); } else setAns(v); var p = $("pill"); if (p) p.outerHTML = pill(); updProg(); renderCtl(); };
  D.retry = function () {
    if (unsynced() === 0) return;
    var ks = Object.keys(st.ans).filter(function (k) { return st.ans[k].s !== "SYNCED"; });
    if (!st.online) { ks.forEach(function (k) { st.ans[k].s = "SYNC_FAILED"; }); D.toastMsg("Belum ada sinyal. Menunggu sinyal untuk mencoba lagi."); return; }
    ks.forEach(function (k) { st.ans[k].s = "SYNCING"; });
    render(); setTimeout(function () { ks.forEach(function (k) { if (st.ans[k] && st.ans[k].s === "SYNCING" && st.online) st.ans[k].s = "SYNCED"; }); live(); }, 1200);
  };
  D.send = function () {
    var reqBlank = Q.map(function (q, i) { return (q.required !== false && (!st.ans[i] || !String(st.ans[i].v || "").trim())) ? i + 1 : null; }).filter(Boolean);
    if (reqBlank.length) { st.reqErr = true; render(); return; }
    if (st.sendFail) { st.sending = true; render(); setTimeout(function () { st.sending = false; st.sendFail = false; D.send(); }, 400); return; }
    st.sending = true; render();
    setTimeout(function () {
      st.sending = false;
      if (st.online) { Object.keys(st.ans).forEach(function (k) { st.ans[k].s = "SYNCED"; }); st.sub = "OK"; markSubmitted(); } else st.sub = "WAIT";
      st.ov = null; D.go("A10");
    }, 900);
  };
  D.finish = function () {
    st.ans = {}; st.sub = null; st.exam = null; st.attemptId = null; st.submitted = false;
    if (st.verified) D.go("A00");
    else { st.name = ""; st.sid = ""; st.stuUid = null; D.go("A02"); }
  };
  D.remStart = function () { st.exam = firstEx(); st.viaRem = true; st.name = ""; st.sid = ""; st.stuUid = null; D.go("A05"); };
  D.resume = function () { var f = 0; for (var i = 0; i < Q.length; i++) if (!st.ans[i]) { f = i; break; } st.qi = f; st.exam = st.exam || firstEx(); D.go("A07"); };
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
  D.name = function (uid) {
    var cl = (st.cls || 4) + (st.grp || "A"), s = Sim.roster(cl).filter(function (x) { return x.uid === uid; })[0];
    if (!s) return;
    st.stuUid = s.uid; st.name = s.name; st.sid = s.sid;
    if (st.screen === "A05") { st.nres = null; render(); } else D.toastMsg("Nama dan ID demo diisi. Buka A05 untuk mencobanya.");
  };
  D.mkPending = function () { var n = Object.keys(st.ans).length; if (n >= Q.length) { D.toastMsg("Semua soal contoh sudah punya jawaban."); return; } for (var i = 0; i < Q.length; i++) if (!st.ans[i]) { st.ans[i] = { v: i === 2 ? "Merah" : "contoh", s: "LOCAL_ONLY" }; break; } render(); };
  D.reset = function () { clr(); st = fresh(); render(); };
  function ensureAns() { if (!Object.keys(st.ans).length) { st.ans[0] = { v: "B", s: "SYNCED" }; st.ans[1] = { v: "Benar", s: "SYNCED" }; } if (!st.exam) st.exam = firstEx(); }
  D.jump = function (id) {
    clr(); st.nres = null; st.ov = null; st.pstate = st.pstate === "error" && id !== "A01" ? "normal" : st.pstate;
    if (id === "A03" && !st.cls) st.cls = 4;
    if (["A00", "A03B", "A04", "A05", "A06", "A17"].indexOf(id) >= 0) {
      st.cls = st.cls || 4; st.grp = st.grp || "A"; st.exam = st.exam || firstEx();
      if ((id === "A00" || id === "A17") && !st.stuUid) {
        var firstStu = Sim.roster((st.cls || 4) + (st.grp || "A"))[0] || { uid: "stu-seed-01", name: "Siswa Contoh A", sid: "SD-1001" };
        st.stuUid = firstStu.uid; st.name = firstStu.name; st.sid = firstStu.sid; st.verified = true;
      }
    }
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
      "<label>Status Publikasi Guru (Simulasi) " + sel("simPub", st.simPub === null || st.simPub === undefined ? "auto" : String(st.simPub), [["auto", "Otomatis (Web Guru)"], ["true", "Paksa Sudah Dipublikasikan"], ["false", "Paksa Belum Dipublikasikan"]], "D.setSimPub") + "</label>" +
      '<div class="opennote"><b>TERBUKA OQ-18/OQ-12:</b> varian hasil hanya untuk meninjau tampilan, bukan aturan.</div>' +
      '<label><input type="checkbox" ' + (st.late ? "checked" : "") + ' onchange="D.set(\'late\',this.checked)"> A10: jawaban diterima setelah akses ditutup</label>' +
      '<label><input type="checkbox" ' + (st.sendFail ? "checked" : "") + ' onchange="D.set(\'sendFail\',this.checked)"> Simulasi gagal kirim sekali (A09)</label>' +
      "<h2>Nama + ID demo untuk A05</h2><div>" + Sim.roster((st.cls || 4) + (st.grp || "A")).map(function (s) { return '<button class="dbtn" onclick="D.name(\'' + s.uid + "')\">" + esc(s.name) + " (" + esc(s.sid) + ")</button>"; }).join("") + '</div><div class="help" style="font-size:12px">Pengisi cepat untuk demo: mengisi pasangan nama dan ID yang valid sesuai roster kelas terpilih. Isi ID manual di A05 untuk menguji verifikasi.</div>' +
      "<h2>Peristiwa</h2><button class=\"dbtn\" onclick=\"D.jump('A15')\">Simulasi restart aplikasi</button><button class=\"dbtn\" onclick=\"D.sim13()\">Simulasi admin menutup akses</button><button class=\"dbtn\" onclick=\"D.ov('exit')\">Back sistem</button><button class=\"dbtn\" onclick=\"D.ov('switch')\">Kembali dari aplikasi lain</button><button class=\"dbtn\" onclick=\"D.mkPending()\">Buat jawaban belum tersinkron</button><button class=\"dbtn\" onclick=\"D.reset()\">Reset prototipe</button>" +
      "<h2>Konfigurasi terpisah</h2><label>appName <input type=\"text\" value=\"" + esc(st.appName) + "\" oninput=\"D.cfg('appName',this.value)\"></label><label>schoolName <input type=\"text\" value=\"" + esc(st.schoolName) + "\" oninput=\"D.cfg('schoolName',this.value)\"></label>" +
      '<div class="help" style="font-size:12px;margin-top:8px"><b>Belum tersinkron: ' + unsynced() + " jawaban.</b> Tombol Kirim Ulang hanya muncul bila angka ini &gt; 0. Sinkronisasi di sini hanya simulasi berpenghitung waktu. Jam penguncian sengaja tidak ditampilkan di layar siswa.</div>" +
      '<p><a href="../index.html">← Beranda prototipe</a></p>';
  }
  D.setLocked = function (v) { st.locked = v === "true"; render(); };
  D.setRem = function (v) { st.remedial = v; render(); };
  D.setCK = function (v) { st.closedKind = v; render(); };
  D.setVar = function (v) { st.variant = v; render(); };
  D.setSimPub = function (v) { st.simPub = v === "auto" ? null : v === "true"; render(); };
  D.sim13 = function () { ensureAns(); D.go("A13"); };
  loadExam(DEF_EX[0], "init");
  D.cfg = function (k, v) { st[k] = v; renderPhone(); }; try {
    var qp = new URLSearchParams(location.search);
    if (qp.get("sample")) {
      var r1 = Sim.addAttempt({
        studentUid: "stu-seed-01",
        studentId: "SD-1001",
        name: "Siswa Contoh A",
        cls: "4A",
        examId: "e1",
        examTitle: "Latihan Matematika Bab Pecahan",
        total: 4
      });
      Sim.updateAttempt(r1.id, {
        status: "SUBMITTED",
        submittedAt: new Date().toISOString(),
        answered: 4,
        provisionalScore: 75,
        review: 1
      });
      var r2 = Sim.addAttempt({
        studentUid: "stu-seed-01",
        studentId: "SD-1001",
        name: "Siswa Contoh A",
        cls: "4A",
        examId: "e3",
        examTitle: "Evaluasi Bahasa Indonesia",
        total: 4
      });
      Sim.updateAttempt(r2.id, {
        status: "SUBMITTED",
        submittedAt: new Date().toISOString(),
        answered: 4,
        score: 85,
        finalScore: 85,
        review: 0
      });
    }
    if (qp.get("simPub")) {
      st.simPub = qp.get("simPub") === "true";
    }
    if (qp.get("jump")) D.jump(qp.get("jump"));
    if (qp.get("detail")) D.showResultDetail(qp.get("detail") === "1" ? "e1" : qp.get("detail"));
  } catch (e) {}
  render();
})();
