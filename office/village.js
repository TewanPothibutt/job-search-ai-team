/* Job Search Village – live scene drawn in SVG.
   Every house = one AI. Furniture, character, lights and animations react to that AI's live status. */
(function () {
"use strict";
const NS = "http://www.w3.org/2000/svg";
const VBW = 1250, VBH = 900, PLAZA = [630, 478];

/* ---------------- pixel sprites (one char = one pixel) ---------------- */
const SK = "#ffd9c2", EY = "#2b2550", BL = "#ff9eb5";
const SPR = {
  girl: { pal: { h: "#5b3a9e", H: "#8d6be8", s: SK, k: EY, r: BL, L: "#b79cf0", c: "#f7e4c4", d: "#b98a5e" }, hand: SK, rows: [
    "....hhh.......", "...hHHHh......", "..hhhhhhhhh...", ".hHHHHHHHHHh..", ".hHsssssssHh..", ".hsksssssksh..",
    ".hsrsssssrsh..", "..hsssssssh...", "...LLLLLLL....", "..LLLLLLLLL...", ".sLLLccccLLs..", ".sLLLcdccLLs..", "..LLLccccLL..."] },
  owl: { pal: { b: "#2c3e7a", B: "#5b7be0", w: "#ffffff", k: EY, y: "#f5b82e", c: "#cfdcff", g: "#e9c46a" }, hand: "#5b7be0", rows: [
    "..b........b..", "..bb......bb..", "..bBbbbbbbBb..", ".bBBBBBBBBBBb.", ".bgwwgBBgwwgb.", ".bgwkgBBgkwgb.",
    ".bBggByyBggBb.", ".bBBBBBBBBBBb.", ".bBccccccccBb.", "bBBccccccccBBb", "bBBccccccccBBb", ".bBBccccccBBb.", "..bbbbbbbbbb.."] },
  robot: { pal: { t: "#2a857a", T: "#7fe0c8", s: "#1d2b3a", e: "#7ff5ff", h: "#4a5568" }, hand: "#7fe0c8", rows: [
    ".....hhhh.....", "...hh....hh...", "..hTTTTTTTTh..", "..hTssssssTh..", "..hTsessesTh..", "..hTssssssTh..",
    "...TTTTTTTT...", "....tTTTTt....", "..TTTTTTTTTT..", ".TTTTttttTTTT.", ".TTTTTTTTTTTT.", "..TTTTTTTTTT..", "..TTTTTTTTTT.."] },
  penguin: { pal: { n: "#1d2b4a", N: "#3d5a80", w: "#ffffff", k: "#111111", o: "#f59e0b", h: "#4f8ef0" }, hand: "#3d5a80", rows: [
    "....nnnnnn....", "...nNNNNNNn...", "..nNNNNNNNNn..", "..hNwwNNwwNh..", "..nwkwwwwkwn..", "..nwwwoowwwn..",
    "..nwwwwwwwwn..", "...nwwwwwwn...", "..nNwwwwwwNn..", ".nNNwwwwwwNNn.", ".nNNwwwwwwNNn.", "..nNNwwwwNNn..", "..nnnnnnnnnn.."] },
  bot2: { pal: { g: "#8a93a6", W: "#eef2f7", v: "#2b3a55", e: "#7ff5ff", a: "#f5b82e" }, hand: "#eef2f7", rows: [
    "......a.......", "......g.......", "...gggggggg...", "..gWWWWWWWWg..", "..gWvvvvvvWg..", "..gWvevvevWg..",
    "..gWvvvvvvWg..", "...gWWWWWWg...", "....gWWWWg....", "..gWWWWWWWWg..", ".gWWWggggWWWg.", ".gWWWWWWWWWWg.", "..gWWWWWWWWg.."] },
  artist: { pal: { r: "#c2185b", R: "#f06292", p: "#ff8fc0", s: SK, k: EY, b: BL, L: "#ffd1e3" }, hand: SK, rows: [
    "...rrrrrrr....", "..rRRRRRRRr...", ".rRRRRRRRRRr..", "..pppppppppp..", ".ppsssssssspp.", ".pskssssskspp.",
    ".psbsssssbsp..", "..pssssssspp..", "..p.LLLLLL.p..", "...LLLLLLLL...", "..sLLLLLLLLs..", "..LLLLLLLLLL..", "..LLLLLLLLLL.."] },
  fox: { pal: { o: "#c2410c", O: "#f97316", w: "#fff7ed", k: EY, n: "#1f1f1f" }, hand: "#f97316", rows: [
    ".o..........o.", ".oO........Oo.", ".oOO......OOo.", ".oOOOOOOOOOOo.", "oOOOOOOOOOOOOo", "oOkOOOOOOOOkOo",
    "oOwwOOOOOOwwOo", ".owwwwnnwwwwo.", "..owwwwwwwwo..", "...OOOOOOOO...", "..OOOwwwwOOO..", "..OOwwwwwwOO..", "..OOOwwwwOOO.."] },
  cat: { pal: { o: "#b7791f", Y: "#f6c453", w: "#fff3d6", k: EY, g: "#5a4a3a" }, hand: "#f6c453", rows: [
    ".o..........o.", ".oY........Yo.", ".oYY......YYo.", ".oYYYYYYYYYYo.", "oYggggYYggggYo", "oYgwkgYYgkwgYo",
    "oYggggwwggggYo", ".oYwwwkkwwwYo.", "..oYwwwwwwYo..", "...YYYYYYYY...", "..YYYwwwwYYY..", "..YYwwwwwwYY..", "..YYYwwwwYYY.."] },
  turtle: { pal: { d: "#2f6b3a", G: "#6cc070", S: "#8b5e34", s: "#c08a52", k: EY }, hand: "#6cc070", rows: [
    "....GGGG....", "...GGGGGG...", "...GkGGkG...", "....GGGG....", "..dSSSSSSd..", ".dSsSsSsSSd.", ".dSSsSsSsSd.", ".dSSSSSSSSd.", "..GG....GG.."] },
};
function sprite(name, x, y, s, cls) {
  const sp = SPR[name]; let o = `<g class="${cls || ""}" shape-rendering="crispEdges">`;
  sp.rows.forEach((row, j) => {
    let i = 0;
    while (i < row.length) {
      const c = row[i]; if (c === ".") { i++; continue; }
      let k = i; while (k < row.length && row[k] === c) k++;
      o += `<rect x="${x + i * s}" y="${y + j * s}" width="${(k - i) * s}" height="${s}" fill="${sp.pal[c]}"/>`; i = k;
    }
  });
  return o + "</g>";
}
const R = (x, y, w, h, f, ex) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex || ""}/>`;
const C = (x, y, r, f, ex) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ex || ""}/>`;

/* ---------------- the team: house placement & look ---------------- */
const AG = {
  lead:    { room: "HQ",         cx: 625,  by: 300, roof: "#9070e8", roofD: "#6a4fc4", spr: "girl",    charDx: -6,  wall: "#fff1f8" },
  scout:   { room: "RESEARCH",   cx: 292,  by: 322, roof: "#5b7be0", roofD: "#3f5bb8", spr: "owl",     charDx: 0,   wall: "#fff6e6" },
  hunter:  { room: "CODE",       cx: 975,  by: 322, roof: "#3fb3a3", roofD: "#2a857a", spr: "robot",   charDx: -42, wall: "#f1fbf6" },
  judge:   { room: "DATA",       cx: 258,  by: 566, roof: "#52b6e3", roofD: "#3289b0", spr: "penguin", charDx: -46, wall: "#f0f8ff" },
  keeper:  { room: "AUTOMATION", cx: 1022, by: 566, roof: "#8a6ee0", roofD: "#6448b8", spr: "bot2",    charDx: -46, wall: "#f6f1ff" },
  tailor:  { room: "DESIGN",     cx: 228,  by: 800, roof: "#ec7fb5", roofD: "#c25a8e", spr: "artist",  charDx: -34, wall: "#fff2f7" },
  writer:  { room: "CONTENT",    cx: 625,  by: 830, roof: "#e8765a", roofD: "#bf543b", spr: "fox",     charDx: -32, wall: "#fff4ea" },
  checker: { room: "QA",         cx: 1028, by: 800, roof: "#f0c14b", roofD: "#c99a28", spr: "cat",     charDx: -40, wall: "#fffaf0" },
  coach:   { room: "COACH'S CORNER", walker: true, x: 420, y: 858, spr: "turtle" },
};
const HW = 250; // house width

/* ---------------- room furniture: drawn for each AI's job ---------------- */
function bookshelf(x, y, w, h) {
  let o = R(x, y, w, h, "#a9774e") + R(x + 3, y + 3, w - 6, h - 6, "#8a5a36");
  const cols = ["#e86a6a", "#5b7be0", "#f5b82e", "#52b688", "#b07ad9", "#f08bb5"];
  for (let r = 0; r < 3; r++) {
    const sy = y + 6 + r * ((h - 8) / 3);
    let bx = x + 5;
    for (let b = 0; bx < x + w - 8; b++) { const bw = 4 + (b * 7 % 3); o += R(bx, sy, bw, (h - 8) / 3 - 6, cols[(b + r * 2) % cols.length]); bx += bw + 1; }
    o += R(x + 3, sy + (h - 8) / 3 - 6, w - 6, 3, "#6b4226");
  }
  return o;
}
function plant(x, y) { return R(x, y + 14, 16, 12, "#c97b4a") + R(x - 1, y + 13, 18, 3, "#a85f33") + C(x + 8, y + 8, 9, "#5fae4f") + C(x + 2, y + 6, 6, "#7cc862") + C(x + 14, y + 5, 6, "#7cc862"); }
function laptop(x, y, scr) { return R(x, y, 26, 17, "#4a4f63", 'rx="2"') + R(x + 2, y + 2, 22, 13, scr || "#9fd3ff", 'class="screen"') + R(x - 4, y + 17, 34, 4, "#7a8095", 'rx="1"'); }
function frameLand(x, y, w, h) { return R(x, y, w, h, "#b98a5e", 'rx="2"') + R(x + 3, y + 3, w - 6, h - 6, "#bfe6ff") + `<polygon points="${x + 3},${y + h - 3} ${x + w * .35},${y + h * .45} ${x + w * .6},${y + h - 3}" fill="#6cbf5a"/><polygon points="${x + w * .4},${y + h - 3} ${x + w * .7},${y + h * .35} ${x + w - 3},${y + h - 3}" fill="#4f9e4a"/>` + C(x + w - 9, y + 9, 4, "#ffd76a"); }
function lamp(x, y) { return R(x + 5, y + 10, 3, 12, "#8a5a36") + R(x, y + 21, 13, 3, "#8a5a36") + `<polygon points="${x - 2},${y + 11} ${x + 15},${y + 11} ${x + 11},${y} ${x + 2},${y}" fill="#ffd76a"/>`; }

const FURN = {
  lead(cx, by, L, T, F, D, id) {
    let o = bookshelf(L + 4, T + 14, 42, 86) + plant(L + 52, F - 26);
    o += R(cx + 40, T + 8, 62, 58, "#b98a5e", 'rx="3"') + R(cx + 43, T + 11, 56, 52, "#fffaf0");
    for (let i = 0; i < 3; i++) {
      o += R(cx + 49, T + 18 + i * 15, 8, 8, "#fff", 'stroke="#6b5a8a" stroke-width="1.5"') + R(cx + 62, T + 21 + i * 15, 30, 3, "#c9bfdc");
      o += `<path class="act a-check" style="animation-delay:${i * .6}s" d="M${cx + 49} ${T + 22 + i * 15} l3 3 l6 -7" stroke="#36c25a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    }
    o += laptop(cx + 24, D - 21, "#d9c8ff");
    return o;
  },
  scout(cx, by, L, T, F, D, id) {
    let o = bookshelf(L + 4, T + 14, 42, 86);
    o += `<path d="M${cx + 14} ${T + 62} v-34 a22 22 0 0 1 44 0 v34 z" fill="#b98a5e"/><path d="M${cx + 18} ${T + 60} v-32 a18 18 0 0 1 36 0 v32 z" fill="#a8d8ff" class="win"/>` + R(cx + 35, T + 10, 2, 50, "#b98a5e");
    o += `<g transform="translate(${cx + 84} ${F - 62})"><path d="M0 60 L10 22 L20 60 M10 22 L10 60" stroke="#6b4226" stroke-width="3" fill="none"/><g class="act a-tele"><rect x="-14" y="10" width="40" height="9" rx="3" fill="#d9a03a" transform="rotate(-28 6 14)"/><rect x="18" y="-6" width="8" height="12" rx="2" fill="#8a5a36" transform="rotate(-28 6 14)"/></g></g>`;
    o += `<g transform="translate(${cx - 56} ${D - 26})">` + R(8, 20, 3, 6, "#8a5a36") + R(2, 25, 15, 3, "#8a5a36") + `<circle cx="9.5" cy="11" r="10" fill="#5ab0f0"/><g class="act a-globe"><path d="M2 8 q4 -4 8 0 q2 4 -2 6 z M12 12 q4 -2 6 2 q-2 4 -5 2 z" fill="#5fbf5a"/></g><circle cx="9.5" cy="11" r="10" fill="none" stroke="#2b5a8a" stroke-width="1.5"/></g>`;
    o += `<g transform="translate(${cx + 2} ${D - 9})">` + R(0, 0, 20, 9, "#fffaf0", 'stroke="#c9b8a6"') + R(20, 0, 20, 9, "#fffaf0", 'stroke="#c9b8a6"') + `<rect class="act a-flip" x="20" y="0" width="20" height="9" fill="#f3ead9" stroke="#c9b8a6"/></g>`;
    return o;
  },
  hunter(cx, by, L, T, F, D, id) {
    let o = plant(L + 6, F - 26);
    o += R(cx - 22, T + 8, 60, 36, "#2b3045", 'rx="3"') + `<text x="${cx + 8}" y="${T + 32}" text-anchor="middle" font-family="monospace" font-weight="700" font-size="16" fill="#7ff5ff">&lt;/&gt;</text>`;
    const scr = (x, y, w, h, n) => {
      let s = R(x, y, w, h, "#2b3045", 'rx="2"') + R(x + w / 2 - 3, y + h, 6, 6, "#4a4f63") + `<clipPath id="clip-${id}-${n}"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}"/></clipPath>` + R(x + 2, y + 2, w - 4, h - 4, "#14304a", 'class="screen"');
      s += `<g clip-path="url(#clip-${id}-${n})"><g class="act a-scroll">`;
      for (let i = 0; i < 10; i++) s += R(x + 4 + (i % 3) * 3, y + 4 + i * 5, 8 + (i * 13 % 14), 2, i % 4 ? "#7ff5ff" : "#f5b82e");
      return s + "</g></g>";
    };
    o += scr(cx + 2, D - 34, 36, 26, 1) + scr(cx + 44, D - 32, 32, 24, 2);
    o += R(cx - 92, D - 12, 26, 10, "#c9a27a", 'rx="2"');
    for (let i = 0; i < 3; i++) o += `<g class="fly a-card" style="animation-delay:${i * .7}s"><rect x="${cx + 10}" y="${D - 26}" width="14" height="10" rx="2" fill="#fff" stroke="#3aa89a"/><rect x="${cx + 12}" y="${D - 23}" width="9" height="2" fill="#3aa89a"/></g>`;
    return o;
  },
  judge(cx, by, L, T, F, D, id) {
    let o = plant(L + 6, F - 26);
    o += R(cx - 6, T + 6, 104, 64, "#b98a5e", 'rx="3"') + R(cx - 3, T + 9, 98, 58, "#fffdf6");
    const bars = [[0, 22, "#4f8ef0"], [1, 34, "#52b688"], [2, 16, "#f5b82e"], [3, 40, "#e86a6a"]];
    bars.forEach(([i, h, c]) => { o += `<rect class="act a-bar" style="animation-delay:${i * .25}s" x="${cx + 4 + i * 11}" y="${T + 62 - h}" width="8" height="${h}" fill="${c}"/>`; });
    o += R(cx + 2, T + 62, 46, 2, "#6b5a8a");
    o += `<g transform="translate(${cx + 72} ${T + 30})"><circle r="15" fill="#4f8ef0"/><g class="act a-spin"><path d="M0 0 L0 -15 A15 15 0 0 1 14 5 Z" fill="#f5b82e"/><path d="M0 0 L14 5 A15 15 0 0 1 -6 14 Z" fill="#52b688"/></g></g>`;
    o += `<polyline points="${cx + 56},${T + 62} ${cx + 66},${T + 54} ${cx + 76},${T + 58} ${cx + 88},${T + 48}" fill="none" stroke="#e86a6a" stroke-width="2"/>`;
    o += laptop(cx + 22, D - 21, "#bfe0ff") + R(cx + 26, D - 15, 3, 6, "#4f8ef0") + R(cx + 31, D - 18, 3, 9, "#52b688") + R(cx + 36, D - 13, 3, 4, "#f5b82e");
    return o;
  },
  keeper(cx, by, L, T, F, D, id) {
    let o = plant(L + 6, F - 26);
    o += R(cx - 6, T + 6, 106, 64, "#b98a5e", 'rx="3"') + R(cx - 3, T + 9, 100, 58, "#fffdf6");
    const p = `M${cx + 12} ${T + 24} H${cx + 44} V${T + 50} H${cx + 80}`;
    o += `<path d="${p}" stroke="#8a93a6" stroke-width="2" fill="none"/><path d="M${cx + 44} ${T + 24} H${cx + 80}" stroke="#8a93a6" stroke-width="2"/>`;
    o += R(cx + 2, T + 17, 20, 14, "#52b688", 'rx="2"') + `<polygon points="${cx + 6},${T + 20} ${cx + 6},${T + 28} ${cx + 13},${T + 24}" fill="#fff"/>`;
    o += `<rect x="${cx + 36}" y="${T + 42}" width="16" height="16" fill="#f59e0b" transform="rotate(45 ${cx + 44} ${T + 50})"/>`;
    o += R(cx + 70, T + 17, 20, 14, "#4f8ef0", 'rx="2"') + R(cx + 70, T + 43, 20, 14, "#52b688", 'rx="2"');
    o += `<circle class="fly" r="4" fill="#e84a4a"><animateMotion dur="2.4s" repeatCount="indefinite" path="${p}"/></circle>`;
    o += laptop(cx + 22, D - 21, "#e0dcff");
    o += `<g transform="translate(${cx - 82} ${D - 12})"><g class="act a-spin"><circle r="9" fill="#8a93a6"/><circle r="4" fill="#eef2f7"/>${[0, 45, 90, 135].map(a => `<rect x="-2.5" y="-12" width="5" height="24" fill="#8a93a6" transform="rotate(${a})"/>`).join("")}<circle r="4" fill="#eef2f7"/></g></g>`;
    return o;
  },
  tailor(cx, by, L, T, F, D, id) {
    let o = frameLand(L + 8, T + 10, 46, 36);
    const sw = ["#e86a6a", "#f5b82e", "#52b688", "#4f8ef0", "#b07ad9", "#f08bb5"];
    sw.forEach((c, i) => { o += R(cx + 52 + (i % 3) * 13, T + 10 + Math.floor(i / 3) * 13, 11, 11, c, 'rx="2"'); });
    o += `<g transform="translate(${cx + 18} ${D - 52})">` + R(0, 0, 58, 44, "#4a4f63", 'rx="3"') + R(4, 4, 50, 36, "#ffffff");
    o += `<path class="act a-draw" d="M10 10 h30 M10 16 h22 M10 23 h34 M10 29 h26 M10 35 h18" stroke="#f06292" stroke-width="2.4" fill="none" stroke-linecap="round" pathLength="100"/>`;
    o += R(-6, 44, 70, 4, "#7a8095") + "</g>";
    o += R(cx - 92, D - 18, 12, 14, "#7cc8f0", 'rx="2"') + R(cx - 90, D - 28, 2, 12, "#e86a6a") + R(cx - 86, D - 30, 2, 14, "#f5b82e") + R(cx - 82, D - 26, 2, 10, "#52b688");
    return o;
  },
  writer(cx, by, L, T, F, D, id) {
    let o = bookshelf(L + 4, T + 18, 36, 80);
    o += R(cx + 44, T + 8, 44, 50, "#b98a5e", 'rx="2"') + R(cx + 47, T + 11, 38, 44, "#fffaf0") + `<path d="M${cx + 54} ${T + 48} q14 -24 26 -32 q-4 14 -22 30" fill="#f5b82e" stroke="#b98a5e"/>`;
    o += R(cx - 80, D - 10, 20, 8, "#fffaf0", 'stroke="#d8cbb5"') + R(cx - 78, D - 14, 20, 6, "#fffaf0", 'stroke="#d8cbb5"');
    o += `<g transform="translate(${cx + 12} ${D - 22})"><rect class="act a-paper" x="10" y="-26" width="26" height="26" fill="#ffffff" stroke="#d8cbb5"/>` + R(10, -20, 18, 2, "#b6a993") + R(10, -14, 22, 2, "#b6a993") + R(0, -2, 46, 6, "#3a3f52", 'rx="2"') + R(-2, 4, 50, 18, "#4a4f63", 'rx="3"');
    for (let i = 0; i < 8; i++) o += R(3 + i * 5.5, 9, 4, 3, "#e8e2d6") + R(5 + i * 5, 14, 4, 3, "#e8e2d6");
    return o + "</g>";
  },
  checker(cx, by, L, T, F, D, id) {
    let o = plant(L + 6, F - 26);
    const scr = (x, y, w, h, ok, n) => R(x, y, w, h, "#2b3045", 'rx="3"') + R(x + 3, y + 3, w - 6, h - 6, "#e9fff2", 'class="screen"') +
      (ok ? `<path class="act a-check" style="animation-delay:${n * .5}s" d="M${x + w / 2 - 7} ${y + h / 2} l5 5 l9 -10" stroke="#36c25a" stroke-width="3" fill="none" stroke-linecap="round"/>`
          : `<path class="act a-check" style="animation-delay:${n * .5}s" d="M${x + w / 2 - 6} ${y + h / 2 - 6} l12 12 M${x + w / 2 + 6} ${y + h / 2 - 6} l-12 12" stroke="#e84a4a" stroke-width="3" stroke-linecap="round"/>`);
    o += scr(cx + 4, T + 14, 44, 30, true, 0) + scr(cx + 54, T + 8, 46, 32, true, 1) + scr(cx + 34, D - 34, 44, 28, false, 2) + R(cx + 52, D - 6, 8, 6, "#4a4f63");
    o += `<g class="act a-sweep" transform-origin="center"><circle cx="${cx - 2}" cy="${D - 20}" r="8" fill="rgba(200,235,255,.6)" stroke="#6b5a8a" stroke-width="3"/><rect x="${cx - 14}" y="${D - 12}" width="4" height="12" fill="#8a5a36" transform="rotate(40 ${cx - 12} ${D - 6})"/></g>`;
    return o;
  },
};

