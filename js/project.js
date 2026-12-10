/* ==========================================================================
   project.js — página de proyecto. Se construye sola a partir de data.js
   (proyecto.html?p=slug).
   ========================================================================== */

import { lenis, initShell, wipeAttrs, PROJECTS, gsap, ScrollTrigger, revealChars, revealLines, revealMedia, lazyVideos } from "./main.js";

const slug = new URLSearchParams(location.search).get("p");
const idx = Math.max(0, PROJECTS.findIndex((p) => p.slug === slug));
const p = PROJECTS[idx];
const pad = (n) => String(n).padStart(2, "0");

document.title = `${p.title} — Rafael Palacios`;

// Colores propios del proyecto
const th = p.theme || { bg: "#eeece6", fg: "#111110", accent: "#e8361c" };
const root = document.documentElement.style;
root.setProperty("--bg", th.bg);
root.setProperty("--fg", th.fg);
root.setProperty("--accent", th.accent);
root.background = th.bg; // también detrás de las barras del navegador
document.body.classList.add("is-themed");
if (p.font) document.body.dataset.font = p.font;
document.querySelector('meta[name="theme-color"]')?.setAttribute("content", th.bg);

/* ---------- Piezas ---------- */
const img = (src, cls = "") => `<div class="reveal ${cls}"><img src="${src}" alt="${p.title}" loading="lazy"></div>`;
const vid = (src, poster) =>
  `<video data-src="${src}" poster="${poster || ""}" muted loop playsinline data-autoplay preload="none"></video>`;
// logotipo pintado con el color que toque (se usa como máscara)
const logo = (src, cls = "") =>
  `<span class="logo-mask ${cls}" style="--logo:url('${new URL(src, location.href).href}');--ratio:${p.logoRatio || 5}" aria-hidden="true"></span>`;
const phone = (src, poster) => `<div class="phone"><div class="phone__screen">${vid(src, poster)}</div></div>`;

