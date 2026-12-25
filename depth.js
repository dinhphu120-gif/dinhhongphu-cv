// Chiều sâu theo thanh cuộn: cuộn tới đâu, cảnh 3D chạy tới đó; cuộn ngược lại thì chạy ngược.
// app.js gọi window.depth.refresh() mỗi khi dựng lại trang.
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 900px)");
  const root = document.documentElement;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  let cards = [], skills = [], units = [], rack = null, map = null, board = null, limit = 1;
  let at = scrollY, last = 0, frame = 0;

  // Vị trí trong trang, không tính phần đã xoay, nên hiệu ứng không tự làm lệch chính nó
  const place = el => {
    let top = 0;
    for (let n = el; n; n = n.offsetParent) top += n.offsetTop;
    return { el, top, height: el.offsetHeight };
  };

  function measure() {
    const all = (selector, kind) => [...document.querySelectorAll(selector)].map(el => ({ ...place(el), kind }));
    cards = [
      ...all(".hero .panel, .skill .panel, .history, .closing", "card"),
      ...all(".timeline article", "swing"),
      ...all("#projects article, .closing > div", "flap")
    ];
    skills = [...document.querySelectorAll(".skill")].map(place);
    units = [...document.querySelectorAll(".unit")];
    const view = document.querySelector(".rack-view");
    rack = view && place(view);
    map = document.querySelector(".map");
    board = document.querySelector(".board");
    limit = Math.max(1, root.scrollHeight - innerHeight);
  }

  // Tấm nội dung dựng dần lên khi vào màn hình, ngả ra sau khi rời đi; giữa màn hình thì phẳng hẳn để đọc
  function pose(card, vh) {
    const top = card.top - at, bottom = top + card.height;
    if (top > vh * 1.3 || bottom < -vh * 0.3) return;
    const start = card.kind === "card" ? 0.62 : 0.7;
    // Tới cuối trang (hoặc về đầu trang) thì mọi thứ phải phẳng, dù màn hình cao tới đâu
    const enter = clamp((top - vh * start) / (vh * (1 - start))) * clamp((limit - at) / (vh * 0.3));
    const leave = card.kind === "card" ? clamp((vh * 0.34 - bottom) / (vh * 0.34)) * clamp(at / (vh * 0.2)) : 0;
    const style = card.el.style;
    if (!enter && !leave) { style.transform = style.transformOrigin = style.opacity = ""; return; }
    // Tấm càng dài thì góc xoay càng nhỏ để không bị méo
    const calm = Math.min(1, vh * 0.8 / card.height);
    if (card.kind === "card") {
      style.transformOrigin = leave ? "50% 100%" : "50% 0";
      style.transform = leave
        ? `perspective(1100px) translateZ(${-220 * leave}px) rotateX(${42 * leave * calm}deg)`
        : `perspective(1100px) translateZ(${-260 * enter}px) rotateX(${-38 * enter * calm}deg) rotateY(${9 * enter * calm}deg)`;
    } else {
      style.transformOrigin = card.kind === "swing" ? "0 0" : "50% 0";
      style.transform = card.kind === "swing"
        ? `perspective(900px) rotateY(${38 * enter}deg) translateZ(${-90 * enter}px)`
        : `perspective(800px) translateZ(${-120 * enter}px) rotateX(${-55 * enter}deg)`;
      style.opacity = 1 - 0.7 * enter;
    }
  }

  // Đang đọc tới mảng kỹ năng nào, tính cả phần lẻ: 0,5 là giữa mảng một và mảng hai
  function reading(vh) {
    const n = skills.length - 1;
    if (narrow.matches) return rack ? clamp((vh - (rack.top + rack.height / 2 - at)) / vh * 1.7 - 0.35, -0.2, 1.2) * n : 0;
    if (n < 1) return 0;
    if (at <= skills[0].top) return Math.max(-1, (at - skills[0].top) / vh);
    for (let i = 0; i < n; i++)
      if (at < skills[i + 1].top) return i + (at - skills[i].top) / (skills[i + 1].top - skills[i].top);
    return n + Math.min(0.4, (at - skills[n].top) / vh);
  }

  function draw() {
    const vh = innerHeight;
    // Sơ đồ mạng: máy quay chúi xuống, thiết bị tách tầng bay lên khỏi mặt sàn
    if (map) {
      const dive = clamp(at / (vh * 0.6));
      map.style.setProperty("--dive", dive.toFixed(4));
      map.style.visibility = dive === 1 ? "hidden" : "";
    }
    if (board) board.style.setProperty("--page", clamp(at / limit).toFixed(4));
    if (rack && units.length) {
      const now = reading(vh);
      rack.el.style.setProperty("--turn", clamp(now / Math.max(1, units.length - 1), -0.4, 1.2).toFixed(4));
      const reach = narrow.matches ? 46 : 120;
      units.forEach((u, i) => u.style.setProperty("--z", (reach * clamp(1 - Math.abs(now - i))).toFixed(1) + "px"));
    }
    cards.forEach(card => pose(card, vh));
  }

  // Đuổi theo thanh cuộn với một chút quán tính
  function step(time) {
    const wait = last ? Math.min(64, time - last) : 16;
    last = time;
    at += (scrollY - at) * (1 - Math.exp(-wait / 75));
    if (Math.abs(scrollY - at) < 0.4) at = scrollY;
    draw();
    frame = at === scrollY ? 0 : requestAnimationFrame(step);
    if (!frame) last = 0;
  }
  const wake = () => { if (!frame && !still.matches) frame = requestAnimationFrame(step); };

  function refresh() {
    measure();
    at = scrollY;
    if (!still.matches) draw();
    else {
      cards.forEach(c => { c.el.style.transform = c.el.style.transformOrigin = c.el.style.opacity = ""; });
      [map, board, rack && rack.el].forEach(el => { if (el) el.removeAttribute("style"); });
      units.forEach(u => u.style.removeProperty("--z"));
    }
  }

  addEventListener("scroll", wake, { passive: true });
  new ResizeObserver(refresh).observe(document.getElementById("app"));
  addEventListener("resize", refresh);
  still.addEventListener("change", refresh);
  window.depth = { refresh };
})();
