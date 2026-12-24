import { z } from "zod"
import { Mensaje, guardarMensaje } from "@/components/correo/mensaje"
import { Correo } from "@/components/correo/plantilla"
import { ESPERAR, codigoCorrecto, conSesion, error, intentar } from "@/lib/admin"
import { SEGMENTO, dominio, resend } from "@/lib/resend"

const Pedido = z.discriminatedUnion("accion", [
  z.object({ accion: z.literal("ver"), mensaje: Mensaje }),
  z.object({ accion: z.literal("prueba"), mensaje: Mensaje, para: z.string().trim().email("Ese correo no se ve bien.") }),
  z.object({ accion: z.literal("todos"), mensaje: Mensaje, cuando: z.string().datetime().optional(), codigo: z.string() }),
])

async function pintar(m: Mensaje, opciones: { sitio?: string; baja?: string } = {}) {
  const { renderToStaticMarkup } = await import("react-dom/server") // Next no deja importarlo arriba
  // React agrega precargas de imágenes; en un correo estorban
  return "<!DOCTYPE html>" + renderToStaticMarkup(Correo({ m, ...opciones })).replace(/<link rel="preload"[^>]*>/g, "")
}

export const POST = conSesion(async (req) => {
  const p = Pedido.safeParse(await req.json().catch(() => null))
  if (!p.success) return error(p.error.issues[0].message, 400)
  const { accion, mensaje } = p.data
  if (accion === "ver") return Response.json({ html: await pintar(mensaje, { sitio: new URL(req.url).origin }) })

  const casa = await dominio()
  if (accion === "prueba") {
    const from = casa?.verificado ? `UNKO <hola@${casa.nombre}>` : "UNKO <onboarding@resend.dev>"
    const r = await resend("/emails", { from, to: p.data.para, subject: `[Prueba] ${mensaje.asunto}`, html: await pintar(mensaje) })
    return r.ok ? Response.json({ ok: true }) : error(r.datos?.message ?? "Resend no respondió.", 502)
  }

  if (!casa?.verificado) return error("Falta verificar unko.world en resend.com/domains.", 409)
  const { cuando, codigo } = p.data
  if (cuando && Date.parse(cuando) < Date.now() + 60_000) return error("Esa hora ya pasó. Elige una más adelante.", 400)
  // mandar a todos no se puede deshacer: aunque alguien encuentre la sesión abierta, sin el celular no puede
  const c = intentar("mandar", () => codigoCorrecto(codigo))
  if (c !== "bien") return Response.json({ error: c === "espera" ? ESPERAR : "Ese código no es. Pon el que sale ahorita en tu celular.", codigo: true }, { status: 403 })
  const r = await resend("/broadcasts", {
    segment_id: SEGMENTO,
    from: `UNKO <hola@${casa.nombre}>`,
    subject: mensaje.asunto,
    name: mensaje.asunto,
    html: (await pintar(mensaje, { baja: "{{{RESEND_UNSUBSCRIBE_URL}}}" })) + guardarMensaje(mensaje),
    send: true,
    ...(cuando && { scheduled_at: cuando }),
  })
  return r.ok ? Response.json({ ok: true }) : error(r.datos?.message ?? "Resend no respondió.", 502)
})
