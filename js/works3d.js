/* ==========================================================================
   works3d.js — "Trabajo seleccionado": ruleta 3D con una cara curva por
   proyecto.
   · El giro lo manda el scroll: la sección se queda fija y al bajar la
     ruleta da una vuelta completa, parando en cada proyecto.
   · La cara de delante (o la que tenga el ratón encima) se activa: sale
     hacia fuera, reproduce su vídeo y muestra su información.
   · Clic en una cara = entrar al proyecto.
   ========================================================================== */

import * as THREE from "three";

const VERT = /* glsl */ `
  varying vec2 vUv;
  uniform float uPush;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.xz *= 1.0 + uPush * 0.07;        // la cara activa sale hacia fuera
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform vec2 uCover;      // recorte tipo "cover"
  uniform float uDim;       // 0 normal · 1 apagada
  uniform float uAspect;    // ancho/alto de la cara
  uniform vec3 uBack;       // color de la parte de atrás

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float d = roundedBox(p, vec2(uAspect, 1.0) * 0.5, 0.045);
    float alpha = 1.0 - smoothstep(-0.002, 0.002, d);
    if (alpha < 0.01) discard;

    vec3 col;
    if (gl_FrontFacing) {
      vec2 uv = (vUv - 0.5) * uCover + 0.5;
      col = texture2D(uMap, uv).rgb;
      float g = dot(col, vec3(0.299, 0.587, 0.114));
      // colores originales en todas las caras (sin apagar las de atrás)
      col = mix(col, vec3(g) * 0.3, uDim * 0.0);
    } else {
      // por detrás: un panel liso y oscuro, sin ver el cartel al revés
      col = uBack;
    }
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

// Cara hecha con el logotipo sobre un color de la paleta
function logoTexture(p) {
  return new Promise((resolve) => {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 1500;
    const ctx = c.getContext("2d");
    ctx.fillStyle = p.faceBg || "#111";
    ctx.fillRect(0, 0, c.width, c.height);
    const img = new Image();
    // fondo: la foto del proyecto (recortada para llenar la cara) o un color liso
    const bg = new Image();
    const bgReady = p.faceOnImage
      ? new Promise((res) => {
          bg.onload = () => {
            const s = Math.max(c.width / bg.naturalWidth, c.height / bg.naturalHeight);
            const w = bg.naturalWidth * s, h = bg.naturalHeight * s;
            ctx.drawImage(bg, (c.width - w) / 2, (c.height - h) / 2, w, h);
            ctx.fillStyle = "rgba(0,0,0,.22)"; // un velo para que el logo blanco se lea
            ctx.fillRect(0, 0, c.width, c.height);
            res();
          };
          bg.onerror = res;
          bg.src = p.face;
        })
      : Promise.resolve();
    img.onload = () => bgReady.then(() => {
      // logo teñido del color indicado
      const w = Math.round(c.width * (p.faceLogoWidth || 0.66));
      const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
      const t = document.createElement("canvas");
      t.width = w;
      t.height = h;
      const tc = t.getContext("2d");
      tc.drawImage(img, 0, 0, w, h);
      tc.globalCompositeOperation = "source-in";
      tc.fillStyle = p.faceFg;
      tc.fillRect(0, 0, w, h);
      ctx.drawImage(t, (c.width - w) / 2, (c.height - h) / 2);
      resolve(c);
    });
    img.onerror = () => resolve(c);
    img.src = p.faceLogo;
  });
}

export async function createWorks3D(container, projects, { onActive, onSelect, onDragScroll, onTapFace } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.append(renderer.domElement);
  Object.assign(renderer.domElement.style, { width: "100%", height: "100%", display: "block", touchAction: "pan-y" });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.15, 7);

  const drum = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.add(drum);
  scene.add(tilt);

  const n = projects.length;
  const step = (Math.PI * 2) / n;
  const R = 1.35;
  const thetaLen = step * 0.86;
  const arc = R * thetaLen;
  const panelH = arc / 0.8;
  const aspect = arc / panelH;

  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const back = new THREE.Color("#1b1b19");

  const panels = projects.map((p, i) => {
    // la cara i queda delante cuando el tambor gira -i*step
    const geo = new THREE.CylinderGeometry(R, R, panelH, 48, 1, true, i * step - thetaLen / 2, thetaLen);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.DoubleSide,
      transparent: true,
      uniforms: {
        uMap: { value: null },
        uCover: { value: new THREE.Vector2(1, 1) },
        uDim: { value: 0 },
        uPush: { value: 0 },
        uAspect: { value: aspect },
        uBack: { value: back.clone().lerp(new THREE.Color(p.theme?.accent || "#333"), 0.12) },
      },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.index = i;
    mesh.visible = false;
    drum.add(mesh);

    const panel = { mesh, mat, imageTex: null, video: null, vtex: null, playing: false };
    const setCover = (w, h) => {
      const imgA = w / h;
      mat.uniforms.uCover.value.set(imgA > aspect ? aspect / imgA : 1, imgA > aspect ? 1 : imgA / aspect);
    };
    const useImage = (tex, w, h) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      panel.imageTex = tex;
      panel.imgSize = [w, h];
      if (!panel.playing || !panel.video || panel.video.readyState < 2) {
        mat.uniforms.uMap.value = tex;
        setCover(w, h);
      }
      mesh.visible = true;
    };
    if (p.faceLogo) {
      logoTexture(p).then((c) => useImage(new THREE.CanvasTexture(c), c.width, c.height));
    } else {
      loader.load(p.face, (tex) => useImage(tex, tex.image.width, tex.image.height));
    }

    panel.play = () => {
      if (!p.faceVideo || panel.playing) return;
      panel.playing = true;
      if (!panel.video) {
        const v = document.createElement("video");
        Object.assign(v, { src: p.faceVideo, muted: true, loop: true, playsInline: true, crossOrigin: "anonymous" });
        panel.video = v;
        panel.vtex = new THREE.VideoTexture(v);
        panel.vtex.colorSpace = THREE.SRGBColorSpace;
        v.addEventListener("loadeddata", () => {
          if (!panel.playing) return;
          mat.uniforms.uMap.value = panel.vtex;
          setCover(v.videoWidth, v.videoHeight);
        });
      } else if (panel.video.readyState >= 2) {
        mat.uniforms.uMap.value = panel.vtex;
        setCover(panel.video.videoWidth, panel.video.videoHeight);
      }
      panel.video.play().catch(() => {});
    };
    panel.stop = () => {
      if (!panel.playing) return;
      panel.playing = false;
      panel.video?.pause();
      if (panel.imageTex) {
        mat.uniforms.uMap.value = panel.imageTex;
        setCover(...panel.imgSize);
      }
    };
    return panel;
  });

  /* ---------- Tamaño ---------- */
  let baseY = 0.1;
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const a = w / h;
    const fit = 1.8 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a);
    camera.position.z = Math.max(a < 1.2 ? 8 : 7.1, fit);
    // en pantallas anchas la ruleta va un poco a la derecha y un poco arriba
    baseY = a < 0.8 ? 1.05 : a > 1.2 ? 0.45 : 0.1;
    tilt.position.x = a > 1.2 ? 0.8 : 0;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);
  // si el hueco cambia de tamaño al cargar (fuentes, intro…) se recalcula:
  // así la ruleta nunca sale estirada
  new ResizeObserver(resize).observe(container);
  addEventListener("load", resize);

  /* ---------- Estado ---------- */
  let targetAngle = 0; // lo fija el scroll
  let angle = 0; // el que se ve (suavizado)
  let hovered = -1;
  let active = -1;
  const el = renderer.domElement;
  const isTouch = matchMedia("(hover: none)").matches;

  const frontIndex = () => ((Math.round(-angle / step) % n) + n) % n;

  function setActive(i) {
    if (i === active) return;
    if (active >= 0) panels[active].stop();
    active = i;
    if (i >= 0) panels[i].play();
    onActive?.(i);
  }

  /* ---------- Ratón / dedo ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(e) {
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(drum.children, false).find((h) => {
      // solo las caras que miran hacia nosotros
      const nrm = h.face.normal.clone().transformDirection(h.object.matrixWorld);
      return nrm.dot(ray.ray.direction) < 0;
    });
    return hit ? hit.object.userData.index : -1;
  }

  let down = false, moved = 0, lastX = 0;
  el.addEventListener("pointerdown", (e) => {
    down = true;
    moved = 0;
    lastX = e.clientX;
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    // arrastrar en horizontal = mover el scroll (así todo va a una)
    if (moved > 6 && e.pointerType !== "touch") onDragScroll?.(-dx);
  });
  el.addEventListener("pointermove", (e) => {
    if (down || isTouch) return;
    hovered = pick(e);
    el.style.cursor = hovered >= 0 ? "pointer" : "grab";
  });
  el.addEventListener("pointerleave", () => (hovered = -1));
  addEventListener("pointerup", (e) => {
    if (!down) return;
    down = false;
    if (moved >= 6) return;
    const i = pick(e);
    if (i < 0) return;
    if (isTouch && i !== frontIndex()) onTapFace?.(i); // en móvil: tocar una cara lateral la trae delante
    else onSelect?.(i);
  });

  /* ---------- Bucle ---------- */
  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(container);
  const t0 = performance.now();

  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = (performance.now() - t0) / 1000;

    angle += (targetAngle - angle) * 0.09;
    drum.rotation.y = angle;

    const calm = hovered >= 0 ? 0.3 : 1;
    tilt.rotation.x = 0.3 + Math.sin(t * 0.55) * 0.05 * calm;
    tilt.rotation.z = -0.08 + Math.sin(t * 0.37) * 0.04 * calm;
    tilt.position.y = baseY + Math.sin(t * 0.8) * 0.04 * calm;

    setActive(hovered >= 0 ? hovered : frontIndex());

    panels.forEach((p, i) => {
      const u = p.mat.uniforms;
      const on = i === active ? 1 : 0;
      u.uPush.value += (on - u.uPush.value) * 0.12;
      u.uDim.value += ((on ? 0 : 1) - u.uDim.value) * 0.1;
    });
    renderer.render(scene, camera);
  }
  tick();

  return {
    // progreso del scroll (0 → 1) = de la primera cara a la última
    set progress(v) {
      targetAngle = -v * (n - 1) * step;
    },
  };
}
