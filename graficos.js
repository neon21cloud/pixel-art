"use strict";
// El Puerto · catálogo de TODOS los gráficos de la interfaz, en píxeles (16-dic-2026).
// Lo usan el editor de pixel art (web/editor.html, biblioteca y paleta) y el script que guarda los PNG
// en el proyecto (19_Interfaces_Control/graficos/generar_graficos.js). No lo usa la interfaz: no la cambia.
// Necesita antes pixel.js (ICONOS, PAL, LETRAS, pixTexto) y pulpo.js (PULPO, PULPO_COL, pulpoEscena...).
// Las tarjetas y botones son la versión pixel de las cajas CSS: 1 píxel del dibujo = el grosor del borde
// (4 px de pantalla en los bloques, 2 px en los botones); el texto normal (no pixel) no se dibuja.
const GRAFICOS = (() => {
  const TINTA = "#1b1440", BLANCO = "#fffdf5";

  // ================================================================ rejilla RGBA y pintar
  const nueva = (w, h) => ({ w, h, d: new Uint8ClampedArray(w * h * 4) });
  const CACHE = {};
  function col(c) {                       // -> [r, g, b, a] con a de 0 a 1
    if (Array.isArray(c)) return c;
    if (CACHE[c]) return CACHE[c];
    let s = String(c).trim().toLowerCase(), m, r;
    if (s === "white") s = "#ffffff"; if (s === "black") s = "#000000"; if (s === "transparent") s = "#0000";
    if (s[0] === "#") { let h = s.slice(1); if (h.length <= 4) h = [...h].map(x => x + x).join("");
      r = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1]; }
    else if ((m = s.match(/rgba?\(([^)]*)\)/))) { const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); r = [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    else throw new Error("color desconocido: " + c);
    return (CACHE[c] = r);
  }
  // pinta un píxel encima de lo que haya (mezcla con transparencia, como el navegador)
  function pon(R, x, y, c, alfa = 1) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= R.w || y >= R.h) return;
    const [r, g, b, a0] = col(c), a = a0 * alfa; if (a <= 0) return;
    const d = R.d, i = (y * R.w + x) * 4, da = d[i + 3] / 255, oa = a + da * (1 - a);
    d[i] = (r * a + d[i] * da * (1 - a)) / oa; d[i + 1] = (g * a + d[i + 1] * da * (1 - a)) / oa;
    d[i + 2] = (b * a + d[i + 2] * da * (1 - a)) / oa; d[i + 3] = oa * 255;
  }
  function rect(R, x, y, w, h, c, alfa = 1) {
    const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.floor(x + w), y1 = Math.floor(y + h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pon(R, i, j, c, alfa);
  }
  function pegar(R, S, x = 0, y = 0, alfa = 1) {
    for (let j = 0; j < S.h; j++) for (let i = 0; i < S.w; i++) {
      const k = (j * S.w + i) * 4; if (S.d[k + 3]) pon(R, x + i, y + j, [S.d[k], S.d[k + 1], S.d[k + 2], S.d[k + 3] / 255], alfa); }
    return R;
  }
  const marco = (R, x, y, w, h, g, c) => { rect(R, x, y, w, g, c); rect(R, x, y + h - g, w, g, c); rect(R, x, y + g, g, h - 2 * g, c); rect(R, x + w - g, y + g, g, h - 2 * g, c); };
  // filas de letras (como ICONOS): cada letra, un color de la paleta
  function deFilas(filas, paleta, cambios = {}) {
    const w = Math.max(...filas.map(f => f.length)), R = nueva(w, filas.length);
    filas.forEach((f, y) => [...f].forEach((ch, x) => { if (ch !== "." && ch !== " ") pon(R, x, y, cambios[ch] || paleta[ch] || "#ff00ff"); }));
    return R;
  }
  // SVG hecho de <rect> (pixTexto, iconos de app.html, pulpo) -> rejilla; «escala» multiplica las coordenadas
  function deSVG(svg, escala = 1) {
    const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), R = nueva(Math.ceil(+vb[1] * escala), Math.ceil(+vb[2] * escala));
    for (const m of svg.matchAll(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)" fill="([^"]+)"\/>/g))
      rect(R, +m[1] * escala, +m[2] * escala, +m[3] * escala, +m[4] * escala, m[5]);
    return R;
  }
  // rejilla -> lista de colores «#rrggbb» / «#rrggbbaa» (null = vacío), como la guarda el editor
  const hex2 = v => Math.round(v).toString(16).padStart(2, "0");
  function aLista(R) {
    const out = new Array(R.w * R.h);
    for (let i = 0; i < out.length; i++) { const a = R.d[i * 4 + 3];
      out[i] = a ? "#" + hex2(R.d[i * 4]) + hex2(R.d[i * 4 + 1]) + hex2(R.d[i * 4 + 2]) + (a < 255 ? hex2(a) : "") : null; }
    return out;
  }
  // reduce una imagen grande a un tamaño menor haciendo la media (iconos «suaves», como la estrella)
  function reducir(S, w, h) {
    const R = nueva(w, h), fx = S.w / w, fy = S.h / h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let j = Math.floor(y * fy); j < Math.floor((y + 1) * fy); j++) for (let i = Math.floor(x * fx); i < Math.floor((x + 1) * fx); i++) {
        const k = (j * S.w + i) * 4, al = S.d[k + 3] / 255; r += S.d[k] * al; g += S.d[k + 1] * al; b += S.d[k + 2] * al; a += al; n++; }
      if (a) { const k = (y * w + x) * 4; R.d[k] = r / a; R.d[k + 1] = g / a; R.d[k + 2] = b / a; R.d[k + 3] = a / n * 255; }
    }
    return R;
  }

  // ================================================================ piezas de la interfaz
  // caja «pix»: borde de tinta con las esquinas en escalón, luz arriba-izquierda, sombra abajo-derecha
  // w×h = el interior; p = grosor del borde; sombra = píxeles de la sombra que cae debajo
  function caja(w, h, { c = "#ffffff", p = 1, sombra = 0, alfaSombra = .55, relieve = true, alfa = 1, borde = TINTA } = {}) {
    const L = nueva(w + 2 * p, h + 2 * p + sombra);
    const forma = (dy, color) => { rect(L, p, dy, w, p, color); rect(L, p, dy + p + h, w, p, color);
      rect(L, 0, dy + p, p, h, color); rect(L, p + w, dy + p, p, h, color); rect(L, p, dy + p, w, h, color); };
    if (sombra) forma(sombra, [4, 2, 24, alfaSombra]);
    rect(L, p, p, w, h, c);
    if (relieve) {
      rect(L, p, p, w, p, "rgba(255,255,255,.55)"); rect(L, p, 2 * p, p, h - p, "rgba(255,255,255,.55)");
      rect(L, w, p, p, h, "rgba(0,0,0,.16)"); rect(L, p, h, w - p, p, "rgba(0,0,0,.16)");
    }
    rect(L, p, 0, w, p, borde); rect(L, p, p + h, w, p, borde); rect(L, 0, p, p, h, borde); rect(L, p + w, p, p, h, borde);
    return alfa === 1 ? L : pegar(nueva(L.w, L.h), L, 0, 0, alfa);
  }
  // mezcla de dos colores (como color-mix de CSS): t = parte de «a»
  function mezcla(a, b, t) { const A = col(a), B = col(b); return "#" + [0, 1, 2].map(i => hex2(A[i] * t + B[i] * (1 - t))).join(""); }
  const icono16 = (n, cambios = {}) => (IMG[n] || deFilas(ICONOS[n], PAL, cambios));
  const titulo1 = (t, c = TINTA) => deSVG(pixTexto(t, c, "#0000"));
  const titulo2 = (t, c = TINTA, s = "rgba(255,255,255,.6)") => deSVG(pixTexto(t, c, s), 2);
  const letraX = c => deFilas(LETRAS.X.match(/.{5}/g).map(f => f.replace(/1/g, "k").replace(/0/g, ".")), { k: c });
  function enCentro(R, S, x, y, w, h) { return pegar(R, S, x + Math.floor((w - S.w) / 2), y + Math.floor((h - S.h) / 2)); }

  // iconos dibujados en app.html (copiados de allí tal cual)
  const svgFilas = (filas, color) => `<svg viewBox="0 0 16 16">${filas.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${color}"/>`).join("")}</svg>`;
  const APP = {
    triangulo: () => deSVG(`<svg viewBox="0 0 16 16">${Array.from({ length: 12 }, (_, r) => { const d = Math.abs(r - 5.5) - .5, x = 4 + Math.round(d * 1.4);
      return `<rect x="${x}" y="${2 + r}" width="${12 - x}" height="1" fill="#1b1440"/>`; }).join("")}</svg>`),
    flechas: () => deSVG(svgFilas([[7,1,2],[6,2,4],[5,3,6],[4,4,8],[7,5,2],[7,6,2],[7,7,2],[7,8,2],[7,9,2],[7,10,2],[4,11,8],[5,12,6],[6,13,4],[7,14,2]], "#1b1440")),
    destello: on => { const R = deSVG(svgFilas([[7,1,2],[7,2,2],[7,3,2],[6,4,4],[6,5,4],[1,7,14],[1,8,14],[3,6,10],[3,9,10],[6,10,4],[6,11,4],[7,12,2],[7,13,2],[7,14,2]], on ? "#ffd34d" : "#9aa3b8"));
      rect(R, 7, 7, 2, 2, on ? "#fffdf5" : "#d7dbe8"); return R; },
    ojo: () => { const R = deSVG(svgFilas([[5,4,6],[3,5,2],[11,5,2],[2,6,1],[13,6,1],[1,7,1],[14,7,1],[1,8,1],[14,8,1],[2,9,1],[13,9,1],[3,10,2],[11,10,2],[5,11,6],[7,6,2],[6,7,4],[6,8,4],[7,9,2]], "#1b1440"));
      rect(R, 7, 7, 1, 1, "#ffffff"); return R; },
  };

  // iconos de las herramientas del editor (mismo estilo: 16x16, letras de PAL)
  const ICONOS_EDITOR = {
    goma:    ["................","................",".........kkk....","........krrrk...",".......krrrrrk..","......krrrrrrk..",
              ".....kwkrrrrk...","....kwwwkrrk....","...kwwwwwkk.....","..kwwwwwk.......","..kwwwwk........","...kwwk.........",
              "....kk..........","....kkkkkkkkk...","................","................"],
    cubo:    ["................",".....kkkk.......","....k....k......","...kkkkkkkk.....","..kxxxxxxxxk....","..kxwxxxxxxkcc..",
              "..kxwxxxxxxkccc.","..kxxxxxxxxk.cc.","..kxxxxxxxxk.cc.","...kxxxxxxk..cc.","...kxxxxxxk..c..","....kkkkkk......",
              "................","...........cc...","..........cccc..","...........cc..."],
    gotero:  ["................","...........kkk..","..........kgggk.",".........kgggggk","........kkgggggk",".......kxkkgggk.",
              "......kxwxkkkk..",".....kxwxk......","....kxwxk.......","...kcwxk........","..kccck.........","..kcck..........",
              ".kkkk...........",".kc.............",".k..............","................"],
    linea:   ["................",".............kk.","............kbbk","...........kbbk.","..........kbbk..",".........kbbk...",
              "........kbbk....",".......kbbk.....","......kbbk......",".....kbbk.......","....kbbk........","...kbbk.........",
              "..kbbk..........",".kbbk...........","kbbk............",".kk............."],
    cuadro:  ["................","................",".kkkkkkkkkkkkkk.",".kvvvvvvvvvvvvk.",".kvkkkkkkkkkkvk.",".kvk........kvk.",
              ".kvk........kvk.",".kvk........kvk.",".kvk........kvk.",".kvk........kvk.",".kvk........kvk.",".kvkkkkkkkkkkvk.",
              ".kvvvvvvvvvvvvk.",".kkkkkkkkkkkkkk.","................","................"],
    circulo: Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
               const d = Math.hypot(x + .5 - 8, y + .5 - 8); return d <= 7.3 && d > 6.1 ? "k" : d <= 6.1 && d > 4.6 ? "o" : d <= 4.6 && d > 3.5 ? "k" : "."; }).join("")),
  };
  for (const n in ICONOS_EDITOR) if (ICONOS_EDITOR[n].some(f => f.length !== 16) || ICONOS_EDITOR[n].length !== 16) throw new Error("icono del editor mal: " + n);

  // ================================================================ cielo (copia de pixel.js, pero en rejilla y con semilla fija)
  function azar(semilla) { return () => { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const PARADAS = [[0, "#2a5a8a"], [.35, "#1a2a6a"], [.75, "#0e1240"], [1, "#080a26"]];
  function degradado(W, H) {   // createRadialGradient(W*.7, H*.25, 10, W*.5, H*.5, max(W,H)) de pixel.js
    const R = nueva(W, H), x0 = W * .7, y0 = H * .25, r0 = 10, dx = W * .5 - x0, dy = H * .5 - y0, dr = Math.max(W, H) - r0;
    const a = dx * dx + dy * dy - dr * dr;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = x + .5 - x0, py = y + .5 - y0, b = px * dx + py * dy + r0 * dr, c = px * px + py * py - r0 * r0, s = Math.sqrt(Math.max(0, b * b - a * c));
      let t = Math.max(...[(b + s) / a, (b - s) / a].filter(v => r0 + v * dr >= 0)); t = Math.max(0, Math.min(1, t));
      let i = 1; while (i < PARADAS.length - 1 && PARADAS[i][0] < t) i++;
      const [ta, ca] = PARADAS[i - 1], [tb, cb] = PARADAS[i], f = (t - ta) / (tb - ta);
      pon(R, x, y, mezcla(cb, ca, f));
    }
    return R;
  }
  function nebulosa(R, t) {
    const W = R.w, H = R.h;
    for (let i = 0; i < 3; i++) { const c = ["rgba(123,227,107,.07)", "rgba(95,211,255,.08)", "rgba(255,255,255,.04)"][i];
      for (let x = 0; x < W; x += 2) { const y = H * (.62 + .08 * i) + Math.sin(x / 37 + i + t / 9000) * 18; rect(R, x, y | 0, 2, 26 - i * 6, c); } }
    return R;
  }
  const COL_ESTRELLAS = ["#ffffff", "#bff3ff", "#d9ffd0", "#fff6c4"];
  function estrellas(R, t, rnd) {
    const W = R.w, H = R.h;
    for (let n = Math.round(W * H / 260); n > 0; n--) {
      const s = { x: rnd() * W | 0, y: rnd() * H | 0, f: rnd() * 6.28, v: .5 + rnd() * 2, c: COL_ESTRELLAS[rnd() * 4 | 0], g: rnd() < .12 };
      const b = .5 + .5 * Math.sin(s.f + t / 1000 * s.v), al = .35 + .65 * b;
      pon(R, s.x, s.y, s.c, al);
      if (s.g && b > .7) { rect(R, s.x - 1, s.y, 3, 1, s.c, al); rect(R, s.x, s.y - 1, 1, 3, s.c, al); }
    }
    return R;
  }
  function luna(r) {             // hacerLuna(r) de pixel.js: luna creciente y su halo, en dos rejillas
    const m = r + 10, n = 2 * m + 1, C = nueva(n, n), Hl = nueva(n, n);
    const enA = (x, y) => x * x + y * y <= (r + .5) * (r + .5), bx = r * .5, by = -r * .42, br = r * .8;
    const enB = (x, y) => (x - bx) * (x - bx) + (y - by) * (y - by) <= br * br, dentro = (x, y) => enA(x, y) && !enB(x, y);
    const pts = []; for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) if (dentro(x, y)) pts.push([x, y]);
    for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) {
      if (dentro(x, y)) {
        const borde = !dentro(x + 1, y) || !dentro(x - 1, y) || !dentro(x, y + 1) || !dentro(x, y - 1), interior = enB(x - 1, y + 1) || enB(x - 2, y + 2);
        let c = borde ? "#cfd9f2" : interior ? "#e6ecf8" : "#fffef6"; if (!borde && (x * 7 + y * 13) % 23 === 0) c = "#eef1fa";
        pon(C, x + m, y + m, c); continue; }
      let d = 99; for (const [px, py] of pts) { const e = Math.hypot(px - x, py - y); if (e < d) d = e; }
      if (d <= 9) pon(Hl, x + m, y + m, `rgba(235,244,255,${d <= 2 ? .55 : d <= 4.5 ? .32 : d <= 7 ? .16 : .07})`);
    }
    return { c: C, h: Hl, m };
  }
  function fugaz() { const R = nueva(28, 14); for (let i = 0; i < 14; i++) rect(R, 26 - i * 2, 13 - i, 2, 1, i < 2 ? "#ffffff" : "#bff3ff", 1 - i / 14); return R; }
  // el cielo entero tal como lo pinta pixel.js (1 píxel = 3 px de pantalla). t = el instante (3500 = el cielo quieto)
  function cielo(W = 427, H = 240, t = 3500, semilla = 7) {
    const R = nebulosa(degradado(W, H), t); estrellas(R, t, azar(semilla));
    const L = luna(Math.max(16, W / 15 | 0)), lx = W * .86 | 0, ly = H * .07 | 0;
    pegar(R, L.h, lx - L.m, ly - L.m, .1 + .9 * (.5 + .5 * Math.sin(t / 700))); pegar(R, L.c, lx - L.m, ly - L.m);
    return R;
  }

  // ================================================================ pulpo
  function pulpoRejilla(filas) { return deSVG(`<svg viewBox="0 0 16 16">${(() => { const w = filas[0].length, ox = Math.floor((16 - w) / 2), oy = 15 - filas.length; let r = "";
    filas.forEach((f, y) => [...f].forEach((ch, x) => { if (ch !== ".") r += `<rect x="${ox + x}" y="${oy + y}" width="1" height="1" fill="${PULPO_COL[ch]}"/>`; })); return r; })()}</svg>`); }
  function pulpoMira(base, dx, dy) {      // como pulpoMirada de pulpo.js: los ojos se mueven un píxel
    const { f: [y0, y1], c: cols } = PULPO_OJOS[base], g = PULPO[base].map(f => f.split(""));
    for (let y = y0; y <= y1; y++) for (const x of cols) g[y][x] = "R";
    for (let y = y0; y <= y1; y++) for (const x of cols) g[y + dy][x + dx] = "k";
    return g.map(f => f.join(""));
  }

  // ================================================================ colores
  const norm = c => { const [r, g, b, a] = col(c); return "#" + hex2(r) + hex2(g) + hex2(b) + (a < 1 ? hex2(a * 255) : ""); };
  function varsCSS(app) {                 // las variables de color de :root en app.html
    const v = {}, raiz = (app.match(/:root\s*\{([^}]*)\}/) || ["", ""])[1];
    for (const m of raiz.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))/g)) v[m[1]] = m[2];
    return v;
  }
  const NOMBRE_BLOQUE = { luz: "Luz", sonido: "Sonido", escenas: "Efectos", camara: "Cámara", guirnalda: "Guirnalda", rele: "Impresora", mandos: "Mandos", programas: "Programas" };
  // fuentes = { "app.html": texto, "pixel.js": texto, ... }: de ahí salen TODOS los colores escritos en la página
  function colores(fuentes) {
    const v = varsCSS(fuentes["app.html"] || "");
    const grupos = [
      ["Tinta, blancos y sombras", [[TINTA, "tinta: el contorno de todo"], [BLANCO, "blanco (--blanco)"], ["#ffffff", "blanco puro"], ["#0b1033", "fondo de la página"],
        ["rgba(4,2,24,.55)", "sombra de bloques y ventanas"], ["rgba(6,4,30,.55)", "velo detrás de las ventanas"], ["rgba(255,255,255,.55)", "luz del borde de las cajas"],
        ["rgba(0,0,0,.16)", "sombra del borde de las cajas"], ["#ff5d73", "peligro / sin conexión"], ["#7be36b", "conectado / sí"]]],
      ["Bloques", Object.entries(v).filter(([k]) => NOMBRE_BLOQUE[k]).map(([k, c]) => [c, NOMBRE_BLOQUE[k] + " (--" + k + ")"])],
      ["Mezclas de los bloques", Object.entries(v).filter(([k]) => NOMBRE_BLOQUE[k]).flatMap(([k, c]) => [
        [mezcla(c, "#ffffff", .6), NOMBRE_BLOQUE[k] + ": cajetilla del dato"], [mezcla(c, "#ffffff", .3), NOMBRE_BLOQUE[k] + ": botón del bloque"]])],
      ["Iconos (pixel.js)", Object.entries(PAL).map(([k, c]) => [c, "letra «" + k + "» de los iconos"])],
      ["Pulpo", Object.entries(PULPO_COL).map(([k, c]) => [c, { k: "contorno", R: "rojo", H: "brillo", D: "sombra", g: "portátil", G: "portátil claro", W: "chispa", L: "luz de la pantalla" }[k] || k])],
      ["Cielo", [...PARADAS.map(([t, c]) => [c, "degradado " + Math.round(t * 100) + " %"]), ...COL_ESTRELLAS.map(c => [c, "estrella"]),
        ["#fffef6", "luna"], ["#e6ecf8", "luna (junto al hueco)"], ["#eef1fa", "luna (manchas)"], ["#cfd9f2", "borde de la luna"], ["rgba(235,244,255,.55)", "halo de la luna"],
        ["rgba(123,227,107,.07)", "nebulosa verde"], ["rgba(95,211,255,.08)", "nebulosa celeste"], ["rgba(255,255,255,.04)", "nebulosa blanca"]]],
      ["Bombilla (muestras)", [["#ffc27a", "Muy cálido 2700 K"], ["#ffd9a0", "Blanco cálido"], ["#f2f6ff", "Blanco frío"], ["#ff2d2d", "Rojo"], ["#ff6a1a", "Naranja"], ["#ffbe1a", "Amarillo"],
        ["#3ee05a", "Verde"], ["#2fe6ff", "Cian"], ["#3b5bff", "Azul"], ["#a03bff", "Morado"], ["#ff3b9a", "Rosa"]]],
      ["Tira RGB (muestras)", [["#ff2d2d", "Roja"], ["#ffae1a", "Naranja"], ["#e9ff3d", "Amarilla"], ["#3ee05a", "Verde"], ["#2fe6ff", "Cian"], ["#3b5bff", "Azul"], ["#a03bff", "Morada"], ["#ffffff", "Blanca"]]],
      ["Sin conexión", [["#3b3f4e", "fondo"], ["#e8eaf2", "texto y botón"], ["#c3c7d6", "nota"]]],
    ];
    // todos los colores escritos en los archivos de la página (hex y rgba con números)
    const vistos = new Map();
    for (const [arch, txt] of Object.entries(fuentes)) {
      for (const m of txt.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|rgba?\(\s*\d[\d.,\s\/]*\)/g)) {
        let k; try { k = norm(m[0]); } catch (e) { continue; }
        const e = vistos.get(k) || { c: m[0].replace(/\s+/g, ""), donde: {} }; e.donde[arch] = (e.donde[arch] || 0) + 1; vistos.set(k, e); } }
    const ya = new Set(), salida = [];
    for (const [nombre, lista] of grupos) {
      const l = []; for (const [c, n] of lista) { const k = norm(c); if (ya.has(k + nombre)) continue; ya.add(k + nombre); ya.add(k); l.push({ c: k, nombre: n }); }
      salida.push({ grupo: nombre, colores: l });
    }
    const resto = [...vistos.entries()].filter(([k]) => !ya.has(k)).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, e]) => ({ c: k, nombre: Object.entries(e.donde).map(([a, n]) => a + (n > 1 ? " ×" + n : "")).join(", ") }));
    salida.push({ grupo: "Resto de la página", colores: resto });
    return salida;
  }

  // ================================================================ catálogo de elementos
  let IMG = {};   // iconos que son imágenes (estrella, rayo), ya ajustados a 16x16
  // imagenes = { estrella: rejilla, rayo: rejilla } con su tamaño original (las cargan el editor o el script)
  function catalogo(fuentes, imagenes = {}) {
    IMG = {};
    for (const [n, R] of Object.entries(imagenes)) { if (!ICONOS_IMG[n]) continue;
      const [w, h, suave] = ICONOS_IMG[n], k = 16 / Math.max(w, h), iw = Math.round(w * k), ih = Math.round(h * k);
      IMG[n] = pegar(nueva(16, 16), suave ? reducir(R, iw, ih) : R, Math.floor((16 - iw) / 2), Math.floor((16 - ih) / 2)); }
    const v = varsCSS(fuentes["app.html"] || "");
    const cv = k => v[k] || { luz: "#ffd34d", sonido: "#5fd3ff", escenas: "#7be36b", camara: "#3fe0c5", guirnalda: "#b8e6cc", rele: "#ff8a7a", mandos: "#c9b8ff", programas: "#b9c8ff" }[k];
    const L = [];
    const add = (carpeta, nombre, R, nota = "") => L.push({ carpeta, nombre, nota, r: R });

    // ---------------- 01 Fondo
    const F = "01_Fondo";
    add(F, "cielo_completo", cielo(), "El cielo entero (427×240 = 1280×720 de pantalla, a 3 px por píxel), quieto como en el móvil");
    add(F, "cielo_degradado", degradado(427, 240), "Solo el degradado azul");
    add(F, "nebulosa", nebulosa(nueva(427, 240), 3500), "Las tres bandas de nebulosa (verde, celeste y blanca), sin fondo");
    add(F, "estrellas", estrellas(nueva(427, 240), 3500, azar(7)), "Solo las estrellas, sin fondo");
    COL_ESTRELLAS.forEach((c, i) => { const nom = ["blanca", "celeste", "verde", "amarilla"][i];
      const p = nueva(1, 1); pon(p, 0, 0, c); add(F, "estrella_" + nom, p, "Estrella pequeña");
      const g = nueva(3, 3); rect(g, 0, 1, 3, 1, c); rect(g, 1, 0, 1, 3, c); add(F, "estrella_" + nom + "_grande", g, "Estrella grande (en cruz, cuando brilla)"); });
    add(F, "estrella_fugaz", fugaz(), "Estrella fugaz con su cola");
    const lu = luna(28);
    add(F, "luna", pegar(pegar(nueva(lu.c.w, lu.c.h), lu.h), lu.c), "Luna creciente con su halo encendido");
    add(F, "luna_sin_halo", lu.c, "Luna creciente");
    add(F, "luna_halo", lu.h, "Solo el halo (late despacio)");
    const sc = nueva(427, 240); rect(sc, 0, 0, 427, 240, "#3b3f4e"); add(F, "fondo_sin_conexion", sc, "Fondo de la pantalla «Sin conexión»");

    // ---------------- 02 Tarjetas
    const T = "02_Tarjetas";
    const BL = [["luz", "Luz", "bombilla"], ["sonido", "Sonido", "nota"], ["escenas", "Efectos", "estrella"], ["camara", "Camara", "camara"], ["guirnalda", "Guirnalda", "guirnalda"], ["rele", "Impresora", "rayo"]];
    const barraEstado = (w, h, pc) => { const R = nueva(w, h); rect(R, 0, 0, w, h, "rgba(27,20,64,.18)"); marco(R, 0, 0, w, h, 1, TINTA); rect(R, 1, 1, Math.round((w - 2) * pc), h - 2, TINTA); return R; };
    const boton = (w, h, c, o = {}) => caja(w, h, Object.assign({ c, p: 1 }, o));
    for (const [id, tit, ic] of BL) {        // bloque del ordenador: 1 píxel = 4 px de pantalla
      const c = cv(id), R = caja(90, 52, { c, sombra: 3 });
      pegar(R, icono16(ic), 5, 5); pegar(R, titulo1(tit), 24, 7);
      rect(R, 5, 24, 82, 15, "rgba(255,255,255,.4)");
      if (["luz", "sonido", "guirnalda"].includes(id)) pegar(R, barraEstado(78, 4, .75), 7, 33);
      if (id !== "rele") pegar(R, boton(20, 6, mezcla(c, "#ffffff", .3)), 5, 43);
      add(T, "bloque_" + id, R, "Bloque «" + tit + "» del ordenador (1 píxel = 4 px)");
    }
    for (const [id, tit, ic] of BL) {        // botón alargado del móvil
      const R = caja(120, 18, { c: cv(id), sombra: 2, alfaSombra: .3 });
      pegar(R, icono16(ic), 4, 2); pegar(R, titulo1(tit), 24, 7);
      add(T, "barra_movil_" + id, R, "Botón de «" + tit + "» en el móvil");
    }
    const VEN = [["luz", "Luz", "bombilla"], ["sonido", "Sonido", "nota"], ["escenas", "Efectos", "estrella"], ["camara", "Camara", "camara"], ["guirnalda", "Guirnalda", "guirnalda"],
      ["rele", "Impresora", "rayo"], ["atajos", "Atajos", "engranaje", "#c9ccd8"], ["programas", "Programas", "reloj"], ["mandos", "Mandos", "engranaje"]];
    for (const [id, tit, ic, c0] of VEN) {   // ventana del bloque abierto
      const R = caja(190, 120, { c: c0 || cv(id), sombra: 3 });
      pegar(R, icono16(ic), 6, 5); pegar(R, titulo1(tit), 26, 10);
      const x = boton(9, 9, BLANCO); enCentro(x, letraX(TINTA), 1, 1, 9, 9); pegar(R, x, 190 - 12, 5);
      add(T, "ventana_" + id, R, "Ventana de «" + tit + "» abierta (vacía)");
    }
    { const R = caja(85, 120, { c: cv("camara"), sombra: 3 }); pegar(R, icono16("carpeta"), 5, 4);
      const x = boton(9, 9, BLANCO); enCentro(x, letraX(TINTA), 1, 1, 9, 9); pegar(R, x, 85 - 11, 5);
      pegar(R, boton(36, 9, TINTA), 5, 22); pegar(R, boton(36, 9, BLANCO), 45, 22);
      add(T, "cajon_archivos", R, "Cajón de fotos y vídeos de la cámara"); }
    { // barra de botones rápidos (1 píxel = 2 px)
      const lado = 30, gap = 4, hueco = 7, padX = 7, padY = 5, sitios = [];   // botón de 30 (28 + borde), 4 entre botones, 7 a cada lado del separador
      let x = 0; RAP.forEach((g, gi) => { if (gi) { sitios.push(["sep", x + hueco - 1]); x += 2 * hueco + 2; } g.forEach((b, i) => { sitios.push([b, x]); x += lado + (i < g.length - 1 ? gap : 0); }); });
      const R = caja(x + 2 * padX, lado + 2 * padY, { c: "rgba(255,253,245,.94)", p: 2, sombra: 4 });
      for (const [b, sx] of sitios) b === "sep" ? rect(R, 2 + padX + sx, 2 + padY, 2, lado, TINTA, .25) : pegar(R, rapBoton(b), 2 + padX + sx, 2 + padY);
      add(T, "barra_rapida", R, "Barra de botones rápidos (1 píxel = 2 px)"); }
    { const R = caja(120, 18, { c: BLANCO, p: 2 }); add(T, "aviso", R, "Aviso de arriba (el texto va encima)"); }
    for (const pel of [false, true]) { const R = caja(200, 70, { c: BLANCO, p: 2, sombra: 5 });
      pegar(R, boton(40, 16, "#ffffff"), 200 - 94, 70 - 20); pegar(R, boton(40, 16, pel ? "#ff6b8a" : "#7be36b"), 200 - 46, 70 - 20);
      add(T, pel ? "pregunta_peligro" : "pregunta", R, pel ? "Pregunta de algo peligroso (borrar, cortar): el «Sí» en rojo" : "Pregunta / aviso con botones Cancelar y Sí"); }
    { const R = caja(130, 128, { c: BLANCO, p: 2 });
      for (let i = 0; i < 4; i++) { const px = 2 + 33 + i * 14; marco(R, px, 16, 8, 8, 2, TINTA); if (i < 2) rect(R, px, 16, 8, 8, TINTA); }
      const tw = 34, th = 22; for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) {
        const c = f === 3 && k === 0 ? "#ffd6dc" : f === 3 && k === 2 ? "#e5e8f2" : "#d4f3ff";
        const b = boton(tw, th, c); if (f === 3 && k === 0) enCentro(b, letraX(TINTA), 1, 1, tw, th); pegar(R, b, 2 + 9 + k * (tw + 5 + 2), 2 + 30 + f * (th + 3 + 2) - f); }
      add(T, "teclado_pin", R, "Teclado del PIN del candado (las cifras van encima)"); }
    { const c = mezcla(cv("programas"), "#ffffff", .45), R = caja(180, 64, { c, p: 1 });
      pegar(R, boton(12, 12, TINTA), 6, 6); pegar(R, boton(24, 12, "#ffffff"), 22, 6); pegar(R, boton(24, 12, "#ffffff"), 52, 6);
      pegar(R, boton(14, 12, "#ff5d73"), 180 - 20, 6);
      "LMXJVSD".split("").forEach((d, i) => pegar(R, diaBoton(d, i < 5), 6 + i * 19, 24));
      ["#ffc27a", "#ffd9a0", "#f2f6ff", "#ff2d2d", "#ff6a1a", "#ffbe1a", "#3ee05a", "#2fe6ff", "#3b5bff", "#a03bff", "#ff3b9a"].forEach((m, i) => pegar(R, boton(10, 10, m), 6 + i * 13, 44));
      for (let i = 0; i < 2; i++) pegar(R, boton(24, 14, i ? "#ffffff" : TINTA), 180 - 30, 23 + i * 19);
      add(T, "tarjeta_programa", R, "Tarjeta de una acción programada"); }
    { const R = nueva(154, 56); rect(R, 2, 2, 150, 52, "rgba(255,255,255,.55)"); marco(R, 0, 0, 154, 56, 2, TINTA);
      rect(R, 5, 5, 34, 26, TINTA); rect(R, 6, 6, 32, 24, "#000000");
      [BLANCO, BLANCO, "#ff5d73"].forEach((c, i) => pegar(R, boton(44, 12, c), 5 + i * 48, 38));
      add(T, "fila_archivo", R, "Una foto o vídeo en el cajón de archivos"); }
    { const R = nueva(18, 18); rect(R, 0, 0, 18, 18, "rgba(255,255,255,.08)"); marco(R, 0, 0, 18, 18, 1, "rgba(255,255,255,.22)"); add(T, "casilla_vacia", R, "Casilla vacía del móvil (a la derecha de cada botón)"); }
    for (const [nom, fondo, luzA, sombraC] of [["plataforma_pulpo", "rgba(255,255,255,.14)", "rgba(255,255,255,.35)", "rgba(4,2,24,.25)"], ["plataforma_sin_conexion", "rgba(255,255,255,.12)", "rgba(255,255,255,.3)", "rgba(0,0,0,.2)"]]) {
      const R = nueva(130, 8); rect(R, 0, 6, 130, 2, sombraC); rect(R, 0, 0, 130, 6, fondo); rect(R, 0, 0, 130, 2, luzA);
      add(T, nom, R, nom.includes("sin") ? "Plataforma del pulpo en «Sin conexión»" : "Plataforma donde salta el pulpo grande"); }
    for (const den of [false, true]) { const R = nueva(130, 130); rect(R, 0, 0, 130, 130, den ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.07)");
      marco(R, 0, 0, 130, 130, 2, den ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.35)"); add(T, den ? "zona_pulpo_dentro" : "zona_pulpo", R, den ? "Cuadro del centro con el pulpo encima" : "Cuadro del centro donde se suelta el pulpo"); }

    // ---------------- 03 Subtarjetas y botones (1 píxel = 2 px)
    const S = "03_Subtarjetas_y_botones";
    for (const [id, tit] of BL) { const R = nueva(82, 15); rect(R, 0, 0, 82, 15, cv(id)); rect(R, 0, 0, 82, 15, "rgba(255,255,255,.4)"); add(S, "cajetilla_" + id, R, "Fondo del dato dentro del bloque «" + tit + "»"); }
    add(S, "barra_estado", barraEstado(60, 6, .75), "Barra de brillo / volumen (al 75 %)");
    add(S, "barra_estado_vacia", barraEstado(60, 6, 0), "Barra vacía");
    add(S, "boton", boton(40, 16, BLANCO), "Botón normal (el texto va encima)");
    add(S, "boton_activo", boton(40, 16, TINTA), "Botón activo («on»)");
    add(S, "boton_peligro", boton(40, 16, "#ff5d73"), "Botón de peligro (borrar, cortar)");
    add(S, "boton_desactivado", boton(40, 16, BLANCO, { alfa: .45 }), "Botón desactivado");
    for (const [id, tit] of BL) add(S, "boton_bloque_" + id, boton(40, 16, mezcla(cv(id), "#ffffff", .3)), "Botón dentro del bloque «" + tit + "»");
    { const b = boton(18, 18, BLANCO); enCentro(b, letraX(TINTA), 1, 1, 18, 18); add(S, "boton_cerrar", b, "Botón ✕ de cerrar"); }
    { const b = nueva(10, 10); rect(b, 0, 0, 10, 10, TINTA); enCentro(b, letraX("#ffffff"), 0, 0, 10, 10); add(S, "quitar_favorito", b, "Equis para quitar un color favorito"); }
    { const b = caja(33, 15, { c: "#ffffff", p: 1 }); add(S, "casilla_hora", b, "Casilla para escribir la hora"); }
    const MB = [["muy_calido", "#ffc27a"], ["blanco_calido", "#ffd9a0"], ["blanco_frio", "#f2f6ff"], ["rojo", "#ff2d2d"], ["naranja", "#ff6a1a"], ["amarillo", "#ffbe1a"], ["verde", "#3ee05a"], ["cian", "#2fe6ff"], ["azul", "#3b5bff"], ["morado", "#a03bff"], ["rosa", "#ff3b9a"]];
    MB.forEach(([n, c]) => add(S, "muestra_bombilla_" + n, boton(22, 22, c), "Muestra de color de la bombilla"));
    [["roja", "#ff2d2d"], ["naranja", "#ffae1a"], ["amarilla", "#e9ff3d"], ["verde", "#3ee05a"], ["cian", "#2fe6ff"], ["azul", "#3b5bff"], ["morada", "#a03bff"], ["blanca", "#ffffff"]]
      .forEach(([n, c]) => add(S, "muestra_tira_" + n, boton(22, 22, c), "Muestra de color de la tira"));
    { const m = boton(22, 22, "#ffd9a0"), R = nueva(m.w + 8, m.h + 8); pegar(R, m, 4, 4); marco(R, 0, 0, R.w, R.h, 2, TINTA); add(S, "muestra_elegida", R, "Muestra elegida (con su marco)"); }
    const herr = (ic, c = BLANCO, alfa = 1) => { const R = caja(20, 18, { c, p: 1, alfa }); pegar(R, ic, 3, 2, alfa); return R; };
    add(S, "herramienta_lapiz", herr(icono16("lapiz")), "Botón de arriba: lápiz (abre este editor)");
    add(S, "herramienta_lapiz_desactivado", herr(icono16("lapiz"), BLANCO, .4), "Lápiz con el candado echado");
    add(S, "herramienta_ojo", herr(APP.ojo()), "Botón de arriba: ojo (ver el fondo)");
    add(S, "herramienta_ojo_echado", herr(APP.ojo(), "#ffd34d"), "Ojo pulsado");
    add(S, "herramienta_reloj", herr(icono16("reloj")), "Botón de arriba: programas");
    add(S, "herramienta_candado_abierto", herr(icono16("abierto")), "Botón de arriba: candado abierto");
    add(S, "herramienta_candado_echado", herr(icono16("candado"), "#ffd34d"), "Candado echado");
    add(S, "herramienta_pulpo", herr(pulpoRejilla(PULPO.reposo)), "Casilla del pulpo pequeño (con el ojo pulsado)");
    add(S, "herramienta_animaciones", herr(APP.destello(true)), "Móvil: animaciones activadas");
    add(S, "herramienta_animaciones_off", herr(APP.destello(false)), "Móvil: animaciones desactivadas");
    add(S, "herramienta_atajos", herr(APP.triangulo()), "Móvil: abrir Atajos");
    add(S, "herramienta_inicio", herr(APP.flechas()), "Móvil: volver a la vista de inicio");
    RAP.flat().forEach(b => add(S, "rapido_" + b.n, rapBoton(b), "Botón rápido «" + b.t + "»"));
    { const b = rapBoton(RAP[0][0]), R = nueva(b.w + 8, b.h + 8); pegar(R, b, 4, 4); marco(R, 0, 0, R.w, R.h, 2, TINTA); add(S, "rapido_activo", R, "Botón rápido encendido (con su marco)"); }
    for (const ok of [true, false]) { const R = nueva(50, 14); rect(R, 0, 0, 50, 14, "rgba(255,255,255,.1)");
      rect(R, 0, 0, 50, 1, "rgba(255,255,255,.25)"); rect(R, 0, 13, 50, 1, "rgba(0,0,0,.4)"); rect(R, 0, 1, 1, 12, "rgba(255,255,255,.15)"); rect(R, 49, 1, 1, 12, "rgba(0,0,0,.3)");
      rect(R, 5, 5, 4, 4, ok ? "#7be36b" : "#ff5d73"); add(S, ok ? "chip_conectado" : "chip_sin_conexion", R, ok ? "Etiqueta de estado: bien (punto verde)" : "Etiqueta de estado: mal (punto rojo)"); }
    { const R = nueva(6, 6); marco(R, 0, 0, 6, 6, 1, TINTA); add(S, "punto", R, "Punto de color (vacío)"); const R2 = nueva(6, 6); rect(R2, 1, 1, 4, 4, "#ffd9a0"); marco(R2, 0, 0, 6, 6, 1, TINTA); add(S, "punto_color", R2, "Punto de color (con color)"); }
    const pista = (w, rel) => { const R = nueva(w, 7); for (let x = 0; x < w; x++) rect(R, x, 0, 1, 7, rel ? rel(x / (w - 1)) : "rgba(27,20,64,.15)"); marco(R, 0, 0, w, 7, 2, TINTA); return R; };
    const tirador = () => { const R = nueva(11, 13); rect(R, 0, 0, 11, 13, BLANCO); rect(R, 7, 2, 2, 9, "rgba(0,0,0,.15)"); rect(R, 2, 9, 5, 2, "rgba(0,0,0,.15)"); marco(R, 0, 0, 11, 13, 2, TINTA); return R; };
    const calidez = f => f < .55 ? mezcla("#fff3e0", "#ffb35c", f / .55) : mezcla("#dbe8ff", "#fff3e0", (f - .55) / .45);
    for (const [nom, rel] of [["deslizador", null], ["deslizador_calidez", calidez]]) { const R = nueva(80, 13); pegar(R, pista(80, rel), 0, 3); pegar(R, tirador(), 44, 0); add(S, nom, R, nom === "deslizador" ? "Deslizador (brillo, volumen...)" : "Deslizador de la calidez del blanco"); }
    add(S, "deslizador_tirador", tirador(), "El tirador del deslizador");
    "LMXJVSD".split("").forEach(d => add(S, "dia_" + d, diaBoton(d, false), "Botón del día " + d));
    add(S, "dia_elegido", diaBoton("L", true), "Día elegido");
    { const R = nueva(2, 30); rect(R, 0, 0, 2, 30, TINTA, .25); add(S, "separador_barra", R, "Separador entre grupos de la barra rápida"); }
    { const R = nueva(60, 2); for (let x = 0; x < 60; x += 4) rect(R, x, 0, 2, 2, "rgba(27,20,64,.28)"); add(S, "linea_puntos", R, "Línea de puntos que separa apartados en las ventanas"); }

    // ---------------- 04 Iconos (16x16)
    const I = "04_Iconos";
    for (const n of Object.keys(ICONOS)) add(I, n + (ICONOS_IMG[n] ? "_dibujada" : ""), deFilas(ICONOS[n], PAL), ICONOS_IMG[n] ? "Versión dibujada (la interfaz usa la imagen)" : "Icono");
    for (const n of Object.keys(IMG)) add(I, n, IMG[n], "Icono que es una imagen (web/iconos/" + n + ".png), ajustado a 16×16");
    [["bombilla_apagada", "bombilla", { y: "#59607a", w: "#8a91ab" }], ["bombilla_roja", "bombilla", { y: "#ff5d73", w: "#ffc2cc" }], ["bombilla_calidez", "bombilla", { y: "#ffe7b0" }],
     ["bombilla_cueva", "bombilla", { y: "#ff9f43", w: "#ffd59e" }], ["luna_cine", "luna", { y: "#7fa8ff" }], ["luna_dormir", "luna", { y: "#ff6b6b" }],
     ["camara_apagada", "camara", { b: "#59607a", r: "#59607a", w: "#8a91ab" }], ["piano_ambiente", "piano", { w: "#d4f3ff" }], ["engranaje_claro", "engranaje", { x: "#fffdf5" }]]
      .forEach(([n, base, c]) => add(I, n, deFilas(ICONOS[base], PAL, c), "Variante de «" + base + "»"));
    add(I, "triangulo", APP.triangulo(), "Móvil: Atajos"); add(I, "flechas", APP.flechas(), "Móvil: volver al inicio");
    add(I, "destello", APP.destello(true), "Móvil: animaciones activadas"); add(I, "destello_apagado", APP.destello(false), "Móvil: animaciones desactivadas");
    add(I, "ojo", APP.ojo(), "Ordenador: ver el fondo");
    for (const n of Object.keys(ICONOS_EDITOR)) add(I, "editor_" + n, deFilas(ICONOS_EDITOR[n], PAL), "Herramienta del editor de pixel art");

    // ---------------- 05 Pulpo (16x16, colocado como en la interfaz)
    const P = "05_Pulpo";
    for (const n of Object.keys(PULPO).filter(n => !n.includes("|") && !n.startsWith("pt_"))) add(P, n, pulpoRejilla(PULPO[n]), "Postura del pulpo");
    for (const [n, o] of [["pt_cerrado", { tapa: "cerrada" }], ["pt_medio", { tapa: "media" }], ["pt_abierto", {}], ["pt_teclea0", { baja: 0 }], ["pt_teclea1a", { baja: 1, chispa: 1 }], ["pt_teclea1b", { baja: 1, chispa: 2 }]])
      add(P, "portatil_" + n.slice(3), pulpoRejilla(PULPO[pulpoEscena(n, o)]), "Pulpo con el portátil (doble clic)");
    const DIR = { "-1|-1": "arriba_izquierda", "0|-1": "arriba", "1|-1": "arriba_derecha", "-1|0": "izquierda", "1|0": "derecha", "-1|1": "abajo_izquierda", "0|1": "abajo", "1|1": "abajo_derecha" };
    for (const base of Object.keys(PULPO_OJOS)) for (const [k, nom] of Object.entries(DIR)) { const [dx, dy] = k.split("|").map(Number);
      add(P, base + "_mira_" + nom, pulpoRejilla(pulpoMira(base, dx, dy)), "Mirando al ratón"); }

    // ---------------- 06 Letras y títulos
    const LT = "06_Letras_y_titulos";
    for (const ch of Object.keys(LETRAS).filter(c => c !== " ")) add(LT, "letra_" + ch, deFilas(LETRAS[ch].match(/.{5}/g).map(f => f.replace(/1/g, "k").replace(/0/g, ".")), { k: TINTA }), "Letra de 5×7");
    add(LT, "titulo_el_puerto", titulo2("El Puerto", BLANCO, "rgba(95,211,255,.8)"), "Logo «El Puerto» (letras ×2 con su sombra celeste)");
    for (const t of ["Luz", "Sonido", "Efectos", "Camara", "Guirnalda", "Impresora", "Atajos", "Programas", "Mandos", "Paso"])
      add(LT, "titulo_" + t.toLowerCase(), titulo2(t), "Título «" + t + "» (letras ×2 con su sombra)");
    add(LT, "titulo_sin_conexion", titulo2("SIN CONEXIÓN", "#e8eaf2", "rgba(0,0,0,.35)"), "Título de la pantalla «Sin conexión»");
    add(LT, "titulo_pixel_art", titulo2("Pixel Art", BLANCO, "rgba(95,211,255,.8)"), "Título del editor de pixel art");
    return L;
  }
  // botones rápidos (iconos y colores de RAPIDOS en app.html)
  const RAP = [
    [{ n: "calida", t: "Cálida", ic: ["bombilla", {}], c: "#fff3c4" }, { n: "roja", t: "Roja", ic: ["bombilla", { y: "#ff5d73", w: "#ffc2cc" }], c: "#ffd6dc" }, { n: "apagar", t: "Apagar", ic: ["bombilla", { y: "#59607a", w: "#8a91ab" }], c: "#d7dbe8" }],
    [{ n: "ambiente", t: "Ambiente", ic: ["ola", {}], c: "#d4f3ff" }, { n: "ambiente_piano", t: "Amb+Piano", ic: ["piano", { w: "#d4f3ff" }], c: "#c9f0dc" },
     { n: "piano", t: "Piano ∞", ic: ["piano", {}], c: "#ffffff" }, { n: "silencio", t: "Silencio", ic: ["silencio", {}], c: "#e5e8f2" }],
    [{ n: "panel", t: "Panel", ic: ["engranaje", { x: "#fffdf5" }], c: TINTA }],
  ];
  function rapBoton(b) { const R = caja(28, 28, { c: b.c, p: 1 }); pegar(R, icono16(b.ic[0], b.ic[1]), 7, 3); return R; }
  function diaBoton(d, on) { const R = caja(17, 17, { c: on ? TINTA : BLANCO, p: 1 });
    enCentro(R, deFilas(LETRAS[d].match(/.{5}/g).map(f => f.replace(/1/g, "k").replace(/0/g, ".")), { k: on ? BLANCO : TINTA }), 1, 1, 17, 17); return R; }

  return { nueva, col, pon, rect, pegar, deFilas, deSVG, aLista, caja, mezcla, colores, catalogo, cielo, ICONOS_EDITOR, norm,
    CARPETAS: { "01_Fondo": "Fondo", "02_Tarjetas": "Tarjetas", "03_Subtarjetas_y_botones": "Subtarjetas y botones", "04_Iconos": "Iconos", "05_Pulpo": "Pulpo", "06_Letras_y_titulos": "Letras y títulos" } };
})();
if (typeof module !== "undefined") module.exports = GRAFICOS;
