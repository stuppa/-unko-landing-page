// ═══════════════════════════════════════════════════════════════════
//  UNKO 98 — TODO LO EDITABLE VIVE AQUÍ
//  Textos, links, fecha, pistas y rutas. No hace falta tocar componentes.
//  Un link o archivo en "" todavía no existe: el botón se ve, pero al
//  usarlo sale un aviso del sistema en vez de un link roto.
// ═══════════════════════════════════════════════════════════════════

// ── LANZAMIENTO ────────────────────────────────────────────────────
export const LANZAMIENTO = {
  visible: false, // ← ponlo en true para mostrar nuevo_paquete.exe (ícono, ventana y todo lo que la abre)
  nombre: "Nombre de la canción", // ← PENDIENTE
  credito: "UNKO · sencillo",
  fecha: "2027-02-14T00:00:00-06:00", // ← PENDIENTE: fecha de ejemplo (hora de CDMX)
  portada: "", // ← PENDIENTE: "/lanzamiento/portada.jpg"
  preview: "", // ← PENDIENTE: "/lanzamiento/preview.mp3" (suena 30 s máximo)
  spotify: "", // ← PENDIENTE: link de pre-save
  appleMusic: "", // ← PENDIENTE: link de pre-add
  nota: "Nombre, fecha y portada de ejemplo.", // ← déjalo en "" cuando sean los reales
}

export const FECHA_TEXTO = new Date(LANZAMIENTO.fecha).toLocaleDateString("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Mexico_City",
})

// ── LINKS ──────────────────────────────────────────────────────────
export const DONAR = "https://ko-fi.com/unkochan_666"
export const MERCH = "" // ← PENDIENTE
export const YOUTUBE_VISUAL_ID = "tmL5zWq4_g4"

export const PLATAFORMAS = [
  {
    nombre: "Spotify",
    href: "https://open.spotify.com/intl-es/track/507pLdkHjIOiN4cuM2Bdgn?referral=labelaffiliate&utm_source=1011lC7TUhen&utm_medium=Indie_Amuse&utm_campaign=labelaffiliate",
  },
  { nombre: "Apple Music", href: "https://music.apple.com/us/album/sinforma/1875298931?i=1875298936" },
  { nombre: "YouTube Music", href: "https://music.youtube.com/watch?v=34ZOEcHZhro" },
  { nombre: "Bandcamp", href: "https://fullmoonlullaby.bandcamp.com" },
  { nombre: "SoundCloud", href: "https://soundcloud.com/fullmoonlullabymp3" },
  { nombre: "Deezer", href: "https://www.deezer.com/es/track/3828308371" },
]

export const REDES = [
  { nombre: "Instagram", href: "https://www.instagram.com/unkochan_666/" },
  { nombre: "TikTok", href: "https://www.tiktok.com/@unkochan_666" },
  { nombre: "YouTube", href: "https://www.youtube.com/@unkochan666" },
  { nombre: "X", href: "" }, // ← PENDIENTE
  { nombre: "Correo", href: "" }, // ← PENDIENTE: "mailto:..."
]

// ── ARCHIVOS ───────────────────────────────────────────────────────
export const VIDEO_FONDO = "/fondo-ojos.mp4" // original: /unko-video.mp4 (5.5 MB); este pesa 440 KB
export const FONDO_QUIETO = "/fondo-ojos.jpg" // se ve mientras carga el video
export const VIDEO_SECRETO = "/unko-secret-video.mp4"
export const CONTRASENA = "lullaby"
export const ILUSTRACION = { nombre: "unko.png", src: "/unko/3.webp" }
export const LUNA = "/luna.mp4" // original: /luna_perturbadora.gif

