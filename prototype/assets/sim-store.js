/*
 * Penyimpanan SIMULASI bersama untuk prototipe Stage 3 (Web Guru/Admin dan Android Siswa).
 * - Data percobaan siswa disimpan di localStorage PERAMBAN YANG SAMA (jika tersedia; jika diblokir, jatuh ke memori).
 *   Ini BUKAN server: tidak ada sinkronisasi antar perangkat atau antar peramban. Hapus lewat "Reset data simulasi".
 * - Snapshot ujian (tanpa kunci jawaban) dipublikasikan oleh sisi Web agar layar siswa menampilkan ujian dan akses
 *   yang sama dalam satu simulasi.
 * - Pengacakan soal/pilihan bersifat deterministik: berbasis identitas (id) soal dan pilihan + seed percobaan,
 *   tidak mengubah urutan asli yang disimpan guru, dan tidak berubah saat render ulang.
 */
(function () {
  var K_ATT = "eduexam.sim.attempts.v1", K_EX = "eduexam.sim.exams.v1", K_RO = "eduexam.sim.roster.v1", K_ROI = "eduexam.sim.roster.init.v1", K_CLS = "eduexam.sim.classes.v1", K_CLSI = "eduexam.sim.classes.init.v1", K_GR = "eduexam.sim.grants.v1";
  var mem = {};
  function rd(k) { try { var v = window.localStorage.getItem(k); return v ? JSON.parse(v) : []; } catch (e) { return mem[k] ? JSON.parse(mem[k]) : []; } }
  function wr(k, v) { var s = JSON.stringify(v); try { window.localStorage.setItem(k, s); } catch (e) { mem[k] = s; } }
  var seq = 0;
  function uid(p) { seq++; return (p || "id") + "-" + Date.now().toString(36) + "-" + seq.toString(36) + Math.floor(Math.random() * 1296).toString(36); }

  // Hash string 53-bit (cyrb53) -> angka stabil untuk pengurutan.
  function hash(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) { var ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }
  // Mengembalikan SALINAN array baru; array asli tidak diubah.
  function shuffleStable(items, idFn, seed) {
    return items.map(function (x) { var id = String(idFn(x)); return { x: x, id: id, k: hash(seed + "|" + id) }; })
      .sort(function (a, b) { return a.k - b.k || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); })
      .map(function (o) { return o.x; });
  }
  // Susunan soal untuk satu percobaan: [{q, optOrder:[indeks asli...]}]. Murni (tanpa efek samping).
  function arrange(exam, seed) {
    var st = exam.settings || {};
    var qs = exam.qs.slice();
    if (st.shuffleQ) qs = shuffleStable(qs, function (q) { return q.id; }, seed + "|Q");
    return qs.map(function (q) {
      var idx = (q.opts || []).map(function (_, i) { return i; });
      if (q.t === "pg" && st.shuffleOpt) idx = shuffleStable(idx, function (i) { return q.id + "/" + ((q.optIds && q.optIds[i]) || i); }, seed + "|O");
      return { q: q, optOrder: idx };
    });
  }

  // Salinan ujian untuk siswa: tanpa kunci jawaban / pedoman.
  function stripKeys(e) {
    return {
      id: e.id, title: e.title, prep: e.prep, by: e.by, custom: !!e.custom, settings: e.settings || {}, acc: JSON.parse(JSON.stringify(e.acc || {})),
      qs: (e.qs || []).map(function (q) { return { id: q.id, t: q.t, text: q.text, html: q.html || "", points: q.points != null && q.points !== "" ? Number(q.points) : (q.t === "es" ? 10 : 5), required: q.required !== false, opts: q.opts ? q.opts.slice() : undefined, optIds: q.optIds ? q.optIds.slice() : undefined, optImgs: q.optImgs ? q.optImgs.slice() : undefined }; })
    };
  }

  // Roster siswa SIMULASI bersama Web Admin dan Android. Satu siswa = satu record dengan SATU ID permanen (sid, unik global).
  // uid = pengenal teknis internal (setara UUID); sid = ID Siswa yang dikelola Admin dan dimasukkan siswa saat verifikasi.
  function seedRoster() {
    return [
      { uid: "stu-seed-01", sid: "SD-1001", name: "Siswa Contoh A", cls: "4A" },
      { uid: "stu-seed-02", sid: "SD-1002", name: "Siswa Contoh B", cls: "4A" },
      { uid: "stu-seed-03", sid: "SD-1003", name: "Siswa Kembar", cls: "4A" },
      { uid: "stu-seed-04", sid: "SD-1004", name: "Siswa Kembar", cls: "4A" },
      { uid: "stu-seed-05", sid: "SD-1005", name: "Siswa Contoh C", cls: "4A" },
      { uid: "stu-seed-06", sid: "SD-1006", name: "Siswa Contoh D", cls: "5A" },
      { uid: "stu-seed-07", sid: "SD-1007", name: "Siswa Contoh G", cls: "5A" },
      { uid: "stu-seed-08", sid: "SD-1008", name: "Siswa Contoh H", cls: "5A" }
    ];
  }
  function defaultClasses() {
    return ["3A", "3B", "4A", "4B", "5A", "5B", "6A", "6B"];
  }
  function masterClasses() {
    if (!rd(K_CLSI).length) { wr(K_CLS, defaultClasses()); wr(K_CLSI, [1]); }
    return rd(K_CLS);
  }

  function rosterAll() {
    if (!rd(K_ROI).length) { wr(K_RO, seedRoster()); wr(K_ROI, [1]); }
    return rd(K_RO);
  }

  // D-64: Normalisasi jawaban singkat trim + case-insensitive dengan preservasi tanda baca
  function normJsText(s) {
    return String(s == null ? "" : s).trim().toLowerCase();
  }

  // D-64: Mengambil daftar alternatif kunci jawaban singkat
  function getJsKeys(q) {
    if (!q) return [];
    var raw = (Array.isArray(q.keys) && q.keys.length) ? q.keys
      : (Array.isArray(q.ans) && q.ans.length) ? q.ans
      : (typeof q.ans === "string" && q.ans.trim()) ? [q.ans]
      : [];
    return raw.map(function (k) { return String(k == null ? "" : k); });
  }

  // D-64: Pencocokan jawaban siswa dengan alternatif kunci guru
  function matchShortAnswer(stuAns, q) {
    var stuNorm = normJsText(stuAns);
    if (!stuNorm) return false;
    var keys = getJsKeys(q);
    for (var i = 0; i < keys.length; i++) {
      var kNorm = normJsText(keys[i]);
      if (kNorm && kNorm === stuNorm) return true;
    }
    return false;
  }

  window.Sim = {
    KEY: K_ATT, KEY_EX: K_EX, KEY_CLS: K_CLS, uid: uid, hash: hash, shuffleStable: shuffleStable, arrange: arrange, stripKeys: stripKeys,
    normJsText: normJsText, getJsKeys: getJsKeys, matchShortAnswer: matchShortAnswer,
    classes: function () { return masterClasses(); },
    setClasses: function (list) { wr(K_CLS, list); wr(K_CLSI, [1]); },
    resetClasses: function () { wr(K_CLS, defaultClasses()); wr(K_CLSI, [1]); },
    clearClasses: function () { wr(K_CLS, []); wr(K_CLSI, [1]); },
    attempts: function () { return rd(K_ATT); },
    addAttempt: function (a) {
      var list = rd(K_ATT);
      var rec = { id: uid("att"), studentUid: a.studentUid, studentId: a.studentId, name: a.name, cls: a.cls, examId: a.examId, examTitle: a.examTitle, status: "IN_PROGRESS", answered: 0, total: a.total || 0,
        answers: {}, review: 0, startedAt: new Date().toISOString(), submittedAt: null, source: "android-simulasi" };
      list.push(rec); wr(K_ATT, list); return rec;
    },
    updateAttempt: function (id, patch) {
      var list = rd(K_ATT), r = null;
      list.forEach(function (x) { if (x.id === id) { Object.keys(patch).forEach(function (k) { x[k] = patch[k]; }); r = x; } });
      if (r) wr(K_ATT, list); return r;
    },
    clearAttempts: function () { wr(K_ATT, []); },
    setExams: function (exams) { wr(K_EX, exams.map(stripKeys)); },
    exams: function () { return rd(K_EX); },
    roster: function (cls, includeInactive) {
      return rosterAll().filter(function (s) {
        if (s.cls !== cls) return false;
        if (includeInactive) return true;
        return s.isActive !== false && s.is_active !== false;
      });
    },
    rosterAll: function (includeInactive) {
      var all = rosterAll();
      if (includeInactive === false) {
        return all.filter(function (s) { return s.isActive !== false && s.is_active !== false; });
      }
      return all;
    },
    hasStudentHistory: function (sOrUid) {
      if (!sOrUid) return false;
      var s = typeof sOrUid === "object" ? sOrUid : rosterAll().filter(function (x) { return x.uid === sOrUid; })[0];
      if (!s) return false;

      // 1. Periksa riwayat ExamAttempt di localStorage (K_ATT) - Prinsip identitas eksklusif D-58/D-62
      var at = rd(K_ATT);
      var hasAtt = at.some(function (a) {
        var aUid = a.studentUid || a.uid;
        var aSid = a.studentId || a.sid;
        if (aUid || aSid) {
          if (aUid && s.uid) return aUid === s.uid;
          if (aSid && s.sid) return aSid.toLowerCase() === s.sid.toLowerCase();
          return false; // Ada ID definitif tetapi berbeda -> jangan fallback ke nama!
        }
        // Fallback konservatif hanya untuk attempt legacy tanpa UID/SID
        return a.name === s.name && a.cls === s.cls && a.status && a.status !== "NONE";
      });
      if (hasAtt) return true;

      // 2. Periksa riwayat partisipasi ujian di memori Web Admin/Guru (S.PART)
      if (typeof window !== "undefined") {
        try {
          var S = typeof window.S_get === "function" ? window.S_get() : (window.S || null);
          if (S && S.PART) {
            var keys = Object.keys(S.PART).filter(function (k) { return k.split("|")[1] === s.cls; });
            var hasPart = keys.some(function (k) {
              return S.PART[k].some(function (row) {
                if (row.deleted) return false;
                var rUid = row.studentUid || row.uid;
                var rSid = row.studentId || row.sid;
                if (rUid || rSid) {
                  if (rUid && s.uid) return rUid === s.uid && row.att !== "NONE";
                  if (rSid && s.sid) return rSid.toLowerCase() === s.sid.toLowerCase() && row.att !== "NONE";
                  return false;
                }
                return row.n === s.name && row.att !== "NONE";
              });
            });
            if (hasPart) return true;
          }
        } catch (e) {}
      }

      // 3. Periksa relasi RemedialGrant (aktif, kedaluwarsa, atau riwayat) - Prinsip identitas eksklusif D-58/D-62
      // a) Di storage simulasi K_GR
      var grList = rd(K_GR);
      var hasGrStore = grList.some(function (g) {
        var gUid = g.uid || (g.student ? g.student.uid : null);
        var gSid = g.sid || (g.student ? g.student.sid : null);
        if (gUid || gSid) {
          if (gUid && s.uid) return gUid === s.uid;
          if (gSid && s.sid) return gSid.toLowerCase() === s.sid.toLowerCase();
          return false; // Ada ID definitif tetapi berbeda -> jangan fallback ke nama!
        }
        // Fallback konservatif hanya untuk grant legacy tanpa UID/SID
        return (g.s === s.name || g.studentName === s.name) && (g.c === s.cls || g.classGroup === s.cls);
      });
      if (hasGrStore) return true;

      // b) Di memori S.grants (Web Guru/Admin)
      if (typeof window !== "undefined") {
        try {
          var S2 = typeof window.S_get === "function" ? window.S_get() : (window.S || null);
          if (S2 && Array.isArray(S2.grants)) {
            var hasSGrants = S2.grants.some(function (g) {
              var gUid = g.uid || (g.student ? g.student.uid : null);
              var gSid = g.sid || (g.student ? g.student.sid : null);
              if (gUid || gSid) {
                if (gUid && s.uid) return gUid === s.uid;
                if (gSid && s.sid) return gSid.toLowerCase() === s.sid.toLowerCase();
                return false; // Ada ID definitif tetapi berbeda -> jangan fallback ke nama!
              }
              // Fallback konservatif hanya untuk grant legacy tanpa UID/SID
              return (g.s === s.name || g.studentName === s.name) && (g.c === s.cls || g.classGroup === s.cls);
            });
            if (hasSGrants) return true;
          }
        } catch (e2) {}
      }

      return false;
    },
    addStudent: function (o) {
      var name = String(o.name || "").trim(), sid = String(o.sid || "").trim();
      if (!name) return { ok: false, err: "Nama siswa wajib diisi." };
      if (!sid) return { ok: false, err: "ID Siswa wajib diisi." };
      var all = rosterAll();
      if (all.some(function (s) { return s.sid.toLowerCase() === sid.toLowerCase(); })) return { ok: false, err: "ID Siswa sudah dipakai siswa lain. Setiap siswa hanya memiliki satu ID permanen yang unik." };
      var rec = { uid: uid("stu"), sid: sid, name: name, cls: o.cls, isActive: true, is_active: true };
      all.push(rec); wr(K_RO, all); return { ok: true, rec: rec };
    },
    moveStudents: function (uids, cls) {
      var all = rosterAll(), n = 0;
      all.forEach(function (s) { if (uids.indexOf(s.uid) >= 0 && s.cls !== cls) { s.cls = cls; n++; } });
      wr(K_RO, all); return n;
    },
    deleteStudent: function (uid, forceHard) {
      var all = rosterAll();
      var idx = -1;
      for (var i = 0; i < all.length; i++) {
        if (all[i].uid === uid) { idx = i; break; }
      }
      if (idx < 0) return { ok: false, action: "not_found", count: 0 };
      var s = all[idx];
      var hasHist = (typeof window !== "undefined" && window.Sim && window.Sim.hasStudentHistory) ? window.Sim.hasStudentHistory(s) : false;
      if (hasHist) {
        // D-62: Siswa DENGAN riwayat ujian/nilai/remedial -> SOFT DELETE / DEAKTIVASI
        // Perlindungan mutlak: parameter forceHard TIDAK DAPAT memaksa hard delete jika siswa memiliki riwayat
        s.isActive = false;
        s.is_active = false;
        s.deactivatedAt = new Date().toISOString();
        wr(K_RO, all);
        return { ok: true, action: "deactivated", student: s, count: 0 };
      } else {
        // D-62: Siswa TANPA riwayat ujian/nilai/remedial -> HARD DELETE
        all.splice(idx, 1);
        wr(K_RO, all);
        var at = rd(K_ATT), keepAt = at.filter(function (a) {
          var aUid = a.studentUid || a.uid;
          var aSid = a.studentId || a.sid;
          if (aUid || aSid) {
            if (aUid && s.uid) return aUid !== s.uid;
            if (aSid && s.sid) return aSid.toLowerCase() !== s.sid.toLowerCase();
            return true;
          }
          return !(a.name === s.name && a.cls === s.cls);
        });
        if (at.length !== keepAt.length) wr(K_ATT, keepAt);
        var gr = rd(K_GR), keepGr = gr.filter(function (g) {
          var gUid = g.uid || (g.student ? g.student.uid : null);
          var gSid = g.sid || (g.student ? g.student.sid : null);
          if (gUid || gSid) {
            if (gUid && s.uid) return gUid !== s.uid;
            if (gSid && s.sid) return gSid.toLowerCase() !== s.sid.toLowerCase();
            return true;
          }
          return !((g.s === s.name || g.studentName === s.name) && (g.c === s.cls || g.classGroup === s.cls));
        });
        if (gr.length !== keepGr.length) wr(K_GR, keepGr);
        return { ok: true, action: "deleted", student: s, count: at.length - keepAt.length };
      }
    },
    grants: function () { return rd(K_GR); },
    addGrant: function (g) {
      var all = rd(K_GR);
      var rec = {
        id: g.id || uid("gr"),
        uid: g.uid || (g.student ? g.student.uid : null),
        sid: g.sid || (g.student ? g.student.sid : null),
        s: g.s || g.studentName || (g.student ? g.student.name : ""),
        c: g.c || g.classGroup || (g.student ? g.student.cls : ""),
        e: g.e || g.examTitle || "",
        examId: g.examId || null,
        st: g.st || g.status || "ACTIVE",
        until: g.until || "Akhir hari sekolah",
        out: !!g.out,
        createdAt: g.createdAt || new Date().toISOString()
      };
      all.unshift(rec);
      wr(K_GR, all);
      return rec;
    },
    clearGrants: function () { wr(K_GR, []); },
    reactivateStudent: function (uid) {
      var all = rosterAll();
      var s = all.filter(function (x) { return x.uid === uid; })[0];
      if (!s) return { ok: false, err: "Siswa tidak ditemukan." };
      s.isActive = true;
      s.is_active = true;
      delete s.deactivatedAt;
      wr(K_RO, all);
      return { ok: true, student: s };
    },
    deleteExamAttempts: function (examId) {
      var at = rd(K_ATT), keepAt = at.filter(function (a) { return a.examId !== examId; });
      wr(K_ATT, keepAt); return at.length - keepAt.length;
    },
    clearAll: function () { wr(K_ATT, []); wr(K_EX, []); wr(K_GR, []); }
  };
})();
