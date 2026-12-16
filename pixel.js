"use strict";
// Pixel art común de la interfaz (app.html) y del panel técnico (panel.html), 14-dic-2026:
// letras de 5x7 para títulos, iconos de 16x16 y el fondo de galaxia. Sin descargas.
// ================================================================ pixel art
// Letras de 5x7 para los títulos (sin descargar fuentes).
const LETRAS = {
  A:"01110100011000111111100011000110001", B:"11110100011000111110100011000111110", C:"01111100001000010000100001000001111",
  D:"11110100011000110001100011000111110", E:"11111100001000011110100001000011111", F:"11111100001000011110100001000010000",
  G:"01111100001000010011100011000101111", H:"10001100011000111111100011000110001", I:"11111001000010000100001000010011111",
  J:"00111000100001000010000101001001100", K:"10001100101010011000101001001010001", L:"10000100001000010000100001000011111",
  M:"10001110111010110101100011000110001", N:"10001110011010110011100011000110001", O:"01110100011000110001100011000101110",
  P:"11110100011000111110100001000010000", Q:"01110100011000110001101011001001101", R:"11110100011000111110101001001010001", S:"01111100001000001110000010000111110",
  T:"11111001000010000100001000010000100", U:"10001100011000110001100011000101110", V:"10001100011000110001100010101000100",
  W:"10001100011000110101101011010101010", X:"10001100010101000100010101000110001", Y:"10001100010101000100001000010000100",
  Z:"11111000010001000100010001000011111", " ":"00000000000000000000000000000000000",
};
function pixTexto(txt, color = "#1b1440", sombra = "rgba(255,255,255,.6)") {
  txt = txt.toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  let r = "", x = 0;
  for (const ch of txt) {
    const g = LETRAS[ch] || LETRAS[" "];
    for (let i = 0; i < 35; i++) if (g[i] === "1") {
      const cx = x + (i % 5), cy = Math.floor(i / 5);
      r += `<rect x="${cx + .5}" y="${cy + .5}" width="1" height="1" fill="${sombra}"/><rect x="${cx}" y="${cy}" width="1" height="1" fill="${color}"/>`;
    }
    x += ch === " " ? 4 : 6;   // el espacio, más estrecho
  }
  return `<svg viewBox="0 0 ${x} 7.5" shape-rendering="crispEdges">${r}</svg>`;
}

// Iconos de 16x16: cada letra es un color. "k" = contorno.
const PAL = { k:"#1b1440", y:"#ffe066", w:"#ffffff", g:"#9aa3b8", s:"#6c7489", c:"#5fd3ff", r:"#ff6b8a",
              v:"#7be36b", b:"#4aa8ff", o:"#ff9f43", m:"#3fe0c5", d:"#2b2f55", x:"#c9d1e6" };
