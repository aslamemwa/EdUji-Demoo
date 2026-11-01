/*
 * Editor rich-text per rentang teks untuk soal (Stage 3, tanpa dependensi eksternal).
 * Dilengkapi:
 * 1. Canva-style Interactive Image Resizer (tarik 4 sudut handle, kunci rasio aspek, batas container, live preview).
 * 2. Dukungan Bahasa Arab & Font Khusus (Sakkal Majalla prioritas utama, Amiri, Noto Naskh, kontrol RTL/LTR, harakat & BiDi aman).
 * 3. Penyimpanan persisten ukuran gambar di soal (HTML sanitize) dan di setiap pilihan jawaban (optImgSizes) secara independen.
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
      if (!OK[tag]) { clean(n, dst); return; }
      if (tag === "BR") { dst.appendChild(document.createElement("br")); return; }
      if (tag === "IMG") {
        var s = n.getAttribute("src") || "";
        if (/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+\/=]+$/.test(s)) {
          var im = document.createElement("img");
          im.setAttribute("src", s);
          im.setAttribute("alt", (n.getAttribute("alt") || "Gambar soal").slice(0, 120));
          
          var st = n.getAttribute("style") || "";
          var wMatch = /width:\s*(\d+(?:\.\d+)?(?:px|%))/.exec(st) || /max-width:\s*(\d+(?:\.\d+)?(?:px|%))/.exec(st);
          var wAttr = n.getAttribute("width") || n.getAttribute("data-width");
          var widthVal = wMatch ? wMatch[1] : (wAttr && /^\d+(?:px)?$/.test(wAttr) ? (wAttr.indexOf("px") > 0 ? wAttr : wAttr + "px") : "");
          if (widthVal) {
            im.setAttribute("style", "width:" + widthVal + ";max-width:100%;height:auto;");
            im.setAttribute("data-width", widthVal);
          } else {
            im.setAttribute("style", "max-width:100%;height:auto;");
          }
          dst.appendChild(im);
        }
        return;
      }
      if (tag === "SPAN") {
        var st = n.getAttribute("style") || "";
        var m = /font-size:\s*(\d{1,2})px/.exec(st);
        var px = m ? Math.max(8, Math.min(72, +m[1])) : 0;
        
        var hasSakkal = /Sakkal/i.test(st) || n.classList.contains("sakkal");
        var hasAmiri = /Amiri/i.test(st) || n.classList.contains("amiri");
        var hasNoto = /Noto Naskh/i.test(st) || n.classList.contains("noto");
        var dir = n.getAttribute("dir") || (/rtl/i.test(st) ? "rtl" : "");
        
        if (!px && !hasSakkal && !hasAmiri && !hasNoto && !dir) { clean(n, dst); return; }
        
        var sp = document.createElement("span");
        var styles = [];
        if (px) styles.push("font-size:" + px + "px");
        if (hasSakkal) {
          styles.push("font-family:'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', serif");
          sp.classList.add("ar-font", "sakkal");
        } else if (hasAmiri) {
          styles.push("font-family:Amiri, 'Sakkal Majalla', 'Noto Naskh Arabic', serif");
          sp.classList.add("ar-font", "amiri");
        } else if (hasNoto) {
          styles.push("font-family:'Noto Naskh Arabic', Amiri, 'Sakkal Majalla', sans-serif");
          sp.classList.add("ar-font", "noto");
        }
        if (dir) {
          sp.setAttribute("dir", dir);
          if (dir === "rtl") styles.push("direction:rtl");
        }
        if (hasSakkal || hasAmiri || hasNoto) {
          styles.push("line-height:1.8");
        }
        sp.setAttribute("style", styles.join(";"));
        clean(n, sp);
        dst.appendChild(sp);
        return;
      }
      var out = document.createElement(tag === "STRONG" ? "b" : tag === "EM" ? "i" : tag === "P" ? "div" : tag.toLowerCase());
      var pDir = n.getAttribute("dir");
      if (pDir) out.setAttribute("dir", pDir);
      clean(n, out);
      dst.appendChild(out);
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

  function font(ed, fontKey) {
    var sel = restore(ed);
    if (!sel.rangeCount || sel.isCollapsed) { if (window.A && A.toast) A.toast("Pilih teks dulu untuk menerapkan font."); return false; }
    var fontMap = {
      sakkal: { fam: "'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', serif", cls: "sakkal", dir: "rtl", size: 20 },
      amiri: { fam: "Amiri, 'Sakkal Majalla', 'Noto Naskh Arabic', serif", cls: "amiri", dir: "rtl", size: 20 },
      noto: { fam: "'Noto Naskh Arabic', Amiri, 'Sakkal Majalla', sans-serif", cls: "noto", dir: "rtl", size: 19 },
      default: { fam: "", cls: "", dir: "", size: 0 }
    };
    var conf = fontMap[fontKey] || fontMap.default;
    var r0 = sel.getRangeAt(0);
    var sp = document.createElement("span");
    if (conf.fam) {
      sp.style.fontFamily = conf.fam;
      sp.style.fontSize = conf.size + "px";
      sp.style.lineHeight = "1.8";
      sp.style.direction = conf.dir;
      sp.setAttribute("dir", conf.dir);
      sp.className = "ar-font " + conf.cls;
    }
    sp.appendChild(r0.extractContents());
    r0.insertNode(sp);

    var rNew = document.createRange();
    rNew.selectNodeContents(sp);
    sel.removeAllRanges();
    sel.addRange(rNew);
    ed.__r = rNew.cloneRange();

    notify(ed);
    if (window.A && A.toast) {
      A.toast(conf.fam ? "Font " + (fontKey === "sakkal" ? "Sakkal Majalla" : fontKey === "amiri" ? "Amiri" : "Noto Naskh") + " diterapkan pada teks terpilih." : "Font dikembalikan ke bawaan.");
    }
    return true;
  }

  function setDir(ed, dirVal) {
    var sel = restore(ed);
    if (sel.rangeCount && !sel.isCollapsed) {
      var r = sel.getRangeAt(0);
      var sp = document.createElement("span");
      sp.setAttribute("dir", dirVal);
      sp.style.direction = dirVal;
      if (dirVal === "rtl") {
        sp.style.fontFamily = "'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', serif";
        sp.style.fontSize = "20px";
        sp.style.lineHeight = "1.8";
        sp.className = "ar-font sakkal";
      }
      sp.appendChild(r.extractContents());
      r.insertNode(sp);
    } else {
      var n = sel.anchorNode;
      var block = n && (n.nodeType === 1 ? n : n.parentElement);
      while (block && block !== ed && block.tagName !== "DIV" && block.tagName !== "P") {
        block = block.parentElement;
      }
      if (block && block !== ed) {
        block.setAttribute("dir", dirVal);
        block.style.direction = dirVal;
        if (dirVal === "rtl") {
          block.style.fontFamily = "'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', serif";
          block.style.textAlign = "right";
        } else {
          block.style.textAlign = "left";
        }
      } else {
        ed.setAttribute("dir", dirVal);
        ed.style.direction = dirVal;
        if (dirVal === "rtl") ed.style.textAlign = "right";
        else ed.style.textAlign = "left";
      }
    }
    notify(ed);
    if (window.A && A.toast) A.toast(dirVal === "rtl" ? "Arah tulisan diatur Kanan ke Kiri (RTL)." : "Arah tulisan diatur Kiri ke Kanan (LTR).");
  }

  function pickImage(cb) {
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/png,image/jpeg,image/gif,image/webp";
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      if (f.size > 5 * 1024 * 1024) {
        if (window.A && A.toast) A.toast("Ukuran berkas melebihi batas 5 MB.");
        return;
      }
      var rd = new FileReader();
      rd.onload = function () {
        var rawUrl = String(rd.result);
        var imgTest = new Image();
        imgTest.onload = function () {
          var w = imgTest.naturalWidth || imgTest.width;
          var h = imgTest.naturalHeight || imgTest.height;
          var maxDim = 1920;
          if (w > maxDim || h > maxDim) {
            var scale = Math.min(maxDim / w, maxDim / h);
            var targetW = Math.round(w * scale);
            var targetH = Math.round(h * scale);
            var cvs = document.createElement("canvas");
            cvs.width = targetW; cvs.height = targetH;
            var ctx = cvs.getContext("2d");
            ctx.drawImage(imgTest, 0, 0, targetW, targetH);
            var mime = f.type === "image/png" ? "image/png" : "image/jpeg";
            cb(cvs.toDataURL(mime, 0.92));
          } else {
            cb(rawUrl);
          }
        };
        imgTest.onerror = function () { cb(rawUrl); };
        imgTest.src = rawUrl;
      };
      rd.readAsDataURL(f);
    };
    inp.click();
  }

  function insertImage(ed, dataUrl) {
    var sel = restore(ed);
    if (sel && sel.rangeCount && !sel.isCollapsed) { var r = sel.getRangeAt(0).cloneRange(); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); ed.__r = r.cloneRange(); }
    document.execCommand("insertImage", false, dataUrl);
    var imgs = ed.querySelectorAll('img[src="' + dataUrl + '"]');
    if (!imgs.length) {
      var im = document.createElement("img"); im.src = dataUrl; im.alt = "Gambar soal";
      im.style.width = "280px"; im.style.maxWidth = "100%"; im.style.height = "auto";
      ed.appendChild(im);
      imgs = [im];
    } else {
      imgs.forEach(function (im) {
        im.style.width = "280px"; im.style.maxWidth = "100%"; im.style.height = "auto";
        im.alt = im.alt || "Gambar soal";
      });
    }
    notify(ed);
    if (imgs[0]) {
      setTimeout(function () { selectImageForResize(imgs[0]); }, 60);
    }
  }

  /* =========================================================================
   * CANVA-STYLE INTERACTIVE IMAGE RESIZER
   * ========================================================================= */
  var resizerEl = null;
  var activeImg = null;

  function ensureResizer() {
    if (resizerEl) return resizerEl;
    resizerEl = document.createElement("div");
    resizerEl.id = "rt-img-resizer";
    resizerEl.className = "rt-img-resizer";
    resizerEl.style.display = "none";
    resizerEl.innerHTML =
      '<div class="rt-resizer-border"></div>' +
      '<div class="rt-resizer-handle nw" data-dir="nw" title="Tarik sudut untuk mengatur ukuran"></div>' +
      '<div class="rt-resizer-handle ne" data-dir="ne" title="Tarik sudut untuk mengatur ukuran"></div>' +
      '<div class="rt-resizer-handle se" data-dir="se" title="Tarik sudut untuk mengatur ukuran"></div>' +
      '<div class="rt-resizer-handle sw" data-dir="sw" title="Tarik sudut untuk mengatur ukuran"></div>' +
      '<div class="rt-resizer-badge"><span class="rt-resizer-dim">320 × 240 px</span><span class="rt-resizer-warn" style="display:none"> ⚠️ Melebihi resolusi asli</span></div>';
    document.body.appendChild(resizerEl);
    bindResizerHandles(resizerEl);
    return resizerEl;
  }

  function selectImageForResize(img) {
    if (!img) return;
    activeImg = img;
    updateResizerPos();
  }

  function hideResizer() {
    if (resizerEl) resizerEl.style.display = "none";
    activeImg = null;
  }

  function updateResizerPos() {
    if (!activeImg || !activeImg.isConnected) { hideResizer(); return; }
    var r = activeImg.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) { hideResizer(); return; }
    var box = ensureResizer();
    box.style.display = "block";
    box.style.left = (r.left + window.scrollX) + "px";
    box.style.top = (r.top + window.scrollY) + "px";
    box.style.width = r.width + "px";
    box.style.height = r.height + "px";

    var w = Math.round(r.width);
    var h = Math.round(r.height);
    var dimEl = box.querySelector(".rt-resizer-dim");
    if (dimEl) dimEl.textContent = w + " × " + h + " px";

    var warnEl = box.querySelector(".rt-resizer-warn");
    if (warnEl) {
      var natW = activeImg.naturalWidth || 9999;
      if (w > natW * 1.5 && natW > 0) {
        warnEl.style.display = "inline";
      } else {
        warnEl.style.display = "none";
      }
    }
  }

  function bindResizerHandles(box) {
    var handles = box.querySelectorAll(".rt-resizer-handle");
    handles.forEach(function (h) {
      h.addEventListener("pointerdown", function (e) {
        if (!activeImg) return;
        e.preventDefault();
        e.stopPropagation();

        var dir = h.getAttribute("data-dir");
        var startX = e.clientX;
        var r = activeImg.getBoundingClientRect();
        var startW = r.width;
        var startH = r.height;
        var ratio = (startW > 0 && startH > 0) ? (startW / startH) : 1;

        var container = activeImg.closest(".rt-ed") || activeImg.closest(".opt-row") || activeImg.parentElement;
        var maxW = container ? Math.max(80, container.clientWidth - 16) : window.innerWidth;
        var minW = 40;

        function onPointerMove(ev) {
          var dx = ev.clientX - startX;
          var newW = startW;
          if (dir === "se" || dir === "ne") {
            newW = startW + dx;
          } else {
            newW = startW - dx;
          }
          newW = Math.max(minW, Math.min(maxW, newW));

          activeImg.style.width = Math.round(newW) + "px";
          activeImg.style.maxWidth = "100%";
          activeImg.style.height = "auto";
          activeImg.setAttribute("data-width", Math.round(newW) + "px");

          updateResizerPos();
        }

        function onPointerUp() {
          document.removeEventListener("pointermove", onPointerMove);
          document.removeEventListener("pointerup", onPointerUp);

          if (!activeImg) return;
          var finalW = Math.round(activeImg.getBoundingClientRect().width);

          var ed = activeImg.closest(".rt-ed");
          if (ed) {
            notify(ed);
          } else if (activeImg.classList.contains("opt-img")) {
            var qi = +activeImg.getAttribute("data-qi");
            var oi = +activeImg.getAttribute("data-oi");
            if (!isNaN(qi) && !isNaN(oi) && window.A && A.setOptImgSize) {
              A.setOptImgSize(qi, oi, finalW);
            }
          }
          updateResizerPos();
        }

        document.addEventListener("pointermove", onPointerMove);
        document.addEventListener("pointerup", onPointerUp);
      });
    });
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG" && (t.closest(".rt-ed") || t.classList.contains("opt-img"))) {
      selectImageForResize(t);
      return;
    }
    if (t && t.closest && t.closest("#rt-img-resizer")) return;
    hideResizer();
  });

  window.addEventListener("scroll", function () {
    if (activeImg) updateResizerPos();
  }, true);
  window.addEventListener("resize", function () {
    if (activeImg) updateResizerPos();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hideResizer();
  });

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
  document.addEventListener("mousedown", function (e) {
    var b = e.target.closest && (e.target.closest(".rt-bar button") || e.target.closest(".rt-bar select"));
    if (b) e.preventDefault();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".rt-bar button"); if (!b) return;
    var ed = edOf(b); if (!ed) return; var k = b.getAttribute("data-rt");
    if (k === "bold" || k === "italic" || k === "underline") cmd(ed, k);
    else if (k === "rtl") setDir(ed, "rtl");
    else if (k === "ltr") setDir(ed, "ltr");
    else if (k === "image") pickImage(function (u) { insertImage(ed, u); });
  });

  function handleFontSelect(e) {
    var sel = e.target && e.target.classList && e.target.classList.contains("rt-font") ? e.target : null;
    if (!sel) return;
    var v = sel.value;
    var ed = edOf(sel); if (!ed) return;
    font(ed, v);
    sel.value = "default";
  }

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
    if (e.target && e.target.classList && e.target.classList.contains("rt-font")) handleFontSelect(e);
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
      '<select class="rt-font" aria-label="Pilihan font teks" title="Pilih font untuk teks terpilih">' +
        '<option value="default">Font: Bawaan (Latin/UI)</option>' +
        '<option value="sakkal">Arab: Sakkal Majalla (Prioritas)</option>' +
        '<option value="amiri">Arab: Amiri (Naskh)</option>' +
        '<option value="noto">Arab: Noto Naskh</option>' +
      '</select>' +
      '<button type="button" class="rt-btn-rtl" data-rt="rtl" aria-label="Arah teks Arab Kanan-ke-Kiri (RTL)" title="Teks Arab RTL (Kanan ke Kiri)"><span class="ar-icon">ع</span> RTL</button>' +
      '<button type="button" class="rt-btn-ltr" data-rt="ltr" aria-label="Arah teks Kiri-ke-Kanan (LTR)" title="Teks Latin LTR (Kiri ke Kanan)">LTR</button>' +
      '<span class="rt-sep" aria-hidden="true"></span>' +
      '<button type="button" class="rt-img-btn" data-rt="image" aria-label="Tambahkan gambar" title="Tambahkan gambar">' + IMG_ICON + '<span class="rt-img-lbl">Tambahkan gambar</span></button>' +
      '</div>';
    return '<div class="rt">' + bar + '<div class="rt-ed" id="' + o.id + '" contenteditable="true" role="textbox" aria-multiline="true" aria-label="' + esc(o.label) + '" data-qi="' + o.qi + '" data-placeholder="' + esc(o.placeholder || "") + '">' + sanitize(o.html) + "</div></div>";
  }

  window.Rich = {
    sanitize: sanitize,
    text: toText,
    editor: editor,
    size: size,
    font: font,
    setDir: setDir,
    cmd: cmd,
    pickImage: pickImage,
    insertImage: insertImage,
    selectImageForResize: selectImageForResize,
    hideResizer: hideResizer
  };
})();
