/* ==========================================================================
   pal3d.js — logotipo de PAL Studio en 3D (three.js).
   Se puede girar arrastrando; con un clic cambia el acabado.
   ========================================================================== */

import * as THREE from "three";
import { SVGLoader } from "three/addons/SVGLoader.js";
import { RoomEnvironment } from "three/addons/RoomEnvironment.js";

export const FINISHES = [
  { name: "Cromo", color: 0xffffff, metalness: 1, roughness: 0.08, clearcoat: 1 },
  { name: "Rojo laca", color: 0xe8361c, metalness: 0.1, roughness: 0.18, clearcoat: 1 },
  { name: "Tinta", color: 0x151513, metalness: 0.3, roughness: 0.35, clearcoat: 0.6 },
  { name: "Papel", color: 0xfefaee, metalness: 0, roughness: 0.75, clearcoat: 0 },
  { name: "Oliva", color: 0x57574a, metalness: 0.65, roughness: 0.3, clearcoat: 0.8 },
];

export async function createPal3D(container, { onFinish } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.append(renderer.domElement);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 1, 5000);
  camera.position.set(0, 0, 900);

  // Luces de color para que el cromo refleje la paleta del portfolio
  const red = new THREE.PointLight(0xe8361c, 4e5, 0, 2);
  red.position.set(-500, 200, 300);
  const warm = new THREE.PointLight(0xfff1dc, 2.5e5, 0, 2);
  warm.position.set(500, -250, 400);
  scene.add(red, warm);

  // Geometría desde el SVG del logotipo
  const svgText = await fetch("img/brand/pal-mark.svg").then((r) => r.text());
  const data = new SVGLoader().parse(svgText);
  const material = new THREE.MeshPhysicalMaterial({ ...FINISHES[0] });
  const group = new THREE.Group();
  data.paths.forEach((p) => {
    SVGLoader.createShapes(p).forEach((shape) => {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 26,
        bevelEnabled: true,
        bevelThickness: 7,
        bevelSize: 3.2,
        bevelSegments: 10,
        curveSegments: 36,
      });
      group.add(new THREE.Mesh(geo, material));
    });
  });
  // Centrar y dar la vuelta (el SVG tiene el eje Y hacia abajo)
  const box = new THREE.Box3().setFromObject(group);
  const center = box.getCenter(new THREE.Vector3());
  group.children.forEach((m) => m.geometry.translate(-center.x, -center.y, -center.z));
  group.scale.set(1, -1, 1);
  const size = box.getSize(new THREE.Vector3());

  const pivot = new THREE.Group();
  pivot.add(group);
  scene.add(pivot);

  // Tamaño según el contenedor
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visibleW = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    const s = (visibleW * (w < 700 ? 0.78 : 0.62)) / size.x; // en el teléfono, con aire a los lados
    pivot.scale.setScalar(s);
  }
  resize();
  addEventListener("resize", resize);

  // Interacción: arrastrar para girar (con inercia) + seguir al ratón
  // teléfono: se mueve solo (gira más vivo y cambia de acabado cada pocos segundos)
  const phone = matchMedia("(max-width: 700px)").matches;
  const BASE = phone ? 0 : 0.004; // en el teléfono no da la vuelta entera: se balancea
  const rot = { x: 0, y: 0, vx: 0, vy: BASE };
  const look = { x: 0, y: 0 };
  let dragging = false, lastX = 0, lastY = 0, moved = 0;
  const el = renderer.domElement;
  el.style.touchAction = "pan-y";

  // teléfono: solo el movimiento en bucle, sin clic ni arrastre
  if (phone) { el.style.pointerEvents = "none"; el.style.touchAction = "auto"; }
  el.addEventListener("pointerdown", (e) => {
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    look.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    look.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    rot.vy = dx * 0.0035;
    rot.vx = dy * 0.0025;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  el.addEventListener("pointerup", () => {
    dragging = false;
    if (moved < 6) nextFinish();
  });
  el.addEventListener("pointerleave", () => (look.x = look.y = 0));

  let finish = 0;
  function nextFinish(auto) {
    finish = (finish + 1) % FINISHES.length;
    const f = FINISHES[finish];
    const { gsap } = window;
    const c = new THREE.Color(f.color);
    gsap.to(material.color, { r: c.r, g: c.g, b: c.b, duration: 0.8, ease: "power3.out" });
    gsap.to(material, { metalness: f.metalness, roughness: f.roughness, clearcoat: f.clearcoat, duration: 0.8 });
    // pequeño "salto" al cambiar
    gsap.fromTo(pivot.position, { z: 0 }, { z: 60, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" });
    if (!auto) rot.vy += 0.12;
    onFinish?.(f, finish);
  }

  // Bucle
  let visible = true, entered = 0;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(container);
  const t0 = performance.now();
  let lastAuto = 0;

  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = (performance.now() - t0) / 1000;
    rot.y += rot.vy;
    rot.x += rot.vx;
    if (!dragging) {
      if (phone) rot.y += (0 - rot.y) * 0.02; // vuelve al frente tras arrastrar
      rot.vy += (BASE - rot.vy) * 0.03; // vuelve a la rotación lenta
      rot.vx *= 0.92;
      rot.x += (0 - rot.x) * 0.03; // se endereza poco a poco
    }
    pivot.rotation.y = rot.y + look.x * 0.25 + (phone ? Math.sin(t * 0.9) * 0.7 : 0);
    pivot.rotation.x = rot.x + look.y * 0.18 + Math.sin(t * 0.8) * (phone ? 0.12 : 0.04);
    if (phone && t - lastAuto > 3.2) { lastAuto = t; nextFinish(true); }
    pivot.position.y = Math.sin(t * 1.1) * 8;
    red.position.x = Math.sin(t * 0.5) * 600;
    renderer.render(scene, camera);
  }
  tick();

  return {
    pivot,
    nextFinish,
    // Entrada desde canto (se llama desde ScrollTrigger)
    spinIn(progress) {
      entered = progress;
      pivot.rotation.z = (1 - progress) * -0.6;
    },
  };
}
