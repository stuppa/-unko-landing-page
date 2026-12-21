"use client"

import { useEffect, useRef, useState } from "react"
import { AVISOS, ICONOS, PORTAL, VENTANAS, type AppId } from "@/lib/unko-data"
import { PROGRAMAS } from "./programas"
import { Reproductor } from "./reproductor"
import { useSistema, type Datos } from "./sistema"
import "./palm.css"

// En celular UNKO 98 se vuelve una Palm: una app a la vez, y el reproductor siempre a la mano
// donde iba el área de Graffiti.

export type Abierta = { clave: string; app: AppId; datos: Datos; z: number }
type Falla = { app: AppId; susurro: string } | null

const icono = (app: AppId) => `/icons/98/${VENTANAS[app].icono}.png`
// el reproductor ya vive abajo: no se abre como app
const LANZADOR = ICONOS.filter((i) => i.app !== "reproductor")

function Hora() {
  const [texto, setTexto] = useState("--:--")
  useEffect(() => {
    const poner = () => setTexto(new Date().toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit", hour12: true }))
    poner()
    const id = setInterval(poner, 15000)
    return () => clearInterval(id)
  }, [])
  return <span className="palm-hora">{texto}</span>
}

/** Una app a pantalla completa, como los formularios de Palm OS. Toma el foco solo al abrirse. */
function Forma({ v, titulo, onListo }: { v: Abierta; titulo: string; onListo: () => void }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <section className="palm-forma" role="dialog" aria-label={titulo} tabIndex={-1} ref={ref}>
      <h2 className="palm-tab">{titulo}</h2>
      <div className="contenido">{PROGRAMAS[v.app]({ datos: v.datos, clave: v.clave })}</div>
      <div className="palm-pie">
        <button className="palm-boton" onClick={onListo}>Listo</button>
      </div>
    </section>
  )
}

// El cuarto de unko se juega con mouse: apuntar con la manita y hacer clic.
// En la Palm la palanca mueve esa misma manita y "Tocar" hace el clic donde está.
const juegoPalm = () => document.querySelector<HTMLElement>(".palm .juego")
const cursor = { x: NaN, y: NaN, sobre: null as Element | null }

/** Mueve la manita dx, dy píxeles mandándole al juego los mismos eventos que un mouse. */
function apuntar(dx: number, dy: number) {
  const j = juegoPalm()
  if (!j) return null
  const r = j.getBoundingClientRect()
  if (Number.isNaN(cursor.x)) { cursor.x = r.width / 2; cursor.y = r.height / 2 }
  cursor.x = Math.min(r.width - 2, Math.max(2, cursor.x + dx))
  cursor.y = Math.min(r.height - 2, Math.max(2, cursor.y + dy))
  const clientX = r.left + cursor.x
  const clientY = r.top + cursor.y
  const bajo = document.elementFromPoint(clientX, clientY)
  const destino = bajo && j.contains(bajo) ? bajo : j
  const ev = (type: string, relatedTarget: Element | null = null) =>
    new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, pointerType: "mouse", isPrimary: true, relatedTarget })
  if (destino !== cursor.sobre) { // para el hover de las opciones pintadas
    cursor.sobre?.dispatchEvent(ev("pointerout", destino))
    destino.dispatchEvent(ev("pointerover", cursor.sobre))
    cursor.sobre = destino
    // el :hover no se entera de eventos simulados: la opción bajo la manita toma el foco y se ilumina
    ;(destino.closest("button") ?? j).focus({ preventScroll: true })
  }
  destino.dispatchEvent(ev("pointermove"))
  return { destino, ev }
}

function clic() {
  const a = apuntar(0, 0)
  if (!a) return
  a.destino.dispatchEvent(a.ev("pointerdown")) // en la escena: avanza el diálogo o toca lo que está debajo
  a.destino.dispatchEvent(a.ev("pointerup"))
  a.destino.closest("button")?.click() // en una opción o en el menú
}

/** Trackpad en el área de Graffiti: arrastrar mueve la manita (relativo, como un trackpad), un toque es clic. */
function Trackpad() {
  const dedo = useRef<{ x: number; y: number; t: number; recorrido: number } | null>(null)
  return (
    <div className="palm-trackpad" aria-label="Trackpad: arrastra para mover la manita, toca para hacer clic"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        dedo.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, recorrido: 0 }
      }}
      onPointerMove={(e) => {
        const d = dedo.current
        if (!d) return
        const dx = e.clientX - d.x
        const dy = e.clientY - d.y
        // aceleración como la de un trackpad: lento es preciso, rápido cruza la pantalla
        const k = 1.3 + Math.min(2.2, Math.hypot(dx, dy) / 6) // ponytail: curva a ojo, ajustar aquí
        apuntar(dx * k, dy * k)
        Object.assign(d, { x: e.clientX, y: e.clientY, recorrido: d.recorrido + Math.hypot(dx, dy) })
      }}
      onPointerUp={(e) => {
        const d = dedo.current
        dedo.current = null
        if (d && d.recorrido < 8 && e.timeStamp - d.t < 300) clic() // toque corto sin arrastrar
      }}
      onPointerCancel={() => (dedo.current = null)}
    />
  )
}

