/* ==========================================================================
   main.js — lo que comparten todas las páginas:
   cabecera, menú móvil, cursor, scroll suave, transiciones y pie.
   ========================================================================== */

import { dustRand, dustClock } from "./halftone.js";

const { gsap, ScrollTrigger, SplitText, Lenis } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);

export const SITE = window.SITE;
export const PROJECTS = window.PROJECTS;
export const isTouch = matchMedia("(hover: none)").matches;
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
export let lenis = null;

// Atributos para que la cortina de transición lleve los colores y el logo
// (o la tipografía) del proyecto al que vas.
export function wipeAttrs(p) {
  const abs = (u) => new URL(u, location.href).href;
  return [
    `data-wipe="${p.wipeHtml || p.title}"`,
    p.theme ? `data-wipe-color="${p.theme.bg}|${p.theme.fg}"` : "",
    p.logo ? `data-wipe-logo="${abs(p.logo)}|${p.logoRatio || 5}"` : "",
    p.font ? `data-wipe-font="${p.font}"` : "",
  ].join(" ");
}

const pad = (n) => String(n).padStart(2, "0");

/* ---------- Cabecera ---------- */
function header(page) {
  const el = document.createElement("header");
  el.className = "header mono";
  el.innerHTML = `
    <a class="header__brand" href="index.html" data-wipe=" " data-wipe-home>Rafael Palacios</a>
    <nav class="header__nav" aria-label="Principal">
      <a href="index.html#trabajos" ${page === "home" ? 'data-anchor' : ""}>Trabajos<sup>(${pad(PROJECTS.length)})</sup></a>
      <a href="index.html#estudio" ${page === "home" ? 'data-anchor' : ""}>PAL Studio</a>
      <a href="index.html#sobre" ${page === "home" ? 'data-anchor' : ""}>Sobre mí</a>
    </nav>
    <div class="header__meta">
      <span class="clock">ESP <span data-clock>--:--:--</span></span>
      <span class="avail"><i class="dot"></i>Disponible</span>
      <button class="header__menu mono" aria-expanded="false" aria-controls="mobile-nav">Menú</button>
    </div>`;
  document.body.prepend(el);

  const nav = document.createElement("div");
  nav.className = "mobile-nav";
  nav.id = "mobile-nav";
  nav.innerHTML = `
    <div>
      <a class="display" href="index.html#trabajos">Trabajos</a>
      <a class="display" href="index.html#estudio">Estudio</a>
      <a class="display" href="index.html#sobre">Sobre mí</a>
    </div>
    <div class="mono">${SITE.email}<br>@${SITE.instagram}</div>`;
  document.body.append(nav);
  const btn = el.querySelector(".header__menu");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Cerrar" : "Menú";
    open ? lenis?.stop() : lenis?.start();
  });
  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      btn.textContent = "Menú";
      btn.setAttribute("aria-expanded", "false");
      lenis?.start();
    })
  );

  // La cabecera va en negro; si debajo hay un fondo oscuro, pasa a clara
  const lum = (c) => {
    const m = c.match(/[\d.]+/g);
    if (!m || (m[3] !== undefined && +m[3] < 0.5)) return null;
    const [r, g, b] = m.map(Number);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };
  let frame = 0;
  const check = () => {
    if (frame++ % 6) return;
    const under = document.elementsFromPoint(innerWidth / 2, 26).find((n) => !el.contains(n) && !n.closest(".wipe, .cursor"));
    let n = under, L = null;
    while (n && n.nodeType === 1 && L === null) {
      L = lum(getComputedStyle(n).backgroundColor);
      n = n.parentElement;
    }
    if (L === null) L = lum(getComputedStyle(document.body).backgroundColor) ?? 1;
    el.classList.toggle("is-light", L < 0.3);
  };
  gsap.ticker.add(check);

  // Reloj de Zaragoza
  const clock = el.querySelector("[data-clock]");
  const fmt = new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const tick = () => (clock.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 1000);
}