/* ---------------- environment ---------------- */
function tree(x, y, s, blossom) {
  const g = blossom ? ["#e98bb6", "#f7a8c9", "#fcd0e2"] : ["#3f8f45", "#5fae4f", "#86cc66"];
  return `<g class="sway" style="animation-delay:${(x % 7) * .3}s">` + R(x - 5 * s, y, 10 * s, 26 * s, "#8a5a36") +
    C(x, y - 6 * s, 26 * s, g[0]) + C(x - 16 * s, y + 2 * s, 18 * s, g[0]) + C(x + 16 * s, y + 2 * s, 18 * s, g[0]) +
    C(x - 6 * s, y - 12 * s, 18 * s, g[1]) + C(x + 10 * s, y - 4 * s, 14 * s, g[1]) + C(x - 8 * s, y - 18 * s, 8 * s, g[2]) + C(x + 8 * s, y - 14 * s, 6 * s, g[2]) + "</g>";
}
function bush(x, y, k) {
  const fl = [["#b07ad9", "#d9b3ff"], ["#f08bb5", "#ffd1e3"], ["#ffffff", "#fff3b0"]][k % 3];
  let o = C(x, y, 14, "#4f9e4a") + C(x - 12, y + 4, 10, "#5fae4f") + C(x + 12, y + 4, 10, "#5fae4f");
  for (let i = 0; i < 7; i++) o += C(x - 14 + (i * 37 % 28), y - 6 + (i * 23 % 14), 3, fl[i % 2]);
  return o;
}
function lampPost(x, y) {
  return `<g><circle class="lampglow" cx="${x}" cy="${y - 52}" r="34" fill="url(#lampGlow)"/>` + R(x - 2, y - 48, 4, 48, "#3b335a") + R(x - 6, y - 2, 12, 4, "#3b335a") +
    R(x - 7, y - 62, 14, 14, "#ffe08a", 'rx="2" class="bulb"') + R(x - 9, y - 66, 18, 4, "#3b335a") + R(x - 9, y - 48, 18, 3, "#3b335a") + "</g>";
}
function bench(x, y) { return R(x, y, 40, 6, "#b98a5e", 'rx="2"') + R(x, y - 9, 40, 5, "#a9774e", 'rx="2"') + R(x + 3, y + 6, 4, 8, "#6b4226") + R(x + 33, y + 6, 4, 8, "#6b4226"); }

