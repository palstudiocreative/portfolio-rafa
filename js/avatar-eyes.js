/* ==========================================================================
   avatar-eyes.js — da vida a la imagen fija del avatar sin vídeo:
   · parpadea de vez en cuando
   · alterna entre mirar el portátil y mirar a cámara (y pequeños vistazos)
   Se pinta en un lienzo encima de la imagen y SOLO en la zona de los ojos.
   Coordenadas en píxeles de img/sobre/avatar.webp (1146 × 1142).
   ========================================================================== */

const EYES = [
  // cx, cy, rx, ry: hueco del ojo · ix, iy, ir: iris en la imagen · look: cuánto se mueve el iris para mirar a cámara
  { cx: 530, cy: 320.5, rx: 31, ry: 11, ix: 543, iy: 321, ir: 15, look: -11 },
  { cx: 636, cy: 320.5, rx: 31, ry: 11, ix: 620, iy: 321, ir: 15, look: 13 },
];

export function initAvatarEyes(img, canvas) {
  const ctx = canvas.getContext("2d");
  const src = document.createElement("canvas");
  const sctx = src.getContext("2d", { willReadFrequently: true });
  let skin = [], ready = false;

  function prepare() {
    canvas.width = src.width = img.naturalWidth;
    canvas.height = src.height = img.naturalHeight;
    sctx.drawImage(img, 0, 0);
    EYES.forEach((e, i) => {
      // caja del ojo
      const x0 = Math.round(e.cx - e.rx - 4), y0 = Math.round(e.cy - e.ry - 2);
      const w = Math.round((e.rx + 4) * 2), h = Math.round(e.ry * 2 + 4);
      const d = sctx.getImageData(x0, y0, w, h).data;
      // máscara = lo que NO es piel (blanco del ojo + iris), sacado de la propia imagen
      const m = document.createElement("canvas");
      m.width = w; m.height = h;
      const mctx = m.getContext("2d");
      const md = mctx.createImageData(w, h);
      const rows = [];
      for (let y = 0; y < h; y++) {
        let r = 0, g = 0, b = 0, n = 0;
        for (let x = 0; x < w; x++) {
          const k = (y * w + x) * 4, R = d[k], G = d[k + 1], B = d[k + 2], L = (R + G + B) / 3;
          const dx = (x0 + x - e.cx) / (e.rx + 2), dy = (y0 + y - e.cy) / (e.ry + 1.5);
          const inside = dx * dx + dy * dy <= 1;
          const eye = inside && (R - B < 80 || L < 80);
          md.data[k + 3] = eye ? 255 : 0;
          if (eye && L > 120) { r += R; g += G; b += B; n++; }
        }
        rows.push(n ? [r / n, g / n, b / n] : null);
      }
      // filas sin blanco visible: copia la más cercana
      for (let y = 0; y < h; y++) if (!rows[y]) rows[y] = rows.slice(y).find(Boolean) || rows.slice(0, y).reverse().find(Boolean) || [200, 170, 150];
      mctx.putImageData(md, 0, 0);
      // suaviza un poco el borde de la máscara
      const ms = document.createElement("canvas");
      ms.width = w; ms.height = h;
      const msc = ms.getContext("2d");
      // borde medio transparente hacia fuera, interior totalmente opaco (si no, se transparenta el iris original)
      msc.globalAlpha = 0.3;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) msc.drawImage(m, ox, oy);
      msc.globalAlpha = 1; msc.drawImage(m, 0, 0);
      const buf = document.createElement("canvas");
      buf.width = w; buf.height = h;
      e.box = { x0, y0, w, h, mask: ms, rows, buf, bctx: buf.getContext("2d") };
      skin[i] = avg(e.cx - 12, e.cy - e.ry - 10, 24, 4);
    });
    ready = true;
  }
  function avg(x, y, w, h) {
    const d = sctx.getImageData(x, y, w, h).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    return [r / n, g / n, b / n];
  }
  const rgb = (c, k = 1) => `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`;

  // estado animado
  let gaze = 0, gazeT = 0, glanceX = 0, glanceT = 0, blink = 0, blinkStart = -1;
  let nextBlink = 1.5, nextGaze = 2.5, t0 = performance.now();

  function drawEye(e, i) {
    const { x0, y0, w, h, mask, rows, buf, bctx } = e.box;
    ctx.clearRect(x0 - 3, y0 - 12, w + 6, h + 16);
    const dx = gaze * e.look + glanceX;
    const dy = -gaze * 1.2;
    if (Math.abs(dx) < 0.3 && blink < 0.02) return; // tal cual: se ve la imagen original

    // 1) blanco del ojo, fila a fila con su color real (incluye la sombra del párpado)
    bctx.globalCompositeOperation = "source-over";
    bctx.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y++) { bctx.fillStyle = rgb(rows[y]); bctx.fillRect(0, y, w, 1); }
    // 2) iris recortado de la imagen original y desplazado
    bctx.save();
    bctx.beginPath();
    bctx.arc(e.ix - x0 + dx, e.iy - y0 + dy, e.ir, 0, Math.PI * 2);
    bctx.clip();
    bctx.drawImage(src, e.ix - e.ir - 1, e.iy - e.ir - 1, e.ir * 2 + 2, e.ir * 2 + 2, e.ix - e.ir - 1 - x0 + dx, e.iy - e.ir - 1 - y0 + dy, e.ir * 2 + 2, e.ir * 2 + 2);
    bctx.restore();
    // sombra del párpado de arriba
    const sh = bctx.createLinearGradient(0, 0, 0, 7);
    sh.addColorStop(0, "rgba(40,15,5,.5)");
    sh.addColorStop(1, "rgba(40,15,5,0)");
    bctx.fillStyle = sh;
    bctx.fillRect(0, 0, w, 7);
    // 3) solo dentro de la forma real del ojo
    bctx.globalCompositeOperation = "destination-in";
    bctx.drawImage(mask, 0, 0);
    ctx.drawImage(buf, x0, y0);

    // 4) párpado al parpadear (tapa también las pestañas de arriba)
    if (blink > 0.02) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(e.cx, e.cy, e.rx + 3, e.ry + 4, 0, 0, Math.PI * 2);
      ctx.clip();
      const top = e.cy - e.ry - 5, lid = top + (e.ry * 2 + 7) * blink;
      ctx.fillStyle = rgb(skin[i]);
      ctx.fillRect(e.cx - e.rx - 4, top, e.rx * 2 + 8, lid - top);
      ctx.restore();
      ctx.strokeStyle = "rgba(25,10,4,.85)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(e.cx - e.rx, lid - 2);
      ctx.quadraticCurveTo(e.cx, lid + 2.5, e.cx + e.rx, lid - 2);
      ctx.stroke();
    }
  }

  let visible = true, running = false;
  function frame(now) {
    if (!visible) { running = false; return; }
    requestAnimationFrame(frame);
    const t = (now - t0) / 1000;

    // parpadeo: cierra rápido, abre un poco más lento; a veces doble
    if (t > nextBlink && blinkStart < 0) blinkStart = t;
    if (blinkStart >= 0) {
      const p = (t - blinkStart) / 0.2;
      blink = p < 0.4 ? p / 0.4 : p < 1 ? 1 - (p - 0.4) / 0.6 : 0;
      if (p >= 1) {
        blinkStart = -1;
        nextBlink = t + (Math.random() < 0.18 ? 0.25 : 2.2 + Math.random() * 3.5);
      }
    }
    // mirada: portátil ↔ cámara, con transición suave
    if (t > nextGaze) {
      gazeT = gazeT ? 0 : 1;
      if (gazeT === 1) nextBlink = Math.min(nextBlink, t + 0.05); // parpadea al levantar la vista
      nextGaze = t + (gazeT ? 2.8 + Math.random() * 2.5 : 1.8 + Math.random() * 2.2);
      glanceT = 0;
    }
    // pequeños vistazos mientras mira a cámara
    if (gazeT === 1 && Math.random() < 0.004) glanceT = (Math.random() - 0.5) * 6;
    gaze += (gazeT - gaze) * 0.16;
    glanceX += (glanceT - glanceX) * 0.2;

    if (ready) for (let i = 0; i < EYES.length; i++) drawEye(EYES[i], i);
  }

  const start = () => {
    if (!running && visible) { running = true; requestAnimationFrame(frame); }
  };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; start(); }).observe(canvas);
  const go = () => { prepare(); start(); };
  if (img.complete && img.naturalWidth) go();
  else img.addEventListener("load", go, { once: true });
}
