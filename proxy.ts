import { NextResponse, type NextRequest } from "next/server"

// Solo cabeceras para /admin. Quién entra lo decide lib/admin.ts en cada ruta, no este archivo.
export const config = { matcher: ["/admin", "/admin/:path*"] }

export function proxy(req: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const dev = process.env.NODE_ENV === "development"
  const csp = [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'", // los correos llevan el estilo en cada etiqueta
    "img-src 'self' data: blob: https:", // la foto de un correo puede venir de cualquier lado
    "font-src 'self' data:",
    "media-src 'self' data: blob:",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "form-action 'none'", // si el JS no carga, la contraseña no sale en la dirección
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; ")

  const headers = new Headers(req.headers)
  headers.set("Content-Security-Policy", csp) // de aquí saca Next el nonce para sus scripts
  const r = NextResponse.next({ request: { headers } })
  for (const [k, v] of Object.entries({
    "Content-Security-Policy": csp,
    "Cache-Control": "private, no-store",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Referrer-Policy": "same-origin",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-Robots-Tag": "noindex, nofollow",
  })) r.headers.set(k, v)
  return r
}