function scene() {
  let o = `<defs>
    <pattern id="grassPat" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#8fcf72"/><rect x="3" y="4" width="2" height="2" fill="#7cbf60"/><rect x="11" y="11" width="2" height="2" fill="#7cbf60"/><rect x="12" y="2" width="1" height="1" fill="#a9de8a"/></pattern>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
    <radialGradient id="roomGlow"><stop offset="0" stop-color="#fff2b8" stop-opacity=".95"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></radialGradient>
    <radialGradient id="errGlow"><stop offset="0" stop-color="#ff8a8a" stop-opacity=".8"/><stop offset="1" stop-color="#ff8a8a" stop-opacity="0"/></radialGradient>
    <radialGradient id="starGlow"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
  </defs>`;
  o += R(0, 0, VBW, VBH, "url(#grassPat)");
  // river + waterfall
  o += `<path d="M1130 0 h120 v250 h-120 z" fill="#8a9a8a"/><path d="M1140 0 h100 v240 h-100 z" fill="#9fb09a"/>`;
  o += `<rect x="1170" y="0" width="44" height="250" fill="#8fd3f5"/><g class="fall">${[0, 1, 2, 3].map(i => R(1176 + i * 10, -40, 4, 330, "#e6f7ff", 'opacity=".75" stroke-dasharray="18 22"')).join("")}</g>`;
  o += C(1192, 258, 46, "#7cc8f0") + C(1192, 258, 46, "none", 'stroke="#9aa79a" stroke-width="8"');
  const riv = "M700 915 C 780 860, 880 880, 980 866 S 1160 820, 1270 836";
  o += `<path d="${riv}" stroke="#9aa79a" stroke-width="86" fill="none" stroke-linecap="round"/><path d="${riv}" stroke="#6fc3ee" stroke-width="70" fill="none"/><path class="flow" d="${riv}" stroke="#d8f2ff" stroke-width="5" fill="none" stroke-dasharray="14 40" opacity=".8"/>`;
  o += `<path d="M1192 300 C 1200 500, 1240 700, 1250 836" stroke="#6fc3ee" stroke-width="26" fill="none"/><path class="flow" d="M1192 300 C 1200 500, 1240 700, 1250 836" stroke="#d8f2ff" stroke-width="3" fill="none" stroke-dasharray="10 30"/>`;
  for (let i = 0; i < 9; i++) o += C(760 + i * 58, 838 - (i % 3) * 6 + (i > 5 ? -18 : 0), 9 + (i % 3) * 3, "#b8b3c4");
  // paths
  let P = "";
  Object.entries(AG).forEach(([id, a]) => { if (a.walker) return; const mx = (PLAZA[0] + a.cx) / 2, my = (PLAZA[1] + a.by) / 2 + 24; P += `M${PLAZA[0]} ${PLAZA[1]} Q${mx} ${my} ${a.cx} ${a.by + 8} `; });
  P += `M600 560 Q500 700 430 905 M690 560 Q790 700 900 850 M560 300 Q420 140 340 90 `;
  o += `<path d="${P}" stroke="#d6c3aa" stroke-width="54" fill="none" stroke-linecap="round"/><path d="${P}" stroke="#efe3d3" stroke-width="44" fill="none" stroke-linecap="round"/><path d="${P}" stroke="#e1d1bc" stroke-width="40" fill="none" stroke-dasharray="7 13" stroke-linecap="round"/>`;
  // plaza + fountain
  o += C(PLAZA[0], PLAZA[1], 122, "#efe3d3", 'stroke="#d6c3aa" stroke-width="8"') + C(PLAZA[0], PLAZA[1], 104, "none", 'stroke="#e1d1bc" stroke-width="10" stroke-dasharray="10 8"');
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; o += C(PLAZA[0] + Math.cos(a) * 84, PLAZA[1] + 8 + Math.sin(a) * 50, 7, i % 3 ? "#5fae4f" : "#4f9e4a") + C(PLAZA[0] + Math.cos(a) * 84, PLAZA[1] + 4 + Math.sin(a) * 50, 2.5, ["#d9b3ff", "#ffd1e3", "#fff"][i % 3]); }
  o += `<g id="fountain"><ellipse cx="630" cy="500" rx="70" ry="28" fill="#b8a991"/><ellipse cx="630" cy="496" rx="62" ry="22" fill="#d9ccb6"/><ellipse cx="630" cy="496" rx="54" ry="17" fill="#6fc3ee"/>
    <ellipse class="ripple" cx="630" cy="496" rx="40" ry="12" fill="none" stroke="#e6f7ff" stroke-width="2"/><ellipse class="ripple r2" cx="630" cy="496" rx="40" ry="12" fill="none" stroke="#e6f7ff" stroke-width="2"/>
    <rect x="622" y="462" width="16" height="32" fill="#cbbca8"/><ellipse cx="630" cy="462" rx="28" ry="10" fill="#d9ccb6"/><ellipse cx="630" cy="460" rx="22" ry="7" fill="#8fd3f5"/>
    <path class="spout" d="M630 452 q-16 -14 -26 8 M630 452 q16 -14 26 8" stroke="#bfeaff" stroke-width="3" fill="none"/>
    <circle cx="630" cy="410" r="46" fill="url(#starGlow)"/><g id="star"><polygon points="630,378 639,400 662,402 644,416 650,438 630,426 610,438 616,416 598,402 621,400" fill="#ffd23f" stroke="#e8a317" stroke-width="3" stroke-linejoin="round"/></g>
    ${[[590, 392], [672, 386], [600, 440], [664, 434]].map(([x, y], i) => `<path class="twinkle" style="animation-delay:${i * .4}s" d="M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z" fill="#fff6c2"/>`).join("")}</g>`;
  // bridge
  o += `<g><path d="M832 900 Q880 846 936 900" fill="none" stroke="#8a5a36" stroke-width="12"/><path d="M826 878 Q882 820 942 878" fill="none" stroke="#b98a5e" stroke-width="20"/>`;
  for (let i = 0; i <= 6; i++) { const t = i / 6, x = 826 + t * 116, y = 878 - Math.sin(t * Math.PI) * 44; o += R(x - 2, y - 24, 5, 22, "#8a5a36"); }
  o += `<path d="M826 856 Q882 798 942 856" fill="none" stroke="#a9774e" stroke-width="5"/></g>`;
  o += lampPost(818, 872) + lampPost(950, 862);
  // fence, signpost
  o += `<g>${[0, 1, 2, 3, 4].map(i => R(70 + i * 34, 862, 6, 30, "#a9774e")).join("")}${R(66, 868, 150, 6, "#b98a5e")}${R(66, 882, 150, 6, "#b98a5e")}</g>`;
  o += `<g>${R(362, 812, 6, 70, "#8a5a36")}<polygon points="330,818 392,818 402,828 392,838 330,838" fill="#c9965f" stroke="#8a5a36" stroke-width="2"/><polygon points="398,844 340,844 330,854 340,864 398,864" fill="#c9965f" stroke="#8a5a36" stroke-width="2"/></g>`;
  // trees & bushes around the edges
  [[60, 70, 1.1, 0], [175, 40, 1, 1], [450, 50, 1.1, 1], [790, 40, 1, 0], [1080, 50, .9, 1], [40, 300, 1.1, 1], [70, 470, .9, 0], [36, 640, 1.1, 1], [1220, 340, .9, 0],
   [1100, 640, .7, 1], [445, 255, .7, 0], [805, 255, .7, 1], [440, 720, .75, 1], [815, 730, .7, 0], [1230, 560, .8, 1], [120, 900, 1, 0]].forEach(([x, y, s, b]) => o += tree(x, y, s, b));
  [[420, 470], [840, 470], [470, 330], [790, 330], [520, 600], [740, 600], [130, 610], [1150, 470], [400, 600], [860, 600], [300, 860], [540, 880], [720, 890]].forEach(([x, y], i) => o += bush(x, y, i));
  o += bench(486, 400) + bench(734, 400) + bench(470, 572) + bench(752, 572);
  o += lampPost(470, 360) + lampPost(790, 360) + lampPost(466, 610) + lampPost(796, 610) + lampPost(560, 320) + lampPost(700, 320);
  return o;
}

