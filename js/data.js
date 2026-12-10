/* ==========================================================================
   DATOS DEL PORTFOLIO
   --------------------------------------------------------------------------
   Este es el único archivo que necesitas tocar para cambiar textos o
   añadir proyectos. Cada proyecto es un bloque { ... } dentro de PROJECTS.

   · slug   → nombre corto sin espacios (dirección: proyecto.html?p=slug)
   · face   → imagen VERTICAL (4:5 aprox.) para la cara de la ruleta 3D
   · faceLogo + faceBg + faceFg → en vez de imagen, la cara es el logotipo
                sobre un color (faceBg) pintado de otro color (faceFg)
   · faceVideo → (opcional) vídeo que se ve en esa cara cuando está delante
   · logo / logoRatio → logotipo que sustituye al título en la página
                        (logoRatio = ancho / alto del logo)
   · coverVertical → la portada de la página es el vídeo vertical, sin recortar
   · coverVideo    → la portada es el vídeo horizontal
   · noCover       → sin portada (empieza directamente con los bloques)
   · theme  → colores de la página del proyecto: fondo (bg), texto (fg) y acento
   · blocks → el contenido de la página, en orden. Tipos:
        { type: "full",     src }                          una imagen, sin recortar
        { type: "pair",     items: [img, img] }            dos imágenes
        { type: "video",    src, poster, phone: true, side: [img, img] }
                            vídeo vertical (dentro de un móvil si phone: true)
        { type: "reels",    items: [{ src, poster }, ...] } vídeos en móviles
        { type: "posters",  items: [...], wide: true }     carteles verticales
        { type: "strip",    items: [...] }                 tira que corre con el scroll
        { type: "carousel", title, items: [{ src, name }] } carrusel que se arrastra
        { type: "mosaic",   items: [{ src, col: "1 / span 6", y: "10vh" }] }
                            composición libre en 12 columnas
        { type: "stage",    src }                          imagen con el logo detrás
        { type: "palette",  colors: [{ hex, name }] }
        { type: "text",     title, body }
        { type: "list",     title, items: [{ title, body }] }
   ========================================================================== */

window.SITE = {
  name: "Rafael Palacios",
  role: "Diseñador gráfico",
  city: "Zaragoza",
  email: "rafapalacioslopezz@gmail.com",
  instagram: "rafa.grafico",
  behance: "behance.net/rafapalacio1",
  studio: {
    name: "PAL Studio",
    instagram: "palstudio.creative",
    email: "palstudio.creative@gmail.com",
  },
};

