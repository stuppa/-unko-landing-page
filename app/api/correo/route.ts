import { z } from "zod"
import { SEGMENTO, hayClave, resend } from "@/lib/resend"

const Pedido = z.object({
  correo: z.string().trim().toLowerCase().max(254).email(),
  sitio: z.string().optional(), // trampa para bots: la gente no ve este campo
})

/** Suscribe un correo: lo guarda en Resend, en la lista a la que se manda desde /admin. */
// ponytail: solo trampa anti-bots; si llega spam, poner un límite por IP en el firewall de Vercel
export async function POST(req: Request) {
  const pedido = Pedido.safeParse(await req.json().catch(() => null))
  if (!pedido.success) return Response.json({ error: "correo" }, { status: 400 })
  if (pedido.data.sitio) return Response.json({ ok: true })
  if (!hayClave()) {
    console.error("correo: falta RESEND_API_KEY")
    return Response.json({ error: "servicio" }, { status: 503 })
  }
  // repetir un correo no da error ni lo duplica
  const r = await resend("/contacts", { email: pedido.data.correo, segments: [{ id: SEGMENTO }] })
  if (r.ok) return Response.json({ ok: true })
  console.error("correo: Resend respondió", r.estado, r.datos?.name)
  return Response.json({ error: "servicio" }, { status: 502 })
}
