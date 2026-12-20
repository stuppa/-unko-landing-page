"use client"

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react"

type Props = {
  titulo: string
  icono: string
  x: number
  y: number
  w: number
  h?: number
  z: number
  activa: boolean
  minimizada: boolean
  maximizada: boolean
  alerta: boolean
  tomarFoco: boolean
  onFrente: () => void
  onMover: (x: number, y: number) => void
  onMinimizar: () => void
  onMaximizar: () => void
  onCerrar: () => void
  children: ReactNode
}

// El clásico rastro de ventana colgada: marcos vacíos que se quedan pegados y se borran solos.
function dejarRastro(ventana: HTMLElement) {
  const capa = document.getElementById("rastros")
  if (!capa || capa.childElementCount > 24) return
  const marco = document.createElement("div")
  marco.className = "window rastro"
  marco.innerHTML = '<div class="title-bar"></div>'
  marco.style.cssText = `left:${ventana.offsetLeft}px;top:${ventana.offsetTop}px;width:${ventana.offsetWidth}px;height:${ventana.offsetHeight}px`
  marco.onanimationend = () => marco.remove()
  capa.append(marco)
}

export function Ventana(p: Props) {
  const ref = useRef<HTMLElement>(null)
  const dialogo = p.h === undefined

  useEffect(() => {
    const el = ref.current
    if (p.tomarFoco && el && !el.contains(document.activeElement)) el.focus({ preventScroll: true })
    // solo al abrir
  }, [])

  function arrastrar(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el || e.button !== 0 || p.maximizada || (e.target as Element).closest("button")) return
    const barra = e.currentTarget
    const dx = e.clientX - el.offsetLeft
    const dy = e.clientY - el.offsetTop
    const rastro = !matchMedia("(prefers-reduced-motion: reduce)").matches
    let ultimo = [e.clientX, e.clientY]
    let movida = false
    barra.setPointerCapture(e.pointerId)

    const mover = (ev: globalThis.PointerEvent) => {
      if (rastro && Math.hypot(ev.clientX - ultimo[0], ev.clientY - ultimo[1]) > 18) {
        dejarRastro(el)
        ultimo = [ev.clientX, ev.clientY]
      }
      movida = true
      // siempre queda un pedazo de la barra de título a la vista
      el.style.left = `${Math.min(innerWidth - 60, Math.max(60 - el.offsetWidth, ev.clientX - dx))}px`
      el.style.top = `${Math.min(innerHeight - 60, Math.max(0, ev.clientY - dy))}px`
    }
    const soltar = () => {
      barra.removeEventListener("pointermove", mover)
      barra.removeEventListener("pointerup", soltar)
      barra.removeEventListener("pointercancel", soltar)
      if (movida) p.onMover(el.offsetLeft, el.offsetTop)
    }
    barra.addEventListener("pointermove", mover)
    barra.addEventListener("pointerup", soltar)
    barra.addEventListener("pointercancel", soltar)
  }

  const caja = p.maximizada
    ? { left: 0, top: 0, width: "100%", height: "calc(100% - var(--barra))" }
    : { left: p.x, top: p.y, width: p.w, height: p.h ?? "auto" }

  return (
    <section
      ref={ref}
      role={p.alerta ? "alertdialog" : "dialog"}
      aria-label={p.titulo}
      tabIndex={-1}
      className={`window ventana ${dialogo ? "dialogo" : ""} ${p.maximizada ? "maximizada" : ""}`}
      style={{ ...caja, zIndex: p.z, display: p.minimizada ? "none" : undefined }}
      onPointerDownCapture={p.onFrente}
      onFocusCapture={p.onFrente}
    >
      <div
        className={`title-bar ${p.activa ? "" : "inactive"}`}
        onPointerDown={arrastrar}
        onDoubleClick={(e) => !dialogo && !(e.target as Element).closest("button") && p.onMaximizar()}
      >
        <img src={`/icons/98/${p.icono}.png`} alt="" width={16} height={16} draggable={false} />
        <div className="title-bar-text">{p.titulo}</div>
        <div className="title-bar-controls">
          {!dialogo && (
            <>
              <button className="ctl-min" aria-label="Minimizar" onClick={p.onMinimizar} />
              <button
                className={p.maximizada ? "ctl-rest" : "ctl-max"}
                aria-label={p.maximizada ? "Restaurar" : "Maximizar"}
                onClick={p.onMaximizar}
              />
            </>
          )}
          <button className="ctl-cerrar" aria-label="Cerrar" onClick={p.onCerrar} />
        </div>
      </div>
      <div className="contenido">{p.children}</div>
    </section>
  )
}
