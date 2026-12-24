"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { useSistema } from "../sistema"
import { CAPITULOS, cargarCaras, fondoMenu, leerMemoria } from "./capitulos"
import type { Caras } from "./modelos"
import { UI_VACIA, crearMotor, type Motor, type UI } from "./motor"
import "./juego.css"

const Mapa = dynamic(() => import("../mapa/mapa"), { ssr: false, loading: () => <div className="juego" /> })
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** El diálogo de copia de Windows 98, tal cual. La barra avanza a tirones y se atora en 87%. */
function Cargando({ archivo, pct }: { archivo: string; pct: number | null }) {
  return (
    <div className="j-carga">
      <div className="window" role="status">
        <div className="title-bar">
          <img src="/icons/98/juego.png" alt="" width={16} height={16} />
          <div className="title-bar-text">el_cuarto_de_unko.exe</div>
        </div>
        <div className="window-body">
          <div className="j-carga-fila">
            <img src="/icons/98/cdrom.png" alt="" width={32} height={32} />
            <p>Leyendo {archivo}<br />desde sinforma:/ (D:)</p>
          </div>
          <div className="j-barra" aria-label={pct === null ? "Cargando" : `${pct}%`}>
            <span style={pct === null ? undefined : { width: `${pct}%` }} className={pct === null ? "sin-fin" : ""} />
          </div>
          <p className="j-restante">{pct === null ? "Calculando tiempo restante…" : pct < 100 ? `Faltan ${pct < 87 ? "3:33" : "0:00"} minutos` : "Listo."}</p>
        </div>
      </div>
    </div>
  )
}

/** El cuarto y, cuando ya se estrenó, lo que hay al salir de él. Solo uno de los dos está encendido a la vez. */
export default function Juego() {
  const { mapa } = useSistema()
  const [afuera, setAfuera] = useState(false)
  if (afuera && mapa) return <Mapa mundo={mapa} volver={() => setAfuera(false)} />
  return <Cuarto alSalir={mapa && (() => setAfuera(true))} />
}

