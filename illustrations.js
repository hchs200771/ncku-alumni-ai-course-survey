// 問卷插圖：window.SURVEY_ART[題目 key] = inline SVG 字串。
// 統一 viewBox 0 0 320 220、aria-hidden；無外部資源、無 id（可同頁重複內嵌）。
// 主角（奶油白圓滾滾機器人）由 bot()/head()/arm() 共用函式繪製，各場景只換姿勢與道具。
// welcome 的揮手手臂群組 class="wave"，transform-origin 已設在肩膀 (190px, 148px)。
(function () {
  'use strict';

  var INK = '#2b2d42', CREAM = '#fff6e5', RED = '#9b1c2c', DRED = '#7a1422',
      YEL = '#ffd166', MINT = '#7fdcc0', PINK = '#ff8fa0', SCR = '#27304a',
      EYE = '#9ff0d3', STEEL = '#cfd5de', WOOD = '#d79a55';

  /* ---------- 基礎繪圖工具 ---------- */
  function r1(n) { return Math.round(n * 10) / 10; }

  function mix(a, b) {
    var r = {}, k;
    for (k in a) r[k] = a[k];
    for (k in b) r[k] = b[k];
    return r;
  }

  function el(tag, attrs, inner) {
    var s = '<' + tag, k;
    for (k in attrs) {
      if (attrs[k] !== undefined && attrs[k] !== null) s += ' ' + k + '="' + attrs[k] + '"';
    }
    return s + (inner === undefined ? '/>' : '>' + inner + '</' + tag + '>');
  }

  // 深色粗線外框；w === 0 代表無外框
  function K(fill, w) {
    if (w === 0) return { fill: fill };
    return { fill: fill, stroke: INK, 'stroke-width': w || 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  }

  function rect(x, y, w, h, r, fill, sw) { return el('rect', mix({ x: x, y: y, width: w, height: h, rx: r }, K(fill, sw))); }
  function circ(x, y, r, fill, sw) { return el('circle', mix({ cx: x, cy: y, r: r }, K(fill, sw))); }
  function ell(x, y, rx, ry, fill, sw) { return el('ellipse', mix({ cx: x, cy: y, rx: rx, ry: ry }, K(fill, sw))); }
  function path(d, fill, sw) { return el('path', mix({ d: d }, K(fill, sw))); }
  function poly(pts, fill, sw) { return el('polygon', mix({ points: pts }, K(fill, sw))); }
  function dot(x, y, r, fill) { return circ(x, y, r, fill, 0); }

  function stroke(d, color, w, ex) {
    return el('path', mix({
      d: d, fill: 'none', stroke: color, 'stroke-width': w,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }, ex || {}));
  }

  // 帶深色外框的粗線（手臂、棍子、彩帶）
  function tube(d, w, fill, ol) { return stroke(d, INK, w + (ol || 6)) + stroke(d, fill, w); }

  function tf(x, y, rot, s) {
    return 'translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + (s ? ' scale(' + s + ')' : '');
  }
  function g(inner, t) { return el('g', { transform: t }, inner); }

  function svg(parts) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" aria-hidden="true" focusable="false">' +
      parts.join('') + '</svg>';
  }

  /* ---------- 裝飾 ---------- */
  function spark(x, y, r, fill, sw) {
    var k = r * 0.2;
    return path('M' + x + ' ' + (y - r) + 'Q' + (x + k) + ' ' + (y - k) + ' ' + (x + r) + ' ' + y +
      'Q' + (x + k) + ' ' + (y + k) + ' ' + x + ' ' + (y + r) +
      'Q' + (x - k) + ' ' + (y + k) + ' ' + (x - r) + ' ' + y +
      'Q' + (x - k) + ' ' + (y - k) + ' ' + x + ' ' + (y - r) + 'Z', fill, sw === undefined ? 2 : sw);
  }

  function heart(x, y, s, fill) {
    return g(path('M0 6C-11 -2 -8 -11 -3.5 -10C-1.5 -9.5 0 -8 0 -6.5C0 -8 1.5 -9.5 3.5 -10C8 -11 11 -2 0 6Z', fill, 2.5), tf(x, y, 0, s));
  }

  function star5(cx, cy, R, fill, sw) {
    var pts = [], i, ang, rad;
    for (i = 0; i < 10; i++) {
      ang = -Math.PI / 2 + i * Math.PI / 5;
      rad = i % 2 ? R * 0.52 : R;
      pts.push(r1(cx + rad * Math.cos(ang)) + ',' + r1(cy + rad * Math.sin(ang)));
    }
    return poly(pts.join(' '), fill, sw);
  }

  function gear(cx, cy, r, n, fill, hole) {
    var pts = [], step = Math.PI * 2 / n, k, a;
    function P(rad, ang) { return r1(cx + rad * Math.cos(ang)) + ',' + r1(cy + rad * Math.sin(ang)); }
    for (k = 0; k < n; k++) {
      a = k * step;
      pts.push(P(r * 0.78, a - step * 0.3), P(r, a - step * 0.17), P(r, a + step * 0.17), P(r * 0.78, a + step * 0.3));
    }
    return poly(pts.join(' '), fill, 3.5) + circ(cx, cy, r * 0.3, hole || CREAM, 3);
  }

  function cloud(x, y) {
    return ell(x, y, 18, 8, '#fff', 0) + ell(x - 12, y + 3, 10, 6, '#fff', 0) + ell(x + 13, y + 3, 11, 6, '#fff', 0);
  }

  // 柔和底色形狀 + 小圓點
  function bg(c1, c2, c3) {
    return path('M52 108C44 58 98 24 164 28C236 32 286 72 276 128C268 174 214 198 150 196C90 194 58 160 52 108Z', c1, 0) +
      circ(36, 48, 14, c2, 0) + circ(288, 36, 10, c3, 0) + circ(294, 176, 16, c2, 0) + circ(30, 170, 9, c3, 0);
  }

  // 地面 + 陰影
  function ground(cx, cy, rx, tint) {
    return ell(cx, cy, rx, 12, tint, 0) +
      el('ellipse', { cx: cx, cy: cy + 1, rx: r1(rx * 0.42), ry: 6, fill: INK, opacity: 0.16 });
  }
  function shadow(cx, cy, rx) {
    return el('ellipse', { cx: cx, cy: cy + 1, rx: rx, ry: r1(rx * 0.16), fill: INK, opacity: 0.16 });
  }

  /* ---------- 主角：奶油白圓滾滾機器人 ---------- */
  // 座標以「腳底中心 (ox, oy)」為基準：身體高約 64、頭 92x72，總高約 160。
  function head(ox, oy, p) {
    var acc = p.accent || RED, kind = p.eyes || 'round', mouth = p.mouth || 'smile',
        lk = p.look || 0, e = oy - 110, xs = [-15, 15], s = '', i, x;

    s += rect(ox - 53, oy - 116, 12, 26, 6, acc, 3.5) + rect(ox + 41, oy - 116, 12, 26, 6, acc, 3.5);
    if (!p.noAnt) {
      s += stroke('M' + ox + ' ' + (oy - 134) + 'L' + ox + ' ' + (oy - 150), INK, 4) + circ(ox, oy - 156, 6.5, YEL, 3.5);
    }
    s += rect(ox - 46, oy - 140, 92, 72, 30, CREAM, 4);
    s += rect(ox - 38, oy - 132, 76, 56, 22, SCR, 2);
    s += stroke('M' + (ox - 30) + ' ' + (oy - 119) + 'Q' + (ox - 30) + ' ' + (oy - 126) + ' ' + (ox - 22) + ' ' + (oy - 127), '#fff', 3.5, { opacity: 0.35 });

    for (i = 0; i < 2; i++) {
      x = ox + xs[i] + lk;
      if (kind === 'arc' || (kind === 'wink' && i === 1)) {
        s += stroke('M' + (x - 6) + ' ' + (e + 3) + 'Q' + x + ' ' + (e - 7) + ' ' + (x + 6) + ' ' + (e + 3), EYE, 3.8);
      } else {
        s += el('ellipse', { cx: x, cy: e, rx: 5, ry: 6.5, fill: EYE }) + dot(x + 1.6, e - 2.4, 1.8, '#fff');
      }
    }
    if (kind === 'grit') {
      s += stroke('M' + (ox - 23 + lk) + ' ' + (e - 12) + 'L' + (ox - 9 + lk) + ' ' + (e - 8), EYE, 3.2) +
           stroke('M' + (ox + 9 + lk) + ' ' + (e - 8) + 'L' + (ox + 23 + lk) + ' ' + (e - 12), EYE, 3.2);
    }

    if (mouth === 'open') {
      s += el('path', {
        d: 'M' + (ox - 10) + ' ' + (oy - 99) + 'Q' + ox + ' ' + (oy - 95) + ' ' + (ox + 10) + ' ' + (oy - 99) +
          'Q' + (ox + 9) + ' ' + (oy - 83) + ' ' + ox + ' ' + (oy - 83) +
          'Q' + (ox - 9) + ' ' + (oy - 83) + ' ' + (ox - 10) + ' ' + (oy - 99) + 'Z',
        fill: EYE
      }) + el('ellipse', { cx: ox, cy: oy - 86.5, rx: 4.5, ry: 2.6, fill: PINK });
    } else {
      s += stroke('M' + (ox - 9) + ' ' + (oy - 97) + 'Q' + ox + ' ' + (oy - 88) + ' ' + (ox + 9) + ' ' + (oy - 97), EYE, 3.8);
    }

    s += el('ellipse', { cx: ox - 27, cy: oy - 96, rx: 6, ry: 3.8, fill: '#ff6f86', opacity: 0.85 }) +
         el('ellipse', { cx: ox + 27, cy: oy - 96, rx: 6, ry: 3.8, fill: '#ff6f86', opacity: 0.85 });

    return p.tilt ? g(s, 'rotate(' + p.tilt + ' ' + ox + ' ' + (oy - 70) + ')') : s;
  }

  function bot(ox, oy, p) {
    var acc, s = '', i, dx;
    p = p || {};
    acc = p.accent || RED;
    for (i = 0; i < 2; i++) {
      dx = i ? 17 : -17;
      s += rect(ox + dx - 6, oy - 18, 12, 14, 4, CREAM, 3.5) +
           ell(ox + dx + (dx < 0 ? -2 : 2), oy - 5, 13, 6.5, acc, 3.5);
    }
    s += ell(ox, oy - 42, 36, 32, CREAM, 4);
    s += stroke('M' + (ox + 27) + ' ' + (oy - 56) + 'Q' + (ox + 32) + ' ' + (oy - 44) + ' ' + (ox + 24) + ' ' + (oy - 26), '#efdfbf', 5);
    s += stroke('M' + (ox - 27) + ' ' + (oy - 54) + 'Q' + (ox - 31) + ' ' + (oy - 44) + ' ' + (ox - 27) + ' ' + (oy - 33), '#fff', 4, { opacity: 0.9 });
    s += circ(ox, oy - 38, 11, acc, 3) + spark(ox, oy - 38, 6, YEL, 0);
    return s + head(ox, oy, p);
  }

  // 手臂：二次曲線，手掌圓球；起點接在肩膀（身體邊緣內）
  function arm(sx, sy, cx, cy, ex, ey) {
    return tube('M' + sx + ' ' + sy + 'Q' + cx + ' ' + cy + ' ' + ex + ' ' + ey, 10, CREAM, 6) + circ(ex, ey, 9.5, CREAM, 3.5);
  }

  /* ---------- 共用道具 ---------- */
  function bubble(x, y, w, h, fill, t) {
    return rect(x, y, w, h, 18, fill, 3.5) +
      poly(t[0] + ',' + t[1] + ' ' + t[2] + ',' + t[3] + ' ' + t[4] + ',' + t[5], fill, 3.5) +
      stroke('M' + t[0] + ' ' + t[1] + 'L' + t[4] + ' ' + t[5], fill, 5, { 'stroke-linecap': 'butt' });
  }

  function card(cx, cy, w, h, rot, fill, inner) {
    return g(
      el('rect', { x: -w / 2 + 4, y: -h / 2 + 4, width: w, height: h, rx: 12, fill: INK, opacity: 0.12 }) +
      rect(-w / 2, -h / 2, w, h, 12, fill, 3.5) + inner,
      tf(cx, cy, rot));
  }

  function conf(x, y, kind, fill, rot) {
    var s = kind === 'r' ? rect(-5, -2.5, 10, 5, 1.5, fill, 2)
      : kind === 'c' ? circ(0, 0, 3.5, fill, 2)
      : poly('0,-5 5,4 -5,4', fill, 2);
    return g(s, tf(x, y, rot || 0));
  }

  /* ---------- 各題場景 ---------- */
  var ART = {};

  // 1. welcome：揮手（.wave 手臂以肩膀為中心旋轉）
  ART.welcome = function () {
    var wave = el('g', { 'class': 'wave', style: 'transform-origin:190px 148px;transform-box:view-box' },
      arm(188, 150, 228, 152, 230, 104) +
      stroke('M248 94Q255 103 249 112', INK, 3.5) +
      stroke('M258 86Q270 103 259 120', INK, 3.5));
    return svg([
      bg('#fff0c4', '#d9f4ea', '#fbd5db'), ground(160, 192, 128, '#f6dca0'),
      spark(58, 64, 11, YEL), spark(40, 126, 6, MINT), spark(284, 150, 8, MINT), spark(280, 58, 7, YEL),
      heart(84, 96, 1, RED), heart(262, 168, 0.8, PINK),
      arm(134, 150, 112, 160, 106, 178), wave,
      bot(160, 194, { eyes: 'arc', mouth: 'open' })
    ]);
  };

  // 2. name：拿名牌
  ART.name = function () {
    var tag = g([
      rect(-38, -27, 76, 54, 9, '#fff', 3.5),
      path('M-38 -11L-38 -18Q-38 -27 -29 -27L29 -27Q38 -27 38 -18L38 -11Z', RED, 3.5),
      rect(-10, -23, 20, 6, 3, '#fff', 2),
      circ(-22, 7, 11, MINT, 3), dot(-25.5, 5, 1.7, INK), dot(-18.5, 5, 1.7, INK),
      stroke('M-25 10Q-22 13 -19 10', INK, 2),
      rect(-6, 0, 34, 7, 3.5, INK, 0), rect(-6, 12, 24, 5, 2.5, '#cfd3dc', 0)
    ].join(''), tf(250, 112, -7));
    return svg([
      bg('#d9f4ea', '#ffe9a8', '#fbd5db'), ground(160, 192, 128, '#bfe8d8'),
      spark(62, 62, 11, YEL), spark(44, 140, 6, PINK), spark(292, 56, 8, YEL), heart(80, 100, 1, RED),
      bot(160, 194, { eyes: 'arc', mouth: 'smile' }), tag,
      arm(130, 148, 98, 152, 127, 167), arm(190, 150, 206, 154, 217, 134)
    ]);
  };

  // 3. dept：學士帽 + 畢業證書
  ART.dept = function () {
    var cap = [
      path('M128 48L128 66Q160 74 192 66L192 48Z', DRED, 3.5),
      poly('104,46 160,64 216,46 216,51 160,69 104,51', DRED, 3.5),
      poly('104,46 160,28 216,46 160,64', RED, 3.5),
      stroke('M160 46Q190 52 210 49', YEL, 3, { }) ,
      stroke('M210 49L212 66', INK, 5), stroke('M210 49L212 66', YEL, 2.5),
      ell(212, 71, 4.5, 7, YEL, 2.5),
      circ(160, 46, 4.5, YEL, 2.5)
    ].join('');
    var scroll = g([
      rect(-32, -9, 64, 18, 9, '#fffdf4', 3.5),
      ell(-32, 0, 5, 9, '#efe0bb', 3), ell(32, 0, 5, 9, '#efe0bb', 3),
      rect(-5, -10.5, 10, 21, 2, RED, 2.5)
    ].join(''), tf(226, 158, -28));
    return svg([
      bg('#fbe1e5', '#ffe9a8', '#d9f4ea'), ground(160, 192, 128, '#f5c6cf'),
      spark(60, 70, 11, YEL), spark(272, 100, 7, MINT), spark(46, 138, 6, PINK), dot(84, 40, 4, MINT), dot(262, 40, 4, YEL),
      arm(134, 150, 112, 160, 108, 178),
      bot(160, 194, { eyes: 'arc', mouth: 'smile', noAnt: true }), cap,
      scroll, arm(190, 152, 206, 168, 226, 158)
    ]);
  };

  // 4. experience：跟聊天泡泡講話
  ART.experience = function () {
    return svg([
      bg('#d9f4ea', '#ffe9a8', '#fbd5db'), ground(112, 192, 96, '#bfe8d8'),
      bubble(178, 34, 120, 58, '#fff', [186, 92, 168, 108, 206, 92]),
      circ(206, 63, 7, RED, 2.5), circ(238, 63, 7, YEL, 2.5), circ(270, 63, 7, MINT, 2.5),
      bubble(198, 112, 100, 48, YEL, [198, 128, 182, 150, 198, 146]),
      spark(224, 136, 12, '#fff', 2), rect(242, 128, 44, 6, 3, '#fff', 0), rect(242, 140, 30, 6, 3, '#fff', 0),
      spark(50, 64, 9, YEL), spark(290, 188, 6, MINT), heart(40, 120, 0.9, PINK),
      arm(84, 150, 66, 160, 62, 178),
      bot(112, 194, { eyes: 'round', mouth: 'open', look: 3 }),
      arm(142, 150, 176, 158, 176, 128)
    ]);
  };

  // 5. overall：抱星星
  ART.overall = function () {
    var star = star5(160, 162, 40, YEL, 4) +
      stroke('M139 152L150 141', '#fff', 4, { opacity: 0.8 }) +
      dot(151, 158, 2.6, INK) + dot(169, 158, 2.6, INK) +
      stroke('M155 166Q160 171 165 166', INK, 2.4) +
      el('ellipse', { cx: 146, cy: 165, rx: 4, ry: 2.6, fill: PINK, opacity: 0.9 }) +
      el('ellipse', { cx: 174, cy: 165, rx: 4, ry: 2.6, fill: PINK, opacity: 0.9 });
    return svg([
      bg('#fbe1e5', '#fff0c4', '#d9f4ea'), ground(160, 192, 128, '#f5c6cf'),
      spark(62, 66, 12, YEL), spark(262, 62, 10, YEL), spark(48, 144, 6, MINT), spark(282, 140, 7, MINT),
      dot(90, 40, 4, YEL), dot(240, 30, 4, MINT), heart(84, 110, 0.9, RED),
      bot(160, 194, { eyes: 'arc', mouth: 'smile' }), star,
      arm(130, 148, 110, 178, 146, 178), arm(190, 148, 210, 178, 174, 178)
    ]);
  };

  // 6. difficulty：爬山
  ART.difficulty = function () {
    var climber = g([
      rect(-50, -84, 100, 62, 20, YEL, 4),
      bot(0, 0, { eyes: 'grit', mouth: 'smile' }),
      tube('M-22 -72Q-27 -52 -21 -32', 5, RED, 5), tube('M22 -72Q27 -52 21 -32', 5, RED, 5),
      tube('M-56 -64L-62 2', 5, WOOD, 5),
      arm(-30, -48, -52, -50, -58, -36), arm(30, -48, 62, -58, 66, -90),
      path('M54 -132Q47 -122 54 -117Q61 -122 54 -132Z', '#a8e4f2', 2.5)
    ].join(''), tf(104, 192, 5, 0.74));
    return svg([
      bg('#d9f4ea', '#ffe9a8', '#fbd5db'),
      circ(46, 52, 15, YEL, 3), cloud(150, 40), cloud(278, 78),
      path('M120 196L232 58L306 196Z', '#bfe9d9', 3.5),
      path('M232 58L211 84L222 80L231 91L241 80L247 86Z', '#fff', 2.5),
      path('M232 196L286 118L314 196Z', '#ffe39b', 3.5),
      ground(160, 192, 138, '#a8dcc7'),
      stroke('M148 188C196 182 150 156 192 146C226 138 196 108 226 78', RED, 4, { 'stroke-dasharray': '1 9' }),
      stroke('M232 58L232 26', INK, 3.5), path('M232 26L258 33L232 42Z', RED, 2.5),
      spark(40, 120, 6, MINT), spark(290, 34, 7, YEL),
      shadow(104, 192, 40), climber
    ]);
  };

  // 7. clarity：拿指揮棒站在白板前
  ART.clarity = function () {
    var board = [
      tube('M172 148L164 190', 5, STEEL, 5), tube('M272 148L284 190', 5, STEEL, 5),
      rect(140, 24, 164, 122, 10, '#fbfffd', 4),
      rect(156, 38, 50, 7, 3.5, RED, 0), rect(156, 50, 86, 5, 2.5, '#cfd3dc', 0),
      rect(156, 72, 30, 30, 8, MINT, 3), stroke('M190 87L204 87', INK, 3), poly('204,81 212,87 204,93', INK, 2),
      rect(212, 72, 30, 30, 8, YEL, 3), stroke('M246 87L256 87', INK, 3), poly('256,81 264,87 256,93', INK, 2),
      circ(282, 87, 13, RED, 3), stroke('M276 87L281 92L289 82', '#fff', 3.5),
      rect(160, 124, 10, 12, 3, MINT, 2.5), rect(176, 116, 10, 20, 3, YEL, 2.5), rect(192, 108, 10, 28, 3, RED, 2.5),
      circ(212, 119, 3, RED, 0), rect(220, 116, 60, 6, 3, '#cfd3dc', 0),
      circ(212, 131, 3, RED, 0), rect(220, 128, 44, 6, 3, '#cfd3dc', 0),
      rect(156, 144, 132, 9, 4, STEEL, 3)
    ].join('');
    return svg([
      bg('#fff0c4', '#d9f4ea', '#fbd5db'), ground(176, 192, 132, '#f6dca0'),
      board,
      spark(36, 66, 10, YEL), spark(300, 14 + 150, 6, MINT), dot(44, 112, 4, PINK),
      bot(100, 194, { eyes: 'round', mouth: 'smile', look: 3 }),
      arm(70, 148, 42, 152, 68, 166),
      tube('M160 138L232 91', 4, '#e3b04b', 4), circ(233, 90, 4.5, RED, 2.5),
      arm(134, 148, 154, 152, 172, 130)
    ]);
  };

  // 8. built：三隻小機器人（分析師／工作助理／設計師）
  ART.built = function () {
    var bunting = stroke('M28 40Q160 78 292 40', INK, 3), i, t, x, y, cols = [RED, YEL, MINT];
    for (i = 1; i < 8; i++) {
      t = i / 8;
      x = (1 - t) * (1 - t) * 28 + 2 * (1 - t) * t * 160 + t * t * 292;
      y = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 78 + t * t * 40;
      bunting += poly(r1(x - 9) + ',' + r1(y) + ' ' + r1(x + 9) + ',' + r1(y) + ' ' + r1(x) + ',' + r1(y + 18), cols[i % 3], 2.5);
    }
    var analyst = g([
      tube('M66 -62L52 -36', 6, WOOD, 4),
      circ(74, -78, 16, '#dff7ee', 4), stroke('M65 -84Q68 -90 75 -91', '#fff', 3.5),
      arm(-30, -48, -52, -34, -50, -14),
      bot(0, 0, { eyes: 'round', mouth: 'smile', accent: RED }),
      arm(30, -48, 50, -56, 54, -40)
    ].join(''), tf(70, 190, 0, 0.62));
    var worker = g([
      arm(-30, -50, -62, -58, -66, -86),
      bot(0, 0, { eyes: 'arc', mouth: 'smile', accent: MINT }),
      poly('-14,-66 0,-60 -14,-54', RED, 2.5), poly('14,-66 0,-60 14,-54', RED, 2.5), circ(0, -60, 3.5, YEL, 2.5),
      rect(44, -82, 32, 46, 5, '#fff', 3.5), rect(54, -88, 12, 10, 3, YEL, 3),
      rect(50, -68, 20, 4, 2, INK, 0), rect(50, -58, 20, 4, 2, INK, 0), rect(50, -48, 14, 4, 2, INK, 0),
      arm(30, -48, 46, -54, 48, -40)
    ].join(''), tf(160, 190, 0, 0.62));
    var designer = g([
      arm(-30, -48, -50, -36, -48, -16),
      bot(0, 0, { eyes: 'wink', mouth: 'smile', accent: YEL, noAnt: true }),
      el('ellipse', mix({ cx: -4, cy: -144, rx: 36, ry: 12, transform: 'rotate(-8 -4 -144)' }, K(RED, 3.5))),
      circ(12, -156, 4, RED, 2.5),
      tube('M48 -36L72 -96', 8, YEL, 5), circ(72, -97, 5, PINK, 2.5),
      arm(30, -48, 44, -52, 54, -52)
    ].join(''), tf(250, 190, 0, 0.62));
    return svg([
      bg('#d9f4ea', '#ffe9a8', '#fbd5db'), bunting, ground(160, 192, 138, '#bfe8d8'),
      shadow(70, 190, 26), shadow(160, 190, 26), shadow(250, 190, 26),
      analyst, worker, designer,
      spark(40, 110, 6, YEL), spark(284, 110, 6, YEL), spark(160, 110, 7, PINK)
    ]);
  };

  // 9. confidence：舉啞鈴
  ART.confidence = function () {
    var lifter = g([
      rect(-100, -200, 200, 10, 5, STEEL, 3.5),
      rect(-98, -226, 14, 62, 6, RED, 3.5), rect(-84, -214, 10, 38, 4, YEL, 3.5),
      rect(84, -226, 14, 62, 6, RED, 3.5), rect(74, -214, 10, 38, 4, YEL, 3.5),
      arm(-30, -48, -84, -84, -58, -192), arm(30, -48, 84, -84, 58, -192),
      bot(0, 0, { eyes: 'grit', mouth: 'open' })
    ].join(''), tf(160, 194, 0, 0.8));
    var mini = g([
      rect(-22, -4, 44, 8, 4, STEEL, 3), rect(-30, -13, 9, 26, 4, RED, 3), rect(21, -13, 9, 26, 4, RED, 3)
    ].join(''), tf(262, 182));
    return svg([
      bg('#fff0c4', '#fbd5db', '#d9f4ea'), ground(160, 192, 130, '#f6dca0'), mini,
      spark(50, 70, 10, MINT), spark(274, 98, 8, PINK), spark(48, 150, 6, YEL), dot(270, 150, 3, MINT),
      shadow(160, 192, 52), lifter
    ]);
  };

  // 10. best：抱寶箱
  ART.best = function () {
    var rays = '', i, a, R = 108;
    for (i = 0; i < 7; i++) {
      a = (-170 + i * 26.67) * Math.PI / 180;
      rays += poly('160,150 ' +
        r1(160 + R * Math.cos(a - 0.1)) + ',' + r1(150 + R * Math.sin(a - 0.1)) + ' ' +
        r1(160 + R * Math.cos(a + 0.1)) + ',' + r1(150 + R * Math.sin(a + 0.1)), '#ffe39b', 0);
    }
    var chest = [
      path('M118 160L122 126Q122 118 130 118L190 118Q198 118 198 126L202 160Z', '#7a4a22', 3.5),
      el('ellipse', { cx: 160, cy: 158, rx: 42, ry: 10, fill: '#fff3b0' }),
      circ(148, 138, 8.5, YEL, 3), circ(172, 138, 8.5, YEL, 3),
      circ(136, 152, 8.5, YEL, 3), circ(160, 146, 8.5, YEL, 3), circ(184, 152, 8.5, YEL, 3),
      poly('160,126 169,137 160,150 151,137', MINT, 3),
      rect(112, 158, 96, 34, 8, '#c98040', 4),
      rect(130, 164, 12, 28, 2, RED, 3), rect(178, 164, 12, 28, 2, RED, 3),
      rect(108, 152, 104, 12, 5, '#e0a35a', 3.5),
      rect(152, 168, 16, 16, 4, YEL, 3), dot(160, 174, 2.5, INK), rect(158.8, 174, 2.4, 6, 1, INK, 0)
    ].join('');
    return svg([
      bg('#fff0c4', '#fbd5db', '#d9f4ea'), rays, ground(160, 192, 128, '#f6dca0'),
      spark(62, 70, 11, YEL), spark(262, 66, 10, YEL), spark(48, 140, 6, MINT), spark(280, 140, 7, PINK),
      dot(96, 50, 4, PINK), dot(228, 44, 4, MINT),
      bot(160, 194, { eyes: 'arc', mouth: 'smile' }), chest,
      arm(128, 148, 100, 160, 118, 180), arm(192, 148, 220, 160, 202, 180)
    ]);
  };

  // 11. improve：拿扳手
  ART.improve = function () {
    var wrench = g([
      path('M-6 50L-6 -10.1A17 17 0 0 1 -6 -41.9L-6 -28L6 -28L6 -41.9A17 17 0 0 1 6 -10.1L6 50A6 6 0 0 1 -6 50Z', STEEL, 4),
      stroke('M-1 -4L-1 42', '#fff', 3, { opacity: 0.8 })
    ].join(''), tf(210, 128, 28) + ' translate(0 -20)');
    return svg([
      bg('#d9f4ea', '#ffe9a8', '#fbd5db'), ground(150, 192, 128, '#bfe8d8'),
      gear(62, 126, 32, 8, MINT, '#e9fbf4'), gear(96, 166, 20, 6, YEL, '#fff6d6'),
      poly('246,176 254,171 262,176 262,185 254,190 246,185', STEEL, 3), circ(254, 180.5, 3.5, CREAM, 2),
      spark(48, 60, 10, YEL), spark(276, 52, 8, PINK), spark(290, 150, 6, MINT), dot(120, 44, 4, PINK),
      bot(160, 194, { eyes: 'wink', mouth: 'smile' }),
      wrench,
      arm(130, 148, 112, 150, 94, 134), arm(190, 148, 214, 156, 210, 128)
    ]);
  };

  // 12. topic：購物車 + 遊戲手把 + 圖表
  ART.topic = function () {
    var cart = card(62, 66, 68, 62, -6, '#fff0c4', [
      stroke('M-26 -18L-18 -18L-12 6', INK, 4),
      path('M-17 -10L24 -10L18 8L-12 8Z', RED, 3.5),
      stroke('M-6 -6L-4 5', '#fff', 2, { opacity: 0.8 }), stroke('M4 -6L4 5', '#fff', 2, { opacity: 0.8 }), stroke('M14 -6L12 5', '#fff', 2, { opacity: 0.8 }),
      circ(-8, 16, 4.5, YEL, 3), circ(14, 16, 4.5, YEL, 3), spark(8, -20, 7, YEL, 2)
    ].join(''));
    var pad = card(258, 66, 68, 62, 6, '#d9f4ea', [
      path('M-24 -10Q-24 -18 -14 -18L14 -18Q24 -18 24 -10L28 10Q29 20 20 18Q14 16 10 8L-10 8Q-14 16 -20 18Q-29 20 -28 10Z', MINT, 3.5),
      stroke('M-16 -10L-16 2M-22 -4L-10 -4', INK, 4),
      circ(13, -8, 3.6, RED, 1.8), circ(20, -2, 3.6, YEL, 1.8), circ(13, 3, 3.6, '#fff', 1.8)
    ].join(''));
    var chart = card(258, 150, 68, 58, -4, '#fbe1e5', [
      stroke('M-24 -18L-24 18L26 18', INK, 3.5),
      rect(-17, 4, 10, 14, 2, MINT, 3), rect(-3, -4, 10, 22, 2, YEL, 3), rect(11, -12, 10, 30, 2, RED, 3),
      stroke('M-20 -4L-4 -14L6 -8L22 -22', INK, 3), stroke('M15 -23L23 -23L23 -15', INK, 3)
    ].join(''));
    var robot = g([
      bot(0, 0, { eyes: 'round', mouth: 'smile', look: 3 }),
      arm(-30, -48, -66, -52, -70, -93), arm(30, -48, 54, -40, 72, -49)
    ].join(''), tf(160, 192, 0, 0.86));
    return svg([
      bg('#eaf7f2', '#ffe9a8', '#fbd5db'), ground(160, 192, 128, '#bfe8d8'),
      spark(44, 128, 7, YEL), spark(176, 30, 9, PINK), spark(298, 112, 6, MINT), dot(110, 40, 4, YEL), dot(210, 40, 4, MINT),
      cart, pad, chart, robot
    ]);
  };

  // intent：圈好兩個週六的月曆 + 舉手
  ART.intent = function () {
    var cells = '', r, c;
    for (r = 0; r < 3; r++) {
      for (c = 0; c < 5; c++) cells += rect(-31 + c * 13, -10 + r * 14, 9, 9, 2.5, c === 4 && r < 2 ? YEL : '#dfe3ea', 0);
    }
    var cal = card(250, 96, 80, 76, 5, '#fff', [
      path('M-40 -18L-40 -26Q-40 -38 -28 -38L28 -38Q40 -38 40 -26L40 -18Z', RED, 3.5),
      stroke('M-20 -44L-20 -32M20 -44L20 -32', INK, 5),
      cells,
      circ(25.5, -5.5, 8, 'none', 3), circ(25.5, 8.5, 8, 'none', 3)
    ].join(''));
    return svg([
      bg('#d9f4ea', '#ffe9a8', '#fbd5db'), ground(160, 192, 128, '#bfe8d8'),
      spark(54, 150, 7, YEL), spark(60, 52, 9, PINK), spark(290, 162, 7, MINT), heart(48, 106, 0.9, RED),
      arm(132, 150, 92, 148, 92, 92),
      bot(160, 194, { eyes: 'arc', mouth: 'open' }),
      cal, arm(190, 150, 222, 162, 238, 138)
    ]);
  };

  // idea：舉著發亮的燈泡
  ART.idea = function () {
    var bulb = g([
      path('M-9 20C-9 12 -22 6 -22 -10A22 22 0 0 1 22 -10C22 6 9 12 9 20Z', YEL, 4),
      stroke('M-6 18L-7 0L0 6L7 0L6 18', INK, 2.5),
      stroke('M-13 -12Q-12 -21 -4 -23', '#fff', 4),
      rect(-10, 19, 20, 14, 4, STEEL, 3.5), stroke('M-9 26L9 26', INK, 2.5)
    ].join(''), tf(242, 84, 8));
    return svg([
      bg('#fff0c4', '#d9f4ea', '#fbd5db'), ground(160, 192, 128, '#f6dca0'),
      spark(58, 62, 10, YEL), spark(44, 138, 6, MINT), spark(288, 150, 8, PINK), heart(84, 96, 0.9, RED),
      stroke('M245 40L246 30M276 54L284 47M286 84L296 85', RED, 4),
      bulb, bot(160, 194, { eyes: 'round', mouth: 'open', look: 3 }),
      arm(134, 150, 108, 158, 106, 178), arm(188, 150, 226, 158, 237, 122)
    ]);
  };

  // 13. nps：拿大聲公
  ART.nps = function () {
    var mega = g([
      rect(-14, -6, 12, 12, 4, '#e8e8ee', 3.5), rect(8, 8, 10, 22, 5, '#e8e8ee', 3.5),
      path('M0 -9L46 -26Q52 -26 52 -20L52 20Q52 26 46 26L0 9Q-4 9 -4 5L-4 -5Q-4 -9 0 -9Z', RED, 4),
      stroke('M20 -14L20 14', '#fff', 4), ell(52, 0, 7, 26, YEL, 3.5)
    ].join(''), tf(214, 104, -18));
    var arcs = '', i, d, rr = [24, 35, 46], cols = [RED, YEL, MINT],
        a1 = -53 * Math.PI / 180, a2 = 17 * Math.PI / 180;
    for (i = 0; i < 3; i++) {
      d = 'M' + r1(264 + rr[i] * Math.cos(a1)) + ' ' + r1(88 + rr[i] * Math.sin(a1)) +
        'A' + rr[i] + ' ' + rr[i] + ' 0 0 1 ' + r1(264 + rr[i] * Math.cos(a2)) + ' ' + r1(88 + rr[i] * Math.sin(a2));
      arcs += tube(d, 4, cols[i], 4);
    }
    return svg([
      bg('#fbe1e5', '#ffe9a8', '#d9f4ea'), ground(160, 192, 128, '#f5c6cf'),
      spark(56, 62, 11, YEL), spark(44, 150, 6, MINT), heart(292, 150, 0.9, RED), heart(278, 176, 0.7, PINK),
      arm(132, 150, 100, 150, 100, 116),
      bot(160, 194, { eyes: 'round', mouth: 'open', look: 2 }),
      mega, arcs,
      arm(190, 148, 212, 152, 233, 121)
    ]);
  };

  // 14. testimonial：寫信
  ART.testimonial = function () {
    var desk = [
      poly('60,148 260,148 276,170 44,170', '#f4c986', 4),
      rect(56, 170, 208, 24, 6, WOOD, 4), rect(138, 177, 44, 12, 4, '#f4c986', 3), dot(160, 183, 2.6, INK),
      poly('122,151 198,151 205,168 113,168', '#fff', 3),
      stroke('M129 156L190 156', '#9aa2b1', 2.5), stroke('M127 161L168 161', '#9aa2b1', 2.5), stroke('M124 165.5L184 165.5', '#9aa2b1', 2.5),
      g(rect(-17, -10, 34, 22, 3, '#fff', 3) + stroke('M-17 -10L0 3L17 -10', INK, 3) + heart(0, 4, 0.75, RED), tf(238, 154, 6))
    ].join('');
    var quill = path('M199 140Q222.5 137.6 222 114Q198.5 116.4 199 140Z', MINT, 3) + stroke('M176 166L222 114', INK, 3.5);
    return svg([
      bg('#fbe1e5', '#ffe9a8', '#d9f4ea'), ground(160, 192, 130, '#f5c6cf'),
      spark(54, 62, 10, YEL), spark(274, 104, 8, MINT), spark(258, 76, 6, YEL),
      heart(86, 120, 1, RED), heart(100, 92, 0.8, PINK),
      g(bot(0, 0, { eyes: 'arc', mouth: 'smile' }), tf(160, 188, 0, 0.85)),
      desk, quill,
      arm(131, 148, 112, 154, 124, 160), arm(190, 149, 208, 154, 184, 159)
    ]);
  };

  // 15. consent：舉手 + 勾選牌
  ART.consent = function () {
    var sign = g([
      rect(-30, -30, 60, 60, 10, '#fff', 4),
      rect(-18, -18, 36, 36, 7, '#d9f4ea', 3.5),
      tube('M-10 0L-3 8L11 -9', 6, RED, 4)
    ].join(''), tf(246, 84, 5));
    return svg([
      bg('#fff0c4', '#d9f4ea', '#fbd5db'), ground(160, 192, 128, '#f6dca0'),
      spark(54, 150, 7, MINT), spark(290, 160, 7, YEL), spark(60, 50, 9, PINK), dot(150, 36, 4, MINT),
      stroke('M80 72L76 63', INK, 3.5), stroke('M92 68L92 57', INK, 3.5), stroke('M104 72L108 63', INK, 3.5),
      arm(132, 150, 92, 148, 92, 92),
      tube('M244 108L236 162', 5, WOOD, 5), sign,
      bot(160, 194, { eyes: 'round', mouth: 'smile', look: 2 }),
      arm(190, 150, 208, 164, 236, 152)
    ]);
  };

  // 16. thanks：灑彩帶慶祝
  ART.thanks = function () {
    var popper = g([
      path('M-7 26L7 26L19 -16L-19 -16Z', RED, 3.5),
      path('M-11 8L11 8L14 -2L-14 -2Z', YEL, 0),
      ell(0, -16, 19, 5, DRED, 3)
    ].join(''), tf(222, 128, 25));
    var streamers = [
      tube('M229 113C240 90 262 100 268 70S290 52 296 34', 4, RED, 4),
      tube('M229 113C226 84 246 74 238 48S252 30 262 24', 4, YEL, 4),
      tube('M229 113C250 112 262 126 282 110S300 100 304 86', 4, MINT, 4)
    ].join('');
    var bits = [
      [62, 52, 'r', RED, 20], [88, 30, 'c', YEL], [112, 28, 't', MINT, 10], [140, 34, 'r', YEL, -30],
      [176, 26, 'c', RED], [204, 40, 't', YEL, 40], [238, 22, 'r', MINT, 15], [276, 52, 'c', MINT],
      [292, 100, 't', RED, -20], [302, 66, 'r', YEL, 60], [54, 104, 'c', MINT], [74, 78, 't', YEL, -15],
      [40, 70, 'r', MINT, 30], [252, 76, 'r', RED, -40], [268, 134, 'c', YEL], [80, 150, 'r', RED, 35],
      [244, 172, 't', MINT, 25], [96, 180, 'c', YEL], [214, 184, 'r', RED, -20], [286, 168, 'r', YEL, 10]
    ], confetti = '', i, b;
    for (i = 0; i < bits.length; i++) {
      b = bits[i];
      confetti += conf(b[0], b[1], b[2], b[3] === undefined ? YEL : b[3], b[4]);
    }
    return svg([
      bg('#fff0c4', '#fbd5db', '#d9f4ea'), ground(160, 192, 128, '#f6dca0'),
      spark(30, 120, 6, MINT), spark(150, 18 + 6, 7, PINK), heart(100, 120, 0.9, RED),
      arm(132, 150, 96, 148, 98, 96),
      bot(160, 194, { eyes: 'arc', mouth: 'open' }),
      popper, streamers, confetti,
      arm(188, 150, 206, 158, 216, 141)
    ]);
  };

  var out = {}, key;
  for (key in ART) out[key] = ART[key]();
  window.SURVEY_ART = out;
})();
