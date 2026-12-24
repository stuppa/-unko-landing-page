import { unstable_cache } from "next/cache"
import { hayClave, resend, todo } from "./resend"

// El interruptor del mapa. Se guarda como propiedad en Resend, que ya está conectado: así no hace falta otra base de datos.
// Fuera de producción usa otra llave, para que una prueba en la compu nunca lo libere de verdad.
const LLAVE = process.env.VERCEL_ENV === "production" ? "mapa_abierto" : "mapa_abierto_prueba"
/** Lo que hay que refrescar cuando cambia. */
export const ETIQUETA = "mapa"

type Propiedad = { id: string; key: string; fallback_value: unknown }

async function propiedad() {
  const lista = await todo<Propiedad>("/contact-properties")
  if (!lista) throw new Error("No se pudo leer en Resend si el mapa está abierto.")
  return lista.find((p) => p.key === LLAVE)
}
/** Directo de Resend. */
export const leerMapa = async () => (await propiedad())?.fallback_value === true

// guardado: el día del estreno todos preguntan a la vez, y Resend solo aguanta 10 preguntas por segundo
const guardado = unstable_cache(leerMapa, [LLAVE], { tags: [ETIQUETA] })
/** Para la página. Si Resend no contesta se toma por cerrado, y como eso no se guarda, a la siguiente se vuelve a preguntar. */
export async function mapaAbierto() {
  if (!hayClave()) return false
  return guardado().catch((e) => {
    console.error(e)
    return false
  })
}

/** Regresa el error, o null si quedó. */
export async function abrirMapa(abierto: boolean): Promise<string | null> {
  const p = await propiedad()
  const r = p
    ? await resend(`/contact-properties/${p.id}`, { fallback_value: abierto }, "PATCH")
    : await resend("/contact-properties", { key: LLAVE, type: "boolean", fallback_value: abierto })
  if (!r.ok) return r.datos?.message ?? "Resend no respondió."
  return (await leerMapa()) === abierto ? null : "Resend no guardó el cambio. Inténtalo otra vez."
}
