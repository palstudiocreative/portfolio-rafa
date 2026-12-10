# Portfolio — Rafael Palacios (versión 2)

Web hecha con **HTML, CSS y JavaScript**, sin frameworks y sin nada que instalar.
Las librerías (GSAP para animaciones, Lenis para el scroll suave y three.js para
el logo 3D) ya están dentro de la carpeta `js/vendor/`: son archivos, no programas.

## Cómo abrirla en Visual Studio Code

1. `Archivo → Abrir carpeta…` y elige `portfolio-rafa-v2` (en el Escritorio).
2. Instala una vez la extensión **Live Server** (icono de cuadraditos de la barra
   lateral → busca "Live Server" → Instalar).
3. Abre `index.html` y pulsa **Go Live** abajo a la derecha. Se abre la web en el
   navegador y se recarga sola cada vez que guardas un cambio.

> Hace falta Live Server (o cualquier servidor local) porque el logo 3D y algunas
> partes no funcionan abriendo el archivo con doble clic.

## Qué hay en cada archivo

```
index.html        ← portada (entrada, nombre en trama, trabajos, índice, Omnia, PAL Studio)
proyecto.html     ← plantilla de las páginas de proyecto (se rellena sola)
sobre.html        ← sobre mí / CV
css/style.css     ← todo el diseño (colores al principio, en :root)
js/data.js        ← ★ TEXTOS Y PROYECTOS — el archivo que vas a tocar
js/main.js        ← cabecera, cursor, scroll, transiciones y pie
js/home.js        ← animaciones de la portada
js/halftone.js    ← el efecto de puntos del nombre
js/pal3d.js       ← el logo 3D de PAL Studio
js/project.js     ← cómo se monta cada página de proyecto
img/<proyecto>/   ← imágenes (WebP)
video/            ← vídeos (MP4 comprimidos)
```

## Cambiar textos o añadir un proyecto

Todo está en `js/data.js`. Cada proyecto es un bloque `{ ... }`. Para añadir uno:

1. Crea la carpeta `img/mi-proyecto/` y mete las imágenes.
2. Copia un bloque de proyecto en `data.js`, cambia `slug`, `title`, textos e imágenes.
3. En `blocks` decides el orden del contenido (imagen grande, pareja, trío, vídeo,
   carteles, tira, paleta, texto…). Los tipos están explicados al principio del archivo.
4. `featured: true` hace que salga en grande en "Trabajo seleccionado".

## Omnia Studio

La sección está preparada con cuatro huecos "Pronto". Cuando tengas el material,
se rellena en `window.OMNIA` dentro de `data.js`.

## Colores

En `css/style.css`, al principio:
`--red` (rojo principal), `--paper` (fondo claro), `--ink` (tinta), `--night` (negro).