function isLight(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

// teléfono: algunos bloques y efectos no se muestran
const isPhone = matchMedia("(max-width: 700px)").matches;

const render = {
  full: (b) => `<div class="b-full ${b.narrow ? "is-narrow" : ""}">${img(b.src)}</div>`,
  pair: (b) => `<div class="b-pair">${b.items.map((s) => img(s)).join("")}</div>`,
  trio: (b) => `<div class="b-trio">${b.items.map((s) => img(s)).join("")}</div>`,

  // vídeo vertical: dentro de un móvil (phone) o enmarcado, con imágenes a los lados
  video: (b) => {
    const side = b.side || [];
    const main = b.phone
      ? `<div class="b-video__main is-phone">${phone(b.src, b.poster)}</div>`
      : `<div class="b-video__main reveal" style="aspect-ratio:${b.ratio || "4 / 5"}">${vid(b.src, b.poster)}</div>`;
    const sideEl = (i) => {
      const t = b.sideText?.[i];
      if (t) return `<div class="b-video__side is-text"><h3 class="b-video__h">${t.title}</h3><p class="mono">${t.body}</p></div>`;
      return side[i] ? `<div class="b-video__side">${img(side[i])}</div>` : "";
    };
    const n = b.sideText ? 2 : side.length;
    return `<div class="b-video ${n === 1 ? "has-one" : ""} ${b.phone ? "with-phone" : ""} ${b.full ? "is-full" : ""} ${b.plain ? "is-plain" : ""} ${b.black ? "is-black" : ""}">${sideEl(0)}${main}${sideEl(1)}</div>`;
  },

  // varios vídeos verticales, cada uno en su móvil
  stories: (b) => `
    <div class="b-stories">
      <div class="b-stories__player">
        <div class="b-stories__bars">${b.items.map(() => "<i><b></b></i>").join("")}</div>
        ${b.items
          .map((s, i) => `<video class="b-stories__video ${i ? "" : "is-on"}" data-src="${s.src}" poster="${s.poster}" muted playsinline preload="none"></video>`)
          .join("")}
      </div>
      <ol class="b-stories__list">${b.items
        .map(
          (s, i) => `<li><button type="button" class="${i ? "" : "is-on"}" data-i="${i}"><span class="mono">0${i + 1}</span><strong>${s.title}</strong><em>${s.body}</em></button></li>`
        )
        .join("")}</ol>
    </div>`,

  reels: (b) => `<div class="b-reels">${b.items.map((r) => phone(r.src, r.poster)).join("")}</div>`,

  posters: (b) =>
    `<div class="b-posters ${b.wide ? "is-wide" : ""} ${b.items.length === 1 ? "is-single" : ""}">${b.items.map((s) => img(s)).join("")}</div>`,

  strip: (b) =>
    `<div class="b-strip" data-travel="${b.travel || 1}"><div class="b-strip__track">${b.items.map((s) => `<img src="${s}" alt="${p.title}" decoding="async">`).join("")}</div></div>`,

  // carrusel que se arrastra
  carousel: (b) => {
    const fig = (it) => `<figure class="b-carousel__item"><img src="${it.src}" alt="${it.name || p.title}" loading="lazy" draggable="false">${it.name ? `<figcaption class="mono">${it.name}</figcaption>` : ""}</figure>`;
    if (b.loop)
      // bucle infinito: las piezas se repiten para que la cinta no tenga fin
      return `
    <div class="b-carousel is-loop ${b.wide ? "is-wide" : ""}">
      <div class="b-carousel__head mono"><span>(${b.title || "Piezas"})</span><span>${b.sub || "Colección completa"}</span></div>
      <div class="b-carousel__loop"><div class="b-carousel__belt">${[...b.items, ...b.items, ...b.items].map(fig).join("").replaceAll('loading="lazy"', 'loading="eager"')}</div></div>
    </div>`;
    return `
    <div class="b-carousel">
      <div class="b-carousel__head mono"><span>(${b.title || "Piezas"})</span><span>Arrastra →</span></div>
      <div class="b-carousel__track" data-cursor="Arrastra">${b.items
        .map((it) => `<figure class="b-carousel__item"><img src="${it.src}" alt="${it.name || p.title}" loading="lazy" draggable="false">${it.name ? `<figcaption class="mono">${it.name}</figcaption>` : ""}</figure>`)
        .join("")}</div>
    </div>`;
  },

  // fotos que se apilan una encima de otra al hacer scroll
  stack: (b) =>
    `<div class="b-stack">${b.items
      .map((src, i) => `<figure class="b-stack__card" style="--i:${i}"><img src="${src}" alt="${p.title}" loading="lazy"><figcaption class="mono">${String(i + 1).padStart(2, "0")} / ${String(b.items.length).padStart(2, "0")}</figcaption></figure>`)
      .join("")}</div>`,

  // lookbook: foto grande que cambia con el scroll, contador y miniaturas
  lookbook: (b) => {
    const n = String(b.items.length).padStart(2, "0");
    return `<div class="b-look" style="--n:${b.items.length}">
      <div class="b-look__sticky">
        <div class="b-look__side">
          <span class="mono b-look__title">(${b.title || "Lookbook"})</span>
          <span class="b-look__num"><span class="b-look__cur">01</span><small class="mono">/ ${n}</small></span>
        </div>
        <div class="b-look__stage">${b.items
          .map((src, i) => `<img class="b-look__img" src="${src}" alt="${p.title}" ${i < 2 ? "" : 'loading="lazy"'} style="z-index:${i + 1}">`)
          .join("")}</div>
        <div class="b-look__thumbs">${b.items.map((src, i) => `<button type="button" aria-label="Ver foto ${i + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join("")}</div>
      </div>
    </div>`;
  },

  // galería en tres columnas (parallax suave)
  gallery: (b) => {
    const cols = [[], [], []];
    b.items.forEach((src, i) => cols[i % 3].push(src));
    return `<div class="b-gallery">${cols
      .map((c, k) => `<div class="b-gallery__col" data-col="${k}">${c.map((src) => `<img src="${src}" alt="${p.title}" loading="lazy">`).join("")}</div>`)
      .join("")}</div>`;
  },

  // cartel con versión de día y de noche
  daynight: (b) => `
    <div class="b-daynight">
      <div class="b-daynight__frame">
        <img class="is-day" src="${b.day}" alt="${p.title} — versión de día">
        <img class="is-night" src="${b.night}" alt="${p.title} — versión de noche">
      </div>
      <div class="b-daynight__switch mono" role="group" aria-label="Versión del cartel">
        <button class="is-on" data-v="day">Edición festival</button>
        <button data-v="night">Edición archivo</button>
      </div>
    </div>`,

  // pegatinas circulares (Auna): se pueden arrastrar
  stickers: () => {
    const C = { red: "#c0211b", sal: "#ea8871", sand: "#e3d37c", olive: "#526023" };
    const set = [
      ["red", "sal", 14, 22, -12], ["olive", "sand", 34, 58, 8], ["sal", "red", 52, 18, 14],
      ["sand", "olive", 70, 52, -6], ["red", "sand", 86, 20, 10], ["olive", "sal", 8, 70, 18],
      ["sal", "olive", 60, 80, -16], ["sand", "red", 26, 88, 6], ["red", "sal", 90, 76, -10],
    ];
    const logo = new URL(p.logoVertical, location.href).href;
    return `<div class="b-stickers" data-cursor="Arrastra">${set
      .map(([b, f, x, y, r]) => `<div class="sticker" style="--b:${C[b]};--f:${C[f]};left:${x}%;top:${y}%;--r:${r}deg"><span class="logo-mask" style="--logo:url('${logo}');--ratio:${p.logoVerticalRatio}"></span></div>`)
      .join("")}</div>`;
  },

  // rejilla de aplicaciones
  cascade: (b) => {
    const list = b.items; // una pasada: cada pieza tiene su momento
    return `
    <div class="b-casc" style="--n:${list.length}">
      <div class="b-casc__stage">
        <div class="b-casc__grid" aria-hidden="true">${"<i></i>".repeat(8)}</div>
        <span class="b-casc__head mono"><span>(${b.title})</span><span class="b-casc__count">01 / ${pad(b.items.length)}</span></span>
        ${list
          .map((it, i) => `<figure class="b-casc__item" data-i="${i}"><img src="${it.src}" alt="${it.label}" loading="eager" draggable="false"><span class="b-casc__shade"></span><figcaption>${it.label}<span class="mono">${pad(i + 1)} / ${pad(list.length)}</span></figcaption></figure>`)
          .join("")}
        <p class="b-casc__body">${b.body || ""}</p>
      </div>
    </div>`;
  },

  bento: (b) =>
    b.accordion
      ? // paneles verticales: uno abierto y los demás estrechos; al pasar o
        // hacer clic se abre el que eliges
        `<div class="b-bento-wrap ${b.dark ? "is-dark" : ""}">${b.title ? `<div class="b-bento__head"><h3 class="mono">(${b.title})</h3>${b.body ? `<p>${b.body}</p>` : ""}</div>` : ""}<div class="b-acc">${b.items
          .map(
            (it, i) => `<button class="b-acc__panel ${i === 0 ? "is-open" : ""}" type="button" aria-label="${it.label}">
              <img src="${it.src}" alt="${it.label}" loading="lazy">
              <span class="b-acc__num mono">${pad(i + 1)}</span>
              <span class="b-acc__vlabel">${it.label}</span>
              <span class="b-acc__label"><span class="mono">(${pad(i + 1)} / ${pad(b.items.length)})</span>${it.label}</span>
            </button>`
          )
          .join("")}</div></div>`
      : `<div class="b-bento-wrap ${b.dark ? "is-dark" : ""}">${b.title ? `<div class="b-bento__head"><h3 class="mono">(${b.title})</h3>${b.body ? `<p>${b.body}</p>` : ""}</div>` : ""}<div class="b-bento">${b.items
      .map(
        (it) =>
          b.flip
            ? // ficha boca abajo con el nombre; al hacer clic se gira y enseña la imagen
              `<figure class="b-bento__item is-flip" style="grid-area:${it.area}" data-cursor="Gira"><button class="b-bento__card" type="button" aria-label="Ver ${it.label}"><span class="b-bento__back"><span class="b-bento__word">${it.label}</span><span class="b-bento__tip mono">Clic para girar</span></span><span class="b-bento__media"><img src="${it.src}" alt="${it.label}" loading="lazy"><span class="b-bento__cap mono">${it.label}</span></span></button></figure>`
            : `<figure class="b-bento__item" style="grid-area:${it.area}"><div class="b-bento__media"><img src="${it.src}" alt="${it.label}" loading="lazy"></div><figcaption class="mono">${it.label}</figcaption></figure>`
      )
      .join("")}</div></div>`,

  // cierre: una ventana pequeña que se abre a pantalla completa
  closer: (b) => `<div class="b-closer"><div class="b-closer__box"><img src="${b.src}" alt="${p.title}" loading="lazy"></div></div>`,

  // composición libre: cada imagen dice en qué columnas va y cuánto baja
  mosaic: (b) =>
    `<div class="b-mosaic ${b.river ? "has-river" : ""} ${b.drips ? "has-drips" : ""} ${b.wine ? "has-wine" : ""}">${b.wine ? '<img class="b-wine" alt="" aria-hidden="true">' : ""}${b.river ? '<svg class="river" aria-hidden="true"></svg>' : ""}${
      b.drips
        ? // vino derramado arriba que va goteando por detrás de las imágenes
          `<div class="b-drips" aria-hidden="true"><svg class="b-drips__spill" viewBox="0 0 1000 60" preserveAspectRatio="none"><path d="M0 0H1000V14C960 30 930 18 900 24 860 32 840 50 800 40 760 30 740 20 700 26 650 34 640 58 600 46 560 36 540 22 500 28 450 36 430 52 390 40 350 28 330 18 290 26 250 34 230 54 190 42 150 30 130 20 90 28 50 36 30 26 0 20Z"/></svg>${b.drips
            .map((d) => `<i style="left:${d[0]}%;--h:${d[1]}%;--w:${d[2] || 10}px"></i>`)
            .join("")}</div>`
        : ""
    }${b.items
      .map((it) => `<div class="b-mosaic__item reveal" style="grid-column:${it.col};margin-top:${it.y || 0}">${`<img src="${it.src}" alt="${p.title}" loading="lazy">`}</div>`)
      .join("")}</div>`,

  // imagen por delante y el logotipo grande por detrás, moviéndose con el scroll
  stage: (b) => `
    <div class="b-stage">
      ${logo(p.logo || "", "b-stage__logo")}
      <div class="b-stage__img"><img src="${b.src}" alt="${p.title}" loading="lazy"></div>
    </div>`,

  swatches: (b) =>
    b.variant === "bands"
      ? // como en el reel: franjas con el nombre a mano y todos los códigos a la vista
        `
    <div class="b-bands">
      <div class="b-caps__text"><h3 class="mono">(${b.title})</h3><p>${b.body}</p></div>
      <div class="b-bands__list">${b.colors
        .map(
          (c) => `
        <button class="band" type="button" style="--c:${c.hex};--ink:${c.ink}" data-hex="${c.hex}" title="Copiar ${c.hex}">
          <span class="band__name">${c.name || ""}</span>
          <span class="band__codes mono"><span><i>HEX</i>${c.hex}</span><span><i>RGB</i>${c.rgb}</span><span><i>CMYK</i>${c.cmyk}</span><span><i>Pantone</i>${c.pantone}</span></span>
          <span class="band__copied mono">Copiado ✓</span>
        </button>`
        )
        .join("")}</div>
    </div>`
      : b.variant === "caps"
      ? `
    <div class="b-caps">
      <div class="b-caps__text"><h3 class="mono">(${b.title})</h3><p>${b.body}</p></div>
      <div class="b-caps__row">${b.colors
        .map(
          (c) => `
        <button class="cap" type="button" style="--c:${c.hex};--ink:${c.ink}" data-hex="${c.hex}" title="Copiar ${c.hex}">
          <span class="cap__hex">${c.hex}</span>
          <span class="cap__codes mono">RGB ${c.rgb}<br>CMYK ${c.cmyk}<br>Pantone ${c.pantone}</span>
          <span class="cap__copied mono">Copiado ✓</span>
        </button>`
        )
        .join("")}</div>
    </div>`
      : b.variant === "cards"
      ? `
    <div class="b-cards">
      <div class="b-cards__text"><h3 class="mono">${b.title}</h3><p>${b.body}</p></div>
      <div class="b-cards__row">${b.colors
        .map(
          (c) => `
        <button class="pill card" type="button" style="--c:${c.hex};--ink:${c.ink};--r:${c.r}deg" data-hex="${c.hex}" title="Copiar ${c.hex}">
          <span class="card__codes"><b>CMYK:</b> ${c.cmyk}<br><b>RGB:</b> ${c.rgb}<br><b>HEX:</b> ${c.hex}<br><b>RAL:</b> ${c.ral}</span>
          <span class="pill__copied mono">Copiado ✓</span>
        </button>`
        )
        .join("")}</div>
    </div>`
      : `
    <div class="b-swatches" style="--bg:url('${new URL(b.bg, location.href).href}')">
      <div class="b-swatches__photo" aria-hidden="true"></div>
      <div class="b-swatches__text">
        <h3 class="mono">${b.title}</h3>
        <p>${b.body}</p>
      </div>
      <div class="b-swatches__pills">${b.colors
        .map(
          (c, i) => `
        <button class="pill" type="button" style="--c:${c.hex};--ink:${c.ink};--r:${[-4, 3, -3, 2][i % 4]}deg" data-hex="${c.hex}" title="Copiar ${c.hex}">
          <span class="pill__codes"><b>HEX:</b> ${c.hex}<br><b>RGB:</b> ${c.rgb}<br><b>CMYK:</b> ${c.cmyk}</span>
          <span class="pill__pantone"><b>Pantone</b><br>${c.pantone}</span>
          <span class="pill__copied mono">Copiado ✓</span>
        </button>`
        )
        .join("")}</div>
    </div>`,

  palette: (b) =>
    `<div class="b-palette">${b.colors
      .map((c) => `<div class="swatch" style="background:${c.hex};color:${isLight(c.hex) ? "#111110" : "#eeece6"}"><span class="mono">${c.hex.toUpperCase()}</span><span>${c.name}</span></div>`)
      .join("")}</div>`,
  text: (b) =>
    b.phone
      ? // texto con un móvil inclinado debajo del título (Mosa)
        `<div class="b-text has-phone"><div class="b-text__side"><h3 class="b-text__title mono">(${b.title})</h3><div class="b-text__phone">${phone(b.phone.src, b.phone.poster)}</div></div><p class="b-text__body">${b.body}</p></div>`
      : `<div class="b-text">${b.title ? `<h3 class="b-text__title mono">(${b.title})</h3>` : ""}<p class="b-text__body">${b.body}</p></div>`,
  list: (b) =>
    `<div class="b-list"><h3 class="b-list__title mono">(${b.title})</h3><ol>${b.items
      .map((it) => `<li><strong>${it.title}</strong><span>${it.body}</span></li>`)
      .join("")}</ol></div>`,
};

function cover() {
  if (p.coverBlock) return `<section class="p-cover is-block">${render[p.coverBlock.type](p.coverBlock)}</section>`;
  if (p.noCover) return "";
  if (p.coverVertical)
  {
    // textos a los lados del cartel o vídeo vertical
    const side = (t, k) => (t ? `<div class="p-cover__side is-${k}"><h3 class="mono">(${t.title})</h3><p>${t.body}</p></div>` : "");
    const s = p.coverSide || [];
    return `<section class="p-cover is-vertical ${s.length ? "has-side" : ""}" data-cursor-hide>${side(s[0], "l")}<div class="p-cover__frame"><video class="p-cover__media" src="${p.video}" poster="${p.face}" muted loop playsinline autoplay></video></div>${side(s[1], "r")}</section>`;
  }
  const media = p.coverVideo
    ? `<video class="p-cover__media" src="${p.video}" poster="${p.cover}" muted loop playsinline autoplay></video>`
    : `<img class="p-cover__media" src="${p.cover}" alt="${p.title}">`;
  const sound = p.coverSound
    ? `<button class="p-cover__sound mono" type="button" aria-pressed="false" aria-label="Sonido"><span class="p-cover__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="p-cover__sound-label">Activar sonido</span></button>`
    : "";
  const note = p.coverNote
    ? `<div class="p-cover__note"><h3 class="mono">(${p.coverNote.title})</h3><p>${p.coverNote.body}</p></div>`
    : "";
  return `<section class="p-cover ${note ? "has-note" : ""}" data-cursor-hide><div class="p-cover__box">${media}${sound}</div></section>${note}`;
}

const heroTitle = p.vLetters
  ? `<h1 class="p-hero__title has-vlogo"><span class="visually-hidden">${p.title}</span><span class="p-hero__vletters" style="aspect-ratio:${p.logoVerticalRatio}">${p.vLetters
      .map((l) => `<span class="logo-mask p-hero__vl" style="--logo:url('${new URL(l.src, location.href).href}');left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%"></span>`)
      .join("")}</span></h1>`
  : p.logo
  ? `<h1 class="p-hero__title has-logo"><span class="visually-hidden">${p.title}</span>${logo(p.logo, "p-hero__logo")}</h1>`
  : `<h1 class="p-hero__title display ${p.titleHtml ? "is-centered" : ""}">${p.titleHtml || p.title}</h1>`;

document.querySelector("#project").innerHTML = `
  <section class="p-hero ${p.logo ? "is-logo" : ""}">
    ${heroTitle}
    <div class="p-hero__row mono">
      <div class="p-hero__mark">${p.logo ? logo(isPhone && p.miniLogoPhone ? p.miniLogoPhone : p.logo, (p.logoRatio > 8 ? "p-hero__minilogo is-wide" : "p-hero__minilogo")) : `<span class="k">Proyecto</span>${p.title}`}</div>
      <div><span class="k">Proyecto</span>${pad(idx + 1)} / ${pad(PROJECTS.length)}</div>
      <div><span class="k">Cliente</span>${p.client}</div>
      <div><span class="k">Disciplina</span>${p.category}</div>
      <div><span class="k">Año</span>${p.year}</div>
    </div>
  </section>

  ${cover()}

  <section class="p-intro">
    <p class="p-intro__tagline">${p.tagline}</p>
    <div style="display:contents">
      <p class="p-intro__text">${p.description}</p>
      <div class="p-intro__services">${p.services.map((s) => `<span class="tag mono">${s}</span>`).join("")}</div>
    </div>
  </section>

  <section class="blocks">${(p.blocks || []).filter((b) => !(isPhone && b.mobile === false)).map((b) => render[b.type]?.(b) || "").join("")}</section>

  <nav class="p-index" aria-label="Proyectos">
    <div class="p-index__head mono"><span>(Todos los proyectos)</span><a href="index.html#trabajos" data-anchor>Volver a la portada ↗</a></div>
    <ol class="p-index__list">${PROJECTS.map(
      (q, i) => `<li class="${i === idx ? "is-current" : ""}">
        <a href="proyecto.html?p=${q.slug}" ${wipeAttrs(q)} data-thumb="${q.face}" ${i === idx ? 'aria-current="page"' : ""}>
          <span class="p-index__num mono">${pad(i + 1)}</span>
          <span class="p-index__title display">${q.title}</span>
          <span class="p-index__cat mono">${q.category} — ${q.year}</span>
        </a></li>`
    ).join("")}</ol>
  </nav>`;

const arriving = document.documentElement.classList.contains("is-arriving");
initShell("project");
const t0 = arriving ? (isPhone ? 0.45 : 0.75) : 0.2;

/* ---------- Entrada: título o logotipo ---------- */
if (p.vLetters) {
  // Auna Club: las letras del logotipo vertical aparecen una a una, como al
  // empezar el reel
  // más fluida: cada letra sube y se asienta con un pequeño rebote, y la
  // siguiente empieza antes de que termine la anterior
  gsap.from(".p-hero__vl", {
    yPercent: 70,
    scale: 0.6,
    opacity: 0,
    transformOrigin: "50% 100%",
    duration: 0.7,
    stagger: 0.075,
    delay: t0,
    ease: "back.out(2)",
  });
} else if (p.logoAnim && p.logoVertical) {
  // Auna Club: primero el logotipo vertical se escribe como en su vídeo
  // (A → Aun → Auna C → Auna Club), el fondo pasa por la paleta y después
  // aparece el logotipo horizontal.
  const hero = document.querySelector(".p-hero");
  const title = document.querySelector(".p-hero__title");
  const mark = document.querySelector(".p-hero__logo");
  const v = document.createElement("span");
  v.className = "logo-mask p-hero__vlogo";
  v.style.cssText = `--logo:url('${new URL(p.logoVertical, location.href).href}');--ratio:${p.logoVerticalRatio}`;
  title.append(v);
  // recorte en dos renglones: arriba avanza «Auna», abajo «Club»
  const r = { top: 0, bot: 0 };
  const clip = () => {
    const t = 100 - r.top * 100, b = 100 - r.bot * 100;
    v.style.clipPath = `polygon(0 0, ${100 - t}% 0, ${100 - t}% 50%, ${100 - b}% 50%, ${100 - b}% 100%, 0 100%)`;
  };
  clip();
  gsap
    .timeline({ delay: t0 })
    .set(hero, { backgroundColor: "#c0211b" })
    .set(v, { backgroundColor: "#e3d37c" })
    .set(mark, { opacity: 0 })
    .to(r, { top: 1, duration: 0.8, ease: "steps(4)", onUpdate: clip })
    .to(r, { bot: 1, duration: 0.7, ease: "steps(4)", onUpdate: clip })
    .set(hero, { backgroundColor: "#ea8871" }, "+=0.35")
    .set(v, { backgroundColor: "#c0211b" }, "<")
    .set(hero, { backgroundColor: "#e3d37c" }, "+=0.35")
    .to(v, { scale: 0.6, opacity: 0, duration: 0.5, ease: "power3.in" }, "+=0.35")
    .set(mark, { opacity: 1, backgroundColor: "#c0211b" })
    .fromTo(mark, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1, ease: "steps(9)" })
    .to(hero, { backgroundColor: th.bg, duration: 0.6, ease: "power2.inOut" }, "+=0.2")
    .to(mark, { backgroundColor: th.fg, duration: 0.6, ease: "power2.inOut" }, "<")
    .add(() => {
      v.remove();
      gsap.set([hero, mark], { clearProps: "backgroundColor" });
    });
} else if (p.logoAnim) {
  // Auna Club: como en su vídeo — el logo se escribe letra a letra y el fondo
  // va pasando por los colores de la paleta
  const hero = document.querySelector(".p-hero");
  const mark = document.querySelector(".p-hero__logo");
  gsap
    .timeline({ delay: t0 })
    .set(hero, { backgroundColor: "#c0211b" })
    .set(mark, { backgroundColor: "#e3d37c" })
    .fromTo(mark, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "steps(9)" })
    .set(hero, { backgroundColor: "#ea8871" }, "+=0.35")
    .set(mark, { backgroundColor: "#c0211b" }, "<")
    .set(hero, { backgroundColor: "#e3d37c" }, "+=0.3")
    .set(hero, { backgroundColor: "#c0211b" }, "+=0.3")
    .set(mark, { backgroundColor: "#e3d37c" }, "<")
    .to(hero, { backgroundColor: th.bg, duration: 0.6, ease: "power2.inOut" }, "+=0.4")
    .to(mark, { backgroundColor: th.fg, duration: 0.6, ease: "power2.inOut" }, "<")
    .add(() => gsap.set([hero, mark], { clearProps: "backgroundColor" }));
} else if (p.logo && p.logoPour) {
  // moldoLab: el contorno se dibuja y el plástico rellena el molde desde abajo
  const mark = document.querySelector(".p-hero__logo");
  mark.style.visibility = "hidden";
  fetch(p.logo)
    .then((r) => r.text())
    .then((txt) => {
      const src = new DOMParser().parseFromString(txt, "image/svg+xml").documentElement;
      const vb = src.getAttribute("viewBox").split(/[\s,]+/).map(Number);
      const [, , W, H] = vb;
      const d = [...src.querySelectorAll("path")].map((q) => q.getAttribute("d")).join(" ");
      const ns = "http://www.w3.org/2000/svg";
      // ola: varias crestas a lo ancho, rellena hacia abajo
      const per = W / 3, amp = H * 0.07;
      let wave = `M${-per * 2},0`;
      for (let x = -per * 2; x < W + per * 2; x += per)
        wave += ` q${per / 4},${-amp} ${per / 2},0 t${per / 2},0`;
      wave += ` V${H * 3} H${-per * 2} Z`;
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("viewBox", vb.join(" "));
      svg.setAttribute("class", "p-hero__svg is-pour");
      svg.setAttribute("aria-hidden", "true");
      svg.style.overflow = "visible";
      svg.innerHTML = `
        <defs><clipPath id="pourClip"><path class="pour-wave" d="${wave}"/></clipPath></defs>
        <path class="pour-fill" d="${d}" fill="currentColor" clip-path="url(#pourClip)"/>
        ${(d.match(/[Mm][^Mm]*/g) || [d]).map((sp) => `<path class="pour-line" d="${sp}" fill="none" stroke="currentColor" stroke-width="${(W / 1180).toFixed(3)}"/>`).join("")}`;
      mark.replaceWith(svg);
      // cada contorno con su propia longitud: así el trazo se cierra entero
      const line = svg.querySelectorAll(".pour-line");
      line.forEach((l) => {
        const len = Math.ceil(l.getTotalLength()) + 2;
        l.style.strokeDasharray = `${len} ${len}`;
        l.style.strokeDashoffset = len;
      });
      const w = svg.querySelector(".pour-wave");
      gsap.set(w, { y: H * 1.1 });
      const drift = gsap.to(w, { x: per, duration: 1.1, ease: "none", repeat: -1 });
      gsap
        .timeline({ delay: t0 })
        // primero el trazado entero; después, el color sólido
        .add(() => {
          drift.kill();
          const fill = svg.querySelector(".pour-fill");
          fill.removeAttribute("clip-path");
          gsap.set(fill, { opacity: 0 });
        })
        .to(line, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" })
        .to(".pour-fill", { opacity: 1, duration: 0.45, ease: "power2.out" }, "+=0.15")
        .to(line, { opacity: 0, duration: 0.3 }, "<0.2")
        // pequeño temblor de gelatina al terminar
        .fromTo(svg, { scaleY: 0.94, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.9, ease: "elastic.out(1.1, 0.35)" }, "-=0.05");
    })
    .catch(() => (mark.style.visibility = ""));
} else if (p.logo && p.logoLetters) {
  // Mosa Club: se sustituye la máscara por el SVG para mover cada letra
  const mark = document.querySelector(".p-hero__logo");
  mark.style.visibility = "hidden";
  fetch(p.logo)
    .then((r) => r.text())
    .then((txt) => {
      const svg = new DOMParser().parseFromString(txt, "image/svg+xml").documentElement;
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("class", "p-hero__svg");
      svg.setAttribute("aria-hidden", "true");
      svg.style.overflow = "visible";
      mark.replaceWith(svg);
      // orden del archivo: S, A, aro de la O, «Club», M
      const [S, A, O, club, M] = svg.querySelectorAll("path");
      gsap.set(svg.querySelectorAll("path"), { transformOrigin: "50% 100%" });
      gsap
        .timeline({ delay: t0 })
        .from([M, O, S, A], {
          yPercent: 120,
          scaleY: 0.4,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "back.out(2.2)",
        })
        .from(club, { scale: 0, rotation: -25, transformOrigin: "50% 50%", duration: 0.8, ease: "elastic.out(1, 0.45)" }, "-=0.35")
        .to(club, { rotation: 6, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", transformOrigin: "50% 50%" }, "-=0.1");
    })
    .catch(() => (mark.style.visibility = ""));
} else if (p.logo) {
  gsap.fromTo(
    ".p-hero__logo",
    { clipPath: "inset(0 0 100% 0)", yPercent: isPhone ? 0 : 30 }, // teléfono: sin subir (entrada más fluida)
    { clipPath: "inset(0 0 0% 0)", yPercent: 0, duration: 1.4, delay: t0, ease: "expo.out" }
  );
} else if (p.titleHtml || p.wipeHtml) {
  // título que ya se ve igual en la cortina: no se vuelve a animar letra a
  // letra, solo se asienta suave (así no "aparece dos veces")
  gsap.from(".p-hero__title", { opacity: 0, y: isPhone ? 0 : 20, duration: 1.2, delay: Math.max(0, t0 - 0.4), ease: "power2.out" });
} else {
  revealChars(document.querySelector(".p-hero__title"), { delay: t0, stagger: 0.03 });
}
gsap.from(".p-hero__row > div", { opacity: 0, y: isPhone ? 0 : 14, duration: 1, stagger: 0.07, delay: t0 + 0.3, ease: "expo.out" });

/* ---------- Portada ---------- */
const coverEl = document.querySelector(".p-cover");
if (coverEl && !coverEl.classList.contains("is-vertical") && !coverEl.classList.contains("is-block")) {
  gsap.fromTo(
    ".p-cover__box",
    { clipPath: "inset(10% 14% 10% 14% round 12px)" },
    { clipPath: "inset(0% 0% 0% 0% round 12px)", ease: "none", scrollTrigger: { trigger: coverEl, start: "top bottom", end: "center center", scrub: true } }
  );
} else if (coverEl?.classList.contains("is-vertical")) {
  gsap.fromTo(
    ".p-cover__frame",
    { scale: 0.75, rotation: -4 },
    { scale: 1, rotation: 0, ease: "none", scrollTrigger: { trigger: coverEl, start: "top bottom", end: "center center", scrub: true } }
  );
}

revealLines(document.querySelector(".p-intro__tagline"), { scrollTrigger: { trigger: ".p-intro", start: "top 75%" } });
gsap.from(".p-intro__text, .p-intro__services .tag", {
  opacity: 0,
  y: 20,
  duration: 1,
  stagger: 0.05,
  ease: "expo.out",
  scrollTrigger: { trigger: ".p-intro", start: "top 70%" },
});

/* ---------- Bloques ---------- */
revealMedia(document.querySelector("#project"));
document.querySelectorAll(".b-text__body").forEach((t) => revealLines(t, { scrollTrigger: { trigger: t, start: "top 82%" } }));
document.querySelectorAll(".b-list li").forEach((li) =>
  gsap.from(li.children, { yPercent: 60, opacity: 0, duration: 1, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: li, start: "top 90%" } })
);

// Tira horizontal: se desplaza mientras haces scroll
document.querySelectorAll(".b-strip").forEach((strip) => {
  const track = strip.querySelector(".b-strip__track");
  // cuando cargan las imágenes cambia el ancho de la tira: se recalcula
  // para que no dé un salto al empezar a moverla
  let t;
  track.querySelectorAll("img").forEach((im) =>
    im.complete || im.addEventListener("load", () => {
      clearTimeout(t);
      t = setTimeout(() => ScrollTrigger.refresh(), 120);
    })
  );
  gsap.to(track, {
    // travel < 1: la tira recorre menos y se queda en las primeras páginas
    x: () => -(track.scrollWidth - innerWidth) * +strip.dataset.travel,
    ease: "none",
    force3D: true,
    // scrub con un poco de suavizado: así no tiembla al empezar a moverse
    scrollTrigger: { trigger: strip, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true },
  });
});

// Móviles: entran girando un poco
document.querySelectorAll(".phone").forEach((ph, i) =>
  gsap.from(ph, {
    y: 80,
    rotation: i % 2 ? 5 : -5,
    opacity: 0,
    duration: 1.4,
    ease: "expo.out",
    scrollTrigger: { trigger: ph, start: "top 90%" },
  })
);

// Carrusel: se arrastra con el ratón (en móvil, con el dedo de forma natural)
document.querySelectorAll(".b-carousel__track").forEach((track) => {
  let down = false, startX = 0, startScroll = 0;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    down = true;
    startX = e.clientX;
    startScroll = track.scrollLeft;
    track.classList.add("is-dragging");
  });
  addEventListener("pointermove", (e) => {
    if (down) track.scrollLeft = startScroll - (e.clientX - startX);
  });
  addEventListener("pointerup", () => {
    down = false;
    track.classList.remove("is-dragging");
  });
  gsap.from(track.children, {
    x: 120,
    opacity: 0,
    duration: 1.2,
    stagger: 0.08,
    ease: "expo.out",
    scrollTrigger: { trigger: track, start: "top 85%" },
  });
});

