"use client"

import { useEffect, useRef, useState } from "react"
import { Reloj } from "@/components/unko98/piezas"
import type { Abierta } from "./admin"
import { PROGRAMAS } from "./programas"
import { APPS, ICONOS, useAdmin } from "./sistema"
import "@/components/unko98/palm.css"

function Forma({ v }: { v: Abierta }) {
  const { cerrar } = useAdmin()
  const ref = useRef<HTMLElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <section className="palm-forma" role="dialog" aria-label={v.titulo} tabIndex={-1} ref={ref}>
      <h2 className="palm-tab">{v.titulo}</h2>
      <div className="contenido">{PROGRAMAS[v.app](v.id)}</div>
      <div className="palm-pie"><button className="palm-boton" onClick={() => cerrar(v.clave)}>Listo</button></div>
    </section>
  )
}

/** /admin en celular: la misma Palm de unko.world, una app a la vez. */
export function PalmAdmin({ ventanas, mudo, alternarMudo, salir }: { ventanas: Abierta[]; mudo: boolean; alternarMudo: () => void; salir: () => void }) {
  const { abrir, cerrar, datos, activos } = useAdmin()
  const [menu, setMenu] = useState(false)
  const forma = [...ventanas].sort((a, b) => b.z - a.z)[0]
  const ultimo = datos?.envios?.find((e) => e.estado === "sent")
  return (
    <div className="palm">
      <header className="palm-barra">
        <Reloj className="palm-hora" />
        <span className="palm-pila" aria-hidden="true"><i /></span>
        <span className="palm-categoria" aria-hidden="true">▾ Webmaster</span>
      </header>
      <div className="palm-pantalla">
        {forma ? (
          <Forma key={forma.clave} v={forma} />
        ) : (
          <nav className="palm-lanzador" aria-label="Programas">
            {ICONOS.map((app) => (
              <button key={app} id={`icono-${app}`} className="plano palm-icono" aria-label={`Abrir ${APPS[app].etiqueta}`} onClick={() => abrir(app)}>
                <img src={`/icons/98/${APPS[app].icono}.png`} alt="" width={44} height={44} draggable={false} />
                <span>{APPS[app].etiqueta}</span>
              </button>
            ))}
          </nav>
        )}
        {menu && (
          <div className="palm-menu" role="menu">
            <a role="menuitem" href="/" target="_blank" rel="noopener">Ver unko.world</a>
            <button role="menuitem" className="plano" onClick={salir}>Cerrar sesión…</button>
          </div>
        )}
      </div>
      <div className="palm-graffiti">
        <div className="palm-lado">
          <button className="plano" aria-label="Inicio: cerrar todo" onClick={() => { setMenu(false); ventanas.forEach((v) => cerrar(v.clave)) }}>
            <img src="/icons/98/casa.png" alt="" width={26} height={26} />
          </button>
          <button className="plano" aria-label="Menú" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <img src="/icons/98/inicio.png" alt="" width={26} height={26} />
          </button>
        </div>
        <button className="plano pantalla" onClick={() => abrir("suscritos")}>
          <span>suscriptores</span>
          <b>{String(activos).padStart(6, "0")}</b>
          <span className="pista">{!datos ? "conectando…" : !datos.clave ? "falta la clave" : !datos.dominio?.verificado ? "falta el dominio" : ultimo ? `último: ${ultimo.asunto}` : "sin envíos aún"}</span>
        </button>
        <div className="palm-lado">
          <button className="plano" aria-label="Escribir correo" onClick={() => abrir("redactar")}>
            <img src="/icons/98/sobre.png" alt="" width={26} height={26} />
          </button>
          <button className="plano" aria-label={mudo ? "Activar sonido" : "Silenciar"} onClick={alternarMudo}>
            <img src={`/icons/98/${mudo ? "mudo" : "bocina"}.png`} alt="" width={26} height={26} />
          </button>
        </div>
      </div>
    </div>
  )
}
