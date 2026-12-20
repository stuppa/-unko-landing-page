"use client"

import { useEffect, useRef, useState } from "react"
import { AVISOS, PISTAS } from "@/lib/unko-data"
import { useSistema } from "./sistema"

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
const CON_AUDIO = PISTAS.flatMap((p, i) => (p.src ? [i] : []))

// "visual": la pantalla se mueve sin audio, porque el navegador no deja sonar nada al cargar.
type Estado = "visual" | "sonando" | "pausa" | "alto"
const LETRERO: Record<Estado, string> = {
  visual: "> REPRODUCIENDO",
  sonando: "> REPRODUCIENDO",
  pausa: "|| EN PAUSA",
  alto: "[] DETENIDO",
}

export function Reproductor() {
  const { avisar, mudo, jugando } = useSistema()
  const jugandoRef = useRef(jugando)
  jugandoRef.current = jugando
  const audio = useRef<HTMLAudioElement>(null)
  const cargada = useRef(-1)
  const [pista, setPista] = useState(0)
  const [estado, setEstado] = useState<Estado>("visual")
  const [t, setT] = useState(0)
  const [dur, setDur] = useState(PISTAS[0].duracion)
  const [vol, setVol] = useState(0.7) // arranca solo: que no reviente al primer clic

  useEffect(() => {
    if (audio.current) audio.current.volume = vol * PISTAS[pista].volumen
  }, [vol, pista])

  useEffect(() => {
    if (estado !== "visual") return
    const id = setInterval(() => setT((s) => (s + 1) % dur), 1000)
    return () => clearInterval(id)
  }, [estado, dur])

  // El cuarto de unko tiene su propio sonido: al abrirlo, la música se pausa.
  useEffect(() => {
    if (!jugando) return
    audio.current?.pause()
    setEstado((e) => (e === "alto" ? e : "pausa"))
  }, [jugando])

  // La primera pista suena sola al entrar. Casi todos los navegadores la bloquean
  // hasta el primer toque o tecla, así que se reintenta en cada uno hasta que suene.
  useEffect(() => {
    const a = audio.current
    if (!a) return
    const fin = new AbortController()
    const intentar = () => {
      if (cargada.current >= 0 || jugandoRef.current) return fin.abort() // ya la tocaron a mano, o están jugando
      if (!a.getAttribute("src")) a.src = PISTAS[0].src
      a.play().then(() => {
        fin.abort()
        cargada.current = 0
        setT(0)
        if (!jugandoRef.current) return setEstado("sonando")
        a.pause() // el clic que abrió el juego también la despertó
        setEstado("pausa")
      }, () => {})
    }
    intentar()
    for (const ev of ["pointerdown", "pointerup", "keydown"]) addEventListener(ev, intentar, { signal: fin.signal })
    return () => fin.abort()
  }, [])

  function tocar(i: number) {
    const a = audio.current
    if (!a) return
    let n = i
    if (!PISTAS[i].src) {
      avisar(AVISOS.sinPista(PISTAS[i].nombre))
      if (!CON_AUDIO.length) return setEstado("alto")
      n = CON_AUDIO[0]
    }
    if (cargada.current !== n) {
      cargada.current = n
      a.src = PISTAS[n].src
      if (n === pista) a.currentTime = t
      else setT(0)
      setPista(n)
      setDur(PISTAS[n].duracion)
    }
    setEstado("sonando")
    a.play().catch((err: DOMException) => {
      if (err.name === "AbortError") return // se pausó antes de empezar
      cargada.current = -1
      setEstado("alto")
      avisar(AVISOS.audioRoto)
    })
  }

  function saltar(paso: number) {
    const n = CON_AUDIO.length
    if (!n) return tocar(pista)
    const aqui = CON_AUDIO.indexOf(pista)
    const destino = aqui < 0 ? 0 : (aqui + paso + n) % n
    if (audio.current && cargada.current === CON_AUDIO[destino]) audio.current.currentTime = 0
    tocar(CON_AUDIO[destino])
  }

  function detener() {
    audio.current?.pause()
    if (audio.current) audio.current.currentTime = 0
    setT(0)
    setEstado("alto")
  }

  const activo = estado === "visual" || estado === "sonando"
  return (
    <div className="reproductor">
      <audio
        ref={audio}
        preload="none"
        muted={mudo}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setDur(e.currentTarget.duration)}
        onEnded={() => saltar(1)}
      />
      <div className="pantalla">
        <div className="pantalla-fila">
          <span>{LETRERO[estado]}</span>
          <span className="pista">{PISTAS[pista].nombre}</span>
        </div>
        <div className="pantalla-centro">
          <div>
            <div className="tiempo">{reloj(t)}</div>
            <div className="khz">44 kHz · estéreo</div>
          </div>
          <div className={`ecualizador ${activo ? "" : "quieto"}`} aria-hidden="true">
            {Array.from({ length: 20 }, (_, i) => (
              <i key={i} style={{ animationDuration: `${0.7 + ((i * 7) % 5) * 0.17}s`, animationDelay: `-${(i * 13) % 11 / 7}s` }} />
            ))}
          </div>
        </div>
      </div>
      <div className="posicion">
        <input
          type="range"
          aria-label="Posición"
          min={0}
          max={Math.floor(dur)}
          value={Math.floor(t)}
          onChange={(e) => {
            const s = Number(e.target.value)
            if (audio.current && cargada.current === pista) audio.current.currentTime = s
            setT(s)
          }}
        />
        <span>{reloj(dur)}</span>
      </div>
      <div className="transporte">
        <button aria-label="Anterior" onClick={() => saltar(-1)}>|◄◄</button>
        <button aria-label="Reproducir" onClick={() => tocar(pista)}>►</button>
        <button
          aria-label="Pausa"
          onClick={() => {
            audio.current?.pause()
            if (estado !== "alto") setEstado("pausa")
          }}
        >
          ▌▌
        </button>
        <button aria-label="Detener" onClick={detener}>■</button>
        <button aria-label="Siguiente" onClick={() => saltar(1)}>►►|</button>
        <label className="volumen">
          Vol
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={vol}
            onChange={(e) => setVol(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  )
}
