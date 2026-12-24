import { createContext, useContext } from "react"
import type { Mundo } from "@/lib/mapa"
import type { AppId, Aviso } from "@/lib/unko-data"

/** Lo que recibe una ventana al abrirse; cada programa usa lo suyo. */
export type Datos = {
  clave?: string
  titulo?: string
  aviso?: Aviso
  texto?: string
  src?: string
  zoom?: number
  foco?: string
}

export type Sistema = {
  /** lugar: dónde ponerla en el escritorio; sin él se acomoda sola */
  abrir: (app: AppId, datos?: Datos, lugar?: { x: number; y: number; w?: number }) => void
  cerrar: (clave: string) => void
  avisar: (aviso: Aviso) => void
  mudo: boolean
  /** hay un juego abierto (el_cuarto_de_unko.exe o no_corras.exe) */
  jugando: boolean
  /** lo que hay al salir del cuarto; null mientras no se estrene (se abre desde /admin) */
  mapa: Mundo | null
}

export const SistemaContext = createContext<Sistema | null>(null)
export const useSistema = () => useContext(SistemaContext)!
