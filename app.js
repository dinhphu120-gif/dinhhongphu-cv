// Dựng trang từ content.js. Bình thường không cần sửa file này.
// Menu, bảng lệnh, nút sao chép và tín hiệu trong dây phỏng theo Fragma UI (MIT), xem THIRD_PARTY.txt.
(function () {
  const $ = (s, root = document) => root.querySelector(s);
  const app = $("#app"), deck = $("#deck"), toast = $("#toast");
  const cv = window.CV;

  if (!cv) {
    app.innerHTML = '<p class="load-error">Không đọc được content.js. Thường là do thiếu dấu phẩy hoặc dấu ngoặc kép ở chỗ vừa sửa.</p>';
    return;
  }

  const UI = {
    vi: { me: "Thông tin cá nhân", port: "Cổng", area: "Mảng kỹ năng", state: "Trạng thái", skip: "Tới nội dung chính", print: "Download PDF", language: "Ngôn ngữ", nav: "Các mục", rack: "Tủ thiết bị: chọn mảng kỹ năng", skills: "Kỹ năng", contact: "Liên hệ", mail: "Gửi email", mailing: "Đang mở email", copyHand: "Chọn email để chép bằng tay", copy: "Sao chép email", copied: "Đã sao chép", copyFail: "Trình duyệt chặn sao chép. Hãy chọn email rồi chép bằng tay.", noEmail: "Chưa có email. Hãy điền trong content.js trước.", email: "Email", phone: "Điện thoại", birthday: "Ngày sinh", location: "Địa chỉ", example: "Việc tiêu biểu", experience: "Kinh nghiệm", work: "Dự án", projects: "Dự án", certificates: "Chứng chỉ", education: "Học vấn", languages: "Ngoại ngữ", soft: "Kỹ năng mềm", view: "Xem dự án", theme: "Đổi nền sáng/tối", quick: "Tìm nhanh", find: "Tìm mục hoặc thao tác", none: "Không có mục nào khớp. Thử từ khác.", close: "Đóng", other: "Switch to English" },
    en: { me: "Personal info", port: "Port", area: "Skill area", state: "Status", skip: "Skip to main content", print: "Download PDF", language: "Language", nav: "Sections", rack: "Equipment rack: choose a skill area", skills: "Skills", contact: "Contact", mail: "Send email", mailing: "Opening email", copyHand: "Select the email to copy it by hand", copy: "Copy email", copied: "Copied", copyFail: "The browser blocked copying. Select the email and copy it by hand.", noEmail: "No email yet. Add it in content.js first.", email: "Email", phone: "Phone", birthday: "Date of birth", location: "Address", example: "Example of my work", experience: "Experience", work: "Projects", projects: "Projects", certificates: "Certificates", education: "Education", languages: "Languages", soft: "Soft skills", view: "View project", theme: "Switch light/dark", quick: "Quick find", find: "Find a section or action", none: "Nothing matches. Try another word.", close: "Close", other: "Chuyển sang tiếng Việt" }
  };

  const store = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* bộ nhớ bị chặn */ } };
  let lang = "vi";
  try { if (localStorage.getItem("cv-lang") === "en") lang = "en"; } catch (e) { /* như trên */ }

  // Số năm kinh nghiệm tròn tính từ cv.careerStart ("2018-12") tới hôm nay
  const years = (() => {
    const [year, month = 12] = String(cv.careerStart || "2018-12").split("-").map(Number), now = new Date();
    return Math.max(1, now.getFullYear() - year - (now.getMonth() + 1 < month ? 1 : 0)) || 1;
  })();
  const raw = v => (v == null ? "" : typeof v === "object" ? (v[lang] || v.vi || v.en || "") : String(v)).replace("{years}", years);
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = v => esc(raw(v)).replace(/\[\[([\s\S]+?)\]\]/g, "<mark>$1</mark>");
  const plain = v => raw(v).replace(/\[\[|\]\]/g, "");
  const isBlank = v => !raw(v) || raw(v).includes("[[");
  const isWeb = v => /^https?:\/\//i.test(raw(v));
  const each = (list, fn) => (list || []).map(fn).join("");
  const has = list => list && list.length > 0;
  const fold = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const c = cv.contact || {};

  const ICON = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    download: '<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>',
    send: '<path d="M21 3 10 14M21 3l-6.500 18-5-7-7-5z"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    skills: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
    experience: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2M3 12.5h18"/>',
    projects: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.500 6 8.500-6"/>',
    phone: '<path d="M5 3.500h3.500l1.700 4.300-2.200 1.600a12 12 0 0 0 6.100 6.100l1.600-2.200 4.300 1.700V18.500a2 2 0 0 1-2.200 2A16.300 16.300 0 0 1 3.200 5.700 2 2 0 0 1 5 3.500z"/>',
    birthday: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
    place: '<path d="M12 21.500s7-6.300 7-11.700a7 7 0 0 0-14 0c0 5.400 7 11.700 7 11.700z"/><circle cx="12" cy="9.800" r="2.600"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.500a7.500 7.500 0 0 1 15 0"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;

  const port = i => "Gi0/" + (i + 1); // tên cổng, dùng chung cho tủ rack, menu và tiêu đề

  /* ---------- Tủ rack ---------- */
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const FACE = {
    // Bàn điều khiển: màn hình danh sách yêu cầu + bàn phím
    helpdesk: () => `
      <rect class="dark" x="14" y="8" width="150" height="88" rx="4"/>
      ${rep(4, i => `<circle class="${i < 3 ? "lit" : "dim"}" cx="29" cy="${24 + i * 19}" r="4.5"/><rect class="dim" x="42" y="${21 + i * 19}" width="${[104, 78, 94, 60][i]}" height="6" rx="3"/>`)}
      ${rep(4, r => rep(9, k => r === 3 && k > 1 && k < 7 ? (k === 2 ? '<rect class="key" x="222" y="74" width="98" height="16" rx="3"/>' : "") : `<rect class="key" x="${182 + k * 20}" y="${14 + r * 20}" width="16" height="16" rx="3"/>`))}`,
    // Máy chủ: 8 khay ổ cứng
    sysadmin: () => rep(8, i => {
      const x = 14 + (i % 4) * 82, y = 8 + (i > 3 ? 46 : 0);
      return `<rect class="dark" x="${x}" y="${y}" width="76" height="40" rx="3"/><path class="vent" d="M${x + 10} ${y + 12}h40M${x + 10} ${y + 20}h40M${x + 10} ${y + 28}h40"/><circle class="${i === 5 ? "dim" : "lit"}" cx="${x + 65}" cy="${y + 12}" r="3.5"/>`;
    }) + '<circle class="ring" cx="361" cy="52" r="13"/><path class="ring" d="M361 45v8"/>',
    // Switch: 20 cổng mạng
    network: () => rep(20, i => {
      const x = 14 + (i % 10) * 31 + (i % 10 > 4 ? 12 : 0), y = i > 9 ? 58 : 16;
      return `<rect class="dark" x="${x}" y="${y}" width="26" height="24" rx="2"/><rect class="${[0, 1, 3, 6, 7, 11, 12, 15, 18].includes(i) ? "lit" : "dim"}" x="${x + 3}" y="${y - 6}" width="7" height="3"/>`;
    }) + '<rect class="dark" x="350" y="16" width="34" height="66" rx="3"/><path class="vent" d="M358 28h18M358 38h18M358 48h18M358 58h18M358 68h18"/>'
  };

  const unit = (s, i) => `
    <a class="unit ${esc(s.id)}" href="#${esc(s.id)}" data-unit="${esc(s.id)}">
      <svg class="wire" viewBox="0 0 100 100" aria-hidden="true">
        ${["base", "flow"].map(k => `<path class="${k}" d="M4 60H${-14 - i * 4}Q${-40 - i * 17} 60 ${-40 - i * 17} 92V1200"/>`).join("")}
      </svg>
      <span class="side" aria-hidden="true"></span><span class="top" aria-hidden="true"></span>
      <span class="face">
        <span class="unit-name"><span>${t(s.title)}</span><span class="port" aria-hidden="true">${port(i)}</span></span>
        <svg viewBox="0 0 398 104" aria-hidden="true">${(FACE[s.id] || FACE.sysadmin)()}</svg>
      </span>
    </a>`;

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
      <span class="port" aria-hidden="true">${port(i)}</span>
      <h2>${t(s.title)}</h2>
      <p class="lead">${t(s.summary)}</p>
      <dl class="groups">${each(s.groups, g => `
        <div><dt>${t(g.name)}</dt><dd><ul>${each(g.items, i => `<li>${t(i)}</li>`)}</ul></dd></div>`)}
      </dl>
      ${raw(s.example) ? `<div class="example"><h3>${ui.example}</h3><p>${t(s.example)}</p></div>` : ""}
    </div></section>`;

  const facts = (title, list) => has(list) ? `
    <div><h2>${title}</h2><ul class="facts">${each(list, x => `<li><strong>${t(x.name)}</strong>${raw(x.detail) ? `<span>${t(x.detail)}</span>` : ""}</li>`)}</ul></div>` : "";

  // Bảng trạng thái cổng ở đầu trang, theo kiểu lệnh show trên switch
  const console_ = ui => !has(cv.skills) ? "" : `
    <div class="cli">
      <p class="prompt" aria-hidden="true"><span>cv#</span> <b>show skills</b></p>
      <table>
        <thead><tr><th scope="col">${ui.port}</th><th scope="col">${ui.area}</th><th scope="col">${ui.state}</th></tr></thead>
        <tbody>${each(cv.skills, (s, i) => `<tr class="${esc(s.id)}"><td>${port(i)}</td><td><a href="#${esc(s.id)}">${t(s.title)}</a></td><td><i aria-hidden="true"></i>up</td></tr>`)}</tbody>
      </table>
    </div>`;

  const stop = ([id, label], n) => `
    <div class="stop"><a href="#${esc(id)}" draggable="false">${icon(ICON[id] ? id : "skills")}<span>${label}</span></a>${n === 0 && has(cv.skills) ? `
      <div class="drop">${each(cv.skills, (s, i) => `<a class="${esc(s.id)}" href="#${esc(s.id)}"><span class="port" aria-hidden="true">${port(i)}</span>${t(s.title)}</a>`)}</div>` : ""}
    </div>`;

  const sections = ui => [
    has(cv.skills) && [cv.skills[0].id, ui.skills],
    has(cv.experience) && ["experience", ui.experience],
    has(cv.projects) && ["projects", ui.work],
    ["contact", ui.contact]
  ].filter(Boolean);

  let panes = []; // các lớp kính đang gắn trên trang
  function render() {
    const ui = UI[lang];
    document.documentElement.lang = lang;
    document.title = `${plain(cv.name)} | CV`;

    app.innerHTML = `
      <a class="skip" href="#main">${ui.skip}</a>
      <div class="notice" id="notice" hidden></div>
      <header class="bar">
        <a class="home" href="#top" data-glass>${icon("me")}<span>${ui.me}</span></a>
        <div class="dock">
          <nav class="rail" aria-label="${ui.nav}" style="--n: ${sections(ui).length}" data-glass="liquid"><i class="block"></i>${each(sections(ui), stop)}<i class="packet"></i></nav>
          <button type="button" class="find" data-do="deck" data-glass="liquid" aria-label="${ui.quick}" title="${ui.quick} (Ctrl K)">${icon("search")}</button>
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
              </div>
            </div>
            <p class="lead">${t(cv.summary)}</p>
            <div class="actions">
              ${isBlank(c.email) ? `<a class="button primary" href="#contact">${ui.contact}</a>`
                : `<a class="send" href="${esc("mailto:" + raw(c.email))}" data-glass="liquid"><b aria-live="polite">${ui.mail}</b>${icon("send")}</a>`}
              ${raw(cv.pdf) ? `<a class="button download" href="${esc(raw(cv.pdf))}" download="${esc(raw(cv.pdf))}">${icon("download")}${ui.print}</a>` : `<button type="button" class="button" data-do="print">${ui.print}</button>`}
            </div>
            ${console_(ui)}
            <dl class="contact-rows print-only">${rows(ui)}</dl>
          </div></section>
          <div class="stage" data-on="${$(".stage") ? esc($(".stage").dataset.on || "") : ""}">
            <nav class="rack-view" aria-label="${ui.rack}">
              <div class="rack"><span class="side" aria-hidden="true"></span><span class="top" aria-hidden="true"></span>${(cv.skills || []).map(unit).join("")}</div>
            </nav>
          </div>
          <div class="skills">${each(cv.skills, (s, i) => skill(s, ui, i))}</div>
        </div>
        <div class="wide">
          ${has(cv.experience) ? `
          <section class="history timeline" id="experience" data-spy><h2>${ui.experience}</h2><div>${each(cv.experience, j => `
            <article><p class="period">${t(j.period)}</p><h3>${t(j.title)}</h3><p>${t(j.company)}</p><ul>${each(j.points, p => `<li>${t(p)}</li>`)}</ul></article>`)}</div>
          </section>` : ""}
          ${has(cv.projects) ? `
          <section class="history" id="projects" data-spy><h2>${ui.projects}</h2><div>${each(cv.projects, p => `
            <article><h3>${t(p.name)}</h3><p>${t(p.text)}</p>${isWeb(p.link) ? `<p><a href="${esc(raw(p.link))}">${ui.view}</a></p>` : ""}</article>`)}</div>
          </section>` : ""}
          <section class="closing">${facts(ui.certificates, cv.certificates)}${facts(ui.education, cv.education)}${facts(ui.languages, cv.languages)}${facts(ui.soft, cv.softSkills)}</section>
        </div>
      </main>
      <footer class="contact" id="contact" data-spy>
        <div>
          <h2>${ui.contact}</h2>
          <button type="button" class="carbon" data-do="copy"><span aria-hidden="true">${icon("copy")}${icon("check")}</span><b aria-live="polite">${ui.copy}</b></button>
        </div>
        <dl class="contact-rows">${rows(ui)}</dl>
      </footer>`;

    const left = app.querySelectorAll("mark").length - app.querySelectorAll(".print-only mark").length;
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

  /* ---------- Theo dõi vị trí cuộn: thiết bị đang đọc trượt ra khỏi tủ ---------- */
  function spy() {
    const marks = [...app.querySelectorAll("[data-spy]")];
    let now = marks[0];
    for (const m of marks) if (m.getBoundingClientRect().top <= innerHeight * 0.45) now = m;
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = marks[marks.length - 1];
    const isSkill = now.classList.contains("skill");
    const stage = $(".stage");
    // Ra khỏi phần kỹ năng thì giữ màu cuối, tủ rack lúc đó đã khuất
    if (isSkill || now.id === "top") stage.dataset.on = isSkill ? now.id : "";
    app.querySelectorAll("[data-unit]").forEach(u => u.classList.toggle("on", u.dataset.unit === stage.dataset.on));
    const navId = isSkill ? cv.skills[0].id : now.id;
    const stops = [...app.querySelectorAll(".stop > a")];
    const at = lock !== null ? lock : stops.findIndex(a => a.getAttribute("href") === "#" + navId);
    stops.forEach((a, i) => { if (i === at) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    const rail = $(".rail");
    rail.dataset.on = isSkill && at === 0 ? now.id : "";
    if (at !== current) {
      if (current !== undefined) send(current, at);
      current = at;
      rail.classList.toggle("idle", at < 0);
      if (at >= 0) rail.style.setProperty("--i", at);
    }

    // Nhánh dây của mảng kỹ năng nối vào khi đọc tới
    marks.forEach(m => { if (m.getBoundingClientRect().top < innerHeight * 0.6) m.classList.add("linked"); });

    // Dây kinh nghiệm chạy theo vị trí cuộn
    const line = $(".timeline > div");
    if (line) {
      const box = line.getBoundingClientRect();
      const reach = Math.min(box.height, Math.max(0, innerHeight * 0.6 - box.top));
      line.style.setProperty("--reach", reach + "px");
      line.querySelectorAll("article").forEach(a => a.classList.toggle("passed", a.offsetTop + 8 <= reach));
    }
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

  /* ---------- Tủ rack nghiêng nhẹ theo chuột ---------- */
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

  // Nút sao chép tự báo kết quả; gọi từ ô tìm nhanh thì báo bằng dòng nhắc cuối màn hình
  async function copyEmail(from) {
    const ui = UI[lang], key = $(".carbon"), quiet = from === key;
    if (isBlank(c.email)) return say(ui.noEmail);
    try { await navigator.clipboard.writeText(raw(c.email)); } catch (e) {
      say(ui.copyFail);
      if (!$(".by-hand")) key.insertAdjacentHTML("afterend", `<input class="by-hand" readonly aria-label="${ui.copyHand}" value="${esc(raw(c.email))}">`);
      $(".by-hand").select();
      return;
    }
    if ($(".by-hand")) $(".by-hand").remove();
    if (!quiet) say(ui.copied);
    key.dataset.done = "true";
    key.querySelector("b").textContent = ui.copied;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      delete key.dataset.done;
      key.querySelector("b").textContent = UI[lang].copy;
    }, 2300);
  }

  // Bấm Download: dựng PDF từ nội dung trang lúc này rồi tải về. Không dựng được (mở trang thẳng từ ổ đĩa,
  // trình duyệt quá cũ, mất mạng) thì tải file PDF có sẵn trong thư mục.
  app.addEventListener("click", async e => {
    const link = e.target.closest(".download");
    if (!link || location.protocol === "file:" || !window.makePdf) return;
    e.preventDefault();
    if (link.getAttribute("aria-busy")) return;
    link.setAttribute("aria-busy", "true");
    const save = document.createElement("a");
    save.download = link.getAttribute("download");
    save.href = link.href;
    try {
      save.href = URL.createObjectURL(await window.makePdf({ title: `${plain(cv.name)} | ${plain(cv.role)}`, author: plain(cv.name) }));
    } catch (error) { console.warn("Không dựng được PDF, tải file có sẵn:", error); }
    document.body.append(save);
    save.click();
    save.remove();
    if (save.href.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(save.href), 60000);
    link.removeAttribute("aria-busy");
  });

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
    document.body.classList.add("swap"); // đổi ngôn ngữ thì không lắp lại tủ rack
    render();
    scrollTo({ top: y, behavior: "instant" });
  }

  const go = id => {
    if (location.hash === "#" + id) document.getElementById(id).scrollIntoView();
    else location.hash = id;
  };
  const act = { theme: setTheme, print: () => { const file = $(".download"); if (file) file.click(); else window.print(); }, copy: copyEmail, deck: openDeck };

  app.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.lang) {
      setLang(b.dataset.lang);
      $(`[data-lang="${lang}"]`).focus({ preventScroll: true });
    } else if (act[b.dataset.do]) act[b.dataset.do](b);
  });

  /* ---------- Bảng lệnh Ctrl K ---------- */
  let shown = [], cursor = 0;
  function commands() {
    const ui = UI[lang];
    return [
      { label: ui.me, run: () => go("top") },
      ...(cv.skills || []).map(s => ({ label: plain(s.title), run: () => go(s.id) })),
      ...sections(ui).slice(has(cv.skills) ? 1 : 0).map(([id, label]) => ({ label, run: () => { hold(sections(ui).findIndex(x => x[0] === id)); go(id); } })),
      { label: ui.copy, run: () => copyEmail() },
      { label: ui.print, run: act.print },
      { label: ui.theme, run: setTheme },
      { label: ui.other, run: () => setLang(lang === "vi" ? "en" : "vi") }
    ];
  }
  function drawDeck() {
    const q = fold($("input", deck).value.trim());
    shown = commands().filter(x => fold(x.label).includes(q));
    cursor = 0;
    $("ul", deck).innerHTML = shown.map((x, i) => `<li role="option" id="cmd-${i}" data-i="${i}">${esc(x.label)}</li>`).join("");
    $(".deck-empty", deck).hidden = shown.length > 0;
    point(0);
  }
  function point(i) {
    cursor = i;
    deck.querySelectorAll("li").forEach((li, k) => {
      li.setAttribute("aria-selected", k === i);
      if (k === i) li.scrollIntoView({ block: "nearest" });
    });
    $("input", deck).setAttribute("aria-activedescendant", shown.length ? "cmd-" + i : "");
  }
  function openDeck() {
    if (deck.open) return;
    const ui = UI[lang];
    deck.setAttribute("aria-label", ui.quick);
    deck.innerHTML = `
      <div class="deck-top" data-glass>${icon("search")}<input type="text" role="combobox" aria-expanded="true" aria-controls="deck-list" aria-label="${ui.find}" placeholder="${ui.find}" autocomplete="off" spellcheck="false">
      <button type="button" class="square" aria-label="${ui.close}">${icon("close")}</button></div>
      <div class="deck-list"><ul id="deck-list" role="listbox" aria-label="${ui.quick}"></ul><p class="deck-empty" hidden>${ui.none}</p></div>`;
    // Ô tìm mở ra ngay tại chỗ của menu; trên điện thoại thì đưa lên trên để bàn phím không che
    const dock = $(".dock").getBoundingClientRect();
    const small = innerWidth <= 900;
    deck.style.setProperty("--top", (small ? 12 : Math.max(12, dock.top)) + "px");
    deck.style.setProperty("--wide", (small ? innerWidth - 24 : dock.width) + "px");
    document.body.classList.add("finding");
    deck.showModal();
    glass($(".deck-top", deck), { blur: 8 });
    $("input", deck).focus();
    drawDeck();
  }
  function runCommand(i) {
    const cmd = shown[i]; // đóng ô tìm trước rồi mới chạy
    if (!cmd) return;
    deck.close();
    cmd.run();
  }
  deck.addEventListener("close", () => { document.body.classList.remove("finding"); deck.textContent = ""; });
  deck.addEventListener("input", drawDeck);
  deck.addEventListener("pointermove", e => { const li = e.target.closest("li"); if (li && +li.dataset.i !== cursor) point(+li.dataset.i); });
  deck.addEventListener("click", e => {
    const li = e.target.closest("li");
    if (li) runCommand(+li.dataset.i);
    else if (e.target === deck || e.target.closest("button")) deck.close();
  });
  deck.addEventListener("keydown", e => {
    if (e.isComposing) return; // đang gõ dấu tiếng Việt
    if (e.key === "Enter" && e.target.matches("input")) { e.preventDefault(); runCommand(cursor); }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && shown.length) {
      e.preventDefault();
      point((cursor + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length);
    }
  });
  addEventListener("keydown", e => {
    if (e.key === "Escape" && document.activeElement.closest(".drop")) $(".stop > a").focus();
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
    e.preventDefault();
    if (deck.open) deck.close(); else openDeck();
  });

  // Chuỗi khởi động chỉ chạy một lần khi mở trang
  document.body.classList.add("boot");
  setTimeout(() => document.body.classList.remove("boot"), 2600);
  render();
  addEventListener("load", spy);
  if (location.hash.length > 1) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
