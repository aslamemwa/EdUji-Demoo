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
  var K_ATT = "eduexam.sim.attempts.v1", K_EX = "eduexam.sim.exams.v1";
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

  window.Sim = {
    KEY: K_ATT, KEY_EX: K_EX, uid: uid, hash: hash, shuffleStable: shuffleStable, arrange: arrange, stripKeys: stripKeys,
    attempts: function () { return rd(K_ATT); },
    addAttempt: function (a) {
      var list = rd(K_ATT);
      var rec = { id: uid("att"), name: a.name, cls: a.cls, examId: a.examId, examTitle: a.examTitle, status: "IN_PROGRESS", answered: 0, total: a.total || 0,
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
    clearAll: function () { wr(K_ATT, []); wr(K_EX, []); }
  };
})();
