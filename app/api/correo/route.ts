import { z } from "zod"

const Pedido = z.object({
  correo: z.string().trim().toLowerCase().max(254).email(),
  sitio: z.string().optional(), // trampa para bots: la gente no ve este campo
})

/** Guarda un correo en los contactos de Resend. Los newsletters se mandan desde su panel (Broadcasts). */
// ponytail: solo trampa anti-bots; si llega spam, poner un límite por IP en el firewall de Vercel
export async function POST(req: Request) {
  const pedido = Pedido.safeParse(await req.json().catch(() => null))
  if (!pedido.success) return Response.json({ error: "correo" }, { status: 400 })
  if (pedido.data.sitio) return Response.json({ ok: true })

  const clave = process.env.RESEND_API_KEY
  if (!clave) {
    console.error("correo: falta RESEND_API_KEY")
    return Response.json({ error: "servicio" }, { status: 503 })
  }
  try {
    const r = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json", "User-Agent": "newsletter/1.0" },
      body: JSON.stringify({ email: pedido.data.correo }),
      signal: AbortSignal.timeout(8000),
    })
    if (r.ok) return Response.json({ ok: true })
    const falla = await r.json().catch(() => null)
    console.error("correo: Resend respondió", r.status, falla?.name)
  } catch (e) {
    console.error("correo: no se pudo llegar a Resend", e instanceof Error ? e.name : "")
  }
  return Response.json({ error: "servicio" }, { status: 502 })
}
