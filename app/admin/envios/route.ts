import { z } from "zod"
import { leerMensaje } from "@/components/correo/mensaje"
import { conSesion, error } from "@/lib/admin"
import { resend } from "@/lib/resend"

const pedido = (req: Request) => z.string().uuid().safeParse(new URL(req.url).searchParams.get("id"))

/** Un correo ya enviado: cómo se vio, y lo que se escribió para poder usarlo de base. */
export const GET = conSesion(async (req) => {
  const id = pedido(req)
  if (!id.success) return error("No encontré ese envío.", 400)
  const r = await resend(`/broadcasts/${id.data}`)
  if (!r.ok) return error(r.datos?.message ?? "Resend no respondió.", 502)
  const html: string = r.datos.html ?? ""
  return Response.json({ html, mensaje: leerMensaje(html) })
})

/** Cancela un envío programado. Lo que ya salió, ya salió: Resend no deja borrarlo. */
export const DELETE = conSesion(async (req) => {
  const id = pedido(req)
  if (!id.success) return error("No encontré ese envío.", 400)
  const r = await resend(`/broadcasts/${id.data}`, undefined, "DELETE")
  return r.ok ? Response.json({ ok: true }) : error(r.datos?.message ?? "Resend no respondió.", 502)
})
