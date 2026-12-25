// Tạo file PDF ngay trong trình duyệt từ nội dung đang hiện trên trang. Bình thường không cần sửa file này.
// Cách làm: dựng bản in (phần @media print trong style.css) ở một khung ẩn khổ A4, rồi chép từng chữ, nền, viền, icon,
// ảnh và liên kết sang PDF đúng vị trí. Chữ trong PDF là chữ thật nên tìm kiếm và sao chép được.
(function () {
  const MM = 96 / 25.4, PT = 0.75;                      // px trên mỗi mm, pt trên mỗi px
  const A4 = { w: 210, h: 297, x: 14, y: 12 };           // khổ giấy và lề, trùng @page trong style.css
  const FONTS = [["IBM Plex Mono", 700, "IBMPlexMono-700"], ...[400, 500, 600, 700].map(w => ["IBM Plex Sans", w, "IBMPlexSans-" + w])];
  const n = v => String(+v.toFixed(3));
  const hex4 = v => v.toString(16).padStart(4, "0").toUpperCase();
  const utf16 = s => Array.from({ length: s.length }, (_, i) => hex4(s.charCodeAt(i))).join("");
  const latin = s => Uint8Array.from(s, ch => ch.charCodeAt(0) & 255);

  /* ---------- Font ---------- */
  function readFont(buffer) {
    const v = new DataView(buffer), at = {};
    for (let i = 0; i < v.getUint16(4); i++) {
      const p = 12 + i * 16;
      at[String.fromCharCode(...new Uint8Array(buffer, p, 4))] = [v.getUint32(p + 8), v.getUint32(p + 12)];
    }
    const head = at.head[0], hhea = at.hhea[0], hmtx = at.hmtx[0], loca = at.loca[0];
    const em = v.getUint16(head + 18), long = v.getInt16(head + 50), metrics = v.getUint16(hhea + 34), glyphs = v.getUint16(at.maxp[0] + 4);
    const offset = g => long ? v.getUint32(loca + g * 4) : v.getUint16(loca + g * 2) * 2;

    let map;
    for (let i = 0; i < v.getUint16(at.cmap[0] + 2) && !map; i++) {
      const p = at.cmap[0] + v.getUint32(at.cmap[0] + 8 + i * 8);
      if (v.getUint16(p) === 4) {
        const x2 = v.getUint16(p + 6), end = p + 14, start = end + x2 + 2, delta = start + x2, range = delta + x2;
        map = code => {
          for (let s = 0; s < x2; s += 2) if (code <= v.getUint16(end + s)) {
            const from = v.getUint16(start + s), ro = v.getUint16(range + s);
            if (code < from) return 0;
            const g = ro ? v.getUint16(range + s + ro + (code - from) * 2) : code;
            return g || !ro ? (g + v.getInt16(delta + s)) & 0xffff : 0;
          }
          return 0;
        };
      }
    }
    return {
      used: new Map([[0, ""]]), em, glyphs, box: [0, 1, 2, 3].map(i => v.getInt16(head + 36 + i * 2)),
      ascent: v.getInt16(hhea + 4), descent: v.getInt16(hhea + 6), glyph: map,
      width: g => v.getUint16(hmtx + Math.min(g, metrics - 1) * 4) * 1000 / em,
      // Chỉ giữ hình của các chữ có dùng để file nhẹ
      subset() {
        const keep = new Set(this.used.keys()), queue = [...keep], glyf = at.glyf[0];
        while (queue.length) {
          const g = queue.pop(), from = offset(g);
          if (offset(g + 1) === from || v.getInt16(glyf + from) >= 0) continue;
          for (let p = glyf + from + 10, flags = 32; flags & 32;) {
            flags = v.getUint16(p);
            const part = v.getUint16(p + 2);
            if (!keep.has(part)) { keep.add(part); queue.push(part); }
            p += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 64 ? 4 : flags & 128 ? 8 : 0);
          }
        }
        const places = new DataView(new ArrayBuffer((glyphs + 1) * 4)), shapes = [];
        let size = 0;
        for (let g = 0; g < glyphs; g++) {
          places.setUint32(g * 4, size);
          if (!keep.has(g)) continue;
          const shape = new Uint8Array(buffer, glyf + offset(g), offset(g + 1) - offset(g));
          shapes.push([size, shape]);
          size += shape.length + 3 & ~3;
        }
        places.setUint32(glyphs * 4, size);
        const outlines = new Uint8Array(size);
        shapes.forEach(([p, s]) => outlines.set(s, p));

        const tables = ["cvt ", "fpgm", "glyf", "head", "hhea", "hmtx", "loca", "maxp", "prep"].filter(t => at[t]).map(t => [t,
          t === "glyf" ? outlines : t === "loca" ? new Uint8Array(places.buffer) : new Uint8Array(buffer.slice(at[t][0], at[t][0] + at[t][1]))]);
        new DataView(tables.find(t => t[0] === "head")[1].buffer).setInt16(50, 1);
        const out = new Uint8Array(tables.reduce((sum, t) => sum + 16 + (t[1].length + 3 & ~3), 12)), w = new DataView(out.buffer);
        const log = Math.floor(Math.log2(tables.length));
        w.setUint32(0, 0x10000);
        [tables.length, 16 << log, log, tables.length * 16 - (16 << log)].forEach((x, i) => w.setUint16(4 + i * 2, x));
        let p = 12 + tables.length * 16;
        tables.forEach(([tag, data], i) => {
          out.set(latin(tag), 12 + i * 16);
          out.set(data, p);
          let sum = 0;
          for (let k = 0; k < data.length; k += 4) sum = sum + w.getUint32(p + k) >>> 0;
          [sum, p, data.length].forEach((x, k) => w.setUint32(16 + i * 16 + k * 4, x));
          p += data.length + 3 & ~3;
        });
        return out;
      }
    };
  }

  /* ---------- Ghi file PDF ---------- */
  function writer() {
    const objects = [];
    const deflate = async data => typeof CompressionStream === "undefined" ? null
      : new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
    return {
      reserve: () => objects.push(null),
      set(id, body) { objects[id - 1] = [latin(body)]; return id; },
      add(body) { return this.set(this.reserve(), body); },
      async stream(dict, data, raw) {
        const packed = raw ? null : await deflate(data), body = packed || data, id = this.reserve();
        objects[id - 1] = [latin(`<< ${dict} ${packed ? "/Filter /FlateDecode " : ""}/Length ${body.length} >>\nstream\n`), body, latin("\nendstream")];
        return id;
      },
      finish(root, info) {
        const parts = [latin("%PDF-1.7\n%\xE2\xE3\xCF\xD3\n")], places = [];
        let size = parts[0].length;
        const push = p => { parts.push(p); size += p.length; };
        objects.forEach((o, i) => {
          places.push(size);
          push(latin(`${i + 1} 0 obj\n`)); o.forEach(push); push(latin("\nendobj\n"));
        });
        const start = size;
        push(latin(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${places.map(p => String(p).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${objects.length + 1} /Root ${root} 0 R /Info ${info} 0 R >>\nstartxref\n${start}\n%%EOF\n`));
        return new Blob(parts, { type: "application/pdf" });
      }
    };
  }

  /* ---------- Dựng bản in trong khung ẩn ---------- */
  async function layout(fonts) {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${(A4.w - 2 * A4.x) * MM}px;height:1200px;border:0;visibility:hidden`;
    document.body.append(frame);
    try {
      const doc = frame.contentDocument, win = frame.contentWindow;
      doc.documentElement.lang = document.documentElement.lang;
      doc.documentElement.dataset.theme = "light";
      const css = doc.createElement("link");
      css.rel = "stylesheet";
      css.href = new URL("style.css", document.baseURI).href;
      const ready = new Promise((ok, no) => { css.onload = ok; css.onerror = () => no(new Error("style.css")); });
      doc.head.append(css);
      await ready;
      // Bật phần dành cho bản in như thể đang in
      for (const rule of css.sheet.cssRules) if (rule.media && rule.media.mediaText === "print") rule.media.mediaText = "all";
      const fix = doc.createElement("style");
      fix.textContent = "*, *::before, *::after { animation: none !important; transition: none !important; font-kerning: none !important; font-variant-ligatures: none !important; } html { overflow: hidden; }";
      doc.head.append(fix);
      for (const f of fonts) doc.fonts.add(await new win.FontFace(f.family, f.data, { weight: String(f.weight) }).load());

      const app = doc.importNode(document.getElementById("app"), true);
      app.querySelectorAll("[style]").forEach(el => el.removeAttribute("style")); // bỏ hiệu ứng 3D đang dở
      doc.body.append(app);
      await Promise.all([...app.querySelectorAll("img")].map(img => { img.loading = "eager"; return img.decode(); }));
      await doc.fonts.ready;
      return { frame, doc, win, app };
    } catch (e) { frame.remove(); throw e; }
  }

  // Ngắt trang ở đầu mỗi khối; khối dài hơn một trang thì ngắt giữa các dòng của nó
  function paginate(app, height) {
    const units = [], top = el => el.getBoundingClientRect().top;
    const add = (el, from = top(el)) => {
      const bottom = el.getBoundingClientRect().bottom;
      if (bottom <= from) return;
      if (bottom - from <= height) { units.push([from, bottom]); return; }
      const rows = [...el.querySelectorAll("li, p, .groups > div")];
      rows.forEach((r, i) => units.push([i ? top(r) : from, r.getBoundingClientRect().bottom]));
    };
    app.querySelectorAll(".hero, .skill, .history, .closing").forEach(el => {
      const items = el.matches(".history") ? [...el.querySelectorAll("article")] : [];
      if (items.length) items.forEach((a, i) => add(a, i ? undefined : top(el))); else add(el);
    });
    const starts = [units[0][0]];
    for (const [from, to] of units) if (to - starts[starts.length - 1] > height + 0.5) starts.push(from);
    return starts;
  }

  async function build(options) {
    const fonts = await Promise.all(FONTS.map(async ([family, weight, file]) => {
      const reply = await fetch(new URL(`fonts/${file}.ttf`, document.baseURI));
      if (!reply.ok) throw new Error(file);
      const data = await reply.arrayBuffer();
      return { family, weight, data, ...readFont(data) };
    }));
    const { frame, doc, win, app } = await layout(fonts);
    try {
      const pdf = writer(), starts = paginate(app, (A4.h - 2 * A4.y) * MM);
      const pages = starts.map(() => ({ ops: [], links: [] }));
      const X = x => (x + A4.x * MM) * PT;
      const place = y => {
        let i = starts.length - 1;
        while (i > 0 && y < starts[i] - 0.5) i--;
        return { page: pages[i], Y: v => (A4.h * MM - A4.y * MM - (v - starts[i])) * PT };
      };
      const paint = doc.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const color = value => {
        paint.clearRect(0, 0, 1, 1); paint.fillStyle = value; paint.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
        return a < 8 ? null : [r, g, b].map(c => n(c / 255)).join(" ");
      };
      // Khung chữ nhật bo góc
      const shape = (Y, x, y, w, h, r) => {
        r = Math.min(r || 0, w / 2, h / 2);
        const p = (a, b) => `${n(X(a))} ${n(Y(b))}`, k = r * 0.4477;
        if (!r) return `${p(x, y)} m ${p(x + w, y)} l ${p(x + w, y + h)} l ${p(x, y + h)} l h`;
        return `${p(x + r, y)} m ${p(x + w - r, y)} l ${p(x + w - k, y)} ${p(x + w, y + k)} ${p(x + w, y + r)} c ${p(x + w, y + h - r)} l ${p(x + w, y + h - k)} ${p(x + w - k, y + h)} ${p(x + w - r, y + h)} c `
          + `${p(x + r, y + h)} l ${p(x + k, y + h)} ${p(x, y + h - k)} ${p(x, y + h - r)} c ${p(x, y + r)} l ${p(x, y + k)} ${p(x + k, y)} ${p(x + r, y)} c h`;
      };
      const fill = (x, y, w, h, r, value) => {
        const c = w > 0 && h > 0 && color(value);
        if (!c) return;
        const { page, Y } = place(y + Math.min(h / 2, 6));
        page.ops.push(`${c} rg ${shape(Y, x, y, w, h, r)} f`);
      };

      const fontOf = s => {
        const family = s.fontFamily.includes("Mono") ? "IBM Plex Mono" : "IBM Plex Sans";
        return fonts.filter(f => f.family === family).sort((a, b) => Math.abs(a.weight - s.fontWeight) - Math.abs(b.weight - s.fontWeight))[0];
      };
      const range = doc.createRange();
      function text(node, s) {
        const size = parseFloat(s.fontSize), font = fontOf(s), ink = color(s.color);
        if (!ink) return;
        const spacing = parseFloat(s.letterSpacing) || 0;
        paint.font = `${font.weight} ${size}px "${font.family}"`;
        const ascent = paint.measureText("x").fontBoundingBoxAscent;
        const word = (from, to) => {
          range.setStart(node, from); range.setEnd(node, to);
          const boxes = [...range.getClientRects()].filter(b => b.width > 0);
          if (!boxes.length) return;
          if (boxes.some(b => Math.abs(b.top - boxes[0].top) > 2) && to - from > 1) { // từ bị ngắt xuống dòng
            for (let i = from; i < to; i++) word(i, i + 1);
            return;
          }
          let codes = "";
          for (const ch of node.data.slice(from, to).normalize("NFC") + (/\s/.test(node.data[to] || "") ? " " : "")) {
            const g = font.glyph(ch.codePointAt(0));
            if (!g) continue;
            font.used.set(g, ch);
            codes += hex4(g);
          }
          const { page, Y } = place((boxes[0].top + boxes[0].bottom) / 2);
          page.ops.push(`BT ${ink} rg /F${fonts.indexOf(font)} ${n(size * PT)} Tf ${n(spacing * PT)} Tc ${n(X(boxes[0].left))} ${n(Y(boxes[0].top + ascent))} Td <${codes}> Tj ET`);
        };
        for (const m of node.data.matchAll(/\S+/g)) word(m.index, m.index + m[0].length);

        const owner = node.parentElement;
        if (s.textDecorationLine.includes("underline")) {
          range.selectNodeContents(node);
          const thick = parseFloat(s.textDecorationThickness) || Math.max(1, size / 14), gap = parseFloat(s.textUnderlineOffset) || size / 9;
          for (const b of range.getClientRects()) fill(b.left, b.top + ascent + gap, b.width, thick, 0, s.textDecorationColor);
        }
        const link = owner.closest("a[href]");
        if (link && /^(https?|mailto|tel):/i.test(link.href)) {
          range.selectNodeContents(node);
          for (const b of range.getClientRects()) {
            const { page, Y } = place((b.top + b.bottom) / 2);
            page.links.push(`<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${n(X(b.left))} ${n(Y(b.bottom))} ${n(X(b.right))} ${n(Y(b.top))}] /A << /S /URI /URI (${encodeURI(decodeURI(link.href)).replace(/[()\\]/g, "\\$&")}) >> >>`);
          }
        }
      }

      function icon(svg) {
        const s = win.getComputedStyle(svg), c = color(s.stroke === "none" ? s.color : s.stroke), box = svg.getBoundingClientRect(), { page, Y } = place((box.top + box.bottom) / 2);
        const view = svg.viewBox.baseVal, scale = box.width / (view.width || box.width);
        let path = "";
        for (const g of svg.querySelectorAll("path, circle, rect, line, polyline, polygon, ellipse")) {
          const length = g.getTotalLength(), steps = Math.max(8, Math.ceil(length * 3));
          let last = null;
          for (let i = 0; i <= steps; i++) {
            const q = g.getPointAtLength(length * i / steps), far = !last || Math.hypot(q.x - last.x, q.y - last.y) > length / steps * 1.6;
            path += `${n(X(box.left + (q.x - view.x) * scale))} ${n(Y(box.top + (q.y - view.y) * scale))} ${far ? "m" : "l"} `;
            last = q;
          }
        }
        if (c && path) page.ops.push(`${c} RG ${n((parseFloat(s.strokeWidth) || 2) * scale * PT)} w 1 J 1 j ${path}S`);
      }

      const images = [];
      async function image(img, s) {
        const b = img.getBoundingClientRect(), side = Math.min(3, img.naturalWidth / b.width, img.naturalHeight / b.height);
        const canvas = document.createElement("canvas"), g = canvas.getContext("2d");
        canvas.width = Math.round(b.width * side); canvas.height = Math.round(b.height * side);
        const zoom = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight); // như object-fit: cover
        const [px, py] = s.objectPosition.split(" ").map(v => v.endsWith("%") ? parseFloat(v) / 100 : 0.5);
        g.fillStyle = "#fff"; g.fillRect(0, 0, canvas.width, canvas.height);
        g.drawImage(img, (canvas.width - img.naturalWidth * zoom) * px, (canvas.height - img.naturalHeight * zoom) * py, img.naturalWidth * zoom, img.naturalHeight * zoom);
        const blob = await new Promise((ok, no) => canvas.toBlob(x => x ? ok(x) : no(new Error("ảnh")), "image/jpeg", 0.92));
        images.push(await pdf.stream(`/Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, new Uint8Array(await blob.arrayBuffer()), true));
        const { page, Y } = place((b.top + b.bottom) / 2);
        page.ops.push(`q ${shape(Y, b.left, b.top, b.width, b.height, parseFloat(s.borderTopLeftRadius))} W n ${n(b.width * PT)} 0 0 ${n(b.height * PT)} ${n(X(b.left))} ${n(Y(b.bottom))} cm /I${images.length - 1} Do Q`);
      }

      async function walk(el) {
        const s = win.getComputedStyle(el), b = el.getBoundingClientRect();
        if (s.display === "none") return;
        if (s.position === "absolute" && b.width <= 1.5) return; // nhãn chỉ dành cho trình đọc màn hình
        if (el.localName === "svg") { icon(el); return; }
        if (el.localName === "img") { await image(el, s); return; }
        fill(b.left, b.top, b.width, b.height, parseFloat(s.borderTopLeftRadius), s.backgroundColor);
        const line = side => s[`border${side}Style`] === "none" ? 0 : parseFloat(s[`border${side}Width`]);
        fill(b.left, b.top, line("Left"), b.height, 0, s.borderLeftColor);
        fill(b.left, b.bottom - line("Bottom"), b.width, line("Bottom"), 0, s.borderBottomColor);
        for (const which of ["::before", "::after"]) {
          const p = win.getComputedStyle(el, which);
          if (["none", "normal"].includes(p.content) || p.display === "none" || p.position !== "absolute") continue;
          fill(b.left + line("Left") + parseFloat(p.left), b.top + parseFloat(p.top), parseFloat(p.width), parseFloat(p.height), parseFloat(p.borderTopLeftRadius), p.backgroundColor);
        }
        if (s.display === "list-item" && s.listStyleType === "disc") {
          const size = parseFloat(s.fontSize), r = size * 0.17, middle = b.top + parseFloat(s.lineHeight) / 2;
          fill(b.left - size * 0.95 - r, middle - r + size * 0.04, r * 2, r * 2, r, s.color);
        }
        for (const child of el.childNodes) {
          if (child.nodeType === 3) { if (child.data.trim()) text(child, s); } else if (child.nodeType === 1) await walk(child);
        }
      }
      await walk(app.querySelector("main"));

      const fontIds = [];
      for (const [i, f] of fonts.entries()) {
        if (f.used.size < 2) continue;
        const k = 1000 / f.em, name = `CVFONT+${f.family.replace(/ /g, "")}-${f.weight}`, used = [...f.used].filter(([g]) => g).sort((a, b) => a[0] - b[0]);
        const file = f.subset(), fileId = await pdf.stream(`/Length1 ${file.length}`, file);
        const about = pdf.add(`<< /Type /FontDescriptor /FontName /${name} /Flags ${f.family.includes("Mono") ? 5 : 4} /FontBBox [${f.box.map(x => Math.round(x * k)).join(" ")}] /ItalicAngle 0 /Ascent ${Math.round(f.ascent * k)} /Descent ${Math.round(f.descent * k)} /CapHeight 698 /StemV ${f.weight / 5} /FontFile2 ${fileId} 0 R >>`);
        const child = pdf.add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${about} 0 R /CIDToGIDMap /Identity /W [${used.map(([g]) => `${g} [${n(f.width(g))}]`).join(" ")}] >>`);
        let table = "";
        for (let p = 0; p < used.length; p += 100) {
          const some = used.slice(p, p + 100);
          table += `${some.length} beginbfchar\n${some.map(([g, ch]) => `<${hex4(g)}> <${utf16(ch)}>`).join("\n")}\nendbfchar\n`;
        }
        const unicode = await pdf.stream("", latin(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${table}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`));
        fontIds.push(`/F${i} ${pdf.add(`<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${child} 0 R] /ToUnicode ${unicode} 0 R >>`)} 0 R`);
      }

      const tree = pdf.reserve(), kids = [];
      for (const page of pages) {
        const content = await pdf.stream("", latin(page.ops.join("\n")));
        kids.push(pdf.add(`<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${n(A4.w * MM * PT)} ${n(A4.h * MM * PT)}] /Resources << /Font << ${fontIds.join(" ")} >> /XObject << ${images.map((id, i) => `/I${i} ${id} 0 R`).join(" ")} >> >> /Contents ${content} 0 R /Annots [${page.links.join(" ")}] >>`));
      }
      pdf.set(tree, `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map(k => k + " 0 R").join(" ")}] >>`);
      const root = pdf.add(`<< /Type /Catalog /Pages ${tree} 0 R /Lang (${document.documentElement.lang}) /ViewerPreferences << /DisplayDocTitle true >> >>`);
      return pdf.finish(root, pdf.add(`<< /Title <FEFF${utf16(options.title)}> /Author <FEFF${utf16(options.author)}> >>`));
    } finally { frame.remove(); }
  }

  window.makePdf = build;
})();