/* ---------- Pie ---------- */
function footer() {
  const slot = document.querySelector("[data-footer]");
  if (!slot) return;
  const word = `<span class="display">Hablemos <i>✺</i></span>`;
  slot.outerHTML = `
  <footer class="footer">
    <div class="footer__kicker mono">
      <span>¿Buscas un diseñador para tu equipo?</span>
      <span>Abierto a agencias, estudios y empresas</span>
    </div>
    <div class="marquee" aria-hidden="true">
      <div class="marquee__track">${word.repeat(3)}</div>
      <div class="marquee__track">${word.repeat(3)}</div>
    </div>
    <a class="footer__mail" href="mailto:${SITE.email}" data-cursor="Escribir">${SITE.email}</a>
    <div class="footer__grid mono">
      <div>
        <p><a href="https://instagram.com/${SITE.instagram}" target="_blank" rel="noopener">Instagram ↗</a></p>
        <p><a href="https://${SITE.behance}" target="_blank" rel="noopener">Behance ↗</a></p>
      </div>
      <div>
        <p>${SITE.name}</p>
        <p>${SITE.role} — ${SITE.city}</p>
      </div>
      <div>
        <p><a href="https://instagram.com/${SITE.studio.instagram}" target="_blank" rel="noopener" class="pal-sign">
          <span class="pal-sign__mark" aria-hidden="true"></span> Estudio creativo ↗</a></p>
        <p>${SITE.studio.email}</p>
      </div>
      <div>
        <p>© ${new Date().getFullYear()}</p>
        <p><a href="#top" data-top>Volver arriba ↑</a></p>
      </div>
    </div>
  </footer>`;
  document.querySelector("[data-top]")?.addEventListener("click", (e) => {
    e.preventDefault();
    lenis ? lenis.scrollTo(0, { duration: 2 }) : scrollTo(0, 0);
  });
}

/* ---------- Cursor ---------- */
function cursor() {
  if (isTouch) return;
  const c = document.createElement("div");
  c.className = "cursor mono";
  c.innerHTML = '<span class="cursor__label"></span>';
  document.body.append(c);
  const label = c.querySelector(".cursor__label");
  const x = gsap.quickTo(c, "x", { duration: 0.35, ease: "power3" });
  const y = gsap.quickTo(c, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => {
    x(e.clientX);
    y(e.clientY);
  });
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-cursor]");
    if (t) {
      label.textContent = t.dataset.cursor;
      c.classList.add("is-active");
    } else c.classList.remove("is-active");
    c.classList.toggle("is-hidden", !!e.target.closest("[data-cursor-hide]"));
  });
  document.addEventListener("pointerleave", () => c.classList.add("is-hidden"));
  document.addEventListener("pointerenter", () => c.classList.remove("is-hidden"));
}

/* ---------- Scroll suave ---------- */
function smoothScroll() {
  if (reduceMotion) return;
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToHash(hash, immediate = false) {
  const target = document.querySelector(hash);
  if (!target) return;
  if (lenis) lenis.resize();
  if (lenis) lenis.scrollTo(target, { offset: 0, duration: immediate ? 0 : 1.6, immediate });
  else target.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
}

/* Polvo de puntos negros: exactamente el mismo que el de la portada antes de
   formar el nombre (misma semilla, mismo número de puntos y mismo reloj) */
function dust(host) {
  const c = document.createElement("canvas");
  c.className = "wipe__dust";
  c.style.cssText = "position:absolute;left:0;top:0";
  host.append(c);
  const W = document.documentElement.clientWidth, H = Math.max(560, innerHeight), dpr = Math.min(devicePixelRatio || 1, 2);
  c.style.width = W + "px"; c.style.height = H + "px";
  c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  const x = c.getContext("2d");
  const cell = Math.max(4, Math.round(W / (W < 700 ? 96 : 160)));
  const maxR = cell * 0.64;
  let n = 0;
  try { n = +localStorage.getItem(`dustN-${Math.round(W)}x${Math.round(H)}`) || 0; } catch (e) {}
  if (!n) n = Math.round((W / cell) * (H / cell) * 0.4);
  const rnd = dustRand();
  const P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { P[i * 3 + 2] = rnd(); P[i * 3] = rnd() * W; P[i * 3 + 1] = rnd() * H; }
  let raf = 0;
  const draw = () => {
    const t = dustClock();
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    x.fillStyle = "#111110";
    x.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = P[i * 3 + 2];
      const r = maxR * (0.18 + 0.2 * (0.5 + 0.5 * Math.sin(t * 3 + sd * 50)));
      if (r < 0.25) continue;
      const px = P[i * 3] + Math.sin(t * 0.6 + sd * 30) * 14, py = P[i * 3 + 1] + Math.cos(t * 0.5 + sd * 20) * 14;
      x.moveTo(px + r, py);
      x.arc(px, py, r, 0, 6.2832);
    }
    x.fill();
    raf = requestAnimationFrame(draw);
  };
  draw();
  return () => { cancelAnimationFrame(raf); c.remove(); };
}

