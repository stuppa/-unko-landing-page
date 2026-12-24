import { Escritorio } from "@/components/unko98/escritorio"
import { mapaAbierto } from "@/lib/juegos"
import { MUNDO } from "@/lib/mapa"

// Es estática y se rehace al abrir o esconder el mapa desde /admin. El minuto es por si Resend no contestó: se vuelve a preguntar.
export const revalidate = 60

export default async function Page() {
  // mientras está cerrado no se manda nada: ni canciones, ni frases, ni que existe
  return <Escritorio mapa={(await mapaAbierto()) ? MUNDO : null} />
}