/* ---------------- one house ---------------- */
function house(id) {
  const a = AG[id], cx = a.cx, by = a.by, L = cx - HW / 2 + 18, Rr = cx + HW / 2 - 18, T = by - 118, F = by - 16, D = by - 48;
  let o = `<g class="house st-ready" id="h-${id}" data-id="${id}" tabindex="0" role="button">`;
  o += `<ellipse cx="${cx}" cy="${by + 16}" rx="${HW / 2 + 14}" ry="16" fill="rgba(40,60,30,.22)"/>`;
  o += R(cx - HW / 2 - 6, by, HW + 12, 16, "#cdbfae", 'rx="3"') + R(cx - HW / 2 - 6, by, HW + 12, 4, "#e3d6c4");
  // side walls with windows
  o += R(cx - HW / 2, by - 128, 22, 128, "#f1e1c8") + R(Rr - 4, by - 128, 22, 128, "#f1e1c8");
  o += `<path class="win" d="M${cx - HW / 2 + 4} ${by - 60} v-22 a7 7 0 0 1 14 0 v22 z" fill="#ffe9a6" stroke="#b98a5e" stroke-width="2"/><path class="win" d="M${Rr} ${by - 60} v-22 a7 7 0 0 1 14 0 v22 z" fill="#ffe9a6" stroke="#b98a5e" stroke-width="2"/>`;
  // interior
  o += R(L, T, Rr - L, F - T + 2, a.wall) + R(L, T, Rr - L, 10, "rgba(0,0,0,.06)");
  o += `<ellipse class="glow" cx="${cx}" cy="${T + 50}" rx="120" ry="70" fill="url(#roomGlow)"/><ellipse class="eglow" cx="${cx}" cy="${T + 50}" rx="120" ry="70" fill="url(#errGlow)"/>`;
  o += FURN[id](cx, by, L, T, F, D, id);
  o += R(L, F, Rr - L, 16, "#c99a6a") + [0, 1, 2, 3, 4, 5].map(i => R(L + i * 36, F, 1.5, 16, "#a9774e")).join("");
  // character + desk
  const sx = cx - 28 + a.charDx, sy = D - 44;
  o += `<g class="chr" data-id="${id}">${sprite(a.spr, sx, sy, 4)}</g>`;
  o += R(cx - 64 + a.charDx * .4, D, 128, 9, "#b98a5e", 'rx="2"') + R(cx - 64 + a.charDx * .4, D + 9, 128, 3, "#8a5a36") + R(cx - 58 + a.charDx * .4, D + 12, 5, F - D - 12, "#8a5a36") + R(cx + 54 + a.charDx * .4, D + 12, 5, F - D - 12, "#8a5a36");
  o += `<g class="hands">${R(sx + 10, D - 5, 9, 6, SPR[a.spr].hand, 'rx="2"')}${R(sx + 37, D - 5, 9, 6, SPR[a.spr].hand, 'rx="2"')}</g>`;
  // posts, beam, hanging lamp
  o += R(L - 8, T - 6, 10, F - T + 22, "#a9774e") + R(Rr - 2, T - 6, 10, F - T + 22, "#a9774e") + R(L - 8, T - 8, Rr - L + 18, 9, "#b98a5e");
  o += R(cx - 1, T + 1, 2, 12, "#3b335a") + `<path d="M${cx - 10} ${T + 20} h20 l-4 -8 h-12 z" fill="#3b335a"/>` + C(cx, T + 22, 4, "#ffe08a", 'class="bulb"');
  // roof
  const rl = cx - HW / 2 - 26, rr = cx + HW / 2 + 26, rt = by - 196, rb = by - 120;
  o += `<polygon points="${rl},${rb} ${rr},${rb} ${rr - 52},${rt} ${rl + 52},${rt}" fill="${a.roof}"/>`;
  for (let i = 1; i < 6; i++) { const y = rb - i * 13, k = (rb - y) / (rb - rt) * 52; o += R(rl + k, y, rr - rl - 2 * k, 2.5, a.roofD, 'opacity=".55"'); }
  o += R(rl - 4, rb - 6, rr - rl + 8, 10, a.roofD, 'rx="3"') + R(rl + 50, rt - 5, rr - rl - 100, 8, a.roofD, 'rx="3"');
  o += R(rr - 92, rt - 24, 18, 26, "#cbbca8") + R(rr - 95, rt - 28, 24, 7, "#a8957f");
  o += `<g class="smoke">${[0, 1, 2].map(i => C(rr - 83, rt - 32, 7 + i, "#efeaf3", `style="animation-delay:${i * .8}s"`)).join("")}</g>`;
  // sign
  const sw = a.room.length * 11.5 + 30;
  o += R(cx - sw / 2, rb - 40, sw, 30, "#f7e4c4", 'rx="6" stroke="#9a6b42" stroke-width="3"') + `<text x="${cx}" y="${rb - 19}" text-anchor="middle" class="signtxt">${a.room}</text>`;
  // plaque on the platform (live count)
  o += `<g class="plaque">${R(cx - 74, by + 1, 148, 15, "#fff8ec", 'rx="4" stroke="#c9b8a6"')}<text id="pq-${id}" x="${cx}" y="${by + 12}" text-anchor="middle" class="pqtxt"></text></g>`;
  // status effects
  o += `<g class="think" transform="translate(${sx + 50} ${sy - 18})">${C(-6, 18, 3, "#fff", 'stroke="#d9cde6"')}${C(0, 9, 4.5, "#fff", 'stroke="#d9cde6"')}<rect x="2" y="-18" width="34" height="22" rx="10" fill="#fff" stroke="#d9cde6" stroke-width="2"/><text x="19" y="-2" text-anchor="middle" font-size="14">⏳</text></g>`;
  o += `<g class="spark">${[[sx - 8, sy + 2], [sx + 60, sy - 4], [sx + 28, sy - 14]].map(([x, y], i) => `<path class="twinkle" style="animation-delay:${i * .5}s" d="M${x} ${y - 6} L${x + 2} ${y - 2} L${x + 6} ${y} L${x + 2} ${y + 2} L${x} ${y + 6} L${x - 2} ${y + 2} L${x - 6} ${y} L${x - 2} ${y - 2} Z" fill="#ffd23f"/>`).join("")}</g>`;
  o += `<g class="bang"><circle cx="${sx + 58}" cy="${sy - 6}" r="12" fill="#e84a4a"/><text x="${sx + 58}" y="${sy - 1}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">!</text></g>`;
  o += `<g class="zz"><text x="${sx + 50}" y="${sy}" font-size="14" font-weight="800" fill="#7d7596">z</text><text x="${sx + 58}" y="${sy - 10}" font-size="11" font-weight="800" fill="#7d7596">z</text></g>`;
  o += `<g class="pill" id="pill-${id}" transform="translate(${cx} ${rt - 10})"></g>`;
  return o + "</g>";
}
function coach() {
  const a = AG.coach, x = a.x, y = a.y;
  return `<g class="house walker st-off" id="h-coach" data-id="coach" tabindex="0" role="button">
    <ellipse cx="${x + 24}" cy="${y + 38}" rx="34" ry="8" fill="rgba(40,60,30,.22)"/>
    ${R(x + 52, y - 6, 54, 40, "#3b4a3a", 'rx="3" stroke="#8a5a36" stroke-width="4"')}<text x="${x + 79}" y="${y + 10}" text-anchor="middle" class="chalk">COACH</text><text x="${x + 79}" y="${y + 25}" text-anchor="middle" class="chalk sm">FRI 5PM</text>${R(x + 60, y + 34, 4, 10, "#8a5a36")}${R(x + 94, y + 34, 4, 10, "#8a5a36")}
    <g class="chr" data-id="coach">${sprite("turtle", x, y, 4)}</g>
    <g class="zz"><text x="${x + 44}" y="${y - 2}" font-size="14" font-weight="800" fill="#7d7596">z</text><text x="${x + 52}" y="${y - 12}" font-size="11" font-weight="800" fill="#7d7596">z</text></g>
    <g class="think" transform="translate(${x + 40} ${y - 30})"><rect x="0" y="0" width="34" height="22" rx="10" fill="#fff" stroke="#d9cde6" stroke-width="2"/><text x="17" y="16" text-anchor="middle" font-size="14">⏳</text></g>
    <g class="bang"><circle cx="${x + 50}" cy="${y - 10}" r="11" fill="#e84a4a"/><text x="${x + 50}" y="${y - 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">!</text></g>
    <g class="spark"></g>
    <g class="pill" id="pill-coach" transform="translate(${x + 24} ${y - 50})"></g></g>`;
}
function butterflies() {
  const loops = ["M560 420 C 520 360, 700 340, 720 420 S 600 520, 560 420", "M300 640 C 380 600, 420 680, 360 720 S 260 700, 300 640", "M920 640 C 980 600, 1060 640, 1000 700 S 880 690, 920 640"];
  const cols = ["#f08bb5", "#ffd23f", "#7cc8f0"];
  return loops.map((p, i) => `<g><g><g class="wing">${C(-3, 0, 4, cols[i])}${C(3, 0, 4, cols[i])}</g>${R(-0.8, -3, 1.6, 6, "#3b335a")}<animateMotion dur="${9 + i * 3}s" repeatCount="indefinite" path="${p}" rotate="auto"/></g></g>`).join("");
}

