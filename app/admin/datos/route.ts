import { conSesion } from "@/lib/admin"
import { SEGMENTO, dominio, hayClave, todo } from "@/lib/resend"

type Contacto = { id: string; email: string; created_at: string; unsubscribed: boolean }
type Envio = { id: string; name: string; status: string; created_at: string; scheduled_at: string | null; sent_at: string | null }

/** Todo lo que enseña el escritorio de /admin, de un jalón. null = no se pudo leer. */
export const GET = conSesion(async () => {
  if (!hayClave()) return Response.json({ clave: false, dominio: null, contactos: null, envios: null })
  const [casa, contactos, envios] = await Promise.all([dominio(), todo<Contacto>(`/contacts?segment_id=${SEGMENTO}`), todo<Envio>("/broadcasts")])
  return Response.json({
    clave: true,
    dominio: casa,
    contactos: contactos?.map((c) => ({ id: c.id, correo: c.email, desde: c.created_at, baja: c.unsubscribed })) ?? null,
    envios: envios?.map((e) => ({ id: e.id, asunto: e.name, estado: e.status, fecha: e.sent_at ?? e.scheduled_at ?? e.created_at })) ?? null,
  })
})
