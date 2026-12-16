// El Puerto · sonido de las páginas (lo comparten la interfaz, el panel técnico, el editor y «Sin conexión").
// Suena en ESTE aparato (los altavoces del ordenador o del móvil), no en el altavoz Bluetooth de la Pi.
//
// - Banda sonora: cada página tiene la suya, en bucle: sonidoBanda("inicio" | "panel" | "editor").
// - Botón de silencio común (sonidoBoton): el estado vale para todas las páginas mientras la app esté abierta
//   (sessionStorage): al cambiar de página sigue sonando o callado según se quedó; al abrir la app de nuevo
//   empieza sonando.
// - Efectos de la interfaz: sonidoEfecto("clic"), etc. Al pulsar un botón suena:
//     · el de su atributo data-sonido="nombre" si lo tiene (data-sonido="" = sin sonido);
//     · "apagar" si deshace algo: el botón ya estaba activo (clase on / echado) o dice Apagar, Parar, Cortar,
//       Silencio, Quitar, Desactivar, Borrar, No…;
//     · "encender" si hace algo: dice Encender, Activar, Play, Grabar, Rearmar, Ambiente, Piano, Foto, Sí…;
//     · "clic" en el resto (abrir, cerrar, elegir…).
//   Las barras deslizantes hacen "deslizador" al moverlas (más agudo cuanto más alto el valor).
//   El pulpo usa: pulpo_salto, pulpo_aterriza, pulpo_coge, pulpo_cae, pulpo_agacha, pulpo_portatil, pulpo_tecla.
// - El botón de silencio calla todo lo de la página: banda y efectos (clics, barras, pulpo).
// - sonidoCallarBanda(): pausa solo la banda (cuando la Pi empieza otro sonido) sin tocar el botón ni los
//   efectos; la banda vuelve al pulsar el botón.
//
// Archivos: web/musica/ (bandas) y web/efectos/ (efectos), junto a este archivo. Solo se piden los que están
// en estas listas. Los efectos los genera 19_Interfaces_Control/sonidos_app/generar_efectos.py (8 bits, propios).
// Para añadir una banda: copiar el archivo en web/musica/ y apuntarlo aquí (p. ej. inicio: "inicio.mp3").
const SON_MUSICA = {};    // inicio: "inicio.mp3", panel: "panel.mp3", editor: "editor.mp3"
const SON_EFECTOS = Object.fromEntries(["clic", "encender", "apagar", "deslizador", "pulpo_salto", "pulpo_aterriza",
  "pulpo_coge", "pulpo_cae", "pulpo_agacha", "pulpo_portatil", "pulpo_tecla"].map(n => [n, n + ".wav"]));
const SON_BASE = new URL(".", document.currentScript ? document.currentScript.src : location.href).href;   // .../web/
const SON_VOL_MUSICA = .5, SON_VOL_EFECTOS = .7;

let sonActivo = sessionStorage.getItem("pto_sonido") !== "0";
let sonBanda = null;
let sonBandaPausada = false;   // callada por un sonido de la Pi (no por el botón)
const sonOyentes = [];