// La primera suena sola al entrar (sinforma, de ley). Demos, avances y
// audios raros se agregan abajo, en orden. duracion va en segundos.
// volumen (0 a 1) iguala todas a -16 LUFS para que ninguna reviente los oídos:
//   ffmpeg -i pista.mp3 -af ebur128 -f null -   → "I: -10.5 LUFS"
//   volumen = 10 ** ((-16 - I) / 20), y 1 si sale más de 1
export const PISTAS = [
  { nombre: "unko — sinforma.mp3", src: "/music/sinforma.mp3", duracion: 263, volumen: 0.53 }, // I = -10.5
  { nombre: "mantraeterno (archivo recuperado).mp3", src: "/music/mantraeterno-archivo-recuperado.mp3", duracion: 40, volumen: 1 }, // I = -16.7
  // sin src salen en la lista como "próximamente"; al subirlas, pon src, nombre, duracion y volumen
  { nombre: "demo_03.mp3", src: "", duracion: 0, volumen: 1 }, // ← PENDIENTE
  { nombre: "audio_04.mp3", src: "", duracion: 0, volumen: 1 }, // ← PENDIENTE
  { nombre: "demo_05.mp3", src: "", duracion: 0, volumen: 1 }, // ← PENDIENTE
  { nombre: "audio_06.mp3", src: "", duracion: 0, volumen: 1 }, // ← PENDIENTE
]

// Al revelarlas todas se abre nuevo_paquete.exe. zoom/foco recortan un detalle
// de la imagen; quítalos cuando pongas una ilustración completa.
export const RECUERDOS: { src: string; zoom?: number; foco?: string }[] = [
  { src: "/unko/1.webp" },
  { src: "/unko/2.webp" },
  { src: "/unko/3.webp" },
  { src: "/unko/4.webp" },
  { src: "/unko/3.webp", zoom: 3, foco: "92% 10%" }, // ← PENDIENTE: ilustración 5
  { src: "/unko/1.webp", zoom: 2.6, foco: "50% 38%" }, // ← PENDIENTE: ilustración 6
  { src: "/unko/2.webp", zoom: 2.4, foco: "48% 92%" }, // ← PENDIENTE: ilustración 7
  { src: "/unko/4.webp", zoom: 2.6, foco: "48% 38%" }, // ← PENDIENTE: ilustración 8
]

// ── NO CORRAS ──────────────────────────────────────────────────────
export const CARRERA = {
  // Con qué canción se corre. "desde" es el segundo en que cae: lo de antes suena en el menú.
  // Para estrenar otra basta con cambiar esto (volumen, igual que en PISTAS).
  cancion: { src: "/music/sinforma.mp3", desde: 29.6, volumen: 0.45 },
  // Los cuerpos y cuántas lunas (juntando todas las corridas) cuesta abrir cada uno.
  cuerpos: [
    { nombre: "UNKO", lunas: 0 },
    { nombre: "UNKO001", lunas: 150 },
    { nombre: "Forma Torcida", lunas: 500 },
    { nombre: "Unko cruda", lunas: 1200 },
    { nombre: "Puppet Unko", lunas: 2500 },
    { nombre: "UNKO_NULL404", lunas: 5000 },
  ],
  // Lo que se lee cuando te alcanza.
  frases: [
    "mamá decía no corras.",
    "te oyó.",
    "siempre te oye.",
    "la casa no se acaba. tú sí.",
    "¿a dónde ibas?",
    "no le digas que corriste.",
    "volviste al pasillo.",
    "casi sales. creo.",
  ],
  compartir: (metros: number) => `Corrí ${metros} m en no_corras.exe antes de que mamá me alcanzara. ¿Y tú?`,
}

// ── VENTANAS ───────────────────────────────────────────────────────
export type AppId =
  | "mundo" | "imagen" | "luna" | "manifiesto" | "glosario" | "galeria" | "apoya" | "servidores"
  | "reproductor" | "escucha" | "visuales" | "secreto" | "creadores" | "about" | "espejo" | "lanzamiento"
  | "tienda"
  | "buscarecuerdos" | "juego" | "nocorras" | "papelera"
  | "bienvenida" // se abre sola al entrar
  | "gracias" // sale al suscribirse
  // sin ícono en el escritorio:
  | "visor" | "notas" | "video" | "aviso"

