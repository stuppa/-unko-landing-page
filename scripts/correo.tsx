// Ver el correo:    bun scripts/correo.tsx > correo.html
// Mandar una prueba: bun scripts/correo.tsx alguien@correo.com   (usa RESEND_API_KEY de .env.local)
import { renderToStaticMarkup } from "react-dom/server"
import { ASUNTO, CorreoBienvenida } from "../components/correo/bienvenida"

const para = process.argv[2]
const html =
  "<!DOCTYPE html>" +
  renderToStaticMarkup(<CorreoBienvenida sitio={process.env.SITIO} />).replace(/<link rel="preload"[^>]*>/g, "") // React los agrega; en un correo estorban

async function mandar() {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "User-Agent": "newsletter/1.0" },
    // sin dominio verificado, Resend solo deja mandar desde onboarding@resend.dev y al dueño de la cuenta
    body: JSON.stringify({ from: process.env.REMITENTE ?? "UNKO <onboarding@resend.dev>", to: para, subject: ASUNTO, html }),
  })
  console.log(r.status, await r.text())
  if (!r.ok) process.exitCode = 1
}

if (para) mandar()
else console.log(html)
