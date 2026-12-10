/* ==========================================================================
   home.js — portada: entrada, nombre en trama, pieza 3D de trabajos,
   Omnia y PAL Studio.
   ========================================================================== */

import { initShell, wipeAttrs, PROJECTS, gsap, ScrollTrigger, SplitText, isTouch, reduceMotion, lenis, revealChars, revealLines } from "./main.js";
import { createHalftone } from "./halftone.js";
import { initAvatarEyes } from "./avatar-eyes.js";

// ¿venimos de otra página con la cortina? (hay que mirarlo antes de initShell)
const arrived = document.documentElement.classList.contains("is-arriving");
const viaName = arrived && !!sessionStorage.getItem("wipe-home");
initShell("home");

const pad = (n) => String(n).padStart(2, "0");
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const wc = (p) => `${p.theme.bg}|${p.theme.fg}`;
const go = (p) => {
  // usa la misma transición que los enlaces normales
  const a = document.createElement("a");
  a.href = `proyecto.html?p=${p.slug}`;
  a.dataset.wipe = p.title;
  a.dataset.wipeColor = wc(p);
  if (p.logo) a.dataset.wipeLogo = `${new URL(p.logo, location.href).href}|${p.logoRatio || 5}`;
  if (p.font) a.dataset.wipeFont = p.font;
  a.style.display = "none";
  document.body.append(a);
  a.click();
};

/* ==========================================================================
   ENTRADA
   Primera visita: fondo negro, los puntos flotan como polvo mientras carga.
   Al llegar al 100 % vuelan a formar «rafael palacios» y una mancha roja
   inunda la pantalla desde el centro mientras los puntos pasan a tinta.
   ========================================================================== */
const hero = $(".hero");
const flood = $(".hero__flood");
const PAPER = "#eeece6", INK = "#111110";
const halftone = createHalftone($("#hero-canvas"));
const heroReady = halftone.init();
const intro = document.documentElement.classList.contains("is-intro") && !reduceMotion;
// la ruleta 3D es pesada de arrancar: esperamos a que el nombre esté formado
// para que la animación de entrada no dé tirones
let heroDoneNow;
const heroDone = new Promise((r) => (heroDoneNow = r));
setTimeout(() => heroDoneNow(), 4500);

function showHeroUI(delay = 0) {
  gsap.fromTo(".hero__grid > div, .hero__hint", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08, delay, ease: "expo.out" });
}

if (intro) {
  history.scrollRestoration = "manual";
  scrollTo(0, 0);
  sessionStorage.setItem("seen", "1");
  document.body.classList.add("is-loading");
  lenis?.stop();
  halftone.color = PAPER;
  gsap.set(".hero__grid > div, .hero__hint", { opacity: 0 });

  // progreso real: tipografía + imágenes de las caras 3D
  const assets = PROJECTS.map((p) => p.face);
  let done = 0;
  const pct = $("#load-pct");
  const shown = { v: 0 };
  const target = { v: 0 };
  const loadAll = Promise.all([
    heroReady.then(() => (done += 2)),
    ...assets.map(
      (src) =>
        new Promise((res) => {
          const im = new Image();
          im.onload = im.onerror = () => res(done++);
          im.src = src;
        })
    ),
  ]);
  const total = assets.length + 2;
  const minTime = new Promise((r) => setTimeout(r, 1400));
  const counter = gsap.ticker.add(() => {
    target.v = (done / total) * 100;
    shown.v += (target.v - shown.v) * 0.08;
    pct.textContent = pad(Math.min(99, Math.round(shown.v)));
  });

  Promise.all([loadAll, minTime, heroReady]).then(() => {
    gsap.ticker.remove(counter);
    pct.textContent = "100";
    const o = { a: 0, f: 0 };
    gsap
      .timeline()
      .to(o, { a: 1, duration: 2.4, ease: "power2.inOut", onUpdate: () => (halftone.assemble = o.a) })
      .to(".hero__loading", { opacity: 0, duration: 0.4 }, 0.6)
      .fromTo(
        flood,
        { clipPath: "circle(0% at 50% 50%)" },
        { clipPath: "circle(75% at 50% 50%)", duration: 1.3, ease: "expo.inOut" },
        "-=0.55"
      )
      .to(
        o,
        { f: 1, duration: 0.9, ease: "power2.inOut", onUpdate: () => (halftone.color = gsap.utils.interpolate(PAPER, INK, o.f)) },
        "<0.15"
      )
      .add(() => {
        document.documentElement.classList.remove("is-intro");
        document.body.classList.remove("is-loading");
        lenis?.start();
        showHeroUI();
      }, "-=0.5");
  });
} else {
  halftone.color = INK;
  heroReady.then(() => {
    const o = { a: 0 };
    // los puntos empiezan dispersos y se juntan para formar el nombre;
    // si llegas con la cortina, esperamos a que se retire para que se vea entero
    const wait = viaName ? 0.35 : arrived ? 1.05 : 0.45;
    if (viaName) window.__homeWipe?.(); // la cortina con polvo se funde con el polvo de la portada
    gsap.to(o, { a: 1, duration: reduceMotion ? 0.01 : 2.4, delay: wait, ease: "power2.inOut", onUpdate: () => (halftone.assemble = o.a), onComplete: heroDoneNow });
    showHeroUI(wait + 1.6);
  });
}