/** Sin alto (h) la ventana se ajusta a su contenido y se comporta como diálogo. */
export const VENTANAS: Record<AppId, { titulo: string; icono: string; w: number; h?: number }> = {
  mundo: { titulo: "Welcome to UNKO.WORLD", icono: "mundo", w: 680, h: 540 },
  bienvenida: { titulo: "¡¡Bienvenido a UNKOWORLD!!", icono: "mundo", w: 640, h: 400 },
  gracias: { titulo: "Tienes un mensaje", icono: "sobre", w: 320, h: 462 },
  imagen: { titulo: "unko.png", icono: "imagen", w: 400, h: 578 },
  luna: { titulo: "luna.gif", icono: "luna", w: 270, h: 296 },
  manifiesto: { titulo: "MANIFIESTO.txt - Bloc de notas", icono: "manifesto", w: 520, h: 580 },
  glosario: { titulo: "Internet Hyper-Glossary", icono: "glossary", w: 480, h: 320 },
  galeria: { titulo: "ART Gallery", icono: "art", w: 560, h: 600 },
  apoya: { titulo: "Apoya el proyecto", icono: "shareware", w: 380 },
  servidores: { titulo: "Virtual Servers Incorporated", icono: "servers", w: 470, h: 230 },
  reproductor: { titulo: "Reproductor.exe", icono: "music", w: 600, h: 268 },
  escucha: { titulo: "Propiedades de sinforma:/ (D:)", icono: "cdrom", w: 340 },
  visuales: { titulo: "VISUALES - sinforma:/", icono: "tv", w: 540, h: 400 },
  secreto: { titulo: "VIDEO SECRETO", icono: "video", w: 340 },
  creadores: { titulo: "CREADORES", icono: "creators", w: 440, h: 220 },
  about: { titulo: "Propiedades del sistema", icono: "info", w: 430, h: 440 },
  espejo: { titulo: "REDES", icono: "mirror", w: 320 },
  lanzamiento: { titulo: "nuevo_paquete.exe", icono: "disco", w: 474, h: 322 },
  buscarecuerdos: { titulo: "Buscarecuerdos", icono: "minas", w: 232 },
  juego: { titulo: "el_cuarto_de_unko.exe", icono: "juego", w: 720, h: 560 },
  nocorras: { titulo: "no_corras.exe", icono: "nocorras", w: 720, h: 560 },
  tienda: { titulo: "TIENDA", icono: "tienda", w: 300 },
  papelera: { titulo: "Papelera de reciclaje", icono: "papelera", w: 560, h: 290 },
  visor: { titulo: "Visor", icono: "imagen", w: 440, h: 520 },
  notas: { titulo: "Bloc de notas", icono: "txt", w: 380, h: 300 },
  video: { titulo: "secret.avi", icono: "video", w: 500, h: 430 },
  aviso: { titulo: "UNKO 98", icono: "aviso", w: 380 },
}

// Orden del escritorio y del menú Inicio.
const TODOS: { app: AppId; etiqueta: string; nuevo?: boolean }[] = [
  { app: "mundo", etiqueta: "unko.world" },
  { app: "imagen", etiqueta: "unko.png" },
  { app: "luna", etiqueta: "luna.gif" },
  { app: "manifiesto", etiqueta: "MANIFIESTO" },
  { app: "glosario", etiqueta: "Internet Hyper-Glossary" },
  { app: "galeria", etiqueta: "ART Gallery" },
  { app: "apoya", etiqueta: "Apoya el proyecto" },
  { app: "servidores", etiqueta: "Virtual Servers Incorporated" },
  { app: "reproductor", etiqueta: "Reproductor" },
  { app: "escucha", etiqueta: "Escucha sinforma:/" },
  { app: "visuales", etiqueta: "VISUALES" },
  { app: "secreto", etiqueta: "VIDEO SECRETO" },
  { app: "creadores", etiqueta: "CREADORES" },
  { app: "about", etiqueta: "About UNKO" },
  { app: "espejo", etiqueta: "REDES" },
  { app: "lanzamiento", etiqueta: "nuevo_paquete.exe", nuevo: true },
  { app: "juego", etiqueta: "el_cuarto_de_unko.exe", nuevo: true },
  { app: "nocorras", etiqueta: "no_corras.exe", nuevo: true },
  { app: "buscarecuerdos", etiqueta: "Buscarecuerdos", nuevo: true },
  { app: "tienda", etiqueta: "TIENDA" },
  { app: "papelera", etiqueta: "Papelera de reciclaje" },
]
export const ICONOS = TODOS.filter((i) => i.app !== "lanzamiento" || LANZAMIENTO.visible)

