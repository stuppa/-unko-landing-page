import { bienvenida } from "@/components/correo/mensaje"
import { pintar } from "@/components/correo/plantilla"
import { medallon, nombreDe } from "./medallon"
import { resend } from "./resend"

/** El correo que sale solo al suscribirse. Si falla no se le avisa a quien se suscribió: su correo ya quedó guardado. */
// ponytail: el plan gratis de Resend da 100 al día; a quien llegue después no le toca bienvenida (sí los avisos). Si pasa seguido, plan de paga.
export async function mandarBienvenida(correo: string) {
  try {
    const nombre = nombreDe(correo)
    const m = bienvenida(nombre)
    const r = await resend("/emails", {
      from: "UNKO <hola@unko.world>",
      to: correo,
      subject: m.asunto,
      html: await pintar(m, { medallon: { src: "cid:medallon", nombre } }),
      // va dentro del correo, para que de verdad se pueda guardar
      attachments: [{ filename: "medallon.gif", content_id: "medallon", content_type: "image/gif", content: (await medallon(nombre)).toString("base64") }],
    }, "POST", { "Idempotency-Key": `bienvenida/${correo}` })
    if (!r.ok) console.error("bienvenida: Resend respondió", r.estado, r.datos?.name)
  } catch (e) {
    console.error("bienvenida:", e)
  }
}
