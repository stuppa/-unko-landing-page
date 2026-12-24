"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import type { Mundo } from "@/lib/mapa"
import { cargarCaras } from "../juego/modelos"
import { crearMotor, type Motor } from "../juego/motor"
import { useSistema } from "../sistema"
import { crearIsla, type Isla } from "./escena"
import { crearMusica, type Musica } from "./musica"
import "../juego/juego.css"
import "./mapa.css"

const LLAVE = "unko-mapa" // en qué canción se quedó
function dondeIba({ canciones }: Mundo) {
  try {
    const n = canciones.findIndex((c) => c.nombre === localStorage.getItem(LLAVE))
    return n < 0 ? null : n
  } catch {
    return null
  }
}

/** El mundo de afuera del cuarto: se camina de canción en canción. */
export default function Mapa({ mundo, volver }: { mundo: Mundo; volver: () => void }) {
  const { canciones, orilla } = mundo
  const { mudo } = useSistema()
  const caja = useRef<HTMLDivElement>(null)
  const partes = useRef<{ g: Motor; isla: Isla; musica: Musica } | null>(null)
  const [fase, setFase] = useState<"cargando" | "mapa" | "visita" | "error">("cargando")
  const [lugar, setLugar] = useState<number | null>(null)
  const [frase, setFrase] = useState(-1)
  const [saliendo, setSaliendo] = useState(false) // la primera vez, el letrero de "afuera"

  useEffect(() => {
    let vivo = true
    cargarCaras()
      .then((caras) => {
        if (!vivo || !caja.current) return
        const iba = dondeIba(mundo)
        const g = crearMotor(caja.current, document.createElement("div"), caras.tex[1], () => {}, 60)
        const musica = crearMusica(g.audio, canciones)
        const isla = crearIsla(g, caras, musica, mundo, iba, {
          lugar: (i) => {
            setLugar(i)
            if (i === null || !canciones[i]) return
            g.audio.jingle()
            try { localStorage.setItem(LLAVE, canciones[i].nombre) } catch {}
          },
        })
        partes.current = { g, isla, musica }
        void g.anim(1.1, (t) => (g.fx.luz = Math.ceil(t * 6) / 6)) // a escalones, como los fundidos del cuarto
        setLugar(iba)
        setSaliendo(iba === null)
        setFase("mapa")
        caja.current.focus({ preventScroll: true })
      })
      .catch((e) => {
        console.error(e)
        if (vivo) setFase("error") // sin WebGL o sin texturas
      })
    return () => {
      vivo = false
      partes.current?.musica.cerrar()
      partes.current?.g.cerrar()
      partes.current = null
    }
  }, [])

  useEffect(() => {
    partes.current?.g.audio.mudo(mudo)
  }, [mudo, fase])

  const cancion = lugar === null ? undefined : canciones[lugar]
  const frases = cancion?.frases ?? []

  // al entrar, las frases pasan solas y al final se queda la canción
  useEffect(() => {
    if (fase !== "visita" || frase >= frases.length) return
    const id = setTimeout(() => setFrase(frase + 1), frase < 0 ? 1400 : 4600)
    return () => clearTimeout(id)
  }, [fase, frase, frases.length])

  function ir(paso: 1 | -1) {
    if (partes.current?.isla.ir(paso)) setSaliendo(false)
  }
  async function entrar() {
    const p = partes.current
    if (!p || !cancion) return
    p.g.audio.elegir()
    if (cancion.que === "cuarto") {
      setFase("cargando")
      await p.g.anim(0.5, (t) => (p.g.fx.luz = Math.floor((1 - t) * 6) / 6))
      return volver()
    }
    p.isla.visitar(true)
    setFrase(-1)
    setFase("visita")
  }
  function salir() {
    partes.current?.isla.visitar(false)
    setFase("mapa")
  }

  function tecla(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
    // Enter y espacio en un botón ya lo oprimen; en el resto de la pantalla, entran
    if ((k === "Enter" || k === " ") && (e.target as Element).closest("button, a")) return
    const enVisita = fase === "visita"
    const hacer: Record<string, () => void> = {
      ArrowRight: () => ir(1), d: () => ir(1), ArrowLeft: () => ir(-1), a: () => ir(-1),
      ArrowUp: entrar, w: entrar, Enter: entrar, " ": entrar,
      ArrowDown: () => enVisita && salir(), s: () => enVisita && salir(), Escape: enVisita ? salir : volver,
    }
    if (!hacer[k] || (enVisita && hacer[k] === entrar)) return
    e.preventDefault()
    hacer[k]()
  }

  const ultimo = lugar === canciones.length
  return (
    <div className="juego mapa" ref={caja} tabIndex={-1} role="application" onKeyDown={tecla}
      aria-label="el mundo de UNKO: izquierda y derecha caminan de canción en canción, arriba entra"
      onMouseDown={(e) => { // que un clic en la isla no le quite el teclado al juego
        if ((e.target as Element).closest("button, a")) return
        e.preventDefault()
        caja.current?.focus({ preventScroll: true })
      }}
    >
      {fase === "cargando" && <p className="m-centro" role="status">Leyendo AFUERA.DAT…</p>}
      {fase === "error" && <p className="m-centro" role="alert">Este equipo no puede ver lo que hay afuera.<br />Se necesita una tarjeta de video con WebGL.</p>}

      {fase === "mapa" && (
        <>
          {saliendo && <p className="m-afuera" aria-hidden="true">afuera</p>}
          <div className={`m-letrero ${lugar === null ? "m-andando" : ""}`}>
            <button aria-label="Caminar a la canción anterior" disabled={lugar === 0} onClick={() => ir(-1)}>◄</button>
            <div role="status">
              {lugar !== null && <p key={lugar} className="m-nombre">{cancion?.nombre ?? "· · ·"}</p>}
              {ultimo && <p className="m-texto">{orilla.texto}</p>}
            </div>
            <button aria-label="Caminar a la canción siguiente" disabled={ultimo} onClick={() => ir(1)}>►</button>
            {cancion && <button className="m-entrar" onClick={entrar}><i aria-hidden="true">▲</i> entrar</button>}
          </div>
        </>
      )}

      {fase === "visita" && (
        <>
          <p key={frase} className="m-frase" role="status">{frases[frase]}</p>
          <div className="m-letrero m-dentro">
            {cancion?.links?.map((l) => <a key={l.nombre} href={l.href} target="_blank" rel="noopener noreferrer">oírla en {l.nombre}</a>)}
            <button onClick={salir}><i aria-hidden="true">▼</i> seguir caminando</button>
          </div>
        </>
      )}
      {(fase === "mapa" || fase === "error") && <button className="j-salir" onClick={volver} aria-label="Volver al cuarto">×</button>}
      <div className="j-cinta" aria-hidden="true" />
    </div>
  )
}