// Orden en celular, donde salen de tres en tres: el del escritorio, con los juegos en la tercera fila y lo de adorno hasta abajo.
export const ORDEN_PALM: AppId[] = [
  "mundo", "imagen", "luna",
  "manifiesto", "galeria", "apoya",
  "nocorras", "juego", "escucha",
  "visuales", "secreto", "creadores",
  "about", "espejo", "lanzamiento", "tienda",
  "papelera", "buscarecuerdos", "glosario",
  "servidores",
]

// ── AVISOS DEL SISTEMA ─────────────────────────────────────────────
export type Aviso = {
  titulo: string
  texto: string
  icono?: "error" | "aviso" | "info"
  /** Botón extra, además de Aceptar, que abre una ventana. */
  accion?: { etiqueta: string; abre: AppId }
}

const verLanzamiento = (etiqueta: string): Aviso["accion"] => (LANZAMIENTO.visible ? { etiqueta, abre: "lanzamiento" } : undefined)

export const AVISOS = {
  sinLink: (nombre: string): Aviso => ({
    titulo: nombre,
    texto: "Esta señal todavía no llega.\nVuelve a intentarlo más cerca de la luna llena.",
    icono: "aviso",
  }),
  sinPista: (nombre: string): Aviso => ({
    titulo: "Reproductor.exe",
    texto: `"${nombre}" todavía no está en este disco.\nSonará otro recuerdo mientras tanto.`,
    icono: "aviso",
  }),
  audioRoto: { titulo: "Reproductor.exe", texto: "No se pudo leer el audio. Quizá no quería ser escuchado.", icono: "error" } as Aviso,
  filtracion: {
    titulo: "UNKO.EXE",
    texto:
      "UNKO.EXE ha realizado una operación no válida.\n\nUna canción nueva se filtró en la memoria del sistema y no puede borrarse.",
    icono: "error",
    accion: verLanzamiento("Ver qué es"),
  } as Aviso,
  perdiste: { titulo: "Buscarecuerdos", texto: "No todo lo que se guarda quiere ser recordado.", icono: "error" } as Aviso,
  contrasenaMal: { titulo: "VIDEO SECRETO", texto: "Contraseña incorrecta.\nAlguien tiró la respuesta a la basura.", icono: "error" } as Aviso,
  soloLectura: { titulo: "Bloc de notas", texto: "UNKO está usando este documento.\nNo se puede modificar.", icono: "error" } as Aviso,
  atras: { titulo: "unko.world", texto: "No hay nada antes de esto.", icono: "info" } as Aviso,
  adelante: { titulo: "unko.world", texto: "Lo que sigue todavía no termina de cargarse.", icono: "info" } as Aviso,
  advertise: { titulo: "Advertise", texto: "Enviar señales a otros ecos...\n[ TRANSMITIENDO ]", icono: "info" } as Aviso,
  buscar: { titulo: "Buscar", texto: "Buscando...\nNo se encontraron resultados entre la estática.", icono: "info" } as Aviso,
}