// Carrusel en bucle: avanza solo, se frena con el ratón y acelera con el scroll
document.querySelectorAll(".b-carousel.is-loop").forEach((cr) => {
  const belt = cr.querySelector(".b-carousel__belt");
  // avanza solo, siempre al mismo ritmo; al llegar a un tercio vuelve al
  // principio sin que se note (las piezas están repetidas tres veces)
  const one = () => belt.scrollWidth / 3;
  let x = 0;
  gsap.ticker.add((t, dt) => {
    x -= dt * 0.06;
    const w = one();
    if (w && -x >= w) x += w;
    belt.style.transform = `translate3d(${x}px,0,0)`;
  });
});

// Lookbook: cada tramo de scroll destapa la foto siguiente de abajo arriba
document.querySelectorAll(".b-look").forEach((lb) => {
  const imgs = [...lb.querySelectorAll(".b-look__img")];
  const thumbs = [...lb.querySelectorAll(".b-look__thumbs button")];
  const cur = lb.querySelector(".b-look__cur");
  const n = imgs.length;
  imgs.forEach((im, i) => i && gsap.set(im, { clipPath: "inset(100% 0% 0% 0%)" }));
  const tl = gsap.timeline({ scrollTrigger: { trigger: lb, start: "top top", end: "bottom bottom", scrub: 0.6 } });
  imgs.forEach((im, i) => {
    if (!i) return;
    tl.to(im, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: 1 }, i - 1)
      .fromTo(im, { scale: 1.15 }, { scale: 1, ease: "power2.out", duration: 1 }, i - 1);
  });
  let last = -1;
  const look = ScrollTrigger.create({
    trigger: lb,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (st) => {
      const k = Math.min(n - 1, Math.round(st.progress * (n - 1)));
      if (k === last) return;
      last = k;
      cur.textContent = String(k + 1).padStart(2, "0");
      thumbs.forEach((t, j) => t.classList.toggle("is-on", j === k));
    },
  });
  thumbs[0]?.classList.add("is-on");
  // pulsar una miniatura lleva directamente a esa foto
  thumbs.forEach((t, j) =>
    t.addEventListener("click", () => {
      const y = look.start + ((look.end - look.start) * j) / (n - 1) + (j === n - 1 ? -2 : 0);
      const far = Math.abs(j - last);
      lenis ? lenis.scrollTo(y, { duration: Math.min(2.2, 0.6 + far * 0.15) }) : scrollTo({ top: y, behavior: "smooth" });
    })
  );
});

