import { z } from "zod"
import { conSesion, error } from "@/lib/admin"
import { SEGMENTO, resend } from "@/lib/resend"

const Correo = z.object({ correo: z.string().trim().toLowerCase().max(254).email() })

export const POST = conSesion(async (req) => {
  const p = Correo.safeParse(await req.json().catch(() => null))
  if (!p.success) return error("Ese correo no se ve bien.", 400)
  const r = await resend("/contacts", { email: p.data.correo, segments: [{ id: SEGMENTO }] })
  return r.ok ? Response.json({ ok: true }) : error(r.datos?.message ?? "Resend no respondió.", 502)
})

export const DELETE = conSesion(async (req) => {
  const id = z.string().uuid().safeParse(new URL(req.url).searchParams.get("id"))
  if (!id.success) return error("No sé a quién borrar.", 400)
  const r = await resend(`/contacts/${id.data}`, undefined, "DELETE")
  return r.ok ? Response.json({ ok: true }) : error(r.datos?.message ?? "Resend no respondió.", 502)
})
