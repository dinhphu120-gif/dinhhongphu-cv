// Dựng trang từ content.js. Bình thường không cần sửa file này.
// Menu, bảng lệnh, nút sao chép và tín hiệu trong dây phỏng theo Fragma UI (MIT), xem THIRD_PARTY.txt.
(function () {
  const $ = (s, root = document) => root.querySelector(s);
  const app = $("#app"), toast = $("#toast");
  const cv = window.CV;

  if (!cv) {
    app.innerHTML = '<p class="load-error">Không đọc được content.js. Thường là do thiếu dấu phẩy hoặc dấu ngoặc kép ở chỗ vừa sửa.</p>';
    return;
  }

  const UI = {
    vi: { me: "Thông tin cá nhân", skip: "Tới nội dung chính", language: "Ngôn ngữ", nav: "Các mục", rack: "Sơ đồ hệ thống: chọn mảng kỹ năng", skills: "Kỹ năng", mail: "Gửi email", mailing: "Đang mở email", copyHand: "Chọn email để chép bằng tay", copy: "Sao chép email", copied: "Đã sao chép", copyFail: "Trình duyệt chặn sao chép. Hãy chọn email rồi chép bằng tay.", noEmail: "Chưa có email. Hãy điền trong content.js trước.", email: "Email", phone: "Điện thoại", birthday: "Ngày sinh", location: "Địa chỉ", example: "Việc tiêu biểu", experience: "Kinh nghiệm", certificates: "Chứng chỉ", education: "Học vấn", languages: "Ngoại ngữ", soft: "Kỹ năng mềm", theme: "Đổi nền sáng/tối", other: "Switch to English" },
    en: { me: "Personal info", skip: "Skip to main content", language: "Language", nav: "Sections", rack: "System map: choose a skill area", skills: "Skills", mail: "Send email", mailing: "Opening email", copyHand: "Select the email to copy it by hand", copy: "Copy email", copied: "Copied", copyFail: "The browser blocked copying. Select the email and copy it by hand.", noEmail: "No email yet. Add it in content.js first.", email: "Email", phone: "Phone", birthday: "Date of birth", location: "Address", example: "Example of my work", experience: "Experience", certificates: "Certificates", education: "Education", languages: "Languages", soft: "Soft skills", theme: "Switch light/dark", other: "Chuyển sang tiếng Việt" }
  };

  const store = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* bộ nhớ bị chặn */ } };
  let lang = "vi";
  try { if (localStorage.getItem("cv-lang") === "en") lang = "en"; } catch (e) { /* như trên */ }

  const raw = v => (v == null ? "" : typeof v === "object" ? (v[lang] || v.vi || v.en || "") : String(v));
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = v => esc(raw(v)).replace(/\[\[([\s\S]+?)\]\]/g, "<mark>$1</mark>");
  const plain = v => raw(v).replace(/\[\[|\]\]/g, "");
  const isBlank = v => !raw(v) || raw(v).includes("[[");
  const isWeb = v => /^https?:\/\//i.test(raw(v));
  const each = (list, fn) => (list || []).map(fn).join("");
  const has = list => list && list.length > 0;
  const c = cv.contact || {};

  const ICON = {
    theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    send: '<path d="M21 3 10 14M21 3l-6.500 18-5-7-7-5z"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    skills: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
    network: '<path d="M12 3 4.500 6v5.500c0 4.600 3 8 7.500 9.500 4.500-1.500 7.500-4.900 7.500-9.500V6z"/><path d="m8.800 12 2.300 2.300 4.200-4.500"/>',
    sysadmin: '<rect x="4" y="3.500" width="16" height="7" rx="1.500"/><rect x="4" y="13.500" width="16" height="7" rx="1.500"/><path d="M8 7h.01M8 17h.01M12 7h4M12 17h4"/>',
    experience: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2M3 12.5h18"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.500 6 8.500-6"/>',
    phone: '<path d="M5 3.500h3.500l1.700 4.300-2.200 1.600a12 12 0 0 0 6.100 6.100l1.600-2.200 4.300 1.700V18.500a2 2 0 0 1-2.200 2A16.300 16.300 0 0 1 3.200 5.700 2 2 0 0 1 5 3.500z"/>',
    birthday: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
    place: '<path d="M12 21.500s7-6.300 7-11.700a7 7 0 0 0-14 0c0 5.400 7 11.700 7 11.700z"/><circle cx="12" cy="9.800" r="2.600"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
    top: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.500a7.500 7.500 0 0 1 15 0"/>',
    award: '<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.500 7.500 5-2.800 5 2.800-1.500-7.500M9.800 9l1.600 1.600 2.900-3"/>',
    school: '<path d="m12 4.500 10 4.700-10 4.700L2 9.200zM6 11.200v5c1.600 1.500 3.600 2.300 6 2.300s4.400-.8 6-2.300v-5M22 9.200v5.600"/>',
    language: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.400 3.700 5.200 3.700 8.500s-1.200 6.100-3.700 8.500c-2.500-2.400-3.700-5.200-3.700-8.500s1.200-6.100 3.700-8.500z"/>',
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;

  // Huy hiệu của mảng kỹ năng, dùng chung cho sơ đồ, menu và tiêu đề
  const badge = id => icon(ICON[id] ? id : "skills");

  /* ---------- Sơ đồ hai tầng cạnh phần Kỹ năng (hình vẽ nằm trong scene.js) ---------- */
  const unit = s => `
    <a class="unit ${esc(s.id)}" href="#${esc(s.id)}" data-unit="${esc(s.id)}">${(window.LAYERS || {})[s.id] || ""}
      <span class="unit-name"><span class="port" aria-hidden="true">${badge(s.id)}</span>${t(s.title)}</span></a>`;

  /* ---------- Các khối nội dung ---------- */
  // Nhãn hiện bằng icon; tên nhãn vẫn còn cho trình đọc màn hình và khi rê chuột
  function rows(ui) {
    const line = (name, label, body) => `<div><dt title="${label}">${icon(name)}<span>${label}</span></dt><dd>${body}</dd></div>`;
    const row = (name, label, value, href, more = "") => !raw(value) ? "" :
      line(name, label, (href && !isBlank(value) ? `<a href="${esc(href)}">${t(value)}</a>` : t(value)) + more);
    const web = (label, value) => !isBlank(value) && isWeb(value)
      ? line("link", label, `<a href="${esc(raw(value))}">${esc(raw(value).replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""))}</a>`)
      : row("link", label, value);
    const zalo = isBlank(c.zalo) ? "" : ` <a class="zalo" href="https://zalo.me/${esc(raw(c.zalo).replace(/\D/g, ""))}" target="_blank" rel="noopener">Zalo</a>`;
    return row("contact", ui.email, c.email, "mailto:" + raw(c.email))
      + row("phone", ui.phone, c.phone, "tel:" + raw(c.phone).replace(/[^\d+]/g, ""), zalo)
      + row("birthday", ui.birthday, c.birthday)
      + web("LinkedIn", c.linkedin) + web("GitHub", c.github) + row("place", ui.location, c.location);
  }

  const skill = (s, ui, i) => `
    <section class="skill ${esc(s.id)}" id="${esc(s.id)}" data-spy><div class="panel">
      <span class="port" aria-hidden="true">${badge(s.id)}</span>
      <h2>${t(s.title)}</h2>
      <p class="lead">${t(s.summary)}</p>
      <dl class="groups">${each(s.groups, g => `
        <div><dt>${t(g.name)}</dt><dd><ul>${each(g.items, i => `<li>${t(i)}</li>`)}</ul></dd></div>`)}
      </dl>
      ${raw(s.example) ? `<div class="example"><h3>${ui.example}</h3><p>${t(s.example)}</p></div>` : ""}
    </div></section>`;

  // Khối cuối trang: có icon thì mỗi mục đứng cạnh một ô icon, không có thì xếp thành thẻ nhỏ
  const facts = (kind, title, list, mark) => has(list) ? `<div class="fact ${kind}"><h2>${title}</h2><ul>${each(list, f => `
    <li>${mark ? `<span class="mark" aria-hidden="true">${icon(mark)}</span>` : ""}<div><h3>${t(f.name)}</h3>${raw(f.detail) ? `<p>${t(f.detail)}</p>` : ""}</div></li>`)}</ul></div>` : "";

  const stop = ([id, label]) => `
    <div class="stop"><a href="#${esc(id)}" draggable="false">${icon(id === "top" || id === "experience" ? id : "skills")}<span class="tip">${label}</span></a>${has(cv.skills) && id === cv.skills[0].id ? `
      <div class="drop">${each(cv.skills, (s, i) => `<a class="${esc(s.id)}" href="#${esc(s.id)}"><span class="port" aria-hidden="true">${badge(s.id)}</span>${t(s.title)}</a>`)}</div>` : ""}
    </div>`;

  const sections = ui => [
    ["top", ui.me],
    has(cv.skills) && [cv.skills[0].id, ui.skills],
    has(cv.experience) && ["experience", ui.experience]
  ].filter(Boolean);

  let panes = []; // các lớp kính đang gắn trên trang
  function render() {
    const ui = UI[lang];
    document.documentElement.lang = lang;
    document.title = `${plain(cv.name)} | ${plain(cv.role)}`;

    app.innerHTML = `
      <a class="skip" href="#main">${ui.skip}</a>
      <div class="notice" id="notice" hidden></div>
      <header class="bar">
        <div class="dock">
          <nav class="rail" aria-label="${ui.nav}" style="--n: ${sections(ui).length}" data-glass="liquid"><i class="block"></i>${each(sections(ui), stop)}<i class="packet"></i></nav>
        </div>
        <div class="tools" data-glass>
          <div class="switch" role="group" aria-label="${ui.language}">
            <button type="button" data-lang="vi" aria-label="Tiếng Việt" lang="vi" aria-pressed="${lang === "vi"}">VI</button>
            <button type="button" data-lang="en" aria-label="English" lang="en" aria-pressed="${lang === "en"}">EN</button>
          </div>
          <button type="button" class="square" data-do="theme" aria-label="${ui.theme}" title="${ui.theme}">${icon("theme")}</button>
        </div>
      </header>
      <main id="main" tabindex="-1">
        <div class="split">
          <section class="hero" id="top" data-spy><div class="panel">
            <div class="who">
              ${cv.photo ? `<img class="photo" src="${esc(cv.photo)}" alt="${esc(plain(cv.name))}" width="132" height="132">` : ""}
              <div>
                <h1>${t(cv.name)}</h1>
                <p class="role">${t(cv.role)}</p>
                ${raw(cv.company) ? `<p class="company">${t(cv.company)}</p>` : ""}
              </div>
            </div>
            <dl class="contact-rows">${rows(ui)}</dl>
            ${isBlank(c.email) ? "" : `<div class="actions">
              <a class="send" href="${esc("mailto:" + raw(c.email))}" data-glass="liquid"><b aria-live="polite">${ui.mail}</b>${icon("send")}</a>
              <button type="button" class="carbon" data-do="copy"><span aria-hidden="true">${icon("copy")}${icon("check")}</span><b aria-live="polite">${ui.copy}</b></button>
            </div>`}
          </div></section>
          <div class="stage" data-on="${$(".stage") ? esc($(".stage").dataset.on || "") : ""}">
            <nav class="rack-view" aria-label="${ui.rack}">
              <div class="rack">${(cv.skills || []).map(unit).join("")}</div>
            </nav>
          </div>
          <div class="skills">${each(cv.skills, (s, i) => skill(s, ui, i))}</div>
        </div>
        <div class="wide">
          ${has(cv.experience) ? `
          <section class="history net" id="experience" data-spy><h2>${ui.experience}</h2>${each(cv.experience, z => `
            <div class="zone ${esc(z.id)}"><div class="device" aria-hidden="true">${(window.DEVICES || {})[z.id] || ""}</div>
              <h3>${t(z.title)}</h3><ul>${each(z.jobs, j => `<li><strong>${t(j.name)}<i>:</i></strong> <span>${t(j.text)}</span></li>`)}</ul></div>`)}
          </section>` : ""}
          <section class="closing">${facts("certs", ui.certificates, cv.certificates, "award")}${facts("school", ui.education, cv.education, "school")}${facts("tongue", ui.languages, cv.languages, "language")}${facts("soft", ui.soft, cv.softSkills)}</section>
        </div>
      </main>`;

    const left = app.querySelectorAll("mark").length;
    const notice = $("#notice");
    current = undefined;
    panes.forEach(remove => remove());
    panes = [...app.querySelectorAll("[data-glass]")].map(el => glass(el, { liquid: el.dataset.glass === "liquid", blur: 8 }));
    notice.hidden = left === 0;
    notice.textContent = lang === "vi"
      ? `Bản mẫu: còn ${left} chỗ cần điền (gạch chân nét đứt). Mở content.js và tìm [[ để sửa.`
      : `Draft: ${left} blanks left (dashed underline). Open content.js and search for [[ to fill them in.`;
    spy();
    window.depth.refresh();
  }

  /* ---------- Theo dõi vị trí cuộn: tầng đang đọc sáng lên ---------- */
  function spy() {
    const marks = [...app.querySelectorAll("[data-spy]")];
    let now = marks[0];
    for (const m of marks) if (m.getBoundingClientRect().top <= innerHeight * 0.45) now = m;
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = marks[marks.length - 1];
    const isSkill = now.classList.contains("skill");
    const stage = $(".stage");
    // Ra khỏi phần kỹ năng thì giữ màu cuối, sơ đồ lúc đó đã khuất
    if (isSkill || now.id === "top") stage.dataset.on = isSkill ? now.id : "";
    app.querySelectorAll("[data-unit]").forEach(u => u.classList.toggle("on", u.dataset.unit === stage.dataset.on));
    const navId = isSkill ? cv.skills[0].id : now.id;
    const stops = [...app.querySelectorAll(".stop > a")];
    const at = lock !== null ? lock : stops.findIndex(a => a.getAttribute("href") === "#" + navId);
    stops.forEach((a, i) => { if (i === at) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    const rail = $(".rail");
    if (at !== current) {
      if (current !== undefined) send(current, at);
      current = at;
      rail.classList.toggle("idle", at < 0);
      if (at >= 0) rail.style.setProperty("--i", at);
    }

    // Nhánh dây của mảng kỹ năng nối vào khi đọc tới
    marks.forEach(m => { if (m.getBoundingClientRect().top < innerHeight * 0.6) m.classList.add("linked"); });
  }

  /* ---------- Menu: viên kính ở mục đang đọc, kéo được; gói tin chạy trên dây ---------- */
  let current, hovered = null, lock = null, lockTimer;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  function send(from, to) {
    const stops = app.querySelectorAll(".stop");
    if (calm.matches || from === to || !stops[from] || !stops[to]) return;
    const x = i => stops[i].offsetLeft + stops[i].offsetWidth / 2 + "px";
    $(".packet").animate([
      { transform: `translateX(${x(from)})`, opacity: 1 },
      { transform: `translateX(${x(to)})`, opacity: 1 }
    ], { duration: 260 + 150 * Math.abs(from - to), easing: "cubic-bezier(.45, 0, .25, 1)" });
  }

  // Khi nhảy xa, giữ viên kính ở mục đã chọn tới khi người xem tự cuộn tiếp
  let arrived = false;
  const arrive = () => { arrived = true; clearTimeout(lockTimer); };
  function hold(i) { lock = i; arrived = false; clearTimeout(lockTimer); lockTimer = setTimeout(arrive, 1500); spy(); }
  addEventListener("scrollend", arrive);
  addEventListener("scroll", () => { if (arrived) lock = null; }, { passive: true });

  app.addEventListener("pointerover", e => {
    const stop = e.target.closest(".stop");
    if (!stop || drag) return;
    const i = [...app.querySelectorAll(".stop")].indexOf(stop);
    if (i !== hovered) send(hovered === null ? Math.max(0, current) : hovered, i);
    hovered = i;
  });
  app.addEventListener("pointerout", e => {
    if (e.target.closest(".rail") && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".rail"))) hovered = null;
  });

  let drag = null, dragged = false;
  function slot(e, rail) {
    const box = rail.getBoundingClientRect(), n = rail.querySelectorAll(".stop").length;
    return Math.max(0, Math.min(n - 1, (e.clientX - box.left - 5) / (box.width - 10) * n - 0.5));
  }
  function lit(rail, i) { rail.querySelectorAll(".stop").forEach((s, k) => s.classList.toggle("lit", k === i)); }
  app.addEventListener("pointerdown", e => {
    dragged = false;
    const rail = e.target.closest(".rail");
    if (rail && e.button === 0 && e.isPrimary && !e.target.closest(".drop")) drag = { rail, from: e.clientX, id: e.pointerId, on: false };
  });
  app.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.abs(e.clientX - drag.from) < 5) return;
      drag.on = dragged = true;
      drag.rail.setPointerCapture(e.pointerId);
      drag.rail.classList.add("dragging");
    }
    const at = slot(e, drag.rail);
    drag.rail.style.setProperty("--i", at);
    lit(drag.rail, Math.round(at));
  });
  function drop(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const { rail, on } = drag;
    drag = null;
    if (!on) return;
    rail.classList.remove("dragging");
    lit(rail, -1);
    current = undefined;
    if (cancelled) return spy();
    const i = Math.round(slot(e, rail));
    hold(i);
    go(rail.querySelectorAll(".stop > a")[i].getAttribute("href").slice(1));
  }
  app.addEventListener("pointerup", e => drop(e, false));
  app.addEventListener("pointercancel", e => drop(e, true));
  app.addEventListener("dragstart", e => { if (e.target.closest(".rail")) e.preventDefault(); });
  app.addEventListener("click", e => {
    if (!e.target.closest(".rail")) return;
    if (dragged) { e.preventDefault(); dragged = false; return; }
    const link = e.target.closest(".stop > a");
    if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey) hold([...app.querySelectorAll(".stop > a")].indexOf(link));
  });

  /* ---------- Sơ đồ nghiêng nhẹ theo chuột ---------- */
  if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
    app.addEventListener("pointermove", e => {
      const view = $(".rack-view");
      if (!e.target.closest(".stage")) return;
      const box = view.getBoundingClientRect();
      view.style.setProperty("--ry", ((e.clientX - box.left) / box.width - 0.5) * 14 + "deg");
      view.style.setProperty("--rx", (0.5 - (e.clientY - box.top) / box.height) * 8 + "deg");
    });
  }
  let queued = false;
  const queueSpy = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; spy(); }); } };
  addEventListener("scroll", queueSpy, { passive: true });
  addEventListener("resize", queueSpy);

  /* ---------- Thao tác ---------- */
  let toastTimer, copyTimer;
  function say(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  // Nút sao chép tự báo kết quả
  async function copyEmail(key) {
    const ui = UI[lang];
    if (isBlank(c.email)) return say(ui.noEmail);
    try { await navigator.clipboard.writeText(raw(c.email)); } catch (e) {
      say(ui.copyFail);
      if (!$(".by-hand")) key.insertAdjacentHTML("afterend", `<input class="by-hand" readonly aria-label="${ui.copyHand}" value="${esc(raw(c.email))}">`);
      $(".by-hand").select();
      return;
    }
    if ($(".by-hand")) $(".by-hand").remove();
    key.dataset.done = "true";
    key.querySelector("b").textContent = ui.copied;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      delete key.dataset.done;
      key.querySelector("b").textContent = UI[lang].copy;
    }, 2300);
  }


  // Bấm gửi: máy bay giấy bay đi, trình duyệt mở ứng dụng email
  let sendTimer;
  app.addEventListener("click", e => {
    const link = e.target.closest(".send");
    if (!link) return;
    link.classList.remove("sent");
    void link.offsetWidth;
    link.classList.add("sent");
    link.querySelector("b").textContent = UI[lang].mailing;
    clearTimeout(sendTimer);
    sendTimer = setTimeout(() => {
      link.classList.remove("sent");
      link.querySelector("b").textContent = UI[lang].mail;
    }, 2300);
  });

  function setTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    store("cv-theme", next);
  }

  function setLang(next) {
    lang = next;
    store("cv-lang", lang);
    const y = scrollY;
    document.body.classList.add("swap"); // đổi ngôn ngữ thì không dựng lại sơ đồ
    render();
    scrollTo({ top: y, behavior: "instant" });
  }

  const go = id => {
    if (location.hash === "#" + id) document.getElementById(id).scrollIntoView();
    else location.hash = id;
  };
  const act = { theme: setTheme, copy: copyEmail };

  app.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.lang) {
      setLang(b.dataset.lang);
      $(`[data-lang="${lang}"]`).focus({ preventScroll: true });
    } else if (act[b.dataset.do]) act[b.dataset.do](b);
  });

  addEventListener("keydown", e => {
    const drop = document.activeElement.closest(".drop");
    if (e.key === "Escape" && drop) drop.parentNode.querySelector("a").focus();
  });

  // Chuỗi khởi động chỉ chạy một lần khi mở trang
  render();
  addEventListener("load", spy);
  if (location.hash.length > 1) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