window.PROJECTS = [
  {
    slug: "moldolab",
    title: "moldoLab",
    year: 2026,
    client: "Trabajo Final de Grado",
    category: "Branding",
    services: ["Identidad verbal", "Identidad gráfica", "Manual de marca", "Campaña", "IA aplicada"],
    theme: { bg: "#ede9ce", fg: "#3d4522", accent: "#be223d" },
    face: "img/moldolab/face-6.webp",
    logo: "img/moldolab/logo.svg",
    logoRatio: 5.066,
    logoPour: true, // el logo se «vierte» como plástico en un molde
    cover: "img/moldolab/cover.webp",
    video: "video/moldolab.mp4",
    coverVideo: true,
    coverSound: true, // botón para escuchar la música del spot
    coverNote: {
      title: "Spot publicitario · IA",
      body: "Spot publicitario de 46 segundos desarrollado con inteligencia artificial. Cada plano se generó con IA de imagen y vídeo y después se montó y se sonorizó siguiendo la estética cálida y tropical de la campaña.",
    },
    tagline: "No es para todo el mundo. Y nunca ha intentado serlo.",
    description:
      "moldoLab es una marca de joyas contemporánea que no nace para adornar, sino para expresar. Desarrollo la identidad verbal y gráfica completa —logotipo, paleta, tipografía, campaña y aplicaciones— para una firma que apuesta por el plástico y el polímero frente al metal precioso, y por la forma y la actitud frente a la tendencia.",
    blocks: [
      { type: "full", src: "img/moldolab/m-claim.webp" },
      {
        type: "carousel",
        loop: true, // carrusel en bucle infinito
        title: "Colección 01 — Cinco piezas",
        items: [
          { src: "img/moldolab/p-cala.webp", name: "Anillo estrella · Cala" },
          { src: "img/moldolab/p-lua.webp", name: "Anillo · Lua" },
          { src: "img/moldolab/p-nara.webp", name: "Collar · Nara" },
          { src: "img/moldolab/p-ora.webp", name: "Brazalete · Ora" },
          { src: "img/moldolab/p-sira.webp", name: "Pendientes · Sira" },
        ],
      },
      {
        type: "list",
        title: "Manifiesto",
        items: [
          { title: "No sabes por qué te gusta", body: "Sabes que es tuyo." },
          { title: "No seguimos tendencias", body: "Las usamos, las mezclamos… o las ignoramos." },
          { title: "Lo imperfecto tiene personalidad", body: "Y la personalidad siempre gana." },
          { title: "No todo el mundo lo entiende", body: "Y no pasa nada." },
          { title: "El material no define el valor", body: "Lo que vale es lo que transmite." },
        ],
      },
      {
        // manual de identidad: mismo carrusel automático que la colección
        type: "carousel",
        loop: true,
        wide: true,
        title: "Manual de identidad",
        sub: "Sistema visual",
        items: ["m-1", "m-2", "m-3", "m-4", "m-5", "m-7"].map((m) => ({ src: `img/moldolab/${m}.webp` })),
      },
      { type: "text", title: "Moldo en escena", body: "Cinco piezas —Cala, Lua, Nara, Ora y Sira— presentadas como esculturas: flores, frutas y cuerpos en un universo cálido, tropical y un poco&nbsp;extraño." },
      // lookbook: una foto grande que va cambiando al hacer scroll
      { type: "lookbook", title: "Lookbook — Colección 01", items: ["img/moldolab/tfg-01.webp", "img/moldolab/tfg-02.webp", "img/moldolab/tfg-03.webp", "img/moldolab/tfg-04.webp", "img/moldolab/tfg-05.webp", "img/moldolab/tfg-06.webp", "img/moldolab/tfg-07.webp", "img/moldolab/tfg-08.webp", "img/moldolab/tfg-09.webp", "img/moldolab/tfg-10.webp", "img/moldolab/tfg-11.webp", "img/moldolab/tfg-12.webp"] },
      {
        // cascada en diagonal sobre una retícula oscura: las piezas vienen
        // de abajo a la izquierda y se alejan hacia arriba a la derecha
        type: "cascade",
        title: "Aplicaciones",
        // en 4 líneas, cortadas a mano
        body: "De la calle a las redes:<br>la campaña vive en fachadas,<br>vallas, publicaciones<br>de producto y redes sociales.",
        items: [
          { src: "img/moldolab/a-edificio.webp", label: "Fachada", area: "edif" },
          { src: "img/moldolab/a-vallas.webp", label: "Vallas", area: "vallas" },
          { src: "img/moldolab/a-ciudad.webp", label: "Publicaciones de producto", area: "tarj" },
          { src: "img/moldolab/a-movil.webp", label: "Redes sociales", area: "movil" },
        ],
      },
    ],
  },
  {
    slug: "mosa-club",
    title: "Mosa Club",
    year: 2026,
    client: "Mosa Club · con PAL Studio",
    category: "Branding",
    services: ["Naming", "Identidad visual", "Manual de marca", "Campaña de prelanzamiento", "Redes sociales", "Rotulación"],
    theme: { bg: "#efe8cf", fg: "#5e2a2b", accent: "#d97b88" },
    face: "img/mosa-club/face-entrena.webp",
    logo: "img/mosa-club/logo.svg",
    logoRatio: 5.003,
    logoLetters: true, // las letras del logotipo entran una a una
    noCover: true, // sin imagen grande de portada
    video: "video/mosa-reel.mp4",
    tagline: "Un espacio para moverte, cuidarte y compartir.",
    description:
      "Identidad completa para un centro boutique de entrenamiento en Zaragoza: del naming al manual de marca, pasando por la campaña de prelanzamiento, el contenido para redes, la cartelería y la rotulación de fachada y cristaleras.",
    blocks: [
      { type: "text", title: "La marca", phone: { src: "video/mosa-reel.mp4", poster: "video/mosa-reel.webp" }, body: "MOSA Club es un espacio dedicado al movimiento, el bienestar y la conexión entre personas. La identidad combina un logotipo de formas redondeadas con un sello «Club» que funciona como guiño, y una paleta de granates, terracotas y rosas que traslada la calidez del espacio." },
      // manual: carrusel automático en bucle, como en moldoLab
      { type: "carousel", loop: true, wide: true, title: "Manual de marca", sub: "Sistema visual", items: ["m-01", "m-10", "m-12", "m-13", "m-17", "m-20"].map((m) => ({ src: `img/mosa-club/${m}.webp` })) },
      { type: "text", title: "Contenido para Instagram", body: "Piezas en movimiento para redes: la libreta que se escribe sola, los objetos de marca y los mensajes que se acumulan al ritmo de la música." },
      {
        type: "stories",
        items: [
          { src: "video/mosa-ig-1.mp4", poster: "video/mosa-ig-1.webp", title: "La libreta", body: "Los mensajes de la campaña se escriben solos sobre el papel." },
          { src: "video/mosa-ig-2.mp4", poster: "video/mosa-ig-2.webp", title: "Objetos de marca", body: "Botellas, toallas y esterillas presentan el universo del club." },
          { src: "video/mosa-ig-3.mp4", poster: "video/mosa-ig-3.webp", title: "Al ritmo", body: "Los mensajes se acumulan al compás de la música." },
        ],
      },
      { type: "text", title: "Prelanzamiento", body: "Antes de desvelar el nombre, la campaña despertó curiosidad en la ciudad con mensajes directos —«Entrena gratis. Solo pagas si faltas»— y piezas de una estética cálida y en movimiento." },
      {
        type: "mosaic",
        mobile: false, // en el teléfono no se muestra
        items: [
          { src: "img/mosa-club/cartel-entrena.webp", col: "1 / span 7" },
          { src: "img/mosa-club/c-mockup.webp", col: "9 / span 4", y: "12vh" },
        ],
      },
      {
        type: "swatches",
        variant: "cards",
        title: "Paleta de color",
        body: "La marca tiene 4 colores corporativos, con sus correspondencias para cada medio o soporte.",
        colors: [
          { hex: "#5C2625", cmyk: "C 0, M 59, Y 60, K 64", rgb: "R 92, G 38, B 37", ral: "3005", ink: "#ede8c3", r: -6 },
          { hex: "#A75741", cmyk: "C 0, M 98, Y 84, K 53", rgb: "R 167, G 87, B 65", ral: "2012", ink: "#e1939b", r: 0 },
          { hex: "#E1939B", cmyk: "C 0, M 48, Y 61, K 35", rgb: "R 225, G 147, B 155", ral: "3014", ink: "#a75741", r: 5 },
          { hex: "#EDEAC3", cmyk: "C 0, M 1, Y 18, K 7", rgb: "R 237, G 234, B 195", ral: "1014", ink: "#5c2625", r: -7 },
        ],
      },
    ],
  },
  {
    slug: "juegos-del-hambre",
    title: "Los Juegos del Hambre",
    year: 2026,
    client: "Propuesta de cartel",
    category: "Cartelería",
    services: ["Cartel de cine", "Fotocomposición", "Animación"],
    theme: { bg: "#160e13", fg: "#efe3d9", accent: "#c4566c" },
    face: "img/juegos-del-hambre/face.webp",
    logo: "img/juegos-del-hambre/titulo.png",
    miniLogoPhone: "img/juegos-del-hambre/titulo-izq.png", // teléfono: «Amanecer en la cosecha» a la izquierda
    logoRatio: 13.13,
    cover: "img/juegos-del-hambre/face.webp",
    video: "video/juegos-blur.mp4",
    coverVertical: true,
    coverSide: [
      { title: "Los pájaros", body: "Remiten al sinsajo: en el Segundo Vasallaje el broche pertenece a Maysilee Donner, compañera de Haymitch, y años después llegará a Katniss como emblema de la rebelión." },
      { title: "La animación", body: "Desenfoque radial y de movimiento animado por capas, con máscaras de profundidad: el fondo gira en espiral mientras el personaje se mantiene nítido y la mirada va directa al centro." },
    ],
    tagline: "Bienvenidos al segundo Vasallaje de los Veinticinco.",
    description:
      "Propuesta de cartel para «Los Juegos del Hambre: Amanecer en la cosecha». Una composición construida por capas —personaje, escena, atmósfera y tipografía— y una versión animada con un desenfoque en remolino que convierte el prado en un lugar inquietante.",
    blocks: [
      { type: "text", title: "Cómo se construye", body: "El cartel se monta capa a capa: primero el personaje, después la escena que lo rodea, los pájaros y la luz, y por último la tipografía y el etalonaje final." },
      { type: "video", src: "video/juegos-capas.mp4", poster: "video/juegos-capas.webp" },
    ],
  },
  {
    slug: "grandes-vinos",
    title: "Grandes Vinos",
    year: 2025,
    client: "Grandes Vinos",
    category: "Editorial",
    services: ["Diseño editorial", "Dirección de arte", "Maquetación"],
    theme: { bg: "#ecebe8", fg: "#1d1416", accent: "#7a1f2b" },
    face: "img/grandes-vinos/face.webp",
    font: "gambetta",
    cover: "img/grandes-vinos/01.webp",
    video: "video/grandes-vinos.mp4",
    coverVertical: true,
    coverSide: [
      { title: "Tipografía", body: "Gambetta para los nombres de los vinos: una serifa con carácter, de bodega y de tradición, que convive con una sans limpia para los datos." },
      { title: "Ritmo", body: "Botellas, fichas técnicas y espacio en blanco se alternan para que la lectura respire página a página." },
    ],
    tagline: "Toda una colección en una retícula clara.",
    description:
      "Catálogo editorial que reúne la colección de Grandes Vinos bajo un mismo sistema visual: una retícula clara y consistente que da protagonismo tanto al producto como a la información a lo largo de toda la publicación.",
    blocks: [
      {
        type: "mosaic",
        river: false,
        mobile: false, // en el teléfono no se muestra (ni el hilo de vino)
        wine: true, // un hilo de vino que recorre las imágenes al hacer scroll
        items: [
          { src: "img/grandes-vinos/01.webp", col: "1 / span 5" },
          { src: "img/grandes-vinos/05.webp", col: "6 / span 4", y: "10vh" },
          { src: "img/grandes-vinos/04.webp", col: "10 / span 3", y: "3vh" },
          { src: "img/grandes-vinos/02.webp", col: "2 / span 5", y: "7vh" },
          { src: "img/grandes-vinos/03.webp", col: "7 / span 5", y: "6vh" },
        ],
      },
    ],
  },
  {
    slug: "auna-club",
    title: "Auna Club",
    year: 2026,
    client: "Proyecto académico",
    category: "Branding",
    services: ["Identidad visual", "Manual de marca", "Motion"],
    theme: { bg: "#e9dc8f", fg: "#b81f19", accent: "#526023" },
    face: "img/auna-club/fiesta.webp",
    // ruleta: foto de la fiesta con el logotipo vertical en blanco encima
    faceLogo: "img/auna-club/logo-v.png",
    faceOnImage: true,
    faceFg: "#ffffff",
    faceLogoWidth: 0.62,
    logo: "img/auna-club/logo-h.png",
    logoRatio: 6.76,
    logoVertical: "img/auna-club/logo-v.png",
    logoVerticalRatio: 1.911,
    // entrada: el logotipo vertical aparece letra a letra, como en el reel
    // (A, u, n —que baja y se une con la u de Club—, a, C, l, b)
    vLetters: [
      { src: "img/auna-club/v-1.png", x: 0.0, y: 0.0, w: 23.833, h: 45.329 },
      { src: "img/auna-club/v-2.png", x: 24.556, y: 8.811, w: 19.0, h: 36.837 },
      { src: "img/auna-club/v-3.png", x: 45.944, y: 8.386, w: 32.0, h: 91.614 },
      { src: "img/auna-club/v-4.png", x: 66.056, y: 8.28, w: 20.111, h: 37.58 },
      { src: "img/auna-club/v-5.png", x: 25.389, y: 53.609, w: 23.389, h: 46.391 },
      { src: "img/auna-club/v-6.png", x: 50.556, y: 51.699, w: 6.111, h: 48.195 },
      { src: "img/auna-club/v-7.png", x: 80.056, y: 51.699, w: 19.944, h: 48.301 },
    ],
    cover: "img/auna-club/a02.webp",
    noCover: true, // empieza directamente en «Donde empieza el plan»
    // posavasos que van apareciendo en los huecos al hacer scroll
    floaters: [
      { at: "intro", x: "16%", y: "92%", b: "red", f: "sal", r: -18 },
      { at: "intro", x: "40%", y: "34%", b: "olive", f: "sand", r: 16 },
      { at: "text", x: "94%", y: "20%", b: "sal", f: "red", r: 24 },
      // medio dentro, medio saltando al apartado siguiente
      { at: "text", x: "18%", y: "148%", b: "sand", f: "olive", r: -22 },
    ],
    video: "video/auna-reel.mp4",
    tagline: "Donde empieza el plan.",
    description:
      "Identidad para un bar de tardeo en Zaragoza. El nombre nace del verbo aunar —unir, reunir, juntar— y la marca lo traduce en un isotipo que enlaza dos letras en un solo trazo, una tipografía rotunda y una paleta de arena, salmón y oliva pensada para la luz de la tarde.",
    blocks: [
      { type: "text", body: "Unir, reunir, juntar. El nombre resume la esencia del local: un espacio pensado para reunirse, compartir y disfrutar en compañía. La a y la u se funden en un trazo continuo que también funciona como isotipo." },
      {
        type: "video",
        src: "video/auna-reel.mp4",
        poster: "video/auna-reel.webp",
        phone: true,
        full: true,
        sideText: [
          { title: "Aquí nadie tardea solo.", body: "Música, tardeo y amigos. El reel presenta la marca como se vive el local: en movimiento y en compañía." },
          { title: "Reserva <br>tu mesa", body: "Del logotipo a la app de reservas, la identidad acompaña todo el plan." },
        ],
      },
      {
        type: "swatches",
        variant: "bands",
        title: "Paleta de colores corporativos",
        body: "Todos los colores de la paleta son corporativos. El logotipo puede reproducirse en cualquiera de ellos y combinarse libremente sobre los demás, garantizando siempre un contraste suficiente para su correcta legibilidad.",
        colors: [
          { name: "salmón", hex: "#EA8871", rgb: "234 · 136 · 113", cmyk: "4 · 57 · 53 · 0", pantone: "486 C", ink: "#c0211b" },
          { name: "rojo", hex: "#C02316", rgb: "192 · 35 · 22", cmyk: "17 · 96 · 100 · 7", pantone: "7626 C", ink: "#ea8871" },
          { name: "arena", hex: "#E3D37C", rgb: "227 · 211 · 124", cmyk: "15 · 12 · 61 · 1", pantone: "460 C", ink: "#526023" },
          { name: "oliva", hex: "#526023", rgb: "82 · 96 · 35", cmyk: "66 · 41 · 100 · 36", pantone: "371 C", ink: "#e3d37c" },
        ],
      },
      // tipografías, construcción, área de respeto y usos no adecuados
      { type: "carousel", loop: true, wide: true, title: "Manual de marca", sub: "Tipografías, construcción y usos", items: ["a06", "a03", "a04", "a11"].map((m) => ({ src: `img/auna-club/${m}.webp` })) },
    ],
  },
  {
    slug: "la-bola-negra",
    title: "La bola negra",
    year: 2026,
    client: "Propuesta de cartel",
    category: "Cartelería",
    services: ["Cartel de cine", "Animación"],
    theme: { bg: "#e9e4df", fg: "#1b1918", accent: "#c98d9b" },
    face: "img/la-bola-negra/cartel-2.webp",
    cover: "img/la-bola-negra/face.webp",
    video: "video/bola-negra.mp4",
    font: "bethellen",
    wipeHtml: "La bola<br>negra", // en la cortina de entrada: dos alturas, centrado
    // un solo cartel a la vez, con un botón para pasar de día a noche
    coverBlock: { type: "daynight", day: "img/la-bola-negra/cartel-2.webp", night: "img/la-bola-negra/face.webp" },
    tagline: "Papel, grano y memoria.",
    description:
      "Propuesta de cartelería para «La bola negra». Dos carteles de textura envejecida, con la tipografía manuscrita como hilo conductor, y una pieza animada que encadena retratos como fotogramas de un archivo antiguo.",
    blocks: [
      { type: "text", title: "En movimiento", body: "La versión animada encadena los retratos como fotogramas de un archivo antiguo, manteniendo el grano y la textura del papel." },
      {
        type: "video",
        src: "video/bola-negra.mp4",
        poster: "video/bola-negra.webp",
        black: true,
        sideText: [
          { title: "La película", body: "Dirigida por Javier Calvo y Javier Ambrossi a partir de la obra inacabada de Federico García Lorca. Tres hombres en 1932, 1937 y 2017: lo que ha significado ser gay en cada época." },
          { title: "Reparto", body: "Guitarricadelafuente, Miguel Bernardeau, Milo Quifes, Carlos González, Lola Dueñas y Penélope Cruz. Con Natalia de Molina, Antonio de la Torre y Albert Pla." },
        ],
      },
    ],
  },
];

/* Trabajos de Omnia Studio — vacío por ahora. */
window.OMNIA = [];