// Día / noche
document.querySelectorAll(".b-daynight").forEach((box) => {
  box.querySelectorAll("button").forEach((bt) =>
    bt.addEventListener("click", () => {
      box.querySelectorAll("button").forEach((x) => x.classList.toggle("is-on", x === bt));
      box.closest(".p-cover").classList.toggle("is-night", bt.dataset.v === "night");
    })
  );
});

// Posavasos (Auna): van apareciendo en los huecos libres al hacer scroll
// y se pueden arrastrar
if (p.floaters && !isPhone) {
  const C = { red: "#c0211b", sal: "#ea8871", sand: "#e3d37c", olive: "#526023" };
  const logoUrl = new URL(p.logoVertical, location.href).href;
  const where = { intro: ".p-intro", text: ".blocks .b-text", video: ".blocks .b-video", strip: ".blocks .b-strip" };
  let z = 10;
  p.floaters.forEach((f) => {
    const host = document.querySelector(where[f.at]);
    if (!host) return;
    host.classList.add("has-floaters");
    const s = document.createElement("div");
    s.className = "sticker is-floating";
    s.style.cssText = `--b:${C[f.b]};--f:${C[f.f]};left:${f.x};top:${f.y};--r:${f.r}deg`;
    s.dataset.cursor = "Arrastra";
    s.innerHTML = `<span class="logo-mask" style="--logo:url('${logoUrl}');--ratio:${p.logoVerticalRatio}"></span>`;
    host.append(s);
    // gira al entrar y se queda inclinado (cada uno hacia un lado)
    gsap.fromTo(s, { scale: 0, rotation: f.r + (f.r > 0 ? -80 : 80) }, { scale: 1, rotation: f.r, duration: 1.1, ease: "back.out(1.7)", scrollTrigger: { trigger: s, start: "top 92%" } });
    // flota un poco a distinto ritmo que la página
    gsap.fromTo(s, { yPercent: 20 }, { yPercent: -20, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: 0.6 } });
    let sx, sy, ox, oy, drag = false;
    s.addEventListener("pointerdown", (e) => {
      drag = true;
      s.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY;
      ox = gsap.getProperty(s, "x"); oy = gsap.getProperty(s, "y");
      s.style.zIndex = ++z;
      gsap.to(s, { scale: 1.08, duration: 0.25 });
    });
    s.addEventListener("pointermove", (e) => drag && gsap.set(s, { x: ox + e.clientX - sx, y: oy + e.clientY - sy }));
    const up = () => {
      if (!drag) return;
      drag = false;
      gsap.to(s, { scale: 1, rotation: `+=${gsap.utils.random(-14, 14)}`, duration: 0.5, ease: "back.out(2)" });
    };
    s.addEventListener("pointerup", up);
    s.addEventListener("pointercancel", up);
  });
}

