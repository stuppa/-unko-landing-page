import { z } from "zod"

const link = z.string().trim().url("Los links van completos, con https://").startsWith("https://", "Los links van completos, con https://")

/** Lo que se escribe en /admin. La plantilla solo pinta lo que venga lleno. */
export const Mensaje = z.object({
  letrero: z.enum(["titulo", "titulo-merch", "titulo-lanzamiento", "titulo-novedades", ""]), // GIF de public/correo; vacío = usa `titulo`
  titulo: z.string().trim().max(60),
  asunto: z.string().trim().min(1, "Falta el asunto").max(150),
  frase: z.string().trim().max(120),
  texto: z.string().trim().max(3000),
  sello: z.enum(["nuevo", "pronto"]),
  lista: z.string().trim().max(800), // una cosa por renglón
  imagen: link.or(z.literal("")),
  boton: z.string().trim().max(40),
  link: link.or(z.literal("")),
})
export type Mensaje = z.infer<typeof Mensaje>

const SITIO = "https://www.unko.world"
const VACIO: Mensaje = { letrero: "", titulo: "", asunto: "", frase: "", texto: "", sello: "nuevo", lista: "", imagen: "", boton: "Entrar a UNKO.WORLD", link: SITIO }

/** Puntos de partida: se elige uno y se cambia lo que haga falta. */
export const TIPOS: Record<string, { nombre: string; mensaje: Mensaje }> = {
  merch: {
    nombre: "Merch",
    mensaje: { ...VACIO, letrero: "titulo-merch", asunto: "¡¡La merch ya está aquí!!", frase: "Algo salió del limbo.", texto: "Ya puedes llevarte un pedazo de unkoworld a tu casa.", boton: "Ver la merch" },
  },
  lanzamiento: {
    nombre: "Nuevo lanzamiento",
    mensaje: { ...VACIO, letrero: "titulo-lanzamiento", asunto: "¡¡Nuevo lanzamiento!!", frase: "Llegó una señal nueva.", texto: "Hay música nueva en el limbo digital.", boton: "Escuchar ahora" },
  },
  novedades: {
    nombre: "Novedades en unkoworld",
    mensaje: { ...VACIO, letrero: "titulo-novedades", asunto: "Algo cambió en unkoworld", frase: "Algo cambió en unkoworld.", texto: "Entra a ver qué es distinto." },
  },
  bienvenida: {
    nombre: "Bienvenida",
    mensaje: {
      ...VACIO, letrero: "titulo", asunto: "¡¡Bienvenido a UNKOWORLD!!", frase: "UNKO ya sabe dónde encontrarte.", sello: "pronto",
      texto: "Gracias por suscribirte al archivo sentimental del limbo digital. Por aquí te avisaremos de:", lista: "la merch\nlos nuevos lanzamientos\nlo que cambie en unkoworld",
    },
  },
  otro: { nombre: "Otro (letrero propio)", mensaje: { ...VACIO, titulo: "¡¡Hola!!" } },
}

// Lo que se escribió viaja en un comentario al final del correo enviado: así se puede volver a usar sin base de datos.
export const guardarMensaje = (m: Mensaje) => `<!--unko:${btoa(encodeURIComponent(JSON.stringify(m)))}-->`
export function leerMensaje(html: string): Mensaje | null {
  try {
    return Mensaje.parse(JSON.parse(decodeURIComponent(atob(html.match(/<!--unko:([\w+/=]+)-->/)![1]))))
  } catch {
    return null // se hizo a mano en Resend, o es de otra época
  }
}
