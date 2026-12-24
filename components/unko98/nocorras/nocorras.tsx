"use client"

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { DISPERSA, crearCorrida, gesto, guardarMemoria, leerMemoria, leerReto, type Corrida, type Evento, type Gesto } from "@/lib/nocorras"
import { CARRERA } from "@/lib/unko-data"
import { cargarCaras } from "../juego/modelos"
import { crearMotor, type Motor } from "../juego/motor"
import { useSistema } from "../sistema"
import { crearPasillo, type Pasillo } from "./escena"
import { gestos } from "./gestos"
import { crearSonidos, type Sonidos } from "./sonido"
import "../juego/juego.css"
import "./nocorras.css"

const TECLAS: Record<string, Gesto> = {
  ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "salta", ArrowDown: "baja", a: "izq", d: "der", w: "salta", s: "baja", " ": "salta",
}
const { cuerpos } = CARRERA
const lunas = (n: number) => `${n} ${n === 1 ? "luna" : "lunas"}`

/** La parte iluminada de la luna: de nueva (0) a llena (1), en un círculo de radio 18 con centro en 20,20. */
function faseLunar(f: number) {
  const rx = Math.abs(1 - 2 * f) * 18
  return `M20 2A18 18 0 0 1 20 38A${rx.toFixed(2)} 18 0 0 ${f < 0.5 ? 0 : 1} 20 2Z`
}

type Fase = "cargando" | "menu" | "corriendo" | "pausa" | "alcanzada" | "fin" | "error"
type Resultado = { metros: number; juntadas: number; frase: string; nuevo: boolean; total: number; abiertos: string[] }
type Aviso = { id: number; texto: string; tono: "" | "zona" | "mama" | "luna" }

