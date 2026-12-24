import { COOKIE, DURA, ESPERAR, claveCorrecta, codigoCorrecto, crearSesion, error, intentar, llaves, mismoSitio } from "@/lib/admin"

const galleta = (valor: string, dura: number) =>
  `${COOKIE}=${valor}; Path=/admin; Max-Age=${dura}; HttpOnly; SameSite=Strict${process.env.NODE_ENV === "production" ? "; Secure" : ""}`

export async function POST(req: Request) {
  if (!mismoSitio(req)) return error("Esa petición no salió del admin.", 403)
  if (!llaves()) return error("Falta poner ADMIN_CLAVE y ADMIN_TOTP.", 503)
  const { clave, codigo } = (await req.json().catch(() => null)) ?? {}
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "" // Vercel la pone; quien visita no puede inventarla

  // se revisan las dos siempre, y el aviso no dice cuál falló
  const r = intentar(`entrar ${ip}`, () => [claveCorrecta(String(clave)), codigoCorrecto(String(codigo))].every(Boolean))
  console.warn(`admin: entrada ${r} desde ${ip || "local"}`) // queda en los logs de Vercel
  if (r === "espera") return error(ESPERAR, 429)
  if (r === "mal") return error("Contraseña o código incorrectos.", 401)
  return Response.json({ ok: true }, { headers: { "Set-Cookie": galleta(crearSesion(), DURA) } })
}

export async function DELETE(req: Request) {
  if (!mismoSitio(req)) return error("Esa petición no salió del admin.", 403)
  return Response.json({ ok: true }, { headers: { "Set-Cookie": galleta("", 0) } })
}