const ICONOS = {
  bombilla: ["......kkkk......","....kkyyyykk....","...kyyyyyywwk...","..kyyyyyyyywwk..","..kyyyyyyyyywk..",
             "..kyyyyyyyyyyk..","..kyyyyyyyyyyk..","...kyyyyyyyyk...","....kyyyyyyk....",".....kyyyyk.....",
             ".....kggggk.....",".....kssssk.....",".....kggggk.....",".....kssssk.....","......kkkk......","................"],
  nota:     ["................","......kkkkkkkk..",".....kcccccccck.",".....kckkkkkkck.",".....kck....kck.",
             ".....kck....kck.",".....kck....kck.",".....kck....kck.",".....kck....kck.","..kkkkck.kkkkck.",
             ".kcccwck.kcccwck",".kccccck.kccccck",".kccccck.kccccck","..kkkkk...kkkkk.","................","................"],
  estrella: [".......kk.......","......kyyk......","......kyyk......",".....kyyyyk.....","kkkkkkyyyykkkkkk","kyyyyyyyyyyyyyyk",".kyyyykyykyyyyk.","..kyyykyykyyyk..","...kyykyykyyk...","...kyyyyyyyyk...","..kyyyyyyyyyyk..","..kyyyyyyyyyyk..",".kyyyykkkkyyyyk.",".kyyykk..kkyyyk.","kyykk......kkyyk","kkk..........kkk"],
  camara:   ["................","................","....kkkk........","...kggggk.......",".kkkkkkkkkkkkkk.",
             "kggggggggggggggk","kgggkkkkkkgggrgk","kggkbbbbbbkggggk","kggkbwbbbbkggggk","kggkbbbbbbkggggk",
             "kggkbbbbbbkggggk","kgggkkkkkkgggggk","kggggggggggggggk",".kkkkkkkkkkkkkk.","................","................"],
  guirnalda:["................","................","kkkkkkkkkkkkkkkk","..k....k....k...",".krk..kvk..kck..",
             "krwrkkvwvkkcwck.","krrrkkvvvkkccck.","krrrkkvvvkkccck.",".krk..kvk..kck..","..k....k....k...",
             "................","................","................","................","................","................"],
  rayo:     ["...........kkk..",".........kkyyk..","........kywyk...",".......kywyk....","......kywyk.....",".....kywyk......","....kyyyk.......","...kyyyyykkk....","..kyyyyyyyk.....","..kkkyyyyk......",".....kyyyk......","....kyyyk.......","....kyyk........","...kyyk.........","..kykk..........","..kk............"],
  luna:     ["................",".....kkkk.......","...kkyyyyk......","..kyyyyyk.......","..kyyyyk........",
             ".kyyyyk.........",".kyyyyk.........",".kyyyyk.........",".kyyyyyk........",".kyyyyyyk.....k.",
             "..kyyyyyykkkkyk.","..kyyyyyyyyyyk..","...kkyyyyyykk...",".....kkkkkk.....","................","................"],
  ola:      ["................","................","................","..kkk.......kkk.",".kccck.....kccck",
             "kcwcck....kcwcck","kcckcck..kcckcck","kck.kcckkcck.kck","kk...kccccck..kk","......kkkkk.....",
             "................","..kkk.......kkk.",".kccck.....kccck","kck.kcck.kcck.kc","k.....kkkk.....k","................"],
  piano:    ["................","................","kkkkkkkkkkkkkkkk","kwwkkwkkwwkkwkkk","kwwkkwkkwwkkwkkk",
             "kwwkkwkkwwkkwkkk","kwwkkwkkwwkkwkkk","kwwwkwwkwwwkwwwk","kwwwkwwkwwwkwwwk","kwwwkwwkwwwkwwwk",
             "kwwwkwwkwwwkwwwk","kwwwkwwkwwwkwwwk","kkkkkkkkkkkkkkkk","................","................","................"],
  altavoz:  ["................","................",".......kk.......","......kxk...k...",".....kxxk....k..","kkkkkxxxk.k...k.","kxxxxxxxk..k..k.","kxxxxxxxk..k..k.","kxxxxxxxk..k..k.","kkkkkxxxk.k...k.",".....kxxk....k..","......kxk...k...",".......kk.......","................","................","................"],
  silencio: ["................","................",".......kk.......","......kxk.......",".....kxxk.......","kkkkkxxxk..k...k","kxxxxxxxk...k.k.","kxxxxxxxk....k..","kxxxxxxxk...k.k.","kkkkkxxxk..k...k",".....kxxk.......","......kxk.......",".......kk.......","................","................","................"],
  engranaje:["................","......kkkk......","...kk.kxxk.kk...","..kxxkkxxkkxxk..","..kxxxxxxxxxxk..",
             "...kxxxkkxxxk...",".kkkxxk..kxxkkk.",".kxxxxk..kxxxxk.",".kxxxxk..kxxxxk.",".kkkxxk..kxxkkk.",
             "...kxxxkkxxxk...","..kxxxxxxxxxxk..","..kxxkkxxkkxxk..","...kk.kxxk.kk...","......kkkk......","................"],
  sol:      [".......kk.......","..k....yy....k..","...k...yy...k...","....k......k....","......kkkk......",
             ".....kyyyyk.....","yy..kyyyyyyk..yy","yy..kyyyyyyk..yy",".....kyyyyk.....","......kkkk......",
             "....k......k....","...k...yy...k...","..k....yy....k..",".......kk.......","................","................"],
  solpeq:   ["................","................","................",".......kk.......","......kyyk......",
             ".....kyyyyk.....","....kyyyyyyk....","....kyyyyyyk....",".....kyyyyk.....","......kyyk......",
             ".......kk.......","................","................","................","................","................"],
  carpeta:  ["................","................","..kkkkk.........",".kooooook.......",".koooooookkkkkk.",".koooooooooooook",".kyyyyyyyyyyyyyk",".kywwyyyyyyyyyyk",".kyyyyyyyyyyyyyk",".kyyyyyyyyyyyyyk",".kyyyyyyyyyyyyyk",".kyyyyyyyyyyyyok",".kyyyyyyyyyyyook",".kkkkkkkkkkkkkkk","................","................"],
  reloj:    ["................",".kk..........kk.","kyyk.kkkkkk.kyyk","kk.kkwwwwwwkk.kk","..kwwwwkwwwwwk..",".kwwwwwkwwwwwwk.",".kwwwwwkwwwwwwk.",".kwwwwwkwwwwwwk.",".kwwwwwkkkkwwwk.",".kwwwwwwwwwwwwk.",".kwwwwwwwwwwwwk.","..kwwwwwwwwwwk..","...kkwwwwwwkk...",".....kkkkkk.....","....k......k....","................"],
  lapiz:    ["................","...........kkk..","..........krrrk.",".........kxrrrk.","........kyykxk..",
             ".......kyyyykk..","......kyyyyyk...",".....kyyyyyk....","....kyyyyyk.....","...kyyyyyk......",
             "..kwyyyyk.......","..kwwyyk........",".kddwwk.........",".kdddk..........",".kkkk...........","................"],
  candado:  ["................",".....kkkkkk.....","....kxxxxxxk....","...kxkkkkkkxk...","...kxk....kxk...",
             "...kxk....kxk...","..kkkkkkkkkkkk..","..kyyyyyyyyyyk..","..kyyyykkyyyyk..","..kyyyykkyyyyk..",
             "..kyyyyykyyyyk..","..kyyyyykyyyyk..","..kyyyyyyyyyyk..","..kkkkkkkkkkkk..","................","................"],
  casa:     ["................",".......kk.......","......krrk......",".....krrrrk.....","....krrrrrrk....","...krrrrrrrrk...","..krrrrrrrrrrk..",".kkkkkkkkkkkkkk.","..kwwwwwwwwwwk..","..kwkkkwkkkkwk..","..kwkckwkookwk..","..kwkkkwkookwk..","..kwwwwwkookwk..","..kwwwwwkookwk..","..kkkkkkkkkkkk..","................"],
  abierto:  [".....kkkkkk.....","....kxxxxxxk....","...kxkkkkkkxk...","...kxk....kxk...","...kxk....kkk...",
             "...kxk..........","..kkkkkkkkkkkk..","..kvvvvvvvvvvk..","..kvvvvkkvvvvk..","..kvvvvkkvvvvk..",
             "..kvvvvvkvvvvk..","..kvvvvvkvvvvk..","..kvvvvvvvvvvk..","..kkkkkkkkkkkk..","................","................"],
};
// Iconos que son imágenes del usuario (PNG con transparencia en web/iconos/): mandan sobre los dibujados.
// [ancho, alto] en píxeles de la imagen, para centrarla en el cuadro de 16x16 sin deformarla.
// Un tercer valor «true» = imagen grande sin rejilla regular: se reduce suave en vez de en píxeles duros.
// (La estrella anterior, de 28x28, sigue en web/iconos/estrella_anterior.png: para volver a ella,
//  copiarla sobre estrella.png y poner aquí estrella: [28, 28].)
const ICONOS_IMG = { estrella: [128, 128, true], rayo: [9, 16] };
function icono(nombre, cambios = {}, clase = "icono") {
  if (ICONOS_IMG[nombre]) {
    const [w, h, suave] = ICONOS_IMG[nombre], k = 16 / Math.max(w, h), iw = w * k, ih = h * k;
    return `<svg class="${clase}" viewBox="0 0 16 16"><image href="/web/iconos/${nombre}.png" x="${(16 - iw) / 2}" y="${(16 - ih) / 2}" width="${iw}" height="${ih}" style="image-rendering:${suave ? "auto" : "pixelated"}"/></svg>`;
  }
  const filas = ICONOS[nombre];
  let r = "";
  filas.forEach((f, y) => [...f].forEach((ch, x) => {
    if (ch !== "." && ch !== " ") r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${cambios[ch] || PAL[ch] || "#f0f"}"/>`;
  }));
  return `<svg class="${clase}" viewBox="0 0 16 16" shape-rendering="crispEdges">${r}</svg>`;
}

