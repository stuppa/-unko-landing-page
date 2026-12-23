"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  APAGADO, AVISOS, FONDO_QUIETO, GLOBO, ICONOS, LANZAMIENTO, SUSURROS, VENTANAS, VIDEO_FONDO, type AppId, type Aviso,
} from "@/lib/unko-data"
import { leerReto } from "@/lib/nocorras"
import { despertar, sonar, sonido } from "@/lib/sonido"
import { Palm } from "./palm"
import { PROGRAMAS } from "./programas"
import { SistemaContext, type Datos, type Sistema } from "./sistema"
import { Ventana } from "./ventana"

type Abierta = {
  clave: string
  app: AppId
  datos: Datos
  x: number
  y: number
  w: number
  h?: number
  z: number
  min: boolean
  max: boolean
  foco: boolean
}

const BARRA = 30
// celular parado o acostado: en horizontal mide más de 700 de ancho pero no le caben las ventanas
const MOVIL = "(max-width: 700px), (pointer: coarse) and (max-height: 500px)"
const esMovil = () => matchMedia(MOVIL).matches

// React no escribe el atributo muted en el HTML y sin él iOS no arranca el video
function arrancarFondo(v: HTMLVideoElement | null) {
  if (!v) return
  v.muted = true
  v.play().catch(() => {}) // si falla queda el degradado de respaldo
}

const azar = (n: number) => Math.floor(Math.random() * n)

/** Las ventanas de la pantalla inicial, acomodadas según el tamaño del navegador. En celular solo la bienvenida. */
function inicio(movil: boolean): Abierta[] {
  const W = innerWidth
  const H = innerHeight - BARRA
  const iconos = document.querySelector(".iconos")
  const base = iconos ? iconos.lastElementChild!.getBoundingClientRect().right + 14 : 210
  const yRepro = Math.max(60, Math.min(530, H - 424)) // deja sitio abajo para desplegar las canciones
  const alto = Math.min(578, yRepro + 48) // unko.png solo tapa la barra del reproductor, como en la referencia
  const ancho = Math.round(((alto - 60) * 736) / 983) + 12
  const x0 = Math.max(0, Math.min(base, W - ancho - 20))
  const poner = (app: AppId, x: number, y: number, z: number, medida = {}): Abierta => ({
    clave: app, app, datos: {}, w: VENTANAS[app].w, h: VENTANAS[app].h,
    x: Math.round(Math.max(0, Math.min(x, W - VENTANAS[app].w - 8))),
    y: Math.round(Math.max(0, y)),
    z, min: false, max: false, foco: false, ...medida,
  })
  const bienvenida = poner("bienvenida", W - VENTANAS.bienvenida.w - 24, 24, 5, { h: Math.min(VENTANAS.bienvenida.h!, H - 48) })
  if (movil) return [bienvenida]
  return [
    poner("reproductor", x0, yRepro, 1),
    poner("luna", x0 + ancho - 14, 112, 2),
    poner("imagen", x0, 12, 3, { w: ancho, h: alto }),
    ...(LANZAMIENTO.visible ? [poner("lanzamiento", x0 + ancho + 200, 136, 4)] : []),
    bienvenida,
  ]
}

function Reloj() {
  const [ahora, setAhora] = useState<number | null>(null)
  useEffect(() => {
    setAhora(Date.now())
    const id = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="reloj">
      {ahora === null ? "--:--" : new Date(ahora).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit", hour12: true })}
    </span>
  )
}

type Falla = { app: AppId; susurro: string }

/** Cada tanto UNKO se asoma: un ícono cambia de nombre un instante. */
function useFallas() {
  const [falla, setFalla] = useState<Falla | null>(null)
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let id: ReturnType<typeof setTimeout>
    const esperar = () => {
      id = setTimeout(() => {
        setFalla({
          app: ICONOS[azar(ICONOS.length)].app,
          susurro: SUSURROS[azar(SUSURROS.length)],
        })
        id = setTimeout(() => {
          setFalla(null)
          esperar()
        }, 900)
      }, 7000 + azar(9000))
    }
    esperar()
    return () => clearTimeout(id)
  }, [])
  return falla
}