// Paleta en franjas: al hacer scroll, del salmón sale el rojo, del rojo la
// arena y de la arena el oliva (cada una asoma por debajo de la anterior)
document.querySelectorAll(".b-bands").forEach((box) => {
  const list = box.querySelector(".b-bands__list");
  const bands = [...box.querySelectorAll(".band")];
  const n = bands.length;
  bands.forEach((bd, i) => (bd.style.zIndex = n - i));
  const slot = () => bands[1].offsetTop - bands[0].offsetTop;
  gsap.set(bands, { y: (i) => -i * slot(), autoAlpha: (i) => (i ? 0 : 1) });
  const tl = gsap.timeline({
    scrollTrigger: { trigger: list, start: "top 80%", end: () => `+=${slot() * (n + 1)}`, scrub: 0.7, invalidateOnRefresh: true },
  });
  // el salmón ya está; los demás salen de debajo uno a uno
  for (let k = 1; k < n; k++)
    tl.set(bands[k], { autoAlpha: 1 }).to(bands.slice(k), { y: (i) => -(i + k) * slot() + slot() * k, duration: 1, ease: "power2.inOut" });
  bands.forEach((c) =>
    c.addEventListener("click", () => {
      navigator.clipboard?.writeText(c.dataset.hex).catch(() => {});
      c.classList.add("is-copied");
      setTimeout(() => c.classList.remove("is-copied"), 1200);
    })
  );
});

// Paleta en cápsulas: suben una a una (una sola vez) y al pasar por encima
// se ensanchan y enseñan los códigos; al pulsar copian el color
document.querySelectorAll(".b-caps").forEach((box) => {
  const caps = box.querySelectorAll(".cap");
  gsap.from(caps, {
    yPercent: 105,
    duration: 1.2,
    stagger: 0.1,
    ease: "expo.out",
    scrollTrigger: { trigger: box.querySelector(".b-caps__row"), start: "top 80%", once: true },
  });
  caps.forEach((c) =>
    c.addEventListener("click", () => {
      navigator.clipboard?.writeText(c.dataset.hex).catch(() => {});
      c.classList.add("is-copied");
      setTimeout(() => c.classList.remove("is-copied"), 1200);
    })
  );
});

// Galería: la columna del centro sube más deprisa que las de los lados
document.querySelectorAll(".b-gallery").forEach((g) => {
  g.querySelectorAll(".b-gallery__col").forEach((col) => {
    const k = +col.dataset.col;
    gsap.fromTo(col, { y: k === 1 ? 160 : 40 }, { y: k === 1 ? -160 : -40, ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "bottom top", scrub: true } });
  });
  g.querySelectorAll("img").forEach((im) =>
    gsap.from(im, { opacity: 0, y: 50, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: im, start: "top 92%" } })
  );
});

