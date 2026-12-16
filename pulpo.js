// El Puerto · pulpo animado (compartido por la interfaz y la pantalla «Sin conexión»).
// Necesita de la página: $ (buscar por id), MOVIL y animaciones.
// ---------------------------------------------------------------- pulpo animado (junto a «El Puerto»)
// Frames limpiados a mano de la imagen del usuario (generada con IA). k borde, R rojo, H brillo, D sombra.
// Reposo: alterna dos posturas de tentáculos y parpadea a ratos (en el móvil, solo con las animaciones activadas).
// Al tocarlo salta: se agacha, se estira, sube, cae estirado, aterriza aplastado y se recoloca.
const PULPO = {"reposo":["...kkkkkkk...","..kRHHRRRRk..",".kRHRRRRRRRk.",".kRRRRRRRRRk.","kRRRRRRRRRRRk","kRRkRRRRRkRRk","kRRkRRRRRkRRk","kRRkRRRRRkRDk",".kRRRRRRRRDk.","kRRkRRkRRkRDk","kkk.kk.kk.kkk"],"reposo2":["...kkkkkkk...","..kRHHRRRRk..",".kRHRRRRRRRk.",".kRRRRRRRRRk.","kRRRRRRRRRRRk","kRRkRRRRRkRRk","kRRkRRRRRkRRk","kRRkRRRRRkRDk",".kRRRRRRRRDk.","kRRkRRkRRkRDk","kk.kk.k.kk.kk"],"parpadeo":["...kkkkkkk...","..kRHHRRRRk..",".kRHRRRRRRRk.",".kRRRRRRRRRk.","kRRRRRRRRRRRk","kRRRRRRRRRRRk","kRkkRRRRRkkRk","kRRRRRRRRRRDk",".kRRRRRRRRDk.","kRRkRRkRRkRDk","kkk.kk.kk.kkk"],"agacha":["....kkkkkkk....","...kRHHRRRRk...","..kRHRRRRRRRk..","..kRRRRRRRRRk..",".kRRRRRRRRRRRk.",".kRRkkRRRkkRRk.",".kRRRRRRRRRRDk.","..kRkRRRRRkRk..","kRRkRRkkkRRkRDk",".kk.kk...kk.kk."],"estira":["...kkkkkk...","..kRHHRRRk..",".kRHRRRRRRk.",".kRRRRRRRRk.","kRRkRRRRkRRk","kRRkRRRRkRRk","kRRkRRRRkRRk","kRRRRRRRRRRk","kRRRRRRRRRDk",".kRRRRRRRDk.",".kRkRkkRkRk.",".kRkRkkRkRk.","kRkkRkkRkkRk","kk.kRkkRk.kk","...kk..kk..."],"aire":["....kkkkkk....","...kRHHRRRk...","..kRHRRRRRRk..","..kRRRRRRRRk..",".kRRkRRRRkRRk.",".kRRkRRRRkRRk.",".kRRkRRRRkRRk.",".kRRRRRRRRRRk.",".kRRRRRRRRRDk.","..kRRRRRRRDk..",".kkRkRkkRkRkk.","kRRkkRkkRkkRRk",".kkkRk..kRkkk.","...kRk..kRk...","....k....k...."],"aterriza":["....kkkkkkk....","...kRHHRRRRk...","..kRHRRRRRRRk..","..kRRRRRRRRRk..",".kRRRRRRRRRRRk.",".kRRkkRRRkkRRk.",".kRRRRRRRRRRDk.","kRkRRRRRRRRDkRk","kRRkkRRkRRkkRRk",".kkkRRk.kRRkkk.","....kk...kk...."]};
const PULPO_COL = { k: "#1b1440", R: "#e8325a", H: "#ff8fb0", D: "#a81c46", g: "#8d97b5", G: "#c9d0e4", W: "#ffffff", L: "#ffd0de" };
const PULPO_SVG = {};
// efectos de sonido del pulpo (sonido.js; si la página no lo tiene, no hace nada)
const pulpoSuena = n => { if (typeof sonidoEfecto === "function") sonidoEfecto(n); };
function pulpoSVG(n) {
  if (PULPO_SVG[n]) return PULPO_SVG[n];
  const g = PULPO[n], w = g[0].length, ox = Math.floor((16 - w) / 2), oy = 15 - g.length; let r = "";
  g.forEach((fila, y) => { let x = 0; while (x < w) { const ch = fila[x]; let l = 1; while (x + l < w && fila[x + l] === ch) l++;
    if (ch !== ".") r += `<rect x="${ox + x}" y="${oy + y}" width="${l}" height="1" fill="${PULPO_COL[ch]}"/>`; x += l; } });
  return (PULPO_SVG[n] = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">${r}</svg>`);
}
// cada pulpo (el de la cabecera, el de la casilla y el grande) tiene su propio estado P
const raton = { x: -9999, y: -9999 };
const nuevoEstado = el => ({ el, frame: "", saltando: false, paso: 0, t: null, base: "reposo", clicT: 0, muerto: false });
// ordenador: con el ratón cerca, el pulpo lo mira (los ojos se mueven un píxel hacia él)
function pulpoMirada(P, base) {
  const mx = raton.x, my = raton.y; if ((MOVIL && !P.completo) || !P.el || !PULPO_OJOS[base]) return base;
  const r = P.el.getBoundingClientRect(), vx = mx - (r.left + r.width / 2), vy = my - (r.top + r.height * .6), d = Math.hypot(vx, vy);
  if (d > Math.max(280, r.width * 2.5) || d < r.width * .35) return base;
  const dx = Math.abs(vx) > d * .38 ? Math.sign(vx) : 0, dy = Math.abs(vy) > d * .45 ? Math.sign(vy) : 0;
  if (!dx && !dy) return base;
  const n = `${base}|${dx}|${dy}`;
  if (!PULPO[n]) {
    const { f: [y0, y1], c: cols } = PULPO_OJOS[base], g = PULPO[base].map(f => f.split(""));
    for (let y = y0; y <= y1; y++) for (const x of cols) g[y][x] = "R";
    for (let y = y0; y <= y1; y++) for (const x of cols) g[y + dy][x + dx] = "k";
    PULPO[n] = g.map(f => f.join(""));
  }
  return n;
}
// dónde están los ojos en cada dibujo (filas de arriba a abajo y columnas), para mirar y parpadear
const PULPO_OJOS = { reposo: { f: [5, 7], c: [3, 9] }, reposo2: { f: [5, 7], c: [3, 9] }, estira: { f: [4, 6], c: [3, 8] }, agacha_ojos: { f: [4, 5], c: [4, 10] } };
// aplastado con los ojos abiertos (flecha abajo): puede mirar al ratón; para parpadear usa «agacha», que los tiene entornados
PULPO.agacha_ojos = (() => { const g = PULPO.agacha.map(f => f.split(""));
  for (const x of [4, 5, 9, 10]) g[5][x] = "R";
  for (let y = 4; y <= 5; y++) for (const x of [4, 10]) g[y][x] = "k";
  return g.map(f => f.join("")); })();
// estirado con los ojos cerrados (parpadeo mientras se le tiene levantado)
PULPO.estira_parpadeo = (() => { const { f: [y0, y1], c: cols } = PULPO_OJOS.estira, g = PULPO.estira.map(f => f.split(""));
  for (let y = y0; y <= y1; y++) for (const x of cols) g[y][x] = "R";
  for (const x of cols) { g[y0 + 1][x] = "k"; g[y0 + 1][x + (x < 6 ? -1 : 1)] = "k"; }
  return g.map(f => f.join("")); })();
function pulpoPon(P, n, alto = 0) {
  const el = P.el; if (!el || P.muerto) return;
  if (P.frame !== n) { el.innerHTML = pulpoSVG(n); P.frame = n; }
  const celda = el.getBoundingClientRect().width / 16 || 2.75;
  el.firstChild.style.transform = alto ? `translateY(${-Math.round(alto) * celda}px)` : "";
}
function pulpoReposo(P) {
  clearTimeout(P.t); if (P.saltando || P.muerto) return;
  if (P.agachado) {   // aplastado con la flecha abajo: sigue mirando y parpadeando
    P.base = "agacha_ojos";
    if (Math.random() < .12) { pulpoPon(P, "agacha"); P.t = setTimeout(() => pulpoReposo(P), 140); return; }
    pulpoPon(P, pulpoMirada(P, P.base)); P.t = setTimeout(() => pulpoReposo(P), 650); return; }
  if (MOVIL && !animaciones) { pulpoPon(P, "reposo"); return; }
  P.paso++;
  if (Math.random() < .09) { pulpoPon(P, "parpadeo"); P.t = setTimeout(() => pulpoReposo(P), 140); return; }
  P.base = P.paso % 2 ? "reposo2" : "reposo"; pulpoPon(P, pulpoMirada(P, P.base)); P.t = setTimeout(() => pulpoReposo(P), 650);
}
const pulpoCuadro = f => setTimeout(() => f(performance.now()), 16);   // un paso de animación (~60 por segundo)
// un toque = salto; dos toques seguidos = saca el portátil, teclea con ganas y lo guarda
function pulpoClic(P) {
  if (P.saltando) return;
  if (P.clicT) { clearTimeout(P.clicT); P.clicT = 0; pulpoPortatil(P); return; }
  P.clicT = setTimeout(() => { P.clicT = 0; pulpoSalta(P); }, 240);
}
// dibujos del portátil: el pulpo (mirando abajo, a la pantalla) detrás de la tapa, vista por detrás
function pulpoEscena(nombre, { tapa = "abierta", baja = 0, chispa = 0 } = {}) {
  if (PULPO[nombre]) return nombre;
  const L = Array.from({ length: 15 }, () => Array(16).fill("."));
  const pon = (x0, y0, filas) => filas.forEach((f, y) => [...f].forEach((ch, x) => {
    const yy = y0 + y, xx = x0 + x; if (ch !== "." && yy >= 0 && yy < 15 && xx >= 0 && xx < 16) L[yy][xx] = ch; }));
  const cuerpo = PULPO["reposo"].map(f => f.split(""));
  for (let y = 5; y <= 7; y++) for (const x of [3, 9]) cuerpo[y][x] = "R";      // ojos más cortos, mirando abajo, a la pantalla
  for (let y = 6 - baja; y <= 7 - baja; y++) for (const x of [3, 9]) cuerpo[y][x] = "k";   // al bajar la cabeza, los ojos siguen a la vista
  if (tapa === "abierta") [4, 5, 6, 7, 8].forEach(x => { if (cuerpo[7][x] === "R") cuerpo[7][x] = "L"; });   // la pantalla le ilumina la cara
  pon(1, 2 + baja, cuerpo.map(f => f.join("")));   // sentado un poco más alto, detrás del portátil
  if (tapa === "abierta") pon(3, 10, ["kkkkkkkkk", "kgggggggk", "kgggGgggk", "kgggggggk"]);
  if (tapa === "media") pon(3, 12, [".kkkkkkk.", "kgggGgggk"]);
  if (tapa === "cerrada") pon(3, 13, ["kGGGGGGGk"]);
  pon(2, 14, ["kkkkkkkkkkk"]);
  if (chispa === 1) pon(1, 0, ["W.", ".W"]);       // «¡tac!» sobre la cabeza, a un lado y a otro
  if (chispa === 2) pon(13, 0, [".W", "W."]);
  PULPO[nombre] = L.map(f => f.join("")); return nombre;
}
function pulpoPortatil(P) {
  P.saltando = true; clearTimeout(P.t); pulpoSuena("pulpo_portatil");
  const p = [[pulpoEscena("pt_cerrado", { tapa: "cerrada" }), 160], [pulpoEscena("pt_medio", { tapa: "media" }), 110]];
  for (let i = 0; i < 16; i++) p.push([pulpoEscena(`pt_teclea${i % 2}${i % 4 === 1 ? "a" : i % 4 === 3 ? "b" : ""}`,
    { baja: i % 2, chispa: i % 4 === 1 ? 1 : i % 4 === 3 ? 2 : 0 }), i % 8 === 7 ? 260 : 110]);   // ráfagas de tecleo con pausas
  p.push([pulpoEscena("pt_abierto", {}), 380], ["pt_medio", 110], ["pt_cerrado", 160], ["agacha", 110], ["reposo2", 90]);
  const sigue = i => { if (i >= p.length) { P.saltando = false; pulpoReposo(P); return; }
    if (/^pt_teclea/.test(p[i][0]) && i % 2 === 0) pulpoSuena("pulpo_tecla");
    pulpoPon(P, p[i][0]); setTimeout(() => sigue(i + 1), p[i][1]); };
  sigue(0);
}
function pulpoSalta(P) {
  P.agachado = false; if (P.saltando) return; P.saltando = true; clearTimeout(P.t); pulpoSuena("pulpo_salto");
  const SUBE = 9, VUELO = 460;   // altura en píxeles del dibujo y tiempo en el aire (ms)
  const pasos = [["agacha", 90], ["agacha", 70, "vuelo"], ["aterriza", 110], ["reposo2", 90], ["reposo", 0]];
  const sigue = i => { const [n, ms, vuelo] = pasos[i]; pulpoPon(P, n); if (n === "aterriza") pulpoSuena("pulpo_aterriza");
    if (vuelo) { const t0 = performance.now();
      const vuela = ahora => { const f = Math.min(1, (ahora - t0) / VUELO), y = 4 * f * (1 - f) * SUBE;
        pulpoPon(P, f < .3 || f > .78 ? "estira" : "aire", y);
        if (f < 1) pulpoCuadro(vuela); else sigue(i + 1); };
      setTimeout(() => pulpoCuadro(vuela), ms); return; }
    if (i === pasos.length - 1) { P.saltando = false; pulpoReposo(P); return; }
    setTimeout(() => sigue(i + 1), ms); };
  sigue(0);
}
// ordenador: un clic = salto; mantener pulsado = levantarlo un poco (cuelgan los tentáculos) y al soltar se cae
function pulpoAgarra(P, ev) {
  if (P.saltando) return;
  const el = P.el, y0 = ev.clientY, celda = el.getBoundingClientRect().width / 16 || 2.75;
  let alzado = false, alto = 0, meta = 0, anim = 0, ojos = 0, cerrados = false;
  const cara = () => cerrados ? "estira_parpadeo" : pulpoMirada(P, "estira");
  const sube = () => { alto += (meta - alto) * .35; if (Math.abs(meta - alto) < .05) alto = meta;
    pulpoPon(P, cara(), alto); anim = alto !== meta ? pulpoCuadro(sube) : 0; };
  const parpadea = () => { if (Math.random() < .12) { cerrados = true; pulpoPon(P, cara(), alto);
      ojos = setTimeout(() => { cerrados = false; pulpoPon(P, cara(), alto); ojos = setTimeout(parpadea, 650); }, 140); }
    else ojos = setTimeout(parpadea, 650); };
  const alza = () => { if (alzado) return; alzado = true; P.saltando = true; clearTimeout(P.t);
    el.style.cursor = "var(--c-agarra, grabbing)"; meta = 3; pulpoSuena("pulpo_coge"); sube(); ojos = setTimeout(parpadea, 650); };
  const t = setTimeout(alza, 180);
  const mueve = e => { raton.x = e.clientX; raton.y = e.clientY;
    if (!alzado && y0 - e.clientY > 4) { clearTimeout(t); alza(); }
    if (alzado) { meta = Math.max(2, Math.min(6, 3 + (y0 - e.clientY) / celda)); if (!anim) sube(); } };
  const suelta = () => { clearTimeout(t); removeEventListener("pointermove", mueve); removeEventListener("pointerup", suelta); removeEventListener("pointercancel", suelta);
    el.style.cursor = ""; clearTimeout(anim); clearTimeout(ojos);
    if (!alzado) { pulpoClic(P); return; }
    const h0 = alto, t0 = performance.now(), dur = 60 + 45 * Math.sqrt(h0);   // caída con gravedad
    const cae = ahora => { const f = Math.min(1, (ahora - t0) / dur); pulpoPon(P, "estira", h0 * (1 - f * f));
      if (f < 1) { pulpoCuadro(cae); return; }
      pulpoPon(P, "aterriza"); pulpoSuena("pulpo_cae"); setTimeout(() => { pulpoPon(P, "reposo2"); setTimeout(() => { P.saltando = false; pulpoReposo(P); }, 90); }, 110); };
    pulpoCuadro(cae); };
  addEventListener("pointermove", mueve); addEventListener("pointerup", suelta); addEventListener("pointercancel", suelta);
}
// crea un pulpo vivo dentro de «el»: reposo, mirada, salto, levantarlo y portátil
// «completo»: también en el móvil se puede levantar y te mira (pantalla «Sin conexión»)
function pulpoNuevo(el, completo = false) { const P = nuevoEstado(el); P.completo = completo;
  el.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation();
    raton.x = ev.clientX; raton.y = ev.clientY; if (MOVIL && !completo) pulpoClic(P); else pulpoAgarra(P, ev); });
  el.addEventListener("click", ev => ev.stopPropagation());
  if (!MOVIL || completo) addEventListener("pointermove", () => { if (!P.saltando && !P.muerto && P.frame.split("|")[0] === P.base) pulpoPon(P, pulpoMirada(P, P.base)); }, { passive: true });
  pulpoReposo(P); return P; }
function pulpoQuita(P) { P.muerto = true; clearTimeout(P.t); clearTimeout(P.clicT); }
let pulpo = null;
addEventListener("pointermove", ev => { raton.x = ev.clientX; raton.y = ev.clientY; }, { passive: true, capture: true });
