"use client"

import { useEffect, useState } from "react"
import { FONDO_QUIETO, VIDEO_FONDO } from "@/lib/unko-data"

// Lo que comparten el escritorio de unko.world y el de /admin.

// celular parado o acostado: en horizontal mide más de 700 de ancho pero no le caben las ventanas
const MOVIL = "(max-width: 700px), (pointer: coarse) and (max-height: 500px)"
export const esMovil = () => matchMedia(MOVIL).matches

/** En pantallas angostas UNKO 98 se vuelve una Palm. */
export function useMovil() {
  const [movil, setMovil] = useState(false)
  useEffect(() => {
    const mq = matchMedia(MOVIL)
    const ver = () => setMovil(mq.matches)
    ver()
    mq.addEventListener("change", ver)
    return () => mq.removeEventListener("change", ver)
  }, [])
  return movil
}

// React no escribe el atributo muted en el HTML y sin él iOS no arranca el video
function arrancar(v: HTMLVideoElement | null) {
  if (!v) return
  v.muted = true
  v.play().catch(() => {}) // si falla queda el degradado de respaldo
}

export const Fondo = () => (
  <video className="fondo" src={VIDEO_FONDO} poster={FONDO_QUIETO} autoPlay muted loop playsInline aria-hidden="true" ref={arrancar} />
)

// uno solo: hacer otro en cada vuelta cuesta un cuadro entero, y con un juego abierto se siente
const HORA = new Intl.DateTimeFormat("es-MX", { hour: "numeric", minute: "2-digit", hour12: true })

export function Reloj({ className = "reloj" }: { className?: string }) {
  const [texto, setTexto] = useState("--:--")
  useEffect(() => {
    const poner = () => setTexto(HORA.format(Date.now()))
    poner()
    const id = setInterval(poner, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className={className}>{texto}</span>
}
