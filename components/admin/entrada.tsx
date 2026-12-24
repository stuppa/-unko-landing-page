"use client"

import { useRef, useState, type FormEvent } from "react"
import { Fondo } from "@/components/unko98/piezas"
import { despertar, sonar } from "@/lib/sonido"
import { Codigo } from "./dialogos"
import { pedir } from "./sistema"
import "./admin.css"

/** La contraseña y el código del celular, con el cuadro de red de Windows 98. */
export function Entrada() {
  const [error, setError] = useState("")
  const [ocupado, setOcupado] = useState(false)
  const caja = useRef<HTMLElement>(null)

  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const forma = e.currentTarget
    const campo = (n: string) => forma.elements.namedItem(n) as HTMLInputElement
    setOcupado(true)
    const r = await pedir("sesion", { clave: campo("clave").value, codigo: campo("codigo").value })
    if (r.ok) return location.reload()
    sonar("error")
    setOcupado(false)
    setError(r.error ?? "Algo falló.")
    campo("codigo").select()
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      caja.current?.animate({ translate: ["0", "-8px", "8px", "-5px", "5px", "0"] }, 300)
  }

  return (
    <main className="u98 entrada" onPointerDownCapture={despertar} onKeyDownCapture={despertar}>
      <Fondo />
      <section className="window dialogo" ref={caja} aria-labelledby="titulo-entrada">
        <div className="title-bar"><h1 className="title-bar-text" id="titulo-entrada">Escribir contraseña de red</h1></div>
        <form className="contenido" onSubmit={entrar}>
          <img className="ojos" src="/correo/ojos.gif" alt="" width={240} height={60} />
          <p>Escribe tu contraseña y el código de tu celular para entrar a UNKO 98.</p>
          <label className="campo"><span>Usuario:</span><input type="text" name="usuario" value="webmaster" readOnly tabIndex={-1} autoComplete="username" /></label>
          <label className="campo"><span>Contraseña:</span><input type="password" name="clave" autoFocus required autoComplete="current-password" /></label>
          <label className="campo"><span>Código:</span><Codigo /></label>
          <p role="alert" className="rojo">{error}</p>
          <div className="botones">
            <button disabled={ocupado}>{ocupado ? "Entrando…" : "Aceptar"}</button>
            <a className="boton" href="/">Cancelar</a>
          </div>
        </form>
      </section>
      <div className="grano" aria-hidden="true" />
      <div className="vhs" aria-hidden="true" />
    </main>
  )
}
