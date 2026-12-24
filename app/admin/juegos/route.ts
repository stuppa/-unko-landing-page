import { revalidateTag } from "next/cache"
import { z } from "zod"
import { ESPERAR, codigoCorrecto, conSesion, error, intentar } from "@/lib/admin"
import { ETIQUETA, abrirMapa, leerMapa } from "@/lib/juegos"
import { FICHA, PENDIENTES } from "@/lib/mapa"

const Pedido = z.object({ abierto: z.boolean(), codigo: z.string().default("") })
const SIN_SENAL = "Resend no contesta y ahí se guarda el interruptor. Inténtalo en un momento."

export const GET = conSesion(async () => {
  try {
    return Response.json({ ...FICHA, abierto: await leerMapa(), pendientes: PENDIENTES })
  } catch {
    return error(SIN_SENAL, 502)
  }
})

/** Abre o esconde el mapa para todos, en ese momento. */
export const POST = conSesion(async (req) => {
  const p = Pedido.safeParse(await req.json().catch(() => null))
  if (!p.success) return error("No entendí qué hacer con el mapa.", 400)
  const { abierto, codigo } = p.data
  // un estreno no se puede "des-ver": abrirlo pide el celular, igual que mandar a todos. Esconderlo no
  if (abierto) {
    const c = intentar("abrir", () => codigoCorrecto(codigo))
    if (c !== "bien") return error(c === "espera" ? ESPERAR : "Ese código no es. Pon el que sale ahorita en tu celular.", 403)
  }
  try {
    const falla = await abrirMapa(abierto)
    if (falla) return error(falla, 502)
  } catch {
    return error(SIN_SENAL, 502)
  }
  revalidateTag(ETIQUETA, { expire: 0 }) // la página de todos se rehace en la próxima visita
  return Response.json({ abierto })
})