// ================================================================ cielo (galaxia en píxeles)
let cielo = null, cx = null;
const ESCALA = 3;
let estrellas = [], fugaz = null, W = 0, H = 0;
function tamCielo() {
  W = Math.ceil(innerWidth / ESCALA); H = Math.ceil(innerHeight / ESCALA);
  cielo.width = W; cielo.height = H; luna = null;
  estrellas = Array.from({ length: Math.round(W * H / 260) }, () => ({
    x: Math.random() * W | 0, y: Math.random() * H | 0, f: Math.random() * 6.28, v: .5 + Math.random() * 2,
    c: ["#ffffff", "#bff3ff", "#d9ffd0", "#fff6c4"][Math.random() * 4 | 0], g: Math.random() < .12 }));
}
// Luna creciente blanca con halo, en píxeles. Se dibuja una vez en un lienzo aparte (al cambiar el tamaño).
let luna = null;
function hacerLuna(r) {
  const m = r + 10, n = 2 * m + 1, c = document.createElement("canvas"), h = document.createElement("canvas");
  c.width = c.height = h.width = h.height = n; const l = c.getContext("2d"), lh = h.getContext("2d");
  const enA = (x, y) => x * x + y * y <= (r + .5) * (r + .5);
  const bx = r * .5, by = -r * .42, br = r * .8;
  const enB = (x, y) => (x - bx) * (x - bx) + (y - by) * (y - by) <= br * br;
  const dentro = (x, y) => enA(x, y) && !enB(x, y);
  const pts = [];
  for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) if (dentro(x, y)) pts.push([x, y]);
  for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) {
    if (dentro(x, y)) {
      const borde = !dentro(x + 1, y) || !dentro(x - 1, y) || !dentro(x, y + 1) || !dentro(x, y - 1);
      const interior = enB(x - 1, y + 1) || enB(x - 2, y + 2);          // junto al hueco: algo más gris
      l.fillStyle = borde ? "#cfd9f2" : interior ? "#e6ecf8" : "#fffef6";
      if (!borde && (x * 7 + y * 13) % 23 === 0) l.fillStyle = "#eef1fa";   // alguna mancha suave
      l.fillRect(x + m, y + m, 1, 1);
      continue;
    }
    let d = 99;                                                         // halo escalonado
    for (const [px, py] of pts) { const e = Math.hypot(px - x, py - y); if (e < d) d = e; }
    if (d <= 9) { lh.fillStyle = `rgba(235,244,255,${d <= 2 ? .55 : d <= 4.5 ? .32 : d <= 7 ? .16 : .07})`; lh.fillRect(x + m, y + m, 1, 1); }
  }
  return { c, h, m };
}
function sitioLuna() {          // asoma por detrás del bloque de Efectos (en la interfaz); si no, arriba a la derecha
  const b = innerWidth > 760 && document.getElementById("b-escenas");
  if (b) {   // posición sin la animación de flotar del bloque (offset* no incluye translate): la luna queda quieta
    const p = b.offsetParent.getBoundingClientRect(), x = p.left + b.offsetLeft, y = p.top + b.offsetTop;
    return [(x + b.offsetWidth * .94) / ESCALA | 0, (y + b.offsetHeight * .18) / ESCALA | 0]; }
  return [W * .86 | 0, H * .07 | 0];
}
function pintarCielo(t) {
  const g = cx.createRadialGradient(W * .7, H * .25, 10, W * .5, H * .5, Math.max(W, H));
  g.addColorStop(0, "#2a5a8a"); g.addColorStop(.35, "#1a2a6a"); g.addColorStop(.75, "#0e1240"); g.addColorStop(1, "#080a26");
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  // nebulosa verde y celeste (bandas en escalones)
  for (let i = 0; i < 3; i++) {
    cx.fillStyle = ["rgba(123,227,107,.07)", "rgba(95,211,255,.08)", "rgba(255,255,255,.04)"][i];
    for (let x = 0; x < W; x += 2) { const y = H * (.62 + .08 * i) + Math.sin(x / 37 + i + t / 9000) * 18; cx.fillRect(x, y | 0, 2, 26 - i * 6); }
  }
  for (const s of estrellas) {
    const b = .5 + .5 * Math.sin(s.f + t / 1000 * s.v);
    cx.globalAlpha = .35 + .65 * b; cx.fillStyle = s.c; cx.fillRect(s.x, s.y, 1, 1);
    if (s.g && b > .7) { cx.fillRect(s.x - 1, s.y, 3, 1); cx.fillRect(s.x, s.y - 1, 1, 3); }
  }
  cx.globalAlpha = 1;
  if (!luna) luna = hacerLuna(Math.max(16, W / 15 | 0));
  const [lx, ly] = sitioLuna();
  cx.globalAlpha = .1 + .9 * (.5 + .5 * Math.sin(t / 700)); cx.drawImage(luna.h, lx - luna.m, ly - luna.m);   // el halo late despacio
  cx.globalAlpha = 1; cx.drawImage(luna.c, lx - luna.m, ly - luna.m);
  if (!fugaz && Math.random() < .004) fugaz = { x: Math.random() * W * .7, y: Math.random() * H * .3, n: 0 };
  if (fugaz) {
    for (let i = 0; i < 14; i++) { cx.globalAlpha = 1 - i / 14; cx.fillStyle = i < 2 ? "#fff" : "#bff3ff"; cx.fillRect(fugaz.x - i * 2, fugaz.y - i, 2, 1); }
    cx.globalAlpha = 1; fugaz.x += 4; fugaz.y += 2; if (++fugaz.n > 60) fugaz = null;
  }
}
let ultimo = 0;
// animado: estrellas que titilan, estrellas fugaces y la luna que late. Quieto: se pinta una sola vez (no gasta batería).
let cieloAnimado = true, cieloGirando = false;
function bucle(t) {
  if (!cieloAnimado) { cieloGirando = false; return; }
  if (t - ultimo > 60) { pintarCielo(t); ultimo = t; } requestAnimationFrame(bucle); }