// Aplicaciones: cada pieza se descubre y la imagen se asienta
// Cascada: las piezas esperan en la diagonal (pequeñas abajo a la izquierda),
// pasan una a una al centro en grande —se quedan un momento— y se alejan
// hacia arriba a la derecha
document.querySelectorAll(".b-casc").forEach((box) => {
  const items = [...box.querySelectorAll(".b-casc__item")];
  const count = box.querySelector(".b-casc__count");
  const n = items.length;
  // escalera suave: entre pieza y pieza hay un rato de pausa
  const stair = (x) => {
    const k = Math.floor(x), f = x - k;
    // paso más largo y con curva suave (smootherstep): sin tirones
    const e = f < 0.18 ? 0 : f > 0.82 ? 1 : ((t) => t * t * t * (t * (t * 6 - 15) + 10))((f - 0.18) / 0.64);
    return k + e;
  };
  const draw = (p) => {
    const vw = innerWidth, vh = innerHeight, mob = vw < 900;
    const f = stair(p * (n - 1 + 0.6) - 0.3);
    const focus = Math.max(0, Math.min(n - 1, Math.round(f)));
    items.forEach((el, i) => {
      const d = i - f; // 0 = protagonista, >0 por venir, <0 ya pasada
      const ad = Math.abs(d);
      gsap.set(el, {
        xPercent: -50,
        yPercent: -50,
        x: -d * (mob ? 0.2 : 0.3) * vw,
        y: d * (mob ? 0.2 : 0.27) * vh,
        scale: Math.max(0.22, 1 - ad * 0.48),
        opacity: Math.max(0, 1 - Math.max(0, ad - 1.4) * 1.2),
        zIndex: Math.round(100 - ad * 10),
      });
      el.querySelector(".b-casc__shade").style.opacity = Math.min(0.62, ad * 0.62).toFixed(2);
      el.classList.toggle("is-focus", ad < 0.15);
    });
    if (count) count.textContent = `${pad(focus + 1)} / ${pad(n)}`;
  };
  // el scroll marca el destino y la cascada lo sigue con inercia
  let target = 0, cur = 0;
  const st = ScrollTrigger.create({ trigger: box, start: "top top", end: "bottom bottom", onUpdate: (s) => (target = s.progress), onRefresh: (s) => (target = cur = s.progress) });
  gsap.ticker.add(() => {
    if (Math.abs(target - cur) < 0.0002) return;
    cur += (target - cur) * 0.1;
    draw(cur);
  });
  draw(0);
  // clic en una imagen que no está en el centro: te lleva a ella
  items.forEach((el, i) => {
    el.style.cursor = "pointer";
    el.addEventListener("click", () => {
      if (el.classList.contains("is-focus")) return;
      const p = Math.min(1, Math.max(0, (i + 0.3) / (n - 1 + 0.6)));
      const y = st.start + p * (st.end - st.start);
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else scrollTo({ top: y, behavior: "smooth" });
    });
  });
  gsap.from(box.querySelector(".b-casc__body"), { opacity: 0, x: -40, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: box, start: "top 60%" } });
});

// Acordeón de aplicaciones
document.querySelectorAll(".b-acc").forEach((acc) => {
  const panels = [...acc.querySelectorAll(".b-acc__panel")];
  const open = (p) => panels.forEach((x) => x.classList.toggle("is-open", x === p));
  panels.forEach((p) => {
    p.addEventListener("mouseenter", () => matchMedia("(hover: hover)").matches && open(p));
    p.addEventListener("click", () => open(p));
  });
  gsap.from(panels, { clipPath: "inset(100% 0% 0% 0% round 14px)", duration: 1.3, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: acc, start: "top 80%" } });
});

document.querySelectorAll(".b-bento__item.is-flip").forEach((it, i) => {
  gsap.from(it, { y: 60, rotation: i % 2 ? 3 : -3, opacity: 0, duration: 1.2, ease: "expo.out", delay: (i % 2) * 0.1, scrollTrigger: { trigger: it, start: "top 90%" } });
  it.querySelector(".b-bento__card").addEventListener("click", () => it.classList.toggle("is-flipped"));
});
document.querySelectorAll(".b-bento__item:not(.is-flip)").forEach((it) => {
  gsap.fromTo(it.querySelector(".b-bento__media"), { clipPath: "inset(18% 18% 18% 18% round 14px)" }, { clipPath: "inset(0% 0% 0% 0% round 10px)", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: it, start: "top 88%" } });
  gsap.fromTo(it.querySelector("img"), { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: it, start: "top 88%" } });
});

// Cierre: la ventana se abre hasta ocupar toda la pantalla
document.querySelectorAll(".b-closer").forEach((cl) => {
  gsap.fromTo(
    cl.querySelector(".b-closer__box"),
    { clipPath: "inset(30% 34% 30% 34% round 200px)" },
    { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: cl, start: "top top", end: "bottom bottom", scrub: true } }
  );
  gsap.fromTo(cl.querySelector("img"), { scale: 1.4 }, { scale: 1, ease: "none", scrollTrigger: { trigger: cl, start: "top top", end: "bottom bottom", scrub: true } });
});

// Portada con sonido: botón para escuchar la música del spot
document.querySelectorAll(".p-cover__sound").forEach((btn) => {
  const v = btn.closest(".p-cover__box").querySelector("video");
  const label = btn.querySelector(".p-cover__sound-label");
  const set = (on) => {
    v.muted = !on;
    if (on) v.play();
    btn.setAttribute("aria-pressed", on);
    btn.classList.toggle("is-on", on);
    label.textContent = on ? "Silenciar" : "Activar sonido";
  };
  btn.addEventListener("click", () => {
    if (v.muted) v.currentTime = 0; // al activar, desde el principio
    set(v.muted);
  });
  // si sales de la portada, se silencia solo
  ScrollTrigger.create({ trigger: btn.closest(".p-cover"), start: "top bottom", end: "bottom top", onLeave: () => set(false), onLeaveBack: () => set(false) });
});
if (document.querySelector(".p-cover__note")) gsap.from(".p-cover__note > *", { opacity: 0, y: 24, duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".p-cover__note", start: "top 85%" } });

// Escena: el logotipo detrás se mueve al revés que la imagen
document.querySelectorAll(".b-stage").forEach((st) => {
  const tl = gsap.timeline({ scrollTrigger: { trigger: st, start: "top bottom", end: "bottom top", scrub: true } });
  tl.fromTo(st.querySelector(".b-stage__logo"), { xPercent: 14, scale: 0.9 }, { xPercent: -14, scale: 1.08, ease: "none" }, 0)
    .fromTo(st.querySelector(".b-stage__img"), { yPercent: 18, rotation: 3 }, { yPercent: -18, rotation: -2, ease: "none" }, 0);
});

// Mosaico: cada imagen se mueve a su ritmo
// (sin parallax donde pasa el vino, para que cruce las imágenes justo)
document.querySelectorAll(".b-mosaic:not(.has-wine) .b-mosaic__item").forEach((el, i) =>
  gsap.to(el, {
    yPercent: [-6, 4, -10, 6][i % 4],
    ease: "none",
    scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
  })
);

// Tarjetas de color (Mosa): se reparten desde el centro como una baraja
document.querySelectorAll(".b-cards").forEach((bc) => {
  const cards = bc.querySelectorAll(".card");
  gsap.from(cards, {
    x: (i) => (1.5 - i) * 180,
    y: 60,
    rotation: (i) => (i - 1.5) * -12,
    opacity: 0,
    duration: 1.2,
    stagger: 0.1,
    ease: "expo.out",
    scrollTrigger: { trigger: bc, start: "top 70%" },
  });
  cards.forEach((cd, i) => {
    gsap.to(cd, { y: i % 2 ? 7 : -7, duration: 2.6 + i * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.3 });
    cd.addEventListener("click", () => {
      navigator.clipboard?.writeText(cd.dataset.hex).catch(() => {});
      cd.classList.add("is-copied");
      setTimeout(() => cd.classList.remove("is-copied"), 1200);
    });
  });
});

// Historias (contenido de Instagram): un vídeo cada vez, como en la app
document.querySelectorAll(".b-stories").forEach((st) => {
  const vids = [...st.querySelectorAll(".b-stories__video")];
  const bars = [...st.querySelectorAll(".b-stories__bars b")];
  const btns = [...st.querySelectorAll(".b-stories__list button")];
  let cur = 0, visible = false;
  const show = (i) => {
    vids[cur].pause();
    cur = (i + vids.length) % vids.length;
    vids.forEach((v, k) => v.classList.toggle("is-on", k === cur));
    btns.forEach((b, k) => b.classList.toggle("is-on", k === cur));
    bars.forEach((b, k) => (b.style.transform = `scaleX(${k < cur ? 1 : 0})`));
    const v = vids[cur];
    if (!v.src) v.src = v.dataset.src;
    v.currentTime = 0;
    if (visible) v.play().catch(() => {});
  };
  vids.forEach((v, k) => {
    v.addEventListener("timeupdate", () => {
      if (k === cur && v.duration) bars[k].style.transform = `scaleX(${v.currentTime / v.duration})`;
    });
    v.addEventListener("ended", () => k === cur && show(cur + 1));
  });
  btns.forEach((b, k) => b.addEventListener("click", () => show(k)));
  st.querySelector(".b-stories__player").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    show(e.clientX - r.left < r.width / 3 ? cur - 1 : cur + 1);
  });
  ScrollTrigger.create({
    trigger: st,
    start: "top 75%",
    end: "bottom 25%",
    onToggle: (self) => {
      visible = self.isActive;
      if (visible) {
        if (!vids[cur].src) vids[cur].src = vids[cur].dataset.src;
        vids[cur].play().catch(() => {});
      } else vids[cur].pause();
    },
  });
  gsap.from(st.querySelectorAll(".b-stories__list li"), { opacity: 0, x: 30, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: st, start: "top 70%" } });
});

