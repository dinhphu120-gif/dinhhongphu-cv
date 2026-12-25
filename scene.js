// Cảnh nền: sơ đồ mạng dựng khối trên nền mạch in. Màu nằm trong style.css, đổi theo data-theme trên thẻ <html>.
(function () {
  // Toạ độ mặt sàn (x sang phải-xuống, y sang trái-xuống, z lên cao) đổi ra toạ độ màn hình
  const at = (x, y, z = 0) => [((x - y) * 34.6).toFixed(1), ((x + y) * 20 - z * 40).toFixed(1)].join(" ");
  const face = (cls, ...points) => `<path class="${cls}" d="M${points.map((p) => at(...p)).join("L")}Z"/>`;
  // Khối hộp: mặt trên, mặt trái (hướng y), mặt phải (hướng x)
  const box = (x, y, z, w, d, h) =>
    face("face-l", [x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]) +
    face("face-r", [x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]) +
    face("face-t", [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]);
  // Ô chữ nhật dán lên mặt trái
  const onLeft = (cls, x, y, z, w, h) => face(cls, [x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]);
  const cable = (wire, points) => {
    const d = `M${points.map((p) => at(...p)).join("L")}`;
    return `<g class="${wire}"><path class="cable" d="${d}"/><path class="data" pathLength="100" d="${d}"/></g>`;
  };
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");

  const floor = box(-.6, -.6, -.35, 11.2, 11.2, .35) +
    many(10, (i) => `<path class="grid" d="M${at(i + .5, 0)}L${at(i + .5, 10)}M${at(0, i + .5)}L${at(10, i + .5)}"/>`);
  const cables = cable("uplink", [[2, 2], [2, 5], [5, 5]]) +
    cable("sysadmin", [[5, 5], [5, 2], [8, 2]]) +
    cable("team", [[5, 5], [5, 8], [2, 8]]) +
    cable("network", [[5, 5], [8.6, 5], [8.6, 8.4]]);

  // Internet và tường lửa
  const [gx, gy] = at(2, 2, 4.5).split(" ");
  const internet = `<path class="link" d="M${at(2, 2, 2)}L${at(2, 2, 3.6)}"/>
    <g class="globe" transform="translate(${gx} ${gy})"><circle r="40"/><path d="M-40 0H40M0-40V40M-34-20H34M-34 20H34"/><ellipse rx="19" ry="40"/></g>`;
  const firewall = box(1, 1.4, 0, 2, 1.2, 2) + `<g class="brick">${many(4, (r) => many(3, (c) => {
    const from = Math.max(0, c * .8 - (r % 2 ? .4 : 0)), to = Math.min(2, c * .8 + .8 - (r % 2 ? .4 : 0));
    return onLeft("", 1 + from + .05, 2.6, r * .5 + .07, to - from - .1, .36);
  }))}</g>`;
  // Tủ máy chủ
  const servers = many(2, (i) => {
    const y = .6 + i * 1.6;
    return box(7.2, y, 0, 1.6, 1.3, 3.2) + many(6, (u) =>
      onLeft("slot", 7.35, y + 1.3, .22 + u * .48, 1.3, .32) +
      `<g class="sysadmin">${onLeft("led", 8.4, y + 1.3, .32 + u * .48, .14, .12)}</g>`);
  });
  // Switch lõi
  const core = box(3.7, 4.1, 0, 2.6, 1.8, .75) + many(8, (i) =>
    `<g class="${["team", "sysadmin", "network"][i % 3]}">${onLeft("led", 3.9 + i * .28, 5.9, .24, .18, .26)}</g>`);
  // Máy trạm
  const desk = box(1, 7.1, 0, 2.2, 1.7, .25) + box(1.8, 7.6, .25, .6, .3, .4) + box(1.1, 7.6, .65, 2, .2, 1.35) +
    onLeft("screen", 1.2, 7.8, .75, 1.8, 1.15) +
    `<g class="team">${onLeft("led", 1.35, 7.8, 1.55, 1, .14)}</g>${onLeft("line", 1.35, 7.8, 1.25, 1.4, .1)}${onLeft("line", 1.35, 7.8, 1, 1.1, .1)}`;
  // Chi nhánh có bộ phát không dây
  const [wx, wy] = at(8.6, 8.4, 1.25).split(" ");
  const branch = box(7.6, 7.6, 0, 2, 1.6, .5) + many(5, (i) => `<g class="network">${onLeft("led", 7.8 + i * .33, 9.2, .15, .2, .2)}</g>`) +
    `<path class="link" d="M${at(8.6, 8.4, .5)}L${wx} ${wy}"/>
    <g class="network wifi" transform="translate(${wx} ${wy})"><circle r="5"/><path d="M-11-10A15 15 0 0 1 11-10M-20-18A27 27 0 0 1 20-18"/></g>`;

  // Đường mạch in chạy khắp nền, bẻ góc 45 độ, có lỗ hàn ở hai đầu
  const traces = [
    [[0, 170], [260, 170], [340, 250], [620, 250]], [[0, 194], [250, 194], [330, 274], [560, 274]],
    [[0, 640], [180, 640], [300, 520], [540, 520]], [[0, 664], [190, 664], [310, 544], [500, 544]],
    [[420, 900], [420, 780], [520, 680], [760, 680]], [[444, 900], [444, 790], [530, 704], [700, 704]],
    [[700, 0], [700, 90], [780, 170], [940, 170]], [[724, 0], [724, 80], [790, 146], [900, 146]],
    [[1600, 260], [1430, 260], [1350, 180], [1180, 180]], [[1600, 284], [1420, 284], [1340, 204], [1220, 204]],
    [[1600, 700], [1440, 700], [1360, 780], [1100, 780]], [[1600, 724], [1450, 724], [1370, 804], [1160, 804]],
  ];
  const board = traces.map((points, i) => {
    const d = "M" + points.map((p) => p.join(" ")).join("L"), end = points[points.length - 1];
    const data = i % 2 ? "" : `<g class="${["team", "sysadmin", "network"][i / 2 % 3]}"><path class="data" pathLength="100" style="animation-delay:-${i * .9}s" d="${d}"/></g>`;
    return `<path d="${d}"/>${data}<circle cx="${end[0]}" cy="${end[1]}" r="6"/>`;
  }).join("");

  // Mỗi tầng thiết bị bay lên một độ cao khác nhau khi cuộn (depth.js)
  const lift = (height, body) => `<g class="lift" style="--h: ${height}">${body}</g>`;
  document.getElementById("scene").innerHTML = `
    <svg class="board" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${board}</svg>
    <svg class="map" viewBox="-385 -150 770 600">${floor}${lift(12, cables)}${lift(95, firewall)}${lift(170, internet)}${lift(80, servers)}${lift(50, core)}${lift(110, desk)}${lift(135, branch)}</svg>`;

  // Từng thiết bị đứng riêng, dùng ở phần Kinh nghiệm
  const alone = (view, body) => `<svg viewBox="${view}">${body}</svg>`;
  window.DEVICES = { network: alone("-70 -45 140 170", firewall), sysadmin: alone("115 15 182 245", servers), team: alone("-285 82 165 170", desk) };

  // Hai tầng hệ thống đứng cạnh phần Kỹ năng: tầng bảo mật ở trên, tầng máy chủ ở dưới, nối nhau bằng cáp dọc
  const move = (dx, dy, body) => `<g transform="translate(${at(dx, dy)})">${body}</g>`;
  const float = (x, y, z, body) => `<path class="link" d="M${at(x, y)}L${at(x, y, z - .9)}"/><g transform="translate(${at(x, y, z)})"><g class="bob">${body}</g></g>`;
  const ground = `<g class="ground">${box(0, 0, -.35, 7, 7, .35)}</g>` +
    many(7, (i) => `<path class="grid" d="M${at(i + .5, 0)}L${at(i + .5, 7)}M${at(0, i + .5)}L${at(7, i + .5)}"/>`);
  const drops = [[0, 7], [7, 0]].map(([x, y]) => {
    const [px, py] = at(x, y).split(" ");
    return `<path class="drop-line" d="M${px} ${py}v318"/>`;
  }).join("");
  const shield = `<path class="badge-shape" d="M0-44 33-31V-6C33 17 19 33 0 41-19 33-33 17-33-6V-31Z"/><path class="badge-mark" d="M-14-3-4 8 15-13"/>`;
  const cloud = `<path class="badge-shape" d="M-32 20a19 19 0 0 1-3-38A27 27 0 0 1 16-27 22 22 0 0 1 36 20Z"/><path class="badge-mark" d="M0 12V-10M-9-2 0-11 9-2"/>`;
  const database = many(3, (i) => {
    const y = -i * 27;
    return `<path class="face-l" d="M-46 ${y - 22}V${y}A46 26 0 0 0 46 ${y}V${y - 22}Z"/><ellipse class="face-t" cy="${y - 22}" rx="46" ry="26"/><circle class="led" cx="-24" cy="${y + 11}" r="4"/>`;
  });
  const backup = box(3.9, 4.3, 0, 2, 1.5, .95) + many(3, (i) => onLeft("slot", 4.05 + i * .6, 5.8, .18, .5, .58) + onLeft("led", 4.15 + i * .6, 5.8, .58, .3, .08));
  const layer = (body) => `<svg class="layer" viewBox="-250 -118 500 418" aria-hidden="true">${body}</svg>`;
  window.LAYERS = {
    network: layer(drops + ground +
      cable("", [[.2, 4.9], [6.8, 4.9]]) + cable("", [[3.2, 4.9], [3.2, 1.2], [6, 1.2]]) +
      move(1.2, -.8, firewall) + float(6, 1.2, 2, `<g class="globe" transform="scale(.8)"><circle r="40"/><path d="M-40 0H40M0-40V40M-34-20H34M-34 20H34"/><ellipse rx="19" ry="40"/></g>`) +
      move(-1.5, -.1, core) + float(1.2, 3, 2.1, shield)),
    sysadmin: layer(ground +
      cable("", [[2.4, 1.9], [5, 1.9], [5, 4.3]]) + cable("", [[1.6, 3.7], [1.6, 5.4]]) +
      move(-6.4, .2, servers) + `<g transform="translate(${at(5, 1.9)})">${database}</g>` + backup + float(1.6, 5.4, 2.1, cloud))
  };
})();