// el hero se va hacia arriba más despacio que la página
// (en el teléfono se queda fijo)
if (!matchMedia("(max-width: 700px)").matches) gsap.to("#hero-canvas", {
  yPercent: 30,
  ease: "none",
  scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
});

/* ---------- Manifiesto: las palabras se encienden al leer ---------- */
const st = $(".statement__text");
const split = SplitText.create(st, { type: "words", wordsClass: "word" });
gsap.to(split.words, {
  opacity: 1,
  stagger: 0.1,
  ease: "none",
  scrollTrigger: { trigger: st, start: "top 80%", end: "bottom 45%", scrub: true },
});

/* ==========================================================================
   TRABAJO SELECCIONADO — ruleta 3D
   La sección se queda fija mientras haces scroll y la ruleta da una vuelta
   completa, parando en cada proyecto. Todo (scroll, arrastrar, índice
   lateral) mueve el mismo scroll, así nunca se pelean entre sí.
   ========================================================================== */
const works = $("#trabajos");
const list = $("#works-list");
const card = $("#works-card");
const N = PROJECTS.length;
$("#works-count").innerHTML = `(${pad(N)}) Proyectos<br>2024 — 2026`;

list.innerHTML = PROJECTS.map(
  (p, i) => `<li><a href="proyecto.html?p=${p.slug}" ${wipeAttrs(p)} data-i="${i}"><span>${pad(i + 1)}</span>${p.title}</a></li>`
).join("");

function showCard(i) {
  works.classList.toggle("has-active", i >= 0);
  $$("a", list).forEach((a) => a.classList.toggle("is-active", +a.dataset.i === i));
  if (i < 0) return;
  const p = PROJECTS[i];
  card.innerHTML = `
    <span class="works__num mono">(${pad(i + 1)}/${pad(N)})</span>
    <h3 class="works__title display">${p.title}</h3>
    <p class="works__tagline">${p.tagline}</p>
    <dl class="works__meta mono">
      <div><dt>Cliente</dt><dd>${p.client}</dd></div>
      <div><dt>Año</dt><dd>${p.year}</dd></div>
      <div><dt>Disciplina</dt><dd>${p.category}</dd></div>
    </dl>
    <a class="works__go mono" href="proyecto.html?p=${p.slug}" ${wipeAttrs(p)}>Ver proyecto →</a>`;
  gsap.fromTo(card.children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.035, ease: "expo.out", overwrite: true });
  // sobre fondo negro, si el acento es muy oscuro se usa el color de fondo del proyecto
  const hex = p.theme.accent.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16));
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  works.style.setProperty("--w-accent", lum > 90 ? p.theme.accent : p.theme.bg);
}

