import { createContext, useContext, type ReactNode } from "react"
import type { Mensaje } from "@/components/correo/mensaje"

export type Contacto = { id: string; correo: string; desde: string; baja: boolean }
export type Envio = { id: string; asunto: string; estado: string; fecha: string }
/** Lo que regresa /admin/datos. null = no se pudo leer. */
export type Datos = {
  clave: boolean
  dominio: { nombre: string; verificado: boolean } | null
  contactos: Contacto[] | null
  envios: Envio[] | null
}
export type Borrador = { id: string; fecha: string; tipo: string; m: Mensaje }

export type AppId = "redactar" | "vista" | "suscritos" | "enviados" | "borradores" | "juegos" | "estado" | "envio"

export const APPS: Record<AppId, { titulo: string; etiqueta: string; icono: string; w: number; h?: number }> = {
  redactar: { titulo: "Mensaje nuevo", etiqueta: "Escribir correo", icono: "sobre", w: 480, h: 700 },
  vista: { titulo: "Vista previa", etiqueta: "Vista previa", icono: "lupa", w: 660, h: 700 },
  suscritos: { titulo: "Suscriptores", etiqueta: "Suscriptores", icono: "creators", w: 580, h: 430 },
  enviados: { titulo: "Enviados", etiqueta: "Enviados", icono: "megafono", w: 580, h: 380 },
  borradores: { titulo: "Borradores", etiqueta: "Borradores", icono: "txt", w: 500, h: 320 },
  juegos: { titulo: "Juegos", etiqueta: "Juegos", icono: "juego", w: 430 },
  estado: { titulo: "Propiedades del sistema", etiqueta: "Estado", icono: "info", w: 430 },
  envio: { titulo: "Correo enviado", etiqueta: "", icono: "sobre", w: 660, h: 600 }, // se abre desde Enviados
}
export const ICONOS = (Object.keys(APPS) as AppId[]).filter((a) => a !== "envio")

type Pregunta = { titulo: string; texto: string; icono?: "aviso" | "error" | "info"; si?: string; no?: string }

export type Admin = {
  datos: Datos | null
  recargar: () => Promise<void>
  /** Suscritos que sí reciben correo. */
  activos: number
  abrir: (app: AppId, datos?: { id: string; titulo: string }) => void
  cerrar: (clave: string) => void
  /** Pone un cuadro de diálogo encima de todo; null lo quita. */
  mostrar: (dialogo: ReactNode) => void
  /** Cuadro con texto. Con `no` es una pregunta; sin él, un aviso. */
  preguntar: (p: Pregunta) => Promise<boolean>
  // el correo que se está escribiendo
  tipo: string
  m: Mensaje
  setM: (m: Mensaje) => void
  /** Cambia el correo entero; si hay algo sin guardar, primero pregunta. */
  empezar: (tipo: string, m: Mensaje, borrador?: string) => Promise<boolean>
  guardar: () => void
  guardado: string | null
  borradores: Borrador[]
  borrarBorrador: (id: string) => void
  /** Se mandó una prueba de esta misma versión. */
  probado: boolean
  marcarProbado: () => void
  /** Esta misma versión ya se le mandó a todos. */
  mandado: boolean
  marcarMandado: () => void
}

export const AdminContext = createContext<Admin | null>(null)
export const useAdmin = () => useContext(AdminContext)!

/** Habla con las rutas de /admin. Si la sesión se acabó, regresa a la contraseña. */
export async function pedir(ruta: string, cuerpo?: object, metodo = cuerpo ? "POST" : "GET"): Promise<any> {
  try {
    const r = await fetch(`/admin/${ruta}`, {
      method: metodo,
      headers: cuerpo && { "Content-Type": "application/json" },
      body: cuerpo && JSON.stringify(cuerpo),
    })
    if (r.status === 401 && ruta !== "sesion") location.reload()
    return await r.json()
  } catch {
    return { error: "No hay señal. Revisa tu conexión." }
  }
}

/** Resend manda "2026-12-23 23:45:38.510952+00", que Safari no entiende. */
export function fecha(s: string, conHora = true) {
  const d = new Date(s.replace(" ", "T").replace(/(\.\d{3})\d+/, "$1").replace(/\+00$/, "Z"))
  return isNaN(+d) ? "" : d.toLocaleString("es-MX", { day: "numeric", month: "short", year: "numeric", ...(conHora && { hour: "numeric", minute: "2-digit", hour12: true }) })
}

export const personas = (n: number) => (n === 1 ? "1 persona" : `${n.toLocaleString("es-MX")} personas`)