export function Escritorio() {
  const [ventanas, setVentanas] = useState<Abierta[]>([])
  const [elegido, setElegido] = useState<AppId | null>(null)
  const [menu, setMenu] = useState(false)
  const [globo, setGlobo] = useState(false)
  const [apagado, setApagado] = useState(false)
  const [mudo, setMudo] = useState(false)
  const z = useRef(10)
  const avisos = useRef(0)
  const menuRef = useRef<HTMLDivElement>(null)
  const falla = useFallas()
  // en pantallas angostas UNKO 98 se vuelve una Palm (palm.tsx)
  const [movil, setMovil] = useState(false)
  useEffect(() => {
    const mq = matchMedia(MOVIL)
    const ver = () => setMovil(mq.matches)
    ver()
    mq.addEventListener("change", ver)
    return () => mq.removeEventListener("change", ver)
  }, [])
  const alternarMudo = () => {
    sonido.mudo = !mudo
    setMudo(!mudo)
  }

  const abrir: Sistema["abrir"] = useCallback((app, datos = {}, lugar) => {
    if (app === "lanzamiento" && !LANZAMIENTO.visible) return
    sonar(app === "aviso" && datos.aviso?.icono !== "info" ? "error" : "abrir")
    const clave = datos.clave ?? app
    const def = VENTANAS[app]
    const W = innerWidth
    const H = innerHeight - BARRA
    const w = Math.min(def.w, W - 16)
    const h = def.h && Math.min(def.h, H - 16)
    const orden = ++z.current
    setMenu(false)
    setVentanas((vs) => {
      if (vs.some((v) => v.clave === clave))
        return vs.map((v) => (v.clave === clave ? { ...v, ...lugar, min: false, z: orden } : v))
      const paso = (vs.length % 6) * 22
      const x = Math.max(0, Math.min(Math.round((W - w) / 2) - 30 + paso, W - w))
      const y = Math.max(0, Math.min(Math.round((H - (h ?? 200)) / 2) - 50 + paso, H - (h ?? 200)))
      return [...vs, { clave, app, datos, x, y, w, h, z: orden, min: false, max: false, foco: true, ...lugar }]
    })
  }, [])

  const cerrar = useCallback((clave: string) => {
    sonar("cerrar")
    setVentanas((vs) => vs.filter((v) => v.clave !== clave))
    document.getElementById(`icono-${clave}`)?.focus({ preventScroll: true })
  }, [])

  const avisar = useCallback(
    (aviso: Aviso) => abrir("aviso", { aviso, titulo: aviso.titulo, clave: `aviso-${++avisos.current}` }),
    [abrir],
  )

  const jugando = ventanas.some((v) => v.app === "juego" || v.app === "nocorras")
  const sistema = useMemo(() => ({ abrir, cerrar, avisar, mudo, jugando }), [abrir, cerrar, avisar, mudo, jugando])

  const cambiar = (clave: string, cambio: Partial<Abierta>) =>
    setVentanas((vs) => vs.map((v) => (v.clave === clave ? { ...v, ...cambio } : v)))

  const activa = ventanas.reduce<Abierta | null>((a, v) => (!v.min && (!a || v.z > a.z) ? v : a), null)
  const alFrente = (clave: string) => {
    if (activa?.clave !== clave) cambiar(clave, { z: ++z.current })
  }

  useEffect(() => {
    setVentanas(inicio(esMovil()))
    if (leerReto(location.search)) abrir("nocorras") // llegó con un reto de alguien más
    const a = setTimeout(() => setGlobo(true), 1500)
    const b = setTimeout(() => document.querySelector(".juego") || avisar(AVISOS.filtracion), 40000) // no interrumpe una partida
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [abrir, avisar])

  // El menú Inicio se cierra con Escape o al tocar fuera.
  useEffect(() => {
    if (!menu) return
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setMenu(false)
      document.getElementById("inicio")?.focus()
    }
    const toque = (e: PointerEvent) => {
      const t = e.target as Element
      if (!menuRef.current?.contains(t) && !t.closest("#inicio")) setMenu(false)
    }
    addEventListener("keydown", tecla)
    addEventListener("pointerdown", toque)
    return () => {
      removeEventListener("keydown", tecla)
      removeEventListener("pointerdown", toque)
    }
  }, [menu])

  return (
    <SistemaContext.Provider value={sistema}>
      <main
        className="u98"
        onPointerDownCapture={() => {
          despertar()
          sonar("clic")
        }}
        onKeyDownCapture={despertar}
      >
        <h1 className="oculto">UNKO.WORLD</h1>
        <video
          className="fondo"
          src={VIDEO_FONDO}
          poster={FONDO_QUIETO}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          ref={arrancarFondo}
        />

        {movil ? (
          <Palm ventanas={ventanas} falla={falla} alternarMudo={alternarMudo} apagar={() => setApagado(true)} />
        ) : (
          <>
            <div className="iconos" onPointerDown={(e) => e.target === e.currentTarget && setElegido(null)}>
              {ICONOS.map(({ app, etiqueta, nuevo }) => (
                <button
                  key={app}
                  id={`icono-${app}`}
                  className={`plano icono ${elegido === app ? "elegido" : ""}`}
                  aria-label={`Abrir ${etiqueta}`}
                  onFocus={() => setElegido(app)}
                  // detail 0 = teclado. En celular basta un toque.
                  onClick={(e) => (e.detail === 0 || esMovil() ? abrir(app) : setElegido(app))}
                  onDoubleClick={() => !esMovil() && abrir(app)}
                >
                  <img src={`/icons/98/${VENTANAS[app].icono}.png`} alt="" width={48} height={48} draggable={false} />
                  <span>{falla?.app === app ? falla.susurro : etiqueta}</span>
                  {nuevo && <em>NUEVO</em>}
                </button>
              ))}
            </div>

            <div id="rastros" aria-hidden="true" />

            {ventanas.map((v) => (
              <Ventana
                key={v.clave}
                titulo={v.datos.titulo ?? VENTANAS[v.app].titulo}
                icono={VENTANAS[v.app].icono}
                x={v.x}
                y={v.y}
                w={v.w}
                h={v.h}
                z={v.z}
                activa={activa?.clave === v.clave}
                minimizada={v.min}
                maximizada={v.max}
                alerta={v.app === "aviso"}
                tomarFoco={v.foco}
                onFrente={() => alFrente(v.clave)}
                onMover={(x, y) => cambiar(v.clave, { x, y })}
                onMinimizar={() => cambiar(v.clave, { min: true })}
                onMaximizar={() => cambiar(v.clave, { max: !v.max })}
                onCerrar={() => cerrar(v.clave)}
              >
                {PROGRAMAS[v.app]({ datos: v.datos, clave: v.clave })}
              </Ventana>
            ))}

            {/* taparía las opciones del juego; y si ya entró a unko.world, no hay a qué invitarlo */}
            {globo && !jugando && !ventanas.some((v) => v.app === "mundo") && (
              <div className="globo" role="status">
                <button
                  className="plano globo-texto"
                  onClick={() => {
                    setGlobo(false)
                    abrir("mundo")
                  }}
                >
                  <b>{GLOBO.titulo}</b>
                  {GLOBO.texto}
                </button>
                <button className="globo-cerrar" aria-label="Cerrar aviso" onClick={() => setGlobo(false)}>×</button>
              </div>
            )}

            {menu && (
              <div className="window menu-inicio" ref={menuRef} id="menu-inicio">
                <div className="franja" aria-hidden="true"><b>UNKO</b>98</div>
                <nav aria-label="Menú Inicio">
                  {ICONOS.map(({ app, etiqueta }) => (
                    <button key={app} className="plano" onClick={() => abrir(app)}>
                      <img src={`/icons/98/${VENTANAS[app].icono}.png`} alt="" width={24} height={24} />
                      {etiqueta}
                    </button>
                  ))}
                  <hr />
                  <button
                    className="plano"
                    onClick={() => {
                      setMenu(false)
                      setApagado(true)
                    }}
                  >
                    <img src="/icons/98/inicio.png" alt="" width={24} height={24} />
                    Apagar el equipo…
                  </button>
                </nav>
              </div>
            )}

            <footer className="barra">
              <button
                id="inicio"
                className={menu ? "presionado" : ""}
                aria-expanded={menu}
                aria-controls="menu-inicio"
                onClick={() => setMenu(!menu)}
              >
                <img src="/icons/98/inicio.png" alt="" width={20} height={20} />
                Inicio
              </button>
              <div className="tareas">
                {ventanas.map((v) => {
                  const esActiva = activa?.clave === v.clave
                  const titulo = v.datos.titulo ?? VENTANAS[v.app].titulo
                  return (
                    <button
                      key={v.clave}
                      className={esActiva ? "presionado" : ""}
                      aria-pressed={esActiva}
                      aria-label={titulo}
                      title={titulo}
                      onClick={() => cambiar(v.clave, esActiva ? { min: true } : { min: false, z: ++z.current })}
                    >
                      <img src={`/icons/98/${VENTANAS[v.app].icono}.png`} alt="" width={16} height={16} />
                      <span>{titulo}</span>
                    </button>
                  )
                })}
              </div>
              <div className="bandeja">
                <button
                  className="plano"
                  aria-label={mudo ? "Activar sonido" : "Silenciar"}
                  onClick={alternarMudo}
                >
                  <img src={`/icons/98/${mudo ? "mudo" : "bocina"}.png`} alt="" width={16} height={16} />
                </button>
                <Reloj />
              </div>
            </footer>
          </>
        )}

        {apagado && (
          <button className="plano apagado" autoFocus onClick={() => setApagado(false)}>
            {/* los ojos de unko, sacados de su cara del juego (caras.png) */}
            <img src="/apagado-ojos.png" alt="" width={80} height={20} />
            {APAGADO}
          </button>
        )}

        <div className="grano" aria-hidden="true" />
        <div className="vhs" aria-hidden="true" />
      </main>
    </SistemaContext.Provider>
  )
}