export default function NoCorras() {
  const { mudo } = useSistema()
  const caja = useRef<HTMLDivElement>(null)
  const hud = useRef<HTMLDivElement>(null)
  const metros = useRef<HTMLElement>(null)
  const cuenta = useRef<HTMLSpanElement>(null)
  const luz = useRef<SVGPathElement>(null)
  const partes = useRef<{ g: Motor; p: Pasillo; s: Sonidos } | null>(null)
  const corrida = useRef<Corrida | null>(null)
  const memoria = useRef({ record: 0, lunas: 0, cuerpo: 0, visto: false })
  const reto = useRef(0)
  const desde = useRef(0) // cuándo salió la pantalla actual
  const avisos = useRef(0)
  const [fase, setFase] = useState<Fase>("cargando")
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [espera, setEspera] = useState<Corrida["espera"]>(null)
  const [cuerpo, setCuerpo] = useState(0) // el que se está viendo; puede seguir cerrado
  const [copiado, setCopiado] = useState(false)
  const [desliza, setDesliza] = useState(false) // sin teclas ni cruceta (una tablet), solo queda el dedo

  const decir = (texto: string, tono: Aviso["tono"] = "") => setAviso({ id: ++avisos.current, texto, tono })
  const pasarA = (f: Fase) => {
    desde.current = performance.now()
    setFase(f)
  }

  useEffect(() => {
    let vivo = true
    setDesliza(matchMedia("(pointer: coarse)").matches && !caja.current?.closest(".palm"))
    const m = (memoria.current = leerMemoria())
    if (!cuerpos[m.cuerpo] || cuerpos[m.cuerpo].lunas > m.lunas) m.cuerpo = 0
    reto.current = leerReto(location.search)
    setCuerpo(m.cuerpo)

    let antes = { m: -1, l: -1, f: -1, e: null as Corrida["espera"] }
    const cuadro = (c: Corrida) => {
      const n = Math.floor(c.dist)
      // se cambia la letra que ya está, no se pone otra: cada nodo nuevo hace que se revisen todos los :has() de la Palm
      if (n !== antes.m && metros.current) metros.current.firstChild!.nodeValue = String((antes.m = n))
      if (c.lunas !== antes.l && cuenta.current) cuenta.current.firstChild!.nodeValue = String((antes.l = c.lunas))
      const f = Math.round((c.dispersa > 0 ? c.dispersa / DISPERSA : c.carga / c.meta) * 100) / 100
      if (f !== antes.f) luz.current?.setAttribute("d", faseLunar((antes.f = f)))
      const h = hud.current
      if (h) {
        h.classList.toggle("nc-dispersa", c.dispersa > 0)
        h.classList.toggle("nc-cerca", c.cerca > 0)
      }
      if (c.espera !== antes.e) setEspera((antes.e = c.espera))
    }
    const evento = (e: Evento, c: Corrida) => {
      partes.current?.s.evento(e, c)
      if (e.que === "pelo") decir(e.veces > 1 ? `por un pelo ×${e.veces}` : "por un pelo")
      if (e.que === "tropiezo") decir("¿unko?", "mama")
      if (e.que === "aparato") decir(e.cual === "tele" ? "se fue la señal" : "se mascó la cinta")
      if (e.que === "llena") decir(c.meta > 45 ? "luna llena" : "no estoy rota, solo dispersa", "luna")
      if (e.que === "conejo") decir("el conejo viene contigo")
      if (e.que === "salvada") decir("ya no hay conejo")
      if (e.que === "atrapada") pasarA("alcanzada")
    }

    cargarCaras()
      .then((caras) => {
        if (!vivo || !caja.current) return
        // la manita del otro juego aquí no hace falta: se le da una que nadie ve
        const g = crearMotor(caja.current, document.createElement("div"), caras.tex[1], () => {}, 60)
        const s = crearSonidos(g.audio, CARRERA.cancion)
        const p = crearPasillo(g, caras, m.cuerpo, {
          cuadro, evento,
          zona: (nombre) => decir(nombre, "zona"),
          marca: (cual) => {
            s.marca()
            decir(cual === "record" ? "nuevo récord" : "le ganaste a su reto", "luna")
          },
          paso: s.paso,
          tick: s.tick,
          fin: terminar,
        })
        partes.current = { g, p, s }
        p.menu()
        s.menu()
        pasarA("menu")
      })
      .catch((e) => {
        console.error(e)
        if (vivo) setFase("error") // sin WebGL o sin texturas
      })
    return () => {
      vivo = false
      partes.current?.s.cerrar()
      partes.current?.g.cerrar()
      partes.current = null
    }
  }, [])

  useEffect(() => {
    partes.current?.g.audio.mudo(mudo)
  }, [mudo, fase])

  function terminar(c: Corrida) {
    const m = memoria.current
    const n = Math.floor(c.dist)
    const falta = m.record - n
    const nuevo = n > m.record
    const total = m.lunas + c.lunas
    const abiertos = cuerpos.filter((q) => q.lunas > m.lunas && q.lunas <= total).map((q) => q.nombre)
    const frase = n < 40 ? "ni siquiera corriste." : falta > 0 && falta <= 40 ? `te faltaron ${falta} m para tu récord.` : CARRERA.frases[Math.floor(Math.random() * CARRERA.frases.length)]
    Object.assign(m, { record: Math.max(m.record, n), lunas: total, visto: true })
    guardarMemoria(m)
    setCopiado(false)
    setResultado({ metros: n, juntadas: c.lunas, frase, nuevo, total, abiertos })
    pasarA("fin")
  }

  function correr() {
    const t = partes.current
    // que el último manotazo de la corrida anterior no arranque otra sin querer
    if (!t || (fase === "fin" && performance.now() - desde.current < 350)) return
    const m = memoria.current
    if (cuerpo !== m.cuerpo) verCuerpo(m.cuerpo) // el que veía sigue cerrado
    caja.current?.focus({ preventScroll: true })
    t.g.audio.pausa(false)
    const c = (corrida.current = crearCorrida(undefined, !m.visto))
    t.p.empezar(c, m.record, reto.current, fase === "menu")
    t.s.correr()
    setAviso(null)
    if (reto.current && fase === "menu") decir(`te retaron: ${reto.current} m`, "luna")
    pasarA("corriendo")
  }

  function pausar(si: boolean) {
    const t = partes.current
    if (!t) return
    t.p.pausar(si)
    t.s.pausa(si)
    if (!si) { t.g.audio.pausa(false); caja.current?.focus({ preventScroll: true }) }
    pasarA(si ? "pausa" : "corriendo")
  }
  const faseRef = useRef(fase)
  faseRef.current = fase
  useEffect(() => {
    const alOcultar = () => document.hidden && faseRef.current === "corriendo" && pausar(true)
    document.addEventListener("visibilitychange", alOcultar)
    return () => document.removeEventListener("visibilitychange", alOcultar)
  }, [])

  function alMenu() {
    partes.current?.p.menu()
    partes.current?.s.menu()
    setAviso(null)
    setEspera(null)
    pasarA("menu")
  }

  function verCuerpo(n: number) {
    const m = memoria.current
    const abierto = cuerpos[n].lunas <= m.lunas
    if (abierto && m.cuerpo !== n) {
      m.cuerpo = n
      guardarMemoria(m)
    }
    setCuerpo(n)
    partes.current?.p.cambiarCuerpo(n, !abierto)
    partes.current?.g.audio.paso()
  }

  function mando(q: Gesto) {
    if (fase === "corriendo") return corrida.current && gesto(corrida.current, q)
    if (fase === "pausa") return q === "salta" && pausar(false)
    if (fase !== "menu" && fase !== "fin") return
    if (q === "salta") correr()
    if (q === "izq" || q === "der") verCuerpo((cuerpo + (q === "izq" ? -1 : 1) + cuerpos.length) % cuerpos.length)
  }
  // los manejadores del dedo guardan a medias el deslizón: se crean una vez y llaman siempre al mando de ahora
  const mandoRef = useRef(mando)
  mandoRef.current = mando
  const dedo = useMemo(() => gestos((q) => mandoRef.current(q)), [])

  function tecla(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const enBoton = (e.target as Element).closest("button")
    if (e.key === "Escape" || e.key.toLowerCase() === "p") {
      if (fase === "corriendo") pausar(true)
      else if (fase === "pausa") e.key === "Escape" ? alMenu() : pausar(false)
      return
    }
    const q = TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key]
    if (!q && !(e.key === "Enter" && !enBoton)) return
    if (e.key === " " && enBoton) return // espacio en un botón es oprimirlo
    e.preventDefault()
    if (e.repeat) return
    if (q === "baja" && fase !== "corriendo") { // en los menús, abajo recorre las opciones
      const botones = [...(caja.current?.querySelectorAll<HTMLButtonElement>("[data-opcion]") ?? [])]
      return botones[(botones.indexOf(document.activeElement as HTMLButtonElement) + 1) % botones.length]?.focus()
    }
    mando(q ?? "salta")
  }

  async function retar() {
    const m = memoria.current.record
    const texto = CARRERA.compartir(m)
    const url = `${location.origin}${location.pathname}?reto=${m}`
    if (matchMedia("(pointer: coarse)").matches && navigator.share) return void navigator.share({ text: texto, url }).catch(() => {}) // canceló
    try {
      await navigator.clipboard.writeText(`${texto} ${url}`)
      setCopiado(true)
    } catch {
      prompt("Copia tu reto:", `${texto} ${url}`)
    }
  }

  const m = memoria.current
  const cerrado = cuerpos[cuerpo].lunas > m.lunas
  const sig = cuerpos.find((q) => q.lunas > m.lunas)
  const antesDe = sig ? cuerpos[cuerpos.indexOf(sig) - 1].lunas : 0
  const selector = (
    <div className="nc-cuerpo">
      <button aria-label="Cuerpo anterior" onClick={() => mando("izq")}>◄</button>
      <span className={cerrado ? "nc-cerrado" : ""}>{cerrado ? `▒▒▒▒▒ ${lunas(cuerpos[cuerpo].lunas)}` : cuerpos[cuerpo].nombre}</span>
      <button aria-label="Cuerpo siguiente" onClick={() => mando("der")}>►</button>
    </div>
  )
  const jugando = fase === "corriendo" || fase === "pausa" || fase === "alcanzada"

  return (
    <div
      className={`juego nocorras ${fase === "corriendo" ? "jugando" : ""}`}
      ref={caja}
      tabIndex={-1}
      role="application"
      aria-label="no corras: izquierda y derecha cambian de carril, arriba salta, abajo se agacha"
      onKeyDown={tecla}
      onBlur={(e) => fase === "corriendo" && !e.currentTarget.contains(e.relatedTarget) && pausar(true)}
      {...dedo}
    >
      {jugando && (
        <div className="nc-hud" ref={hud} aria-hidden="true">
          <p className="nc-metros"><b ref={metros}>0</b> m</p>
          <p className="nc-lunas">
            <span ref={cuenta}>0</span>
            <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" /><path ref={luz} d={faseLunar(0)} /></svg>
          </p>
        </div>
      )}
      {jugando && aviso && <p key={aviso.id} className={`nc-aviso ${aviso.tono && `nc-${aviso.tono}`}`} aria-hidden="true">{aviso.texto}</p>}
      {fase === "corriendo" && <button className="nc-pausa" aria-label="Pausa" tabIndex={-1} onClick={() => pausar(true)}>▌▌</button>}

      {fase === "corriendo" && espera && (
        <div className="nc-leccion" role="status" data-pide={espera}>
          <b>{{ esquiva: "◄ ►", salta: "▲", agacha: "▼" }[espera]}</b>
          {{ esquiva: desliza ? "desliza a un lado" : "muévete a un lado", salta: desliza ? "desliza hacia arriba" : "salta", agacha: desliza ? "desliza hacia abajo" : "agáchate" }[espera]}
        </div>
      )}

      {fase === "cargando" && <p className="nc-centro" role="status">Leyendo CASA.DAT…</p>}
      {fase === "error" && <p className="nc-centro" role="alert">Este equipo no puede ver el pasillo.<br />Se necesita una tarjeta de video con WebGL.</p>}

      {fase === "menu" && (
        <div className="j-menu nc-panel">
          <h2>no corras</h2>
          {m.record > 0 && <p>récord: {m.record} m</p>}
          {reto.current > 0 && <p className="nc-reto">te retaron: {reto.current} m</p>}
          <div className="j-opciones">
            <button data-opcion autoFocus onClick={correr}>correr</button>
          </div>
          {selector}
          <p className="nc-ayuda">{desliza ? "desliza: ◄ ► esquiva · ▲ salta · ▼ agáchate" : "◄ ► esquiva   ▲ salta   ▼ agáchate"}</p>
        </div>
      )}

      {fase === "pausa" && (
        <div className="j-menu nc-panel nc-velo">
          <h2>pausa</h2>
          <div className="j-opciones">
            <button data-opcion autoFocus onClick={() => pausar(false)}>seguir</button>
            <button data-opcion onClick={alMenu}>salir</button>
          </div>
        </div>
      )}

      {fase === "fin" && resultado && (
        <div className="j-menu nc-panel nc-fin">
          <p className="nc-frase">{resultado.frase}</p>
          <p className="nc-total" role="status">{resultado.metros} m</p>
          <p className={resultado.nuevo ? "nc-nuevo" : ""}>{resultado.nuevo ? "nuevo récord" : `récord: ${m.record} m`} · {lunas(resultado.juntadas)}</p>
          {resultado.abiertos.length > 0 && <p className="nc-nuevo">cuerpo nuevo: {resultado.abiertos.join(", ")}</p>}
          {sig && (
            <div className="nc-sig">
              <progress max={sig.lunas - antesDe} value={m.lunas - antesDe} aria-label={`Para abrir ${sig.nombre}`} />
              <span>{sig.nombre}: faltan {lunas(sig.lunas - m.lunas)}</span>
            </div>
          )}
          <div className="j-opciones">
            <button data-opcion autoFocus onClick={correr}>otra vez</button>
            <button data-opcion onClick={() => void retar()}>{copiado ? "reto copiado" : "retar a alguien"}</button>
          </div>
          {selector}
        </div>
      )}
      <div className="j-cinta" aria-hidden="true" />
    </div>
  )
}