let works3d = null;
let progress = 0;
const pin = ScrollTrigger.create({
  trigger: works,
  start: "top top",
  end: () => "+=" + innerHeight * 0.55 * (N - 1),
  pin: true,
  snap: { snapTo: 1 / (N - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: "power2.inOut" },
  onUpdate: (self) => {
    progress = self.progress;
    if (works3d) works3d.progress = progress;
    $("#works-bar").style.transform = `scaleX(${progress})`;
  },
});

const scrollToFace = (i, duration = 0.9) =>
  lenis?.scrollTo(pin.start + (i / (N - 1)) * (pin.end - pin.start), { duration });

ScrollTrigger.create({
  trigger: works,
  start: "top 180%",
  once: true,
  onEnter: async () => {
    try {
      await Promise.race([heroDone, new Promise((r) => { const f = () => { if (scrollY > innerHeight * 0.5) { removeEventListener("scroll", f); r(); } }; addEventListener("scroll", f, { passive: true }); })]);
      const { createWorks3D } = await import("./works3d.js");
      works3d = await createWorks3D($("#works-stage"), PROJECTS, {
        onActive: showCard,
        onSelect: (i) => go(PROJECTS[i]),
        onTapFace: (i) => scrollToFace(i),
        onDragScroll: (dx) => {
          const y = Math.min(pin.end, Math.max(pin.start, (lenis?.scroll ?? scrollY) + dx * 2.2));
          lenis?.scrollTo(y, { immediate: true });
        },
      });
      works3d.progress = progress;
    } catch (err) {
      console.warn("No se pudo cargar la ruleta 3D", err);
      works.classList.add("no-3d");
    }
  },
});

// el índice lateral lleva la ruleta hasta ese proyecto
let listT;
list.addEventListener("pointerover", (e) => {
  const a = e.target.closest("a");
  if (!a) return;
  clearTimeout(listT);
  listT = setTimeout(() => scrollToFace(+a.dataset.i, 0.8), 60);
});

gsap.from("#works-list li", {
  opacity: 0,
  x: -20,
  duration: 0.8,
  stagger: 0.05,
  ease: "expo.out",
  scrollTrigger: { trigger: works, start: "top 60%" },
});

/* ==========================================================================
   PAL STUDIO 3D (se carga solo cuando te acercas)
   ========================================================================== */
const studio = $("#estudio");
ScrollTrigger.create({
  trigger: studio,
  start: "top 150%",
  once: true,
  onEnter: async () => {
    try {
      const { createPal3D } = await import("./pal3d.js");
      const label = $("#finish-name");
      const pal = await createPal3D($("#pal-canvas"), {
        onFinish: (f, i) => (label.textContent = `${pad(i + 1)} / ${f.name}`),
      });
      gsap.fromTo(
        pal.pivot.rotation,
        { z: -0.6 },
        { z: 0, ease: "none", scrollTrigger: { trigger: studio, start: "top bottom", end: "top top", scrub: true } }
      );
      gsap.from(pal.pivot.position, {
        y: -300,
        ease: "none",
        scrollTrigger: { trigger: studio, start: "top bottom", end: "top top", scrub: true },
      });
    } catch (err) {
      console.warn("No se pudo cargar el logo 3D", err);
      $("#pal-canvas").innerHTML = '<img src="img/brand/pal-full.svg" alt="PAL Studio" style="width:60%;margin:auto;filter:invert(1)">';
      $("#pal-canvas").style.display = "grid";
    }
  },
});
gsap.from(".studio__ui > *, .studio__info > *", {
  opacity: 0,
  y: 20,
  duration: 1,
  stagger: 0.08,
  ease: "expo.out",
  scrollTrigger: { trigger: studio, start: "top 40%" },
});

/* ---------- Sobre mí (dentro de la portada) ---------- */
{
  const about = document.querySelector(".about-full");
  if (about) {
    // título con trama de puntos naranja
    const ht = createHalftone(about.querySelector("#about-canvas"), { lines: ["SOBRE", "MÍ"], align: "left", top: 4, bottom: 4, saveN: false, lineGap: 1.08, overlap: 0.085, padX: 0,
      onLayout: ({ right }) => about.querySelector(".about-hero").style.setProperty("--title-r", right + "px") });
    ht.color = getComputedStyle(document.documentElement).getPropertyValue("--red").trim() || "#e8361c";
    // ya formado desde el principio: sin entrada, solo reacciona al pasar el ratón
    ht.assemble = 1;
    ht.init();
    initAvatar(about.querySelector(".about-avatar"));
    revealLines(about.querySelector(".about-lead"), { scrollTrigger: { trigger: about.querySelector(".about-lead"), start: "top 85%" } });
    about.querySelectorAll(".cv li").forEach((li) =>
      gsap.from(li, { opacity: 0, y: 20, duration: 1, ease: "expo.out", scrollTrigger: { trigger: li, start: "top 92%" } })
    );
  }
}

/* ---------- Avatar que habla ---------- */
// Mientras no estén los vídeos se queda la imagen fija (con su respiración).
// Con reposo.mp4: bucle mudo. Con habla.mp4: botón de play + barra de tiempo.
async function initAvatar(fig) {
  if (!fig) return;
  const stage = fig.querySelector(".about-avatar__stage");
  if (!reduceMotion) initAvatarEyes(stage.querySelector("img"), stage.querySelector(".about-avatar__eyes"));
  const exists = (u) => fetch(u, { method: "HEAD" }).then((r) => r.ok && /video/.test(r.headers.get("content-type") || "")).catch(() => false);
  const mk = (src, opts) => {
    const v = document.createElement("video");
    Object.assign(v, { src, playsInline: true, preload: "metadata", ...opts });
    v.setAttribute("playsinline", "");
    stage.appendChild(v);
    return v;
  };
  const [hasIdle, hasTalk] = await Promise.all([exists(fig.dataset.idle), exists(fig.dataset.talk)]);
  let idle = null;
  if (hasIdle) {
    idle = mk(fig.dataset.idle, { muted: true, loop: true, autoplay: true, className: "is-idle" });
    idle.addEventListener("playing", () => fig.classList.add("has-video"), { once: true });
  }
  if (!hasTalk) return;
  const talk = mk(fig.dataset.talk, { className: "is-talk" });
  const player = fig.querySelector(".about-avatar__player");
  const btn = player.querySelector(".about-avatar__play");
  const bar = player.querySelector(".about-avatar__bar");
  const fill = bar.querySelector("span");
  const time = player.querySelector(".about-avatar__time");
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  player.hidden = false;
  talk.addEventListener("loadedmetadata", () => (time.textContent = fmt(talk.duration)));
  const setState = (on) => {
    fig.classList.toggle("is-talking", on);
    btn.setAttribute("aria-label", on ? "Pausar" : "Reproducir");
  };
  btn.addEventListener("click", () => {
    if (talk.paused) {
      if (talk.ended) talk.currentTime = 0;
      talk.play();
    } else talk.pause();
  });
  talk.addEventListener("play", () => { setState(true); idle?.pause(); });
  talk.addEventListener("pause", () => { setState(false); idle?.play().catch(() => {}); });
  talk.addEventListener("ended", () => { talk.currentTime = 0; fill.style.transform = "scaleX(0)"; time.textContent = fmt(talk.duration); });
  talk.addEventListener("timeupdate", () => {
    const p = talk.duration ? talk.currentTime / talk.duration : 0;
    fill.style.transform = `scaleX(${p})`;
    bar.setAttribute("aria-valuenow", Math.round(p * 100));
    time.textContent = fmt(talk.currentTime);
  });
  // clic en la barra para saltar
  bar.addEventListener("click", (e) => {
    const r = bar.getBoundingClientRect();
    if (talk.duration) talk.currentTime = ((e.clientX - r.left) / r.width) * talk.duration;
  });
  // si se va de la pantalla, se pausa
  new IntersectionObserver(([en]) => { if (!en.isIntersecting && !talk.paused) talk.pause(); }).observe(fig);
}