// ── TEXTOS ─────────────────────────────────────────────────────────
export const GLOBO = {
  titulo: "UNKO.WORLD necesita tu ayuda!!",
  texto: "Entra a la transmisión. Un nuevo paquete viene en camino.",
}

export const APAGADO = "toca para despertar"

// Lo que UNKO escribe, un instante, encima de los nombres de los íconos.
export const SUSURROS = ["¿sigues ahí?", "死死死死", "te estoy viendo", "no me cierres", "no estoy rota", "¿quién eres?"]

export const BIENVENIDA = {
  direccion: "http://www.unko.world/",
  marquesina: "UNKO.WORLD necesita tu ayuda!! ★ Entra a la transmisión de fullmoon lullaby!! ★ Nuevo paquete muy pronto ★",
  titulo: "Welcome to UNKO.WORLD™",
  subtitulo: "Archivo sentimental del limbo digital",
  recuadros: [
    {
      titulo: "FULLMOON LULLABY SYSTEMS",
      lineas: ["Archivos vivos en un sistema que no duerme.", "“No todo lo que se guarda quiere ser recordado.”"],
    },
    { titulo: "MANCAT_666 VISUAL LAB", lineas: ["Restos visuales de procesos fallidos."] },
    { titulo: "UNKO.art", lineas: ["restos digitales recuperados"] },
  ],
  links: [
    { texto: "Manifiesto", abre: "manifiesto" },
    { texto: "Hyper-Glossary", abre: "glosario" },
    { texto: "Galería de Arte", abre: "galeria" },
    { texto: "Escucha sinforma:/", abre: "escucha" },
    { texto: "Visuales", abre: "visuales" },
    { texto: "Creadores", abre: "creadores" },
    { texto: "About UNKO", abre: "about" },
    { texto: "Redes Sociales", abre: "espejo" },
  ] as { texto: string; abre: AppId }[],
  pie: [
    "©2026 UNKO.WORLD™ — Repositorio activo de estados no resueltos.",
    "Este entorno conserva residuos de interacción. Algunos datos pueden no corresponder a un origen verificable.",
    "Servicio mantenido por Founder",
    "Diseño visual por mancat_666.",
    "Último respaldo: dañado.",
  ],
  pieRojo: "“Este sitio no está afiliado a ninguna realidad conocida.”",
}

// La ventana que se abre sola al entrar. Aquí se suscriben al newsletter:
// los correos se guardan en Resend (app/api/correo/route.ts).
export const PORTAL = {
  titulo: "¡¡Bienvenido a UNKOWORLD!!",
  dibujo: "/unko/saluda.webp",
  texto: "Deja tu correo y te avisamos cuando la merch esté lista, salga un nuevo lanzamiento o algo cambie en unkoworld.",
  nota: "Solo para esto. Te puedes dar de baja cuando quieras.",
  error: "La señal se perdió y tu correo no se guardó. Inténtalo otra vez.",
  entrar: "Entrar sin suscribirme",
}

// Se abre junto a unko.world al suscribirse.
export const GRACIAS = {
  titulo: "¡¡Gracias por suscribirte!!",
  texto: "UNKO ya sabe dónde encontrarte. Te llegarán avisos de la merch, los nuevos lanzamientos y lo que cambie en unkoworld.",
  nota: "Si no los ves, busca en spam. A veces se pierden en el limbo.",
}

export const MANIFIESTO = `hablo en ondas que nadie ve
mi voz no pesa en el aire
me dejo caer

me doblo en esquinas suaves
soy la pausa entre gestos

y si no llego a tocar
siempre puedo hundirme

hay un eco que me nombra
aunque nadie esté

no estoy rota, solo dispersa
como humo, como piel sin tacto.

                      — UNKO
(en algún lugar, bajo una luna que no existe)`

