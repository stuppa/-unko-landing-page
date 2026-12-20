"use client"

import { useEffect, useState } from "react"
import { CORRUPTOS, LADO, abrirCelda, cuenta, gano, sembrar } from "@/lib/buscarecuerdos"
import { AVISOS } from "@/lib/unko-data"
import { useSistema } from "./sistema"

const CARITAS = { listo: ":)", jugando: ":)", gano: "B)", perdio: "x(" }
const VACIO: ReadonlySet<number> = new Set()
const tres = (n: number) => (n < 0 ? "-" + String(-n).padStart(2, "0") : String(Math.min(n, 999)).padStart(3, "0"))

export function Buscarecuerdos() {
  const { abrir, avisar } = useSistema()
  const [minas, setMinas] = useState<Set<number> | null>(null)
  const [abiertas, setAbiertas] = useState(new Set(VACIO))
  const [banderas, setBanderas] = useState(new Set(VACIO))
  const [fase, setFase] = useState<keyof typeof CARITAS>("listo")
  const [segundos, setSegundos] = useState(0)
  const [modoBandera, setModoBandera] = useState(false) // pantallas táctiles: no hay clic derecho
  const terminado = fase === "gano" || fase === "perdio"

  useEffect(() => {
    if (fase !== "jugando") return
    const id = setInterval(() => setSegundos((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [fase])

  function reiniciar() {
    setMinas(null)
    setAbiertas(new Set())
    setBanderas(new Set())
    setFase("listo")
    setSegundos(0)
  }

  function marcar(i: number) {
    if (terminado || abiertas.has(i)) return
    const nuevas = new Set(banderas)
    if (!nuevas.delete(i)) nuevas.add(i)
    setBanderas(nuevas)
  }

  function pisar(i: number) {
    if (modoBandera) return marcar(i)
    if (terminado || banderas.has(i) || abiertas.has(i)) return
    const campo = minas ?? sembrar(i)
    setMinas(campo)
    if (campo.has(i)) {
      setFase("perdio")
      avisar(AVISOS.perdiste)
      return
    }
    const nuevas = abrirCelda(campo, abiertas, banderas, i)
    setAbiertas(nuevas)
    if (gano(nuevas)) {
      setFase("gano")
      abrir("reproductor")
      abrir("lanzamiento")
    } else setFase("jugando")
  }

  return (
    <div className="minas">
      <div className="minas-panel">
        <output aria-label="Recuerdos corruptos por marcar">{tres(CORRUPTOS - banderas.size)}</output>
        <button className="carita" aria-label="Reiniciar" onClick={reiniciar}>{CARITAS[fase]}</button>
        <output aria-label="Segundos">{tres(segundos)}</output>
      </div>
      <div className="minas-campo" style={{ gridTemplateColumns: `repeat(${LADO}, 1fr)` }}>
        {Array.from({ length: LADO * LADO }, (_, i) => {
          const abierta = abiertas.has(i)
          const mina = terminado && minas?.has(i)
          const bandera = banderas.has(i)
          const n = abierta && minas ? cuenta(minas, i) : 0
          const que = mina ? "recuerdo corrupto" : abierta ? `${n} cerca` : bandera ? "con bandera" : "cerrada"
          return (
            <button
              key={i}
              className={`plano celda ${abierta || mina ? "abierta" : ""} n${n}`}
              aria-label={`Fila ${Math.floor(i / LADO) + 1}, columna ${(i % LADO) + 1}: ${que}`}
              onClick={() => pisar(i)}
              onContextMenu={(e) => {
                e.preventDefault()
                marcar(i)
              }}
              onKeyDown={(e) => e.key.toLowerCase() === "f" && marcar(i)}
            >
              {mina ? <img src="/icons/98/art.png" alt="" /> : bandera ? <span className="bandera">⚑</span> : n || ""}
            </button>
          )
        })}
      </div>
      <button className="modo-bandera" aria-pressed={modoBandera} onClick={() => setModoBandera(!modoBandera)}>
        {modoBandera ? "Poniendo banderas" : "Poner banderas"}
      </button>
    </div>
  )
}