function animarCielo(si) {
  cieloAnimado = !!si;
  if (cieloAnimado) { if (!cieloGirando) { cieloGirando = true; requestAnimationFrame(bucle); } }
  else pintarCielo(3500);
}
function iniciarCielo(lienzo, quieto = false) {
  cielo = lienzo; cx = lienzo.getContext("2d");
  addEventListener("resize", () => { tamCielo(); if (!cieloAnimado) pintarCielo(3500); });
  tamCielo(); cieloAnimado = false; animarCielo(!quieto); }


// ================================================================ teclado del PIN (candado)
// pedirPin() abre un teclado pixel de 4 cifras y devuelve una promesa con el PIN (o null).
// Aviso / pregunta con la estética de la página (sustituye a confirm() y alert() del navegador).
// preguntar(texto) -> Promise<true|false>. informar(texto) -> Promise (solo botón «Vale»).
// La primera línea del texto es el título; «\n» = salto de línea. Peligro (rojo) si el texto habla de borrar o cortar.
function preguntar(texto, { si = "Sí", no = "Cancelar", solo = false, ancho = 400 } = {}) {
  if (!document.getElementById("dlgestilo")) {
    const st = document.createElement("style"); st.id = "dlgestilo";
    st.textContent = `
      .dlgvelo { position:fixed; inset:0; z-index:55; background:rgba(6,4,30,.6); backdrop-filter:blur(3px); display:flex; align-items:center; justify-content:center; padding:18px; animation:dlgaparece .15s; }
      @keyframes dlgaparece { from { opacity:0 } }
      .dlgcaja { --c:#fffdf5; --px:4px; padding:24px 22px 20px; width:min(400px,100%); filter:drop-shadow(0 10px 0 rgba(4,2,24,.55)); color:#1b1440; font:600 14px/1.45 system-ui,sans-serif; animation:dlgcrece .2s cubic-bezier(.2,1.4,.4,1); }
      @keyframes dlgcrece { from { transform:scale(.85) } }
      .dlgcaja h4 { margin:0 0 10px; font-size:16px; font-weight:900; }
      .dlgcaja.peligro h4 { color:#a3203c; }
      .dlgbotones { display:flex; gap:12px; justify-content:flex-end; margin-top:22px; }
      .dlgbotones button { --c:#ffffff; --px:3px; border:0; padding:9px 16px; font:900 14px system-ui,sans-serif; color:#1b1440; cursor:var(--c-mano, pointer); margin:0; }
      .dlgbotones button.si { --c:#7be36b; }
      .dlgcaja.peligro .dlgbotones button.si { --c:#ff6b8a; }
      .dlgbotones button:active { transform:translateY(2px); }`;
    document.head.appendChild(st);
  }
  const lineas = String(texto).split("\n"), titulo = lineas.shift(), cuerpo = lineas.join("\n").trim();
  const peligro = /borrar|cortar|no se puede deshacer/i.test(texto);
  const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return new Promise(fin => {
    const v = document.createElement("div"); v.className = "dlgvelo";
    v.innerHTML = `<div class="dlgcaja pix ${peligro ? "peligro" : ""}" style="width:min(${ancho}px,100%)"><h4>${esc(titulo)}</h4>${cuerpo ? `<div>${esc(cuerpo).replace(/\n/g, "<br>")}</div>` : ""}
      <div class="dlgbotones">${solo ? "" : `<button class="pix no">${no}</button>`}<button class="pix si">${solo ? "Vale" : si}</button></div></div>`;
    const cerrar = r => { v.remove(); removeEventListener("keydown", tecla, true); fin(r); };
    const tecla = e => { if (e.key === "Escape") { e.stopPropagation(); cerrar(false); } else if (e.key === "Enter") { e.preventDefault(); cerrar(true); } };
    v.querySelector(".si").onclick = () => cerrar(true);
    if (!solo) v.querySelector(".no").onclick = () => cerrar(false);
    v.onclick = e => { if (e.target === v) cerrar(false); };
    addEventListener("keydown", tecla, true);
    document.body.appendChild(v);
    v.querySelector(solo ? ".si" : ".no").focus();
  });
}
const informar = texto => preguntar(texto, { solo: true });