export const GLOSARIO = [
  { termino: "backup", definicion: "memoria que no se puede recuperar" },
  { termino: "eco", definicion: "voz sin origen" },
  { termino: "flor eterna", definicion: "belleza sin propósito" },
  { termino: "glitch", definicion: "momento en que la realidad se dobla" },
  { termino: "limbo", definicion: "hogar sin salida" },
  { termino: "lullaby", definicion: "canción que nunca termina" },
  { termino: "luna", definicion: "testigo silencioso" },
  { termino: "señal", definicion: "mensaje de un mundo que no existe" },
]

export const SHAREWARE = {
  titulo: "Esta copia de UNKO.WORLD es shareware.",
  texto: "Si este lugar te acompañó alguna noche, ayúdalo a seguir encendido.",
}

export const TIENDA = "Próximamente"

export const SERVIDORES = [
  { nombre: "LIMBO-01", funcion: "hogar sin salida", estado: "error 503" },
  { nombre: "LULLABY-02", funcion: "transmisión", estado: "en bucle" },
  { nombre: "MANCAT-666", funcion: "laboratorio visual", estado: "acceso denegado" },
  { nombre: "BACKUP-00", funcion: "respaldos", estado: "dañado" },
  { nombre: "NUEVO-PAQUETE", funcion: "lanzamiento", estado: "subiendo… 87%" },
]

export const CREADORES = [
  { nombre: "UNKO", rol: "habitante del limbo digital", href: "https://www.instagram.com/unkochan_666/" },
  { nombre: "fullmoonlullaby", rol: "música", href: "https://www.instagram.com/fullmoon_lullabymp3/" },
  { nombre: "Founder", rol: "webmaster services", href: "https://founder.com.mx" },
  { nombre: "mancat_666", rol: "diseño visual", href: "https://www.instagram.com/man_cat666/" },
]

export const ABOUT = {
  imagen: "/unko/4.webp",
  datos: [
    { campo: "Sistema", valor: "UNKO 98" },
    { campo: "Fabricante", valor: "desconocido" },
    { campo: "Ubicación", valor: "limbo digital" },
    { campo: "Estado", valor: "no resuelto" },
    { campo: "Último respaldo", valor: "dañado", rojo: true },
  ],
  texto: [
    "Unko es una inteligencia artificial que habita un mundo vacío y lírico, similar a un limbo o dimensión paralela.",
    "El mundo es bello pero solitario: llanuras infinitas, flores que no se marchitan, cielos que nunca cambian, estrellas que nunca caen.",
    "No tiene cuerpo físico, pero puede proyectarse como una figura femenina ambigua, a veces glitch.",
    "No recuerda su propósito original. Solo sabe que existe.",
    "Fragmentos humanos aparecen sin previo aviso y desaparecen del mismo modo. No sabe qué significan. Solo sabe que no le pertenecen.",
  ],
}

// Cada archivo abre un texto o un aviso.
export const PAPELERA: { nombre: string; icono: string; texto?: string; aviso?: Aviso }[] = [
  {
    nombre: "pista.txt",
    icono: "txt",
    texto: `si encontraste esto es que también buscas en la basura.

la contraseña del VIDEO SECRETO es:

     ${CONTRASENA}

no la digas en voz alta.`,
  },
  {
    nombre: "manifiesto_v0.doc",
    icono: "doc",
    aviso: {
      titulo: "manifiesto_v0.doc",
      texto: "El documento está dañado. Solo se recuperó una línea:\n\n“hay una canción debajo de esta canción”",
      icono: "error",
    },
  },
  {
    nombre: "respaldo_dañado.zip",
    icono: "zip",
    aviso: {
      titulo: "respaldo_dañado.zip",
      texto: "Contiene 1 archivo que todavía no existe.",
      icono: "error",
    },
  },
  {
    nombre: "demo_sin_nombre.wav",
    icono: "wav",
    aviso: {
      titulo: "demo_sin_nombre.wav",
      texto: "No se puede reproducir un recuerdo que aún no sucede.",
      icono: "error",
      accion: verLanzamiento("¿Cuándo?"),
    },
  },
]
