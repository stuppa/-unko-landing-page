// ═══════════════════════════════════════════════════════════════════
//  EL MAPA DE CANCIONES — lo editable
//  Solo lo lee el servidor (app/page.tsx), que lo manda cuando el mapa
//  está abierto. No importarlo desde un componente: se vería antes del
//  estreno. De ahí, solo los tipos.
//  Un estreno nuevo es un renglón más en CANCIONES: el camino, la isla
//  y la música se acomodan solos. Lo que hay al llegar ("que") se dibuja
//  en components/unko98/mapa/escena.ts.
// ═══════════════════════════════════════════════════════════════════

export type Cancion = {
  nombre: string
  /** Dónde queda en la isla. x crece hacia la derecha, z hacia quien mira. Cada una más a la derecha que la anterior. */
  lugar: [x: number, z: number]
  /** Qué hay ahí. "cuarto" regresa a los capítulos; "circulo" es donde se sienta a oírla. */
  que: "cuarto" | "circulo"
  /** "desde" es el segundo en que empieza a sonar; volumen, igual que en PISTAS. */
  audio: { src: string; desde: number; volumen: number }
  /** Lo que se lee al entrar, una frase a la vez. */
  frases?: string[]
  /** Dónde oírla completa. Vacío = todavía no sale el botón. */
  links?: { nombre: string; href: string }[]
}

export type Mundo = {
  canciones: Cancion[]
  /** Donde se acaba el camino, por ahora. */
  orilla: { lugar: [x: number, z: number]; texto: string }
}

const CANCIONES: Cancion[] = [
  { nombre: "sinforma", lugar: [-9, 0.6], que: "cuarto", audio: { src: "/music/sinforma.mp3", desde: 29.6, volumen: 0.45 } },
  {
    nombre: "mantraeterno",
    lugar: [4.6, -1.4],
    que: "circulo",
    audio: { src: "/music/mantraeterno-archivo-recuperado.mp3", desde: 0, volumen: 0.95 }, // ← PENDIENTE: la canción completa (esto es el fragmento de 40 s)
    frases: ["ya la habías oído.", "aquí no se acaba.\nnomás vuelve a empezar.", "si la repites mucho\ndeja de ser tuya.", "otra vez."], // ← PENDIENTE: confirmar textos
    links: [], // ← PENDIENTE: { nombre: "Spotify", href: "https://…" }
  },
]

export const MUNDO: Mundo = {
  canciones: CANCIONES,
  orilla: { lugar: [13.6, 1.6], texto: "lo que sigue todavía\nno termina de cargarse." },
}

/** Cómo sale en /admin, en la ventana Juegos. Lo manda el servidor: escrito allá, se podría leer sin entrar. */
export const FICHA = { nombre: "El mapa de canciones", texto: "Al salir del cuarto de UNKO, una isla donde se camina de canción en canción." }

/** Lo que falta para estrenarlo. */
export const PENDIENTES = CANCIONES.flatMap((c) => [
  ...(c.links && !c.links.length ? [`${c.nombre}: falta el link para oírla completa.`] : []),
  ...(c.audio.src.includes("archivo-recuperado") ? [`${c.nombre}: suena el fragmento de 40 segundos, no la canción completa.`] : []),
])
