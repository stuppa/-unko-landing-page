import type { MouseEvent, PointerEvent } from "react"
import type { Gesto } from "@/lib/nocorras"

const UMBRAL = 22 // px. Menos que esto es un toque

/**
 * Qué brazo de la cruceta pisa el dedo, según qué tan lejos cae del centro.
 * Si venía de otro tiene que pasarse con claridad: en la diagonal el pulgar tiembla y mandaría los dos.
 */
export function brazo(dx: number, dy: number, antes?: Gesto): Gesto {
  if (antes && Math.hypot(dx, dy) < 14) return antes
  const deLado = !antes ? 1 : antes === "izq" || antes === "der" ? 0.7 : 1.4
  return Math.abs(dx) > Math.abs(dy) * deLado ? (dx < 0 ? "izq" : "der") : dy < 0 ? "salta" : "baja"
}

/**
 * Deslizar el dedo, o arrastrar el mouse. Avisa en cuanto se nota hacia dónde va, sin esperar a que suelte,
 * y sin soltar se puede encadenar otro: izquierda y luego arriba. Un toque sin deslizar es salto.
 */
export function gestos(alGesto: (g: Gesto) => void) {
  let d: { id: number; x: number; y: number; ultimo: Gesto | null } | null = null
  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if ((e.target as Element).closest("button") || !e.isPrimary) return
      e.currentTarget.setPointerCapture(e.pointerId)
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, ultimo: null }
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (d?.id !== e.pointerId) return
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      if (Math.max(Math.abs(dx), Math.abs(dy)) < UMBRAL) return
      const g: Gesto = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "izq" : "der") : dy < 0 ? "salta" : "baja"
      d.x = e.clientX
      d.y = e.clientY
      if (g === d.ultimo) return // el mismo deslizón, que sigue
      d.ultimo = g
      alGesto(g)
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      if (d?.id !== e.pointerId) return
      if (!d.ultimo) alGesto("salta")
      d = null
    },
    onPointerCancel: () => void (d = null),
    // que el toque no le quite el foco al juego: al perderlo se pone en pausa
    onMouseDown: (e: MouseEvent) => (e.target as Element).closest("button") || e.preventDefault(),
  }
}