/** Donde iba el reproductor, mientras se juega: el trackpad y sus dos botones físicos. */
function Control() {
  // al cerrar el juego la manita vuelve al centro para la próxima
  useEffect(() => () => { cursor.x = cursor.y = NaN; cursor.sobre = null }, [])
  const sinFoco = (e: React.MouseEvent) => e.preventDefault() // que el foco se quede en el juego
  return (
    <div className="palm-control">
      <Trackpad />
      <div className="palm-clics">
        <button className="plano" onMouseDown={sinFoco} onClick={clic}>clic</button>
        <button className="plano" onMouseDown={sinFoco} onClick={() => juegoPalm()?.querySelector<HTMLButtonElement>(".j-salir")?.click()}>
          salir
        </button>
      </div>
    </div>
  )
}

export function Palm({ ventanas, falla, alternarMudo, apagar }: {
  ventanas: Abierta[]
  falla: Falla
  alternarMudo: () => void
  apagar: () => void
}) {
  const { abrir, cerrar, avisar, mudo } = useSistema()
  const [menu, setMenu] = useState(false)

  const formas = ventanas.filter((v) => v.app !== "aviso" && v.app !== "reproductor")
  const arriba = formas.reduce<Abierta | null>((a, v) => (!a || v.z > a.z ? v : a), null)
  // la bienvenida no tapa todo: sale como tarjeta encima del lanzador
  const bienvenida = arriba?.app === "bienvenida" ? arriba : null
  const forma = bienvenida ? null : arriba
  const aviso = ventanas.filter((v) => v.app === "aviso").at(-1)
  const titulo = (v: Abierta) => v.datos.titulo ?? VENTANAS[v.app].titulo

  return (
    <div className="palm">
      <header className="palm-barra">
        <Hora />
        <span className="palm-pila" aria-hidden="true"><i /></span>
        <span className="palm-categoria" aria-hidden="true">▾ UNKO</span>
      </header>

      <div className="palm-pantalla">
        {forma ? (
          <Forma key={forma.clave} v={forma} titulo={titulo(forma)} onListo={() => cerrar(forma.clave)} />
        ) : (
          <nav className="palm-lanzador" aria-label="Programas">
            {LANZADOR.map(({ app, etiqueta, nuevo }) => (
              <button key={app} id={`icono-${app}`} className="plano palm-icono" aria-label={`Abrir ${etiqueta}`} onClick={() => abrir(app)}>
                <img src={icono(app)} alt="" width={44} height={44} draggable={false} />
                <span>{falla?.app === app ? falla.susurro : etiqueta}</span>
                {nuevo && <em>NUEVO</em>}
              </button>
            ))}
          </nav>
        )}

        {menu && (
          <div className="palm-menu" role="menu">
            <button role="menuitem" className="plano" onClick={() => { setMenu(false); abrir("about") }}>Acerca de UNKO…</button>
            <button role="menuitem" className="plano" onClick={() => { setMenu(false); apagar() }}>Apagar el equipo…</button>
          </div>
        )}

        {bienvenida && (
          <div className="palm-velo" onClick={(e) => e.target === e.currentTarget && cerrar(bienvenida.clave)}>
            <section className="palm-alerta palm-bienvenida" role="dialog" aria-label={titulo(bienvenida)}>
              <h2 className="palm-tab">{titulo(bienvenida)}</h2>
              <div className="contenido">
                <img src={PORTAL.anuncio} alt="Unko saluda. Entra al portal ahora." />
                <div className="palm-botones">
                  <button className="palm-boton" onClick={() => { cerrar(bienvenida.clave); abrir("mundo") }}>Entrar</button>
                  <button className="palm-boton" onClick={() => cerrar(bienvenida.clave)}>Luego</button>
                </div>
              </div>
            </section>
          </div>
        )}

        {aviso && (
          <div className="palm-velo">
            <section className="palm-alerta" role="alertdialog" aria-label={titulo(aviso)}>
              <h2 className="palm-tab">{titulo(aviso)}</h2>
              <div className="contenido">{PROGRAMAS.aviso({ datos: aviso.datos, clave: aviso.clave })}</div>
            </section>
          </div>
        )}
      </div>

      {/* el área de Graffiti, con los botones impresos a los lados */}
      <div className="palm-graffiti">
        <div className="palm-lado">
          <button className="plano" aria-label="Inicio: cerrar todo" onClick={() => formas.forEach((v) => cerrar(v.clave))}>
            <img src="/icons/98/casa.png" alt="" width={26} height={26} />
          </button>
          <button className="plano" aria-label="Menú" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <img src="/icons/98/inicio.png" alt="" width={26} height={26} />
          </button>
        </div>
        {forma?.app === "juego" && <Control />}
        {/* escondido, no desmontado: la canción se queda donde iba */}
        <div className="palm-repro" hidden={forma?.app === "juego"}>
          <Reproductor />
        </div>
        <div className="palm-lado">
          <button className="plano" aria-label="Buscar" onClick={() => avisar(AVISOS.buscar)}>
            <img src="/icons/98/lupa.png" alt="" width={26} height={26} />
          </button>
          <button className="plano" aria-label={mudo ? "Activar sonido" : "Silenciar"} onClick={alternarMudo}>
            <img src={`/icons/98/${mudo ? "mudo" : "bocina"}.png`} alt="" width={26} height={26} />
          </button>
        </div>
      </div>
    </div>
  )
}