function pedirPin(titulo = "PIN para quitar el candado") {
  if (!document.getElementById("pinestilo")) {
    const st = document.createElement("style"); st.id = "pinestilo";
    st.textContent = `
      .pinvelo { position:fixed; inset:0; z-index:50; background:rgba(6,4,30,.6); backdrop-filter:blur(3px); display:flex; align-items:center; justify-content:center; }
      .pincaja { --c:#fffdf5; --px:4px; padding:18px; width:260px; filter:drop-shadow(0 10px 0 rgba(4,2,24,.55)); text-align:center; color:#1b1440; font-family:system-ui,sans-serif; }
      .pincaja h4 { margin:0 0 12px; font-size:14px; font-weight:900; }
      .pinpuntos { display:flex; justify-content:center; gap:12px; margin-bottom:14px; }
      .pinpuntos i { width:16px; height:16px; box-shadow:inset 0 0 0 3px #1b1440; }
      .pinpuntos i.si { background:#1b1440; }
      .pinpuntos.mal i { box-shadow:inset 0 0 0 3px #d22c4c; animation:pintiembla .3s; }
      @keyframes pintiembla { 25% { transform:translateX(-4px) } 75% { transform:translateX(4px) } }
      .pinteclas { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
      .pinteclas button { --c:#d4f3ff; --px:3px; border:0; height:48px; font:900 20px system-ui,sans-serif; color:#1b1440; cursor:var(--c-mano, pointer); margin:0; }
      .pinteclas button:active { transform:translateY(2px); }`;
    document.head.appendChild(st);
  }
  return new Promise(fin => {
    let pin = "";
    const v = document.createElement("div"); v.className = "pinvelo";
    v.innerHTML = `<div class="pincaja pix"><h4>${titulo}</h4><div class="pinpuntos">${"<i></i>".repeat(4)}</div>
      <div class="pinteclas">${[1,2,3,4,5,6,7,8,9].map(n => `<button class="pix" data-n="${n}">${n}</button>`).join("")}
      <button class="pix" data-n="x" style="--c:#ffd6dc">✕</button><button class="pix" data-n="0">0</button><button class="pix" data-n="b" style="--c:#e5e8f2">⌫</button></div></div>`;
    const pintar = () => v.querySelectorAll(".pinpuntos i").forEach((p, i) => p.classList.toggle("si", i < pin.length));
    const cerrar = r => { v.remove(); removeEventListener("keydown", tecla); fin(r); };
    const pulsar = n => {
      if (n === "x") return cerrar(null);
      if (n === "b") pin = pin.slice(0, -1); else if (pin.length < 4) pin += n;
      pintar();
      if (pin.length === 4) setTimeout(() => cerrar(pin), 120);
    };
    const tecla = e => { if (/^[0-9]$/.test(e.key)) pulsar(e.key); else if (e.key === "Backspace") pulsar("b"); else if (e.key === "Escape") pulsar("x"); };
    v.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pulsar(b.dataset.n); else if (e.target === v) cerrar(null); });
    addEventListener("keydown", tecla);
    document.body.appendChild(v);
  });
}
// Echa o quita el candado. ord(c, v) es la función de órdenes de cada página (devuelve true si fue bien).
async function alternarCandado(bloqueado, ord) {
  if (!bloqueado) return ord("bloqueo:bloquear");
  const pin = await pedirPin();
  if (pin) ord("bloqueo:desbloquear", pin);
}
