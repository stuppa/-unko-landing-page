import { createContext, useContext } from "react"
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
  abrir: (app: AppId, datos?: Datos) => void
  cerrar: (clave: string) => void
  avisar: (aviso: Aviso) => void
  mudo: boolean
  /** el_cuarto_de_unko.exe está abierto */
  jugando: boolean
}

export const SistemaContext = createContext<Sistema | null>(null)
export const useSistema = () => useContext(SistemaContext)!
