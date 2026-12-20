"use client"

import { useEffect, useRef, useState } from "react"
import { AVISOS, ICONOS, VENTANAS, type AppId } from "@/lib/unko-data"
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

export function Palm({ ventanas, falla, alternarMudo, apagar }: {
  ventanas: Abierta[]
  falla: Falla
  alternarMudo: () => void
  apagar: () => void
}) {
  const { abrir, cerrar, avisar, mudo } = useSistema()
  const [menu, setMenu] = useState(false)

  const formas = ventanas.filter((v) => v.app !== "aviso" && v.app !== "reproductor")
  const forma = formas.reduce<Abierta | null>((a, v) => (!a || v.z > a.z ? v : a), null)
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
        <div className="palm-repro">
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