/* ---------- Transiciones entre páginas ---------- */
function transitions() {
  // si la página ya pintó la cortina al cargar, se reutiliza
  let wipe = document.querySelector(".wipe");
  if (!wipe) {
    wipe = document.createElement("div");
    wipe.className = "wipe";
    wipe.innerHTML = '<div class="wipe__title display"></div>';
    document.body.append(wipe);
  }
  // los logotipos de la cortina se precargan para que salgan a la primera
  setTimeout(() => {
    document.querySelectorAll("[data-wipe-logo]").forEach((a) => {
      const im = new Image();
      im.src = a.dataset.wipeLogo.split("|")[0];
    });
  }, 1500);
  // GSAP lee el translateY(100%) del CSS como píxeles (y: 900px) y luego
  // yPercent se sumaba a eso: la cortina podía quedarse fuera de la pantalla.
  // Lo dejamos todo en yPercent desde el principio.
  gsap.set(wipe, { y: 0, yPercent: document.documentElement.classList.contains("is-arriving") ? 0 : 100 });
  const title = wipe.querySelector(".wipe__title");
  // la cortina toma los colores del proyecto al que vas (si los tiene)
  const setTitle = (label, logo, font) => {
    const [url, ratio] = (logo || "").split("|");
    if (url) title.innerHTML = `<span class="logo-mask wipe__logo" style="--logo:url('${url}');--ratio:${ratio || 5}"></span>`;
    else if ((label || "").includes("<br>")) title.innerHTML = label;
    else title.textContent = label || "";
    title.dataset.font = font || "";
  };
  const paint = (c) => {
    const [bg, fg] = (c || "").split("|");
    wipe.style.background = bg || "";
    wipe.style.color = fg || "";
  };

  // Llegada desde otra página
  if (document.documentElement.classList.contains("is-arriving")) {
    if (!title.innerHTML) setTitle(sessionStorage.getItem("wipe-title"), sessionStorage.getItem("wipe-logo"), sessionStorage.getItem("wipe-font"));
    paint(sessionStorage.getItem("wipe-color"));
    sessionStorage.removeItem("wipe");
    gsap.set(wipe, { yPercent: 0 });
    document.documentElement.classList.remove("is-arriving");
    // al volver a la portada por el nombre: la cortina naranja ya es el fondo
    // de la portada, así que desaparece sin moverse (una sola transición)
    if (sessionStorage.getItem("wipe-home")) {
      // seguimos viendo el polvo hasta que la portada pinta el suyo
      sessionStorage.removeItem("wipe-home");
      gsap.set(wipe, { y: 0, yPercent: 0, autoAlpha: 1 });
      const stop = dust(wipe);
      window.__dust0Stop?.(); // el polvo pintado en el HTML deja paso a este (son idénticos)
      let gone = false;
      window.__homeWipe = () => {
        if (gone) return;
        gone = true;
        gsap.to(wipe, { autoAlpha: 0, duration: 0.35, ease: "power1.out", onComplete: () => { stop(); gsap.set(wipe, { yPercent: 100, autoAlpha: 1 }); } });
      };
      setTimeout(window.__homeWipe, 2500);
    } else if (matchMedia("(max-width: 700px)").matches) {
      // teléfono: la cortina se funde en vez de subir (sin saltos al entrar)
      gsap.to(wipe, { autoAlpha: 0, duration: 0.6, delay: 0.1, ease: "power1.out", onComplete: () => gsap.set(wipe, { yPercent: 100, autoAlpha: 1 }) });
    } else gsap.to(wipe, {
      yPercent: -100,
      duration: 1.1,
      ease: "expo.inOut",
      delay: 0.15,
      onComplete: () => gsap.set(wipe, { yPercent: 100 }),
    });
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || a.hasAttribute("download")) return;

    // Ancla dentro de la misma página
    const samePage = url.pathname === location.pathname || (url.pathname.endsWith("/") && location.pathname.endsWith("index.html"));
    if (url.hash && (samePage || a.hasAttribute("data-anchor"))) {
      if (document.querySelector(url.hash)) {
        e.preventDefault();
        scrollToHash(url.hash);
        history.replaceState(null, "", url.hash);
        return;
      }
    }
    if (url.href === location.href) return;

    e.preventDefault();
    { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.dataset.own = m.getAttribute("content"); document.documentElement.dataset.ownBg = document.documentElement.style.background; }
    // las barras del navegador cambian de color a la vez que la cortina
    const toBg = a.hasAttribute("data-wipe-home") ? getComputedStyle(document.documentElement).getPropertyValue("--red").trim() : (a.dataset.wipeColor || "").split("|")[0];
    if (toBg) {
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", toBg);
      document.documentElement.style.background = toBg;
    }
    const label = a.dataset.wipe || a.querySelector("[data-title]")?.textContent || "";
    setTitle(label, a.dataset.wipeLogo, a.dataset.wipeFont);
    paint(a.dataset.wipeColor);
    sessionStorage.setItem("wipe-logo", a.dataset.wipeLogo || "");
    sessionStorage.setItem("wipe-font", a.dataset.wipeFont || "");
    sessionStorage.setItem("wipe-color", a.dataset.wipeColor || "");
    sessionStorage.setItem("wipe", "1");
    sessionStorage.setItem("wipe-title", label);
    if (a.hasAttribute("data-wipe-home")) {
      // al nombre: el proyecto se funde en naranja con el polvo de puntos
      sessionStorage.setItem("wipe-home", "1");
      title.textContent = "";
      // siempre el naranja de la portada (en los proyectos la cortina hereda el color del proyecto)
      wipe.style.background = "var(--red)";
      wipe.style.color = "";
      dust(wipe);
      // y:0 además de yPercent:0: GSAP lee el translateY(100%) del CSS como píxeles
      gsap.set(wipe, { y: 0, yPercent: 0, autoAlpha: 0 });
      gsap.to(wipe, { autoAlpha: 1, duration: 0.6, ease: "power2.out", onComplete: () => (location.href = url.href) });
      return;
    }
    sessionStorage.removeItem("wipe-home");
    gsap.fromTo(
      wipe,
      { yPercent: 100 },
      {
        yPercent: 0,
        duration: 0.85,
        ease: "expo.inOut",
        onComplete: () => (location.href = url.href),
      }
    );
  });

  // Volver atrás con la caché del navegador
  addEventListener("pageshow", (e) => {
    if (e.persisted) {
      // al volver atrás: las barras recuperan el color de esta página
      const m = document.querySelector('meta[name="theme-color"]');
      if (m && m.dataset.own) m.setAttribute("content", m.dataset.own);
      document.documentElement.style.background = document.documentElement.dataset.ownBg || "";
      gsap.set(wipe, { yPercent: 100, autoAlpha: 1 }); wipe.querySelectorAll(".wipe__dust").forEach((c) => c.remove()); }
  });
}

