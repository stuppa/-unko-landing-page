"use client"

import { useRef, useState, type PointerEvent } from "react"
import type { Gesto } from "@/lib/nocorras"
import { brazo } from "./gestos"

const TECLA = { izq: "ArrowLeft", der: "ArrowRight", salta: "ArrowUp", baja: "ArrowDown" }
const CRUCE = 0.344 // a qué altura de la imagen se cruzan los brazos

/** Los controles de no_corras y del mapa en la Palm. Cada brazo manda la misma flecha que un teclado, en cuanto el dedo toca. */
export function Cruceta() {
  const cruz = useRef<HTMLDivElement>(null)
  const dedos = useRef(new Map<number, Gesto>())
  const [pisado, setPisado] = useState<Gesto>()

  function pisar(e: PointerEvent) {
    const r = cruz.current!.getBoundingClientRect()
    const antes = dedos.current.get(e.pointerId)
    const g = brazo(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height * CRUCE, antes)
    if (g === antes) return
    dedos.current.set(e.pointerId, g)
    setPisado(g)
    navigator.vibrate?.(8)
    document.querySelector(".palm :is(.nocorras, .mapa)")?.dispatchEvent(new KeyboardEvent("keydown", { key: TECLA[g], bubbles: true }))
  }
  function soltar(e: PointerEvent) {
    dedos.current.delete(e.pointerId)
    setPisado([...dedos.current.values()].at(-1))
  }

  return (
    <div className="palm-control palm-cruceta" aria-hidden="true"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pisar(e) }}
      onPointerMove={(e) => dedos.current.has(e.pointerId) && pisar(e)} // sin levantar el pulgar se rueda a otro brazo
      onPointerUp={soltar}
      onPointerCancel={soltar}
      onMouseDown={(e) => e.preventDefault()} // que el foco se quede en el juego: al perderlo se pone en pausa
    >
      <div className="palm-cruz" ref={cruz}>
        <div data-pisado={pisado}>
          <img src="/icons/98/cruceta.webp" alt="" draggable={false} />
          <i className="salta" /><i className="izq" /><i className="der" /><i className="baja" />
        </div>
      </div>
    </div>
  )
}