/* ---------------- build ---------------- */
const Village = {};
Village.AG = AG; Village.SPR = SPR; Village.sprite = sprite;
Village.build = function (svg) {
  let o = scene();
  ["scout", "lead", "hunter", "judge", "keeper"].forEach(id => o += house(id));
  o += coach();
  ["tailor", "writer", "checker"].forEach(id => o += house(id));
  o += butterflies();
  o += `<g id="fx"></g><g id="bubbles"></g>`;
  o += `<rect id="nightveil" x="0" y="0" width="${VBW}" height="${VBH}" fill="#1c1446" pointer-events="none"/>`;
  svg.innerHTML = o;
};
const PILLCOL = { working: "#36c25a", ready: "#36c25a", waiting: "#f5b82e", done: "#4f8ef0", error: "#e84a4a", off: "#a39cb3" };
Village.setPill = function (id, label, status) {
  const g = document.getElementById("pill-" + id); if (!g) return;
  const w = label.length * 8.4 + 38;
  g.innerHTML = `<rect x="${-w / 2}" y="-14" width="${w}" height="28" rx="9" fill="#fff" stroke="#e3dcef" stroke-width="2"/><rect x="${-w / 2}" y="12" width="${w}" height="3" rx="1.5" fill="rgba(43,37,80,.12)"/>` +
    `<circle class="pdot" cx="${-w / 2 + 16}" cy="0" r="6.5" fill="${PILLCOL[status] || "#a39cb3"}"/><text x="${-w / 2 + 28}" y="5.5" class="pilltxt">${label}</text>`;
};
Village.anchor = function (id) { const a = AG[id]; if (!a) return PLAZA; return a.walker ? [a.x + 24, a.y + 10] : [a.cx, a.by - 30]; };
Village.top = function (id) { const a = AG[id]; return a.walker ? [a.x + 24, a.y - 70] : [a.cx, a.by - 250]; };
Village.PLAZA = PLAZA; Village.W = VBW; Village.H = VBH;
window.Village = Village;
})();
