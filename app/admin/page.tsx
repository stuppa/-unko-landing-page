import type { Metadata } from "next"
import { cookies } from "next/headers"
import { Admin } from "@/components/admin/admin"
import { Entrada } from "@/components/admin/entrada"
import { COOKIE, sesionValida } from "@/lib/admin"

export const metadata: Metadata = { title: "UNKO 98 - Webmaster", robots: { index: false, follow: false } }

export default async function Pagina() {
  return sesionValida((await cookies()).get(COOKIE)?.value) ? <Admin /> : <Entrada />
}