function sonAplicar() {
  if (!sonBanda) return;
  if (!sonActivo || sonBandaPausada) { sonBanda.pause(); return; }
  sonBanda.play().catch(() => {   // el navegador no deja sonar sin un primer toque en la página: suena con el primero
    addEventListener("pointerdown", () => { if (sonActivo && !sonBandaPausada && sonBanda) sonBanda.play().catch(() => {}); }, { once: true, capture: true });
  });
}
function sonidoBanda(nombre) {
  const f = SON_MUSICA[nombre]; if (!f) return;
  sonBanda = new Audio(SON_BASE + "musica/" + f); sonBanda.loop = true; sonBanda.volume = SON_VOL_MUSICA;
  sonAplicar();
}
function sonidoActivo(v) {
  if (v === undefined) return sonActivo;
  sonActivo = !!v; sessionStorage.setItem("pto_sonido", sonActivo ? "1" : "0"); sonAplicar();
  sonOyentes.forEach(f => f(sonActivo));
}
function sonidoAlternar() {
  if (sonActivo && sonBandaPausada && sonBanda) { sonBandaPausada = false; sonAplicar(); return; }   // vuelve la banda
  sonBandaPausada = false; sonidoActivo(!sonActivo);
}
function sonidoCallarBanda() { sonBandaPausada = true; sonAplicar(); }
function sonidoAlCambiar(f) { sonOyentes.push(f); }
// efectos con Web Audio (sin retraso; cada archivo se descarga una vez)
let sonCtx = null; const sonBuf = {};
function sonidoEfecto(nombre, tono = 1) {
  const f = SON_EFECTOS[nombre]; if (!sonActivo || !f) return;
  try {
    sonCtx = sonCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (sonCtx.state !== "running") sonCtx.resume();
    if (!sonBuf[nombre]) sonBuf[nombre] = fetch(SON_BASE + "efectos/" + f).then(r => r.arrayBuffer()).then(b => sonCtx.decodeAudioData(b));
    sonBuf[nombre].then(buf => {
      const s = sonCtx.createBufferSource(), g = sonCtx.createGain();
      s.buffer = buf; s.playbackRate.value = tono; g.gain.value = SON_VOL_EFECTOS;
      s.connect(g).connect(sonCtx.destination); s.start();
    }).catch(() => {});
  } catch (e) {}
}
// Sonido de la Pi en este aparato: si el altavoz no está en la Pi, al pulsar un botón de sonido la interfaz
// abre /api/audio/web y la Pi le manda lo que suena (22050 Hz, mono). Se queda abierto para lo siguiente, y
// las otras páginas (panel, editor, vuelta a la interfaz) lo vuelven a abrir al cargar (sonidoSeguirPi), así el
// ambiente o el piano siguen al cambiar de página.
let piAudio = null;
function sonidoOirPi() {
  sessionStorage.setItem("pto_oir_pi", "1");
  if (piAudio) { if (piAudio.ctx.state !== "running") piAudio.ctx.resume(); return piAudio.abierto; }
  const ctx = new (window.AudioContext || window.webkitAudioContext)();   // creado en el toque: el navegador deja sonar
  ctx.resume();
  piAudio = { ctx, siguiente: 0, abierto: null };
  const tocar = (m, tasa) => {
    if (ctx.state !== "running") return;   // aún sin permiso para sonar: no se amontona
    const buf = ctx.createBuffer(1, m.length, tasa), d = buf.getChannelData(0);
    for (let i = 0; i < m.length; i++) d[i] = m[i] / 32768;
    const ahora = ctx.currentTime;
    if (piAudio.siguiente < ahora + .05 || piAudio.siguiente > ahora + 1.5) piAudio.siguiente = ahora + .3;   // colchón de 0,3 s
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination); s.start(piAudio.siguiente);
    piAudio.siguiente += buf.duration;
  };
  const abrir = () => new Promise(listo => {
    fetch("/api/audio/web", { cache: "no-store" }).then(async r => {
      if (!r.ok || !r.body) throw new Error("sin sonido");
      const tasa = +r.headers.get("X-Tasa") || 22050; listo(); dispatchEvent(new Event("pto-oirpi"));
      const lector = r.body.getReader(); let resto = null;
      for (;;) {
        const { value, done } = await lector.read(); if (done) break;
        let b = value;
        if (resto) { const u = new Uint8Array(resto.length + b.length); u.set(resto); u.set(b, resto.length); b = u; resto = null; }
        if (b.length % 2) { resto = b.slice(b.length - 1); b = b.subarray(0, b.length - 1); }
        if (b.length) tocar(new Int16Array(b.slice().buffer), tasa);
      }
      throw new Error("cerrado");
    }).catch(() => { listo(); setTimeout(abrir, 3000); });   // se cortó: se vuelve a abrir
  });
  piAudio.abierto = abrir();
  return piAudio.abierto;
}
function sonidoSeguirPi() {
  if (sessionStorage.getItem("pto_oir_pi") !== "1") return;
  sonidoOirPi();
  // si el navegador no deja sonar sin tocar la página, suena con el primer toque
  if (piAudio.ctx.state !== "running") addEventListener("pointerdown", () => piAudio.ctx.resume(), { once: true, capture: true });
}
// el botón de silencio (cada página le pone su clase de botón)
function sonidoBoton(clase) {
  return `<button class="${clase} ${sonActivo ? "echado" : ""}" data-sonido="" title="${sonActivo ? "Sonido de la app: activado (toca para silenciar)" : "Sonido de la app: silenciado (toca para activarlo)"}" onclick="sonidoAlternar()">${icono(sonActivo ? "altavoz" : "silencio", {}, "")}</button>`;
}
// qué sonido hace un botón (ver arriba)
const SON_DESHACE = /^\W*(apagar|parar|cortar|silencio|quitar|desactivar|borrar|no\b|cancelar|salir sin)/i;
const SON_HACE = /^\W*(encender|activar|play|grabar|rearmar|ambiente|amb\b|amb\+|piano|foto|s[ií]\b|guardar|conectar|echar|c[aá]lida|roja)/i;
function sonidoDeBoton(b) {
  if (b.dataset.sonido !== undefined) return b.dataset.sonido;
  const txt = (b.textContent || "").trim() || b.title || "";
  if (b.classList.contains("on") || b.classList.contains("echado") || SON_DESHACE.test(txt)) return "apagar";
  if (SON_HACE.test(txt)) return "encender";
  return "clic";
}
addEventListener("pointerdown", e => {
  const b = e.target.closest && e.target.closest("button, [data-sonido], [onclick]");   // [onclick]: los 6 bloques, etc.
  if (!b || b.disabled) return;
  const n = sonidoDeBoton(b);
  if (n) sonidoEfecto(n);
}, true);
// barras deslizantes: un tic al moverlas (como mucho cada 45 ms), más agudo cuanto más alto
let sonTic = 0;
addEventListener("input", e => {
  const r = e.target; if (!r || r.type !== "range" || performance.now() - sonTic < 45) return;
  sonTic = performance.now();
  const min = +r.min || 0, max = r.max === "" ? 100 : +r.max, f = max > min ? (r.value - min) / (max - min) : .5;
  sonidoEfecto("deslizador", .7 + .8 * f);
}, true);