function Cuarto({ alSalir }: { alSalir: (() => void) | null }) {
  const { mudo } = useSistema()
  const caja = useRef<HTMLDivElement>(null)
  const mano = useRef<HTMLDivElement>(null)
  const motor = useRef<Motor | null>(null)
  const caras = useRef<Caras | null>(null)
  const partida = useRef(0)
  const [ui, setUi] = useState<UI>(UI_VACIA)
  const [menu, setMenu] = useState<"cargando" | "listo" | "jugando" | "error">("cargando")
  const [cap, setCap] = useState(1)
  const [carga, setCarga] = useState<{ archivo: string; pct: number | null } | null>({ archivo: "UNKO.TEX", pct: null })

  useEffect(() => {
    let vivo = true
    cargarCaras()
      .then((c) => {
        if (!vivo || !caja.current || !mano.current) return
        caras.current = c
        motor.current = crearMotor(caja.current, mano.current, c.tex[1], (u) => vivo && setUi((a) => ({ ...a, ...u })))
        fondoMenu(motor.current, c)
        setCap(leerMemoria().cap)
        setCarga(null)
        setMenu("listo")
      })
      .catch((e) => {
        console.error(e)
        if (vivo) { setCarga(null); setMenu("error") } // sin WebGL o sin texturas
      })
    return () => {
      vivo = false
      motor.current?.cerrar()
      motor.current = null
    }
  }, [])

  useEffect(() => {
    motor.current?.audio.mudo(mudo)
  }, [mudo, menu])

  async function jugar(i: number) {
    const g = motor.current
    if (!g || !caras.current) return
    const esta = ++partida.current
    g.audio.pausa(false)
    setMenu("jugando")
    caja.current?.focus({ preventScroll: true })
    const archivo = `CAP${i + 1}.DAT`
    for (const pct of [0, 9, 31, 33, 58, 87, 87, 87, 87, 100]) {
      setCarga({ archivo, pct })
      await espera(140 + Math.random() * 120)
      if (partida.current !== esta) return
    }
    setCarga(null)
    g.reiniciar()
    await CAPITULOS[i].jugar(g, caras.current)
    if (partida.current !== esta) return
    if (alSalir && i === CAPITULOS.length - 1) alSalir() // después del último ya no queda más que salir del cuarto
    else salir() // al terminar, de vuelta al menú
  }
  function salir() {
    partida.current++
    const g = motor.current
    if (!g || !caras.current) return
    g.reiniciar()
    g.audio.ambiente(0)
    fondoMenu(g, caras.current)
    setCap(leerMemoria().cap)
    setMenu("listo")
  }

  function tecla(e: KeyboardEvent) {
    const botones = [...(caja.current?.querySelectorAll<HTMLButtonElement>("[data-opcion]") ?? [])]
    const paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (paso && botones.length) {
      e.preventDefault()
      const i = botones.indexOf(document.activeElement as HTMLButtonElement)
      botones[(i + paso + botones.length) % botones.length].focus()
    } else if ((e.key === "Enter" || e.key === " ") && !(e.target as Element).closest("button")) {
      e.preventDefault()
      motor.current?.avanzar()
    } else if (e.key === "Escape" && menu === "jugando") salir()
  }

  const g = motor.current
  // el botón elegido desaparece: el foco vuelve al juego para que el teclado siga sirviendo
  function responder(v: number) {
    caja.current?.focus({ preventScroll: true })
    g?.responder(v)
  }
  const { dialogo: d, objeto: o } = ui
  return (
    <div className={`juego ${menu === "jugando" ? "jugando" : ""}`} ref={caja} tabIndex={-1} onKeyDown={tecla}
      // que el clic en la escena no le quite el foco a las opciones que acaba de abrir
      onMouseDown={(e) => {
        if ((e.target as Element).closest("button")) return
        e.preventDefault()
        if (!caja.current?.contains(document.activeElement)) caja.current?.focus({ preventScroll: true })
      }}
    >
      {carga && <Cargando {...carga} />}
      {menu === "error" && (
        <div className="j-carga">
          <div className="window" role="alert">
            <div className="title-bar"><div className="title-bar-text">el_cuarto_de_unko.exe</div></div>
            <div className="window-body j-carga-fila">
              <img src="/icons/98/error.png" alt="" width={32} height={32} />
              <p>Este equipo no puede ver a UNKO.<br />Se necesita una tarjeta de video con WebGL.</p>
            </div>
          </div>
        </div>
      )}
      {menu === "listo" && (
        <div className="j-menu">
          <h2 className="oculto">el cuarto de UNKO</h2>
          <div className="j-opciones">
            {CAPITULOS.map((c, i) => (
              <button key={i} data-opcion disabled={i + 1 > cap} autoFocus={!alSalir && i + 1 === cap} onClick={() => void jugar(i)}>
                {i + 1 > cap ? "· · ·" : `${["I", "II", "III"][i]}. ${c.nombre}`}
              </button>
            ))}
            {alSalir && <button data-opcion autoFocus onClick={alSalir}>salir del cuarto</button>}
          </div>
          <p className="j-osd" aria-hidden="true">PLAY ►</p>
        </div>
      )}

      {menu === "jugando" && <button className="j-salir" onClick={salir} aria-label="Salir al menú">×</button>}

      {/* lo que va pintado en la imagen, dicho en voz para lectores de pantalla */}
      <p className="oculto" aria-live="polite">
        {ui.anuncio}
        {d && `${d.quien}: ${d.texto}`}
        {o && `Objeto ${o.n} de 4, ${o.nombre}. ${o.texto}`}
        {ui.cuerpo && `Selecciona tu cuerpo: ${ui.cuerpo}`}
      </p>

      {/* lo mismo que se toca con la manita, para quien usa teclado o lector */}
      <div className="j-tocables">
        {ui.tocables.map((n, i) => (
          <button key={n} data-opcion onFocus={() => g?.enfocar(i)} onBlur={() => g?.enfocar(-1)} onClick={() => {
            caja.current?.focus({ preventScroll: true })
            g?.tocarPorNombre(i)
          }}>
            Tocar {n}
          </button>
        ))}
      </div>

      {/* las opciones se ven pintadas en la imagen; los botones van encima, invisibles */}
      {ui.zonas.map((z, i) => (
        <button
          key={`${z.etiqueta}-${i}`}
          className="j-zona"
          data-opcion
          autoFocus={i === 0 && !z.queda}
          style={{ left: `${z.x * 100}%`, top: `${z.y * 100}%`, width: `${z.w * 100}%`, height: `${z.h * 100}%` }}
          onPointerEnter={() => g?.marcar(i)}
          onFocus={() => g?.marcar(i)}
          onClick={() => (z.queda ? g?.responder(z.valor) : responder(z.valor))}
        >
          {z.etiqueta}
        </button>
      ))}
      <div className="j-cinta" aria-hidden="true" />
      <div className="j-mano" ref={mano} aria-hidden="true" />
    </div>
  )
}
