/* ==========================================================================
   halftone.js — el nombre de la portada dibujado con puntos de trama.
   · Entrada: los puntos empiezan dispersos como polvo y vuelan hasta formar
     el nombre.
   · Interacción: cerca del ratón (o del dedo) los puntos se apartan, cambian
     de tamaño y dejan estela si lo mueves rápido.
   ========================================================================== */

// polvo compartido con la cortina de main.js: mismo azar (semilla fija) y
// mismo reloj, para que los puntos no cambien de sitio entre una y otra
export function dustRand(seed = 20260) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const dustClock = () => (Date.now() % 1e7) / 1000;

export function createHalftone(canvas, { lines = ["Rafael", "Palacios"], align = "alternate", top: topOpt, bottom: bottomOpt, saveN = true, lineGap: gapOpt, overlap: overlapOpt, padX: padOpt, onLayout } = {}) {
  const ctx = canvas.getContext("2d");
  const off = document.createElement("canvas");
  const octx = off.getContext("2d", { willReadFrequently: true });

  let W = 0, H = 0, dpr = 1, cell = 8, cols = 0, rows = 0;
  let grid = new Float32Array(0); // tinta de cada celda
  // Puntos del nombre (solo celdas con tinta)
  let N = 0, hx, hy, hb, sd, sx, sy;
  let assemble = 0; // 0 = dispersos · 1 = nombre formado
  let color = "#eeece6";
  let visible = true, time = 0;

  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, vx: 0, vy: 0, power: 0, tpower: 0 };

  const ease = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)); // expo.out

  // Dibuja una línea letra a letra, con las letras montadas unas sobre otras
  function drawLine(text, size, x, y, overlap) {
    let cx = x;
    for (const ch of text) {
      octx.fillText(ch, cx, y);
      cx += octx.measureText(ch).width - size * overlap;
    }
  }
  function lineWidth(text, size, overlap) {
    let w = 0;
    for (const ch of text) w += octx.measureText(ch).width - size * overlap;
    return w + size * overlap;
  }

  function layout() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    const mobile = W < 700;
    cell = Math.max(4, Math.round(W / (mobile ? 96 : 160)));
    cols = Math.ceil(W / cell);
    rows = Math.ceil(H / cell);

    const S = 4; // resolución del lienzo oculto por celda
    off.width = cols * S;
    off.height = rows * S;
    const s = S / cell;
    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.clearRect(0, 0, off.width, off.height);
    octx.fillStyle = "#000";
    octx.textBaseline = "alphabetic";

    const overlap = overlapOpt ?? (mobile ? 0.03 : 0.085); // cuánto se montan las letras (en móvil menos, para que se lea)
    const padX = padOpt ?? Math.max(14, W * 0.02);
    const top = topOpt ?? (mobile ? 70 : 74);
    const bottom = bottomOpt ?? (mobile ? 110 : 120);
    const avail = W - padX * 2;
    const lineGap = gapOpt ?? 0.94; // interlineado: las dos líneas no llegan a tocarse

    octx.font = `ultra-condensed 900 100px Archivo`;
    const widest = Math.max(...lines.map((l) => lineWidth(l, 100, overlap)));
    const byW = (avail / widest) * 100;
    const byH = (H - top - bottom) / (0.78 + lineGap * (lines.length - 1));
    const size = Math.min(byW, byH);

    octx.scale(s, s);
    octx.font = `ultra-condensed 900 ${size}px Archivo`;
    const blockH = size * (0.78 + lineGap * (lines.length - 1));
    const y0 = top + (H - top - bottom - blockH) / 2 + size * 0.78;
    // ancho real del texto dibujado (Safari no estrecha la letra en el lienzo igual que Chrome)
    if (onLayout) onLayout({ right: cell + padX + Math.max(...lines.map((l) => lineWidth(l, size, overlap) - size * overlap)) });
    lines.forEach((line, i) => {
      const lw = lineWidth(line, size, overlap);
      const x = align === "left" || i % 2 === 0 ? padX : W - padX - lw;
      drawLine(line, size, x, y0 + i * size * lineGap, overlap);
    });

    const data = octx.getImageData(0, 0, off.width, off.height).data;
    grid = new Float32Array(cols * rows);
    const list = [];
    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        let sum = 0;
        for (let yy = 0; yy < S; yy++)
          for (let xx = 0; xx < S; xx++) sum += data[((cy * S + yy) * off.width + cx * S + xx) * 4 + 3];
        const v = sum / (S * S * 255);
        grid[cy * cols + cx] = v;
        if (v > 0.04) list.push(cx, cy, v);
      }
    }
    N = list.length / 3;
    hx = new Float32Array(N); hy = new Float32Array(N); hb = new Float32Array(N);
    sd = new Float32Array(N); sx = new Float32Array(N); sy = new Float32Array(N);
    const rnd = dustRand();
    for (let i = 0; i < N; i++) {
      hx[i] = list[i * 3] * cell + cell / 2;
      hy[i] = list[i * 3 + 1] * cell + cell / 2;
      hb[i] = list[i * 3 + 2];
      sd[i] = rnd();
      // posición inicial: polvo repartido por toda la pantalla
      sx[i] = rnd() * W;
      sy[i] = rnd() * H;
    }
    // la cortina del nombre usa este mismo número de puntos
    if (saveN) try { localStorage.setItem(`dustN-${Math.round(W)}x${Math.round(H)}`, String(N)); } catch (e) {}
    draw();
  }

  function draw() {
    const R = cell * (W < 700 ? 9 : 13);
    const R2 = R * R;
    const maxR = cell * 0.64;
    const speed = Math.min(Math.hypot(mouse.vx, mouse.vy), 60);
    const ang = Math.atan2(mouse.vy, mouse.vx);
    const ca = Math.cos(ang), sa = Math.sin(ang);

    const clk = dustClock();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    ctx.beginPath();

    for (let i = 0; i < N; i++) {
      // Entrada: cada punto sale con su propio retraso
      const t = Math.min(1, Math.max(0, (assemble * 1.7 - sd[i] * 0.7) / 1));
      const e = ease(t);
      let x = sx[i] + (hx[i] - sx[i]) * e;
      let y = sy[i] + (hy[i] - sy[i]) * e;

      // Mientras está disperso, el polvo flota y parpadea
      const dust = 1 - e;
      if (dust > 0) {
        x += Math.sin(clk * 0.6 + sd[i] * 30) * 14 * dust;
        y += Math.cos(clk * 0.5 + sd[i] * 20) * 14 * dust;
      }

      const dx = x - mouse.x, dy = y - mouse.y;
      const d2 = dx * dx + dy * dy;
      const f = d2 < R2 * 4 ? Math.exp(-d2 / R2) * mouse.power * e : 0;

      const wave = 1 + 0.07 * Math.sin(time * 1.6 + hx[i] * 0.02 + hy[i] * 0.015);
      let ink = hb[i] * wave * (1 - f * 0.7);
      let r = Math.min(1.25, ink) * maxR;
      // polvo: puntos pequeños que parpadean
      r = r * e + dust * maxR * (0.18 + 0.2 * (0.5 + 0.5 * Math.sin(clk * 3 + sd[i] * 50)));
      if (r < 0.25) continue;

      const d = Math.sqrt(d2) || 1;
      const push = f * cell * 2.4;
      x += (dx / d) * push - mouse.vx * f * 0.9;
      y += (dy / d) * push - mouse.vy * f * 0.9;

      if (speed > 6 && f > 0.15) {
        const st = 1 + (speed / 60) * f * 2.2;
        ctx.moveTo(x + ca * r * st, y + sa * r * st);
        ctx.ellipse(x, y, r * st, r / Math.sqrt(st), ang, 0, Math.PI * 2);
      } else {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }

    // Halo de trama alrededor del ratón (en las zonas sin letra)
    if (mouse.power > 0.02 && assemble > 0.9) {
      const mcx = Math.floor(mouse.x / cell), mcy = Math.floor(mouse.y / cell);
      const span = Math.ceil((R * 1.6) / cell);
      for (let cy = Math.max(0, mcy - span); cy < Math.min(rows, mcy + span); cy++) {
        for (let cx = Math.max(0, mcx - span); cx < Math.min(cols, mcx + span); cx++) {
          if (grid[cy * cols + cx] > 0.04) continue;
          const x = cx * cell + cell / 2, y = cy * cell + cell / 2;
          const dx = x - mouse.x, dy = y - mouse.y;
          const f = Math.exp(-(dx * dx + dy * dy) / R2) * mouse.power;
          const r = f * maxR * 0.42 * (0.6 + 0.4 * Math.sin(time * 4 + cx * 1.3 + cy * 0.7));
          if (r < 0.3) continue;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();
  }

  function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    time += 1 / 60;
    const px = mouse.x, py = mouse.y;
    mouse.x += (mouse.tx - mouse.x) * 0.16;
    mouse.y += (mouse.ty - mouse.y) * 0.16;
    mouse.vx += (mouse.x - px - mouse.vx) * 0.3;
    mouse.vy += (mouse.y - py - mouse.vy) * 0.3;
    mouse.power += (mouse.tpower - mouse.power) * 0.08;
    draw();
  }

  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (mouse.tx < -999) {
      mouse.x = x;
      mouse.y = y;
    }
    mouse.tx = x;
    mouse.ty = y;
    mouse.tpower = 1;
  }
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onMove);
  canvas.addEventListener("pointerleave", () => (mouse.tpower = 0));
  canvas.addEventListener("pointerup", (e) => e.pointerType === "touch" && (mouse.tpower = 0));

  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(canvas);

  let rt, lastW = 0;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      // en móvil la barra del navegador cambia la altura: solo recalcula si cambia el ancho
      if (Math.abs(canvas.getBoundingClientRect().width - lastW) < 2 && innerWidth < 700) return;
      lastW = canvas.getBoundingClientRect().width;
      layout();
    }, 150);
  });

  let started = false;
  return {
    async init() {
      await document.fonts.load("ultra-condensed 900 100px Archivo");
      lastW = canvas.getBoundingClientRect().width;
      layout();
      if (!started) {
        started = true;
        loop();
      }
    },
    set assemble(v) { assemble = v; },
    get assemble() { return assemble; },
    set color(c) { color = c; },
  };
}
