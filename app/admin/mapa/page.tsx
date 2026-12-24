import type { Metadata } from "next"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { Escritorio } from "@/components/unko98/escritorio"
import { COOKIE, sesionValida } from "@/lib/admin"
import { MUNDO } from "@/lib/mapa"

export const metadata: Metadata = { title: "Vista previa", robots: { index: false, follow: false } }

/** unko.world tal como se va a ver con el mapa abierto. Solo para quien entró a /admin. */
export default async function Pagina() {
  if (!sesionValida((await cookies()).get(COOKIE)?.value)) redirect("/admin")
  return <Escritorio mapa={MUNDO} />
}