/* ---------- Grano ---------- */
function grain() {
  const g = document.createElement("div");
  g.className = "grain";
  g.setAttribute("aria-hidden", "true");
  document.body.append(g);
}

/* ---------- Animaciones reutilizables ---------- */

// Títulos: cada línea sube desde una máscara
export function revealLines(el, opts = {}) {
  if (!el) return;
  // se parte en líneas cuando la tipografía YA ha cargado: si no, las líneas
  // se miden con otra letra y quedan cortadas en sitios raros (pasaba en Safari)
  el.style.visibility = "hidden";
  const go = () => {
    // autoSplit: si cambia el ancho (o la letra termina de cargar) se vuelve a partir bien
    SplitText.create(el, {
      type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
      onSplit: (self) => {
        el.style.visibility = "";
        return gsap.from(self.lines, { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.08, ...opts });
      },
    });
  };
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(go);
}

// Letras: cada carácter sube desde una máscara
export function revealChars(el, opts = {}) {
  if (!el) return;
  // el título no se ve hasta que su tipografía ha cargado y está partido en
  // letras: así no aparece, desaparece y vuelve a aparecer (parpadeo)
  el.style.visibility = "hidden";
  const go = () => {
    const split = SplitText.create(el, { type: "chars,lines", mask: "lines" });
    gsap.set(split.chars, { yPercent: 115 });
    el.style.visibility = "";
    gsap.to(split.chars, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.025, ...opts });
  };
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(go);
}

// Imágenes: se destapan de abajo arriba y hacen un ligero zoom
export function revealMedia(scope = document) {
  scope.querySelectorAll(".reveal").forEach((box) => {
    const media = box.querySelector("img, video");
    gsap.fromTo(
      box,
      { clipPath: "inset(100% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: box, start: "top 88%" },
      }
    );
    if (media)
      gsap.fromTo(
        media,
        { scale: 1.25 },
        { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: box, start: "top 88%" } }
      );
  });
}

// Vídeos: solo se reproducen cuando están en pantalla
export function lazyVideos(scope = document) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        const v = en.target;
        if (en.isIntersecting) {
          if (!v.src && v.dataset.src) v.src = v.dataset.src;
          v.play().catch(() => {});
        } else v.pause();
      }),
    { rootMargin: "200px" }
  );
  scope.querySelectorAll("video[data-autoplay]").forEach((v) => io.observe(v));
}

/* ---------- Arranque ---------- */
export function initShell(page) {
  header(page);
  footer();
  grain();
  cursor();
  smoothScroll();
  transitions();

  // Si llegamos con #ancla desde otra página
  if (location.hash) {
    addEventListener("load", () => setTimeout(() => scrollToHash(location.hash, true), 60));
  }
  // Recalcula posiciones cuando cargan las fuentes y las imágenes
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
  // Cada imagen que termina de cargar puede cambiar la altura de la página
  let rt;
  document.addEventListener(
    "load",
    (e) => {
      if (e.target.tagName !== "IMG" && e.target.tagName !== "VIDEO") return;
      clearTimeout(rt);
      rt = setTimeout(() => {
        lenis?.resize();
        ScrollTrigger.refresh();
      }, 200);
    },
    true
  );
}

export { gsap, ScrollTrigger, SplitText };
