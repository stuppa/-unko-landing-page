/** La lista a la que se mandan los newsletters: "General" en resend.com/audience/segments. */
export const SEGMENTO = "0a7514cd-6c87-422d-a9db-b578164996e1"

export const hayClave = () => Boolean(process.env.RESEND_API_KEY)

type Respuesta = { ok: boolean; estado: number; datos: any }

/** Una petición a la API de Resend. Nunca truena: si no hay red, regresa ok: false. */
export async function resend(ruta: string, cuerpo?: object, metodo = cuerpo ? "POST" : "GET", mas?: Record<string, string>): Promise<Respuesta> {
  try {
    const r = await fetch(`https://api.resend.com${ruta}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "User-Agent": "newsletter/1.0", ...mas },
      body: cuerpo && JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(8000),
    })
    return { ok: r.ok, estado: r.status, datos: await r.json().catch(() => null) }
  } catch (e) {
    return { ok: false, estado: 0, datos: { message: `No se pudo llegar a Resend (${e instanceof Error ? e.name : "error"}).` } }
  }
}

/** Todas las páginas de una lista de Resend, o null si algo falló: mejor nada que una cuenta a medias. */
export async function todo<T extends { id: string }>(ruta: string): Promise<T[] | null> {
  const junto: T[] = []
  for (;;) {
    const r = await resend(`${ruta}${ruta.includes("?") ? "&" : "?"}limit=100${junto.length ? `&after=${junto.at(-1)!.id}` : ""}`)
    if (!r.ok || !Array.isArray(r.datos?.data)) return null
    junto.push(...r.datos.data)
    if (!r.datos.has_more || !r.datos.data.length) return junto
  }
}

/** El dominio desde el que se manda. Sin uno verificado, Resend solo deja escribirle al dueño de la cuenta. */
export async function dominio(): Promise<{ nombre: string; verificado: boolean } | null> {
  const lista = await todo<{ id: string; name: string; status: string }>("/domains")
  const d = lista?.find((d) => d.status === "verified") ?? lista?.[0]
  return d ? { nombre: d.name, verificado: d.status === "verified" } : null
}
