/*
 * Editor rich-text per rentang teks untuk soal (Stage 3, tanpa dependensi).
 * Pendekatan: elemen contenteditable + API Selection/Range peramban (document.execCommand untuk bold/italic/underline,
 * lalu ukuran font dikonversi menjadi <span style="font-size:Npx"> hanya pada rentang yang dipilih).
 * Toolbar tidak merebut fokus (mousedown dicegah) dan rentang terakhir disimpan agar seleksi tidak hilang.
 * Model disimpan sebagai HTML yang DISANITASI (allowlist: b,i,u,span[font-size],br,div,img[data:image]).
 * Catatan: execCommand berstatus "deprecated" namun masih didukung seluruh peramban utama; migrasi ke Tiptap/ProseMirror
 * dicatat sebagai opsi saat frontend dimigrasikan ke Next.js (butuh Node.js, belum tersedia di lingkungan ini).
 */
(function () {
  var OK = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, SPAN: 1, BR: 1, IMG: 1, DIV: 1, P: 1 };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function clean(src, dst) {
    [].slice.call(src.childNodes).forEach(function (n) {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1) return;
      var tag = n.tagName;
      if (tag === "SCRIPT" || tag === "STYLE") return;
      if (!OK[tag]) { clean(n, dst); return; } // bungkus tak dikenal dibuang, isinya dipertahankan sebagai teks/format yang diizinkan
      if (tag === "BR") { dst.appendChild(document.createElement("br")); return; }
      if (tag === "IMG") {
        var s = n.getAttribute("src") || "";
        if (/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+\/=]+$/.test(s)) { var im = document.createElement("img"); im.setAttribute("src", s); im.setAttribute("alt", (n.getAttribute("alt") || "Gambar soal").slice(0, 120)); dst.appendChild(im); }
        return;
      }
      if (tag === "SPAN") {
        var m = /font-size:\s*(\d{1,2})px/.exec(n.getAttribute("style") || "");
        var px = m ? Math.max(8, Math.min(72, +m[1])) : 0;
        if (!px) { clean(n, dst); return; }
        var sp = document.createElement("span"); sp.setAttribute("style", "font-size:" + px + "px"); clean(n, sp); dst.appendChild(sp); return;
      }
      var out = document.createElement(tag === "STRONG" ? "b" : tag === "EM" ? "i" : tag === "P" ? "div" : tag.toLowerCase());
      clean(n, out); dst.appendChild(out);
    });
  }
  function sanitize(html) {
    var t = document.createElement("template"); t.innerHTML = String(html || "");
    var box = document.createElement("div"); clean(t.content, box); return box.innerHTML;
  }
  function toText(html) { var t = document.createElement("template"); t.innerHTML = sanitize(html).replace(/<br\s*\/?>|<\/div>/g, " "); return (t.content.textContent || "").replace(/\s+/g, " ").trim(); }

  function edOf(el) { var rt = el.closest(".rt"); return rt && rt.querySelector(".rt-ed"); }
  function restore(ed) {
    var sel = window.getSelection();
    var inside = sel.rangeCount && ed.contains(sel.anchorNode);
    if (!inside && ed.__r) { if (document.activeElement !== ed) ed.focus(); sel.removeAllRanges(); sel.addRange(ed.__r); }
    else if (document.activeElement !== ed) ed.focus();
    return sel;
  }
  function notify(ed) { ed.dispatchEvent(new Event("input", { bubbles: true })); }
  function cmd(ed, c) { var sel = restore(ed); document.execCommand("styleWithCSS", false, false); document.execCommand(c, false, null); notify(ed); syncBar(ed); }
  function size(ed, px) {
    px = Math.max(8, Math.min(72, Math.round(+px || 0)));
    var sel = restore(ed);
    if (!px || !sel.rangeCount || sel.isCollapsed) { if (window.A && A.toast) A.toast("Pilih kata atau frasa dulu, lalu atur ukurannya."); return false; }
    document.execCommand("styleWithCSS", false, false);
    document.execCommand("fontSize", false, "7");
    var made = [];
    [].slice.call(ed.querySelectorAll('font[size="7"]')).forEach(function (f) {
      var sp = document.createElement("span"); sp.setAttribute("style", "font-size:" + px + "px");
      while (f.firstChild) sp.appendChild(f.firstChild);
      f.parentNode.replaceChild(sp, f); made.push(sp);
    });
    if (!made.length && sel.rangeCount && !sel.isCollapsed) {
      var r0 = sel.getRangeAt(0), sp0 = document.createElement("span"); sp0.setAttribute("style", "font-size:" + px + "px");
      sp0.appendChild(r0.extractContents()); r0.insertNode(sp0); made.push(sp0);
    }
    made.forEach(function (sp) {
      [].slice.call(sp.querySelectorAll("span")).forEach(function (inner) {
        if (/^font-size:\s*\d+px$/i.test((inner.getAttribute("style") || "").trim())) {
          while (inner.firstChild) inner.parentNode.insertBefore(inner.firstChild, inner);
          inner.parentNode.removeChild(inner);
        }
      });
    });
    if (made.length) { var r = document.createRange(); r.setStart(made[0], 0); r.setEnd(made[made.length - 1], made[made.length - 1].childNodes.length); sel.removeAllRanges(); sel.addRange(r); ed.__r = r.cloneRange(); }
    notify(ed); return true;
  }
  function pickImage(cb) {
    // Catatan: OQ-13 masih terbuka untuk format gambar final dan batas maksimum upload produksi.
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/png,image/jpeg,image/gif,image/webp";
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      if (f.size > 800 * 1024) { if (window.A && A.toast) A.toast("Simulasi memori peramban: ukuran berkas contoh terlalu besar (aturan batas upload produksi masih terbuka di OQ-13)."); return; }
      var rd = new FileReader(); rd.onload = function () { cb(String(rd.result)); }; rd.readAsDataURL(f);
    };
    inp.click();
  }
  function insertImage(ed, dataUrl) {
    var sel = restore(ed);
    if (sel && sel.rangeCount && !sel.isCollapsed) { var r = sel.getRangeAt(0).cloneRange(); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); ed.__r = r.cloneRange(); }
    document.execCommand("insertImage", false, dataUrl);
    if (ed.innerHTML.indexOf("data:image/") < 0) { var im = document.createElement("img"); im.src = dataUrl; im.alt = "Gambar soal"; ed.appendChild(im); }
    notify(ed);
  }
  function syncBar(ed) {
    var rt = ed.closest(".rt"); if (!rt) return;
    ["bold", "italic", "underline"].forEach(function (c) {
      var b = rt.querySelector('[data-rt="' + c + '"]'); if (!b) return;
      var on = false; try { on = document.queryCommandState(c); } catch (e) {}
      b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("on", on);
    });
  }

  document.addEventListener("selectionchange", function () {
    var sel = window.getSelection(); if (!sel.rangeCount) return;
    var n = sel.anchorNode; var el = n && (n.nodeType === 1 ? n : n.parentElement); var ed = el && el.closest && el.closest(".rt-ed");
    if (ed) { ed.__r = sel.getRangeAt(0).cloneRange(); syncBar(ed); }
  });
  document.addEventListener("mousedown", function (e) { var b = e.target.closest && e.target.closest(".rt-bar button"); if (b) e.preventDefault(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".rt-bar button"); if (!b) return;
    var ed = edOf(b); if (!ed) return; var k = b.getAttribute("data-rt");
    if (k === "bold" || k === "italic" || k === "underline") cmd(ed, k);
    else if (k === "image") pickImage(function (u) { insertImage(ed, u); });
  });
  function handleSizeInput(e) {
    var inp = e.target && e.target.classList && e.target.classList.contains("rt-size") ? e.target : null;
    if (!inp) return;
    var v = +inp.value;
    if (!v || v < 8 || v > 72) return;
    var ed = edOf(inp); if (!ed) return;
    size(ed, v);
  }
  document.addEventListener("input", function (e) {
    if (e.target && e.target.classList && e.target.classList.contains("rt-size")) { handleSizeInput(e); return; }
    var ed = e.target.classList && e.target.classList.contains("rt-ed") ? e.target : null; if (!ed) return;
    if (window.A && A.dRich) A.dRich(+ed.getAttribute("data-qi"), ed);
  });
  document.addEventListener("change", function (e) {
    if (e.target && e.target.classList && e.target.classList.contains("rt-size")) handleSizeInput(e);
  });
  document.addEventListener("paste", function (e) {
    var ed = e.target.closest && e.target.closest(".rt-ed"); if (!ed) return;
    e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData("text/plain");
    document.execCommand("insertText", false, t);
  });

  var IMG_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
  function editor(o) {
    var bar = '<div class="rt-bar" role="toolbar" aria-label="' + esc(o.label) + ' — pemformatan teks terpilih">' +
      '<button type="button" data-rt="bold" aria-pressed="false" aria-label="Tebal" title="Tebal (Ctrl+B)"><b>B</b></button>' +
      '<button type="button" data-rt="italic" aria-pressed="false" aria-label="Miring" title="Miring (Ctrl+I)"><i>I</i></button>' +
      '<button type="button" data-rt="underline" aria-pressed="false" aria-label="Garis bawah" title="Garis bawah (Ctrl+U)"><u>U</u></button>' +
      '<span class="rt-sep" aria-hidden="true"></span>' +
      '<label class="rt-size-wrap" title="Ukuran font dalam px (diterapkan langsung ke teks terpilih)"><input class="rt-size" type="number" min="8" max="72" step="1" value="16" placeholder="16" aria-label="Ukuran font dalam px"><span class="rt-px" aria-hidden="true">px</span></label>' +
      '<span class="rt-sep" aria-hidden="true"></span>' +
      '<button type="button" class="rt-img-btn" data-rt="image" aria-label="Tambahkan gambar" title="Tambahkan gambar">' + IMG_ICON + '<span class="rt-img-lbl">Tambahkan gambar</span></button></div>';
    return '<div class="rt">' + bar + '<div class="rt-ed" id="' + o.id + '" contenteditable="true" role="textbox" aria-multiline="true" aria-label="' + esc(o.label) + '" data-qi="' + o.qi + '" data-placeholder="' + esc(o.placeholder || "") + '">' + sanitize(o.html) + "</div></div>";
  }

  window.Rich = { sanitize: sanitize, text: toText, editor: editor, size: size, cmd: cmd, pickImage: pickImage, insertImage: insertImage };
})();
