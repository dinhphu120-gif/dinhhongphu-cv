// Lớp kính lỏng, chuyển từ React sang JavaScript thuần từ Fragma UI "Lagoon Tabs" (MIT, xem THIRD_PARTY.txt).
// Dùng: window.glass(phần tử, { power, blur, liquid }). Trả về hàm gỡ bỏ.
(function () {
  const maps = new Map();
  let count = 0;

  // Bản đồ khúc xạ: mép kính bẻ cong hình phía sau, phần phẳng ở giữa giữ nguyên
  function lensMap(w, h, r) {
    const key = [w, h, r].join("/");
    if (maps.has(key)) return maps.get(key);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    const image = ctx.createImageData(w, h);
    const bevel = Math.min(15, r * 0.72, w / 3, h / 3);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const u = x + 0.5 - w / 2, v = y + 0.5 - h / 2;
        const a = Math.max(0, Math.abs(u) - w / 2 + r), b = Math.max(0, Math.abs(v) - h / 2 + r);
        const d = Math.sqrt(a * a + b * b);
        const f = Math.max(0, Math.min(1, (r - d) / bevel));
        const gain = (124 * Math.pow(1 - f, 2)) / Math.max(0.01, d);
        const i = 4 * (y * w + x);
        image.data[i] = 128 - Math.sign(u) * a * gain;
        image.data[i + 1] = 128 - Math.sign(v) * b * gain;
        image.data[i + 3] = 255;
      }
    ctx.putImageData(image, 0, 0);
    if (maps.size >= 12) maps.delete(maps.keys().next().value);
    maps.set(key, canvas.toDataURL());
    return maps.get(key);
  }

  window.glass = function (host, { power = 32, blur = 3, liquid = false } = {}) {
    const id = "glass" + ++count;
    const node = document.createElement("span");
    node.className = "glass";
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = `<span class="glass-wave"><i></i></span>
      <svg width="0" height="0"><filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage width="100%" height="100%" preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="${power}" xChannelSelector="R" yChannelSelector="G"/>
      </filter></svg>`;
    host.prepend(node);

    const base = `blur(${blur}px) saturate(155%)`;
    node.style.webkitBackdropFilter = node.style.backdropFilter = base;

    // Chỉ Chrome/Edge bẻ cong được nền; trình duyệt khác vẫn có kính mờ
    let timer, last = "";
    const measure = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const w = node.offsetWidth, h = node.offsetHeight;
        if (!("chrome" in window) || w < 4 || h < 4 || w * h > 400000) return;
        const r = Math.min(w / 2, h / 2, parseFloat(getComputedStyle(host).borderTopLeftRadius) || 20);
        const size = [w, h, r].join("/");
        if (size === last) return;
        last = size;
        node.querySelector("feImage").setAttribute("href", lensMap(w, h, r));
        node.style.backdropFilter = `${base} url(#${id})`;
      }, 65);
    });
    measure.observe(node);

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const shine = e => {
      if (still.matches) return;
      const box = host.getBoundingClientRect();
      node.style.setProperty("--glint", 100 * (e.clientX - box.left) / box.width + "%");
    };
    const wave = node.querySelector("i");
    const refract = e => {
      if (still.matches || !e.target.closest("a, button")) return;
      const box = host.getBoundingClientRect(), hit = e.target.getBoundingClientRect();
      const x = e.detail ? e.clientX : hit.left + hit.width / 2, y = e.detail ? e.clientY : hit.top + hit.height / 2;
      wave.style.left = (x - box.left) / box.width * 100 + "%";
      wave.style.top = (y - box.top) / box.height * 100 + "%";
      wave.animate([
        { transform: "translate(-50%, -50%) scale(.08)", opacity: 0.84 },
        { transform: "translate(-50%, -50%) scale(1.25)", opacity: 0 }
      ], { duration: 530, easing: "cubic-bezier(.16, .67, .32, 1)" });
    };
    host.addEventListener("pointermove", shine);
    if (liquid) host.addEventListener("click", refract);
    return () => {
      clearTimeout(timer);
      measure.disconnect();
      host.removeEventListener("pointermove", shine);
      host.removeEventListener("click", refract);
      node.remove();
    };
  };
})();