// Pastillas de color: entran volando, flotan y al tocarlas copian el color
document.querySelectorAll(".b-swatches").forEach((sw) => {
  const pills = sw.querySelectorAll(".pill");
  gsap.from(pills, {
    xPercent: (i) => (i % 2 ? 120 : -120),
    rotation: (i) => (i % 2 ? 14 : -14),
    opacity: 0,
    duration: 1.3,
    stagger: 0.12,
    ease: "expo.out",
    delay: 0.2,
    // solo cuando el apartado ya se ve entero en pantalla
    scrollTrigger: { trigger: sw, start: () => (sw.offsetHeight > innerHeight * 0.95 ? "center center" : "bottom 98%"), invalidateOnRefresh: true },
  });
  pills.forEach((pl, i) => {
    gsap.to(pl, { y: i % 2 ? 8 : -8, duration: 2.4 + i * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
    pl.addEventListener("click", () => {
      navigator.clipboard?.writeText(pl.dataset.hex).catch(() => {});
      pl.classList.add("is-copied");
      setTimeout(() => pl.classList.remove("is-copied"), 1200);
    });
  });
  gsap.fromTo(sw.querySelector(".b-swatches__photo"), { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: sw, start: "top bottom", end: "bottom top", scrub: true } });
});

// Hilo de vino: se dibuja detrás de las imágenes mientras bajas
// Hilo de vino: se dibuja UNA vez (forma irregular, brillo, gotas) como
// imagen, y el scroll solo la va destapando de arriba abajo -> ligero
document.querySelectorAll(".b-mosaic.has-wine").forEach((mo) => {
  // el hilo vive en toda la página del proyecto: empieza donde acaba la
  // portada granate y termina en la raya del índice de proyectos
  const host = document.querySelector("#project");
  const img = mo.querySelector(".b-wine");
  host.style.position = "relative";
  host.prepend(img); // primero en la página: queda por detrás de las imágenes
  const intro = host.querySelector(".p-intro");
  const head = host.querySelector(".p-index__head");
  const items = [...mo.querySelectorAll(".b-mosaic__item")];
  let lastKey = "";
  function build() {
    const hr = host.getBoundingClientRect();
    const rel = (el) => {
      const b = el.getBoundingClientRect();
      return { l: b.left - hr.left, t: b.top - hr.top, r: b.right - hr.left, b: b.bottom - hr.top, cx: (b.left + b.right) / 2 - hr.left, cy: (b.top + b.bottom) / 2 - hr.top };
    };
    const W = Math.round(host.clientWidth);
    const it = rel(intro), tg = rel(intro.querySelector(".p-intro__tagline")), tx = rel(intro.querySelector(".p-intro__text"));
    const hd = rel(head);
    const top = Math.round(it.t), endY = Math.round(hd.b) - top;
    const key = `${W}x${endY}x${top}`;
    if (!W || endY < 100 || key === lastKey) return;
    lastKey = key;
    const H = endY + 30;
    const k = Math.min(1.4, Math.max(0.7, W / 1200));
    const R = items.map(rel).map((q) => ({ ...q, t: q.t - top, b: q.b - top, cy: q.cy - top }));
    const gapX = (tg.r + tx.l) / 2;
    // recorrido: entre los dos textos -> arriba izq, centro, dcha -> abajo dcha -> abajo izq -> raya
    const pts = [
      [gapX, 0],
      [gapX + 8, (tx.b - top) * 0.55],
      [gapX - 30, tx.b - top + 40],
      [R[0].cx, R[0].t + (R[0].b - R[0].t) * 0.42],
      [R[1].cx, R[1].t + (R[1].b - R[1].t) * 0.5],
      [R[2].cx, R[2].t + (R[2].b - R[2].t) * 0.55],
      [R[2].cx - 20, (R[2].b + R[4].t) / 2],
      [R[4].cx, R[4].t + (R[4].b - R[4].t) * 0.5],
      [R[3].cx, R[3].t + (R[3].b - R[3].t) * 0.55],
      [R[3].cx + 40, (R[3].b + endY) / 2],
      [R[3].cx + 70, endY],
    ];
    // curva suave que pasa por todos los puntos (Catmull-Rom)
    let d = `M${pts[0]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    const NS = "http://www.w3.org/2000/svg";
    const probe = document.createElementNS(NS, "path");
    probe.setAttribute("d", d);
    const tmp = document.createElementNS(NS, "svg");
    tmp.style.cssText = "position:absolute;width:0;height:0";
    tmp.append(probe);
    document.body.append(tmp);
    const L = probe.getTotalLength();
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // ---- 1. forma del derrame: hilo de grosor irregular, charcos, lóbulos y gotas
    const E = []; // {x,y,r,t:"f"|"d"|"s"|"p"}
    let pool = 0, poolLen = 1, poolAmp = 0, last = null;
    for (let s = 0; s <= L; ) {
      const a = probe.getPointAtLength(s), b = probe.getPointAtLength(Math.min(L, s + 1));
      let nx = -(b.y - a.y), ny = b.x - a.x;
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl; ny /= nl;
      if (pool <= 0 && rnd() < 0.006) { poolLen = pool = 50 + rnd() * 90; poolAmp = 2 + rnd() * 5; }
      const bulge = pool > 0 ? Math.sin((pool / poolLen) * Math.PI) * poolAmp : 0;
      const taper = Math.min(1, s / 90);
      const w = Math.max(2.6, 4.6 + Math.sin(s * 0.008 + 1) * 1.0 + Math.sin(s * 0.021) * 0.6 + Math.sin(s * 0.057 + 3) * 0.3 + bulge) * k * (0.3 + 0.7 * taper);
      E.push({ x: a.x, y: a.y, r: w, t: "f" });
      if (rnd() < 0.05) E.push({ x: a.x + nx * w * (rnd() - 0.5) * 1.1, y: a.y + ny * w * (rnd() - 0.5) * 1.1, r: w * (0.75 + rnd() * 0.45), t: "f" });
      if (rnd() < 0.08) E.push({ x: a.x + nx * w * (rnd() - 0.5) * 1.6, y: a.y + ny * w * (rnd() - 0.5) * 1.6, r: w * (1.5 + rnd() * 0.9), t: "s" });
      if (rnd() < 0.006) {
        const side = rnd() < 0.5 ? 1 : -1, off = (w + 6 + rnd() * 26) * 1, r = (1.1 + rnd() * 3.6) * k;
        E.push({ x: a.x + nx * off * side, y: a.y + ny * off * side, r, t: "d" });
        if (rnd() < 0.45) E.push({ x: a.x + nx * (off + r * 3 + 4) * side, y: a.y + ny * (off + r * 3 + 4) * side, r: r * 0.4, t: "d" });
      }
      if (pool > 0) pool -= 1;
      last = { x: a.x, y: a.y, w };
      s += Math.max(1, w * 0.14);
    }
    tmp.remove();
    // charco al final del recorrido
    for (let n = 0; n < 9; n++) E.push({ x: last.x + (rnd() - 0.5) * 30 * k, y: last.y + (rnd() - 0.3) * 6 * k, r: (8 + rnd() * 9) * k, t: "p" });
    E.push({ x: last.x, y: last.y + 2 * k, r: 26 * k, t: "s" });

    // ---- 2. mapa de alturas (rojo = líquido, verde = mancha en el papel), por franjas
    const sc = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(12e6 / (W * H)));
    const cw = Math.ceil(W * sc), chh = Math.ceil(H * sc), TH = 512, M = Math.ceil(4 * sc);
    const out = document.createElement("canvas");
    out.width = cw; out.height = chh;
    const oc = out.getContext("2d");
    const tc = document.createElement("canvas");
    tc.width = cw; tc.height = TH + 2 * M;
    const c = tc.getContext("2d", { willReadFrequently: true });
    const P = {
      f: [[0, 255], [0.6, 250], [0.78, 214], [0.88, 150], [0.95, 70], [1, 0]],
      p: [[0, 255], [0.6, 250], [0.78, 214], [0.88, 150], [0.95, 70], [1, 0]],
      d: [[0, 255], [0.45, 236], [0.7, 192], [0.85, 122], [0.95, 45], [1, 0]],
      s: [[0, 150], [0.6, 110], [1, 0]],
    };
    const dome = (o) => {
      const sy = o.t === "p" ? 0.38 : 1;
      c.save();
      c.translate(o.x, o.y);
      c.scale(1, sy);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, o.r);
      for (const [off, v] of P[o.t]) g.addColorStop(off, o.t === "s" ? `rgb(0,${v},0)` : `rgb(${v},0,0)`);
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, o.r, 0, 6.2832); c.fill();
      c.restore();
    };
    // color del fondo sobre el que cae el vino
    let bgEl = host, bgc = "rgb(237,233,206)";
    while (bgEl) { const v = getComputedStyle(bgEl).backgroundColor; if (v && !/rgba\(0, 0, 0, 0\)|transparent/.test(v)) { bgc = v; break; } bgEl = bgEl.parentElement; }
    const [BR, BG, BB] = bgc.match(/\d+(\.\d+)?/g).map(Number);
    // ---- 3. luz: transparencia del vino (más fino = más rosado), reflejos y brillo interior
    const Hs = 11 * sc;                        // altura del líquido en px: lo empinado del borde
    let Lx = -0.45, Ly = -0.65, Lz = 0.62; { const l = Math.hypot(Lx, Ly, Lz); Lx /= l; Ly /= l; Lz /= l; }
    let Hx = Lx, Hy = Ly, Hz = Lz + 1; { const l = Math.hypot(Hx, Hy, Hz); Hx /= l; Hy /= l; Hz /= l; }
    const ex = (v) => Math.exp(v);
    for (let y0 = 0; y0 < chh; y0 += TH) {
      const rows = Math.min(TH, chh - y0);
      const ya = (y0 - M) / sc, yb = (y0 + rows + M) / sc;
      const list = E.filter((o) => o.y + o.r >= ya && o.y - o.r <= yb);
      if (!list.length) continue;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#000"; c.fillRect(0, 0, cw, tc.height);
      c.globalCompositeOperation = "lighten";
      c.setTransform(sc, 0, 0, sc, 0, -(y0 - M));
      list.forEach(dome);
      const src = c.getImageData(0, 0, cw, rows + 2 * M).data;
      const dst = oc.createImageData(cw, rows);
      const D = dst.data;
      for (let yy = 0; yy < rows; yy++) {
        const sy = yy + M;
        for (let x = 1; x < cw - 1; x++) {
          const si = (sy * cw + x) * 4;
          const hr = src[si], st = src[si + 1];
          if (hr < 2 && st < 2) continue;
          const h = hr / 255, sn = st / 255;
          // normal a partir de la pendiente de la altura
          const gx = (src[si + 4] - src[si - 4]) / 510 * Hs, gy = (src[si + cw * 4] - src[si - cw * 4]) / 510 * Hs;
          let nx = -gx, ny = -gy, nz = 1; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
          const nh = Math.max(0, nx * Hx + ny * Hy + nz * Hz);
          const spec = Math.pow(nh, 70) * 1.1 + Math.pow(nh, 14) * 0.22;
          const back = Math.max(0, -(nx * Lx + ny * Ly)) * (1 - nz) * 3;   // luz que atraviesa y sale por el borde opuesto
          const edge = h > 0.05 && h < 0.6 ? Math.sin(((h - 0.05) / 0.55) * Math.PI) * 0.25 : 0; // borde algo más denso
          // profundidad irregular: zonas con más vino (más oscuras) y otras más finas
          const X = x / sc, Y = (y0 + yy) / sc;
          const deep = 0.78 + 0.32 * Math.sin(X * 0.021 + Math.sin(Y * 0.013) * 2) * Math.sin(Y * 0.017 + 1.3);
          const t = h * 0.8 * deep + edge + sn * 0.03;
          let r = BR * ex(-0.95 * t), g = BG * ex(-3.3 * t), bl = BB * ex(-2.4 * t);
          r += (255 - r) * Math.min(1, back * 0.35) * h; g += back * 18 * h; bl += back * 26 * h;
          const sp = Math.min(1, spec);
          r += (255 - r) * sp; g += (255 - g) * sp; bl += (255 - bl) * sp;
          const di = (yy * cw + x) * 4;
          D[di] = r; D[di + 1] = g; D[di + 2] = bl;
          D[di + 3] = 255 * Math.min(1, Math.max(h / 0.06, sn / 0.12));
        }
      }
      oc.putImageData(dst, 0, y0);
    }
    out.toBlob((blob) => {
      if (!blob) return;
      if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
      img.dataset.url = URL.createObjectURL(blob);
      img.src = img.dataset.url;
      out.width = out.height = tc.width = tc.height = 0; // libera memoria
    }, "image/png");
    Object.assign(img.style, { top: top + "px", width: W + "px", height: H + "px" });
    ScrollTrigger.refresh();
  }
  gsap.fromTo(img, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: intro, start: "top 70%", endTrigger: head, end: "bottom 75%", scrub: 0.5 } });
  let t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, 150); }).observe(host);
});

// Gotas de vino: se alargan a medida que bajas
document.querySelectorAll(".b-mosaic.has-drips").forEach((mo) => {
  gsap.from(mo.querySelector(".b-drips__spill"), { scaleY: 0, transformOrigin: "50% 0%", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: mo, start: "top 80%" } });
  mo.querySelectorAll(".b-drips i").forEach((d, i) =>
    gsap.fromTo(d, { height: 0 }, { height: () => d.style.getPropertyValue("--h"), ease: "none", scrollTrigger: { trigger: mo, start: `top ${70 - i * 4}%`, end: "bottom 60%", scrub: 0.8 } })
  );
});

document.querySelectorAll(".b-mosaic.has-river").forEach((mo) => {
  const svg = mo.querySelector(".river");
  const NS = "http://www.w3.org/2000/svg";
  let drawTween;
  function build() {
    const W = mo.clientWidth, H = mo.scrollHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    // puntos por los que serpentea (de arriba a abajo, de lado a lado)
    const pts = [
      [W * 0.62, -60], [W * 0.95, H * 0.12], [W * 0.5, H * 0.3], [W * 0.05, H * 0.46],
      [W * 0.45, H * 0.62], [W * 0.92, H * 0.78], [W * 0.4, H + 80],
    ];
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const my = (y1 - y0) * 0.5;
      d += ` C${x0},${y0 + my} ${x1},${y1 - my} ${x1},${y1}`;
    }
    svg.innerHTML = `
      <defs>
        <filter id="wine-edge" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="1" seed="4" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <filter id="wine-soft"><feGaussianBlur stdDeviation="1.4"/></filter>
        <filter id="wine-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
        <linearGradient id="wine-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7d1626"/><stop offset="0.5" stop-color="#5a0b18"/><stop offset="1" stop-color="#3a0610"/>
        </linearGradient>
      </defs>
      <g class="river__draw">
        <path d="${d}" fill="none" stroke="rgba(60,5,15,.22)" stroke-width="46" stroke-linecap="round" filter="url(#wine-shadow)" transform="translate(6,16)"/>
        <g filter="url(#wine-edge)">
          <path d="${d}" fill="none" stroke="#2a040b" stroke-width="34" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="url(#wine-body)" stroke-width="29" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="#a3283d" stroke-width="9" stroke-linecap="round" opacity=".6" filter="url(#wine-soft)"/>
        </g>
        <path class="river__shine" d="${d}" fill="none" stroke="rgba(255,225,232,.75)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="60 220" filter="url(#wine-soft)" transform="translate(-6,-4)"/>
        <path class="river__shine is-slow" d="${d}" fill="none" stroke="rgba(255,240,244,.35)" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="24 300" transform="translate(-8,-6)"/>
      </g>`;
    // dibujar con el scroll usando una máscara que avanza por el mismo camino
    const len = svg.querySelector("path").getTotalLength();
    const mask = document.createElementNS(NS, "mask");
    mask.id = "wine-mask";
    mask.innerHTML = `<path d="${d}" fill="none" stroke="#fff" stroke-width="140" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${len}"/>`;
    svg.querySelector("defs").append(mask);
    svg.querySelector(".river__draw").setAttribute("mask", "url(#wine-mask)");
    drawTween?.scrollTrigger?.kill();
    drawTween = gsap.fromTo(
      mask.querySelector("path"),
      { attr: { "stroke-dashoffset": len } },
      { attr: { "stroke-dashoffset": 0 }, ease: "none", scrollTrigger: { trigger: mo, start: "top 75%", end: "bottom 60%", scrub: 0.6 } }
    );
  }
  // se recalcula cuando cambia el tamaño (al cargar las imágenes, al girar el móvil…)
  let rt, lastH = 0;
  new ResizeObserver(() => {
    if (Math.abs(mo.scrollHeight - lastH) < 4) return;
    lastH = mo.scrollHeight;
    clearTimeout(rt);
    rt = setTimeout(build, 150);
  }).observe(mo);
});

// Paleta: los colores crecen al pasar
document.querySelectorAll(".b-palette").forEach((pal) => {
  gsap.from(pal.children, { yPercent: 100, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: pal, start: "top 85%" } });
  pal.querySelectorAll(".swatch").forEach((s) => {
    s.addEventListener("mouseenter", () => gsap.to(s, { flexGrow: 2.2, duration: 0.6, ease: "expo.out" }));
    s.addEventListener("mouseleave", () => gsap.to(s, { flexGrow: 1, duration: 0.6, ease: "expo.out" }));
  });
});

// Carteles: cada uno se mueve a su ritmo
document.querySelectorAll(".blocks .b-posters .reveal").forEach((el, i) =>
  gsap.to(el, { yPercent: i % 2 ? -8 : 5, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } })
);

/* ---------- Índice final ---------- */
const pIndex = document.querySelector(".p-index");
gsap.from(".p-index__list li", { opacity: 0, y: 30, duration: 1, stagger: 0.05, ease: "expo.out", scrollTrigger: { trigger: pIndex, start: "top 80%" } });
// (sin miniatura al pasar el ratón: daba problemas)

lazyVideos();
