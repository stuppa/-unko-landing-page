"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { TIPOS, Mensaje } from "@/components/correo/mensaje"
import { Fondo, Reloj, esMovil, useMovil } from "@/components/unko98/piezas"
import { Ventana } from "@/components/unko98/ventana"
import { despertar, sonar, sonido } from "@/lib/sonido"
import { ConIcono, Dialogo } from "./dialogos"
import { PalmAdmin } from "./palm"
import { PROGRAMAS } from "./programas"
import { APPS, AdminContext, ICONOS, pedir, type Admin as Sistema, type AppId, type Borrador, type Datos } from "./sistema"
import "./admin.css"

export type Abierta = { clave: string; app: AppId; id: string; titulo: string; x: number; y: number; w: number; h?: number; z: number; min: boolean; max: boolean; foco: boolean }

const BARRA = 30
const ACTUAL = "unko-admin-actual"
const GUARDADOS = "unko-admin-borradores"

const nueva = (app: AppId, z: number, lugar: Partial<Abierta> = {}): Abierta => ({
  clave: app, app, id: "", titulo: APPS[app].titulo, x: 0, y: 0, w: APPS[app].w, h: APPS[app].h, z, min: false, max: false, foco: false, ...lugar,
})

/** Al entrar: el correo y su vista previa, lado a lado y sin taparse. */
function inicio(): Abierta[] {
  const x = document.querySelector(".iconos")!.lastElementChild!.getBoundingClientRect().right + 12
  const h = Math.min(APPS.redactar.h!, innerHeight - BARRA - 20)
  const redactar = nueva("redactar", 2, { x, y: 10, h })
  const xVista = x + redactar.w + 10
  const cabe = Math.min(APPS.vista.w, innerWidth - xVista - 10)
  return cabe < 380 ? [redactar] : [redactar, nueva("vista", 1, { x: xVista, y: 10, w: cabe, h })]
}

const leer = (llave: string) => {
  try {
    return JSON.parse(localStorage.getItem(llave) ?? "null")
  } catch {
    return null
  }
}

/** El correo que se está escribiendo, sus borradores y lo que ya se probó o mandó. */
function useCorreo(preguntar: Sistema["preguntar"]) {
  const [tipo, setTipo] = useState("novedades")
  const [m, setM] = useState<Mensaje>(TIPOS.novedades.mensaje)
  const [limpio, setLimpio] = useState(() => JSON.stringify(TIPOS.novedades.mensaje)) // como estaba al abrirlo o guardarlo
  const [borrador, setBorrador] = useState<string | null>(null)
  const [borradores, setBorradores] = useState<Borrador[]>([])
  const [probada, setProbada] = useState("")
  const [mandada, setMandada] = useState("")
  const [listo, setListo] = useState(false)
  const texto = JSON.stringify(m)

  // lo que se estaba escribiendo sobrevive a cerrar la pestaña
  useEffect(() => {
    const a = leer(ACTUAL)
    const guardado = Mensaje.partial().safeParse(a?.m)
    if (a && TIPOS[a.tipo] && guardado.success) {
      setTipo(a.tipo)
      setM({ ...TIPOS.otro.mensaje, ...a.m })
      setLimpio(a.limpio ?? "")
      setBorrador(a.borrador ?? null)
      setMandada(a.mandada ?? "")
    }
    const b = leer(GUARDADOS)
    if (Array.isArray(b)) setBorradores(b)
    setListo(true)
  }, [])
  useEffect(() => {
    if (listo) localStorage.setItem(ACTUAL, JSON.stringify({ tipo, m, limpio, borrador, mandada }))
  }, [listo, tipo, m, limpio, borrador, mandada])

  const anotar = (b: Borrador[]) => {
    setBorradores(b)
    localStorage.setItem(GUARDADOS, JSON.stringify(b))
  }

  return {
    tipo, m, setM, borradores,
    async empezar(nuevo: string, mensaje: Mensaje, id?: string) {
      const seguir = texto === limpio || texto === mandada || (await preguntar({ titulo: "Mensaje nuevo", texto: "Lo que escribiste no está guardado en Borradores.\n\n¿Descartarlo?", si: "Descartar", no: "Seguir escribiendo" }))
      if (!seguir) return false
      setTipo(nuevo)
      setM(mensaje)
      setLimpio(JSON.stringify(mensaje))
      setBorrador(id ?? null)
      return true
    },
    guardar() {
      const id = borrador ?? crypto.randomUUID()
      anotar([{ id, fecha: new Date().toISOString(), tipo, m }, ...borradores.filter((b) => b.id !== id)])
      setBorrador(id)
      setLimpio(texto)
      sonar("abrir")
    },
    guardado: (texto === limpio && borradores.find((b) => b.id === borrador)?.fecha) || null,
    borrarBorrador(id: string) {
      anotar(borradores.filter((b) => b.id !== id))
      if (id === borrador) setBorrador(null)
    },
    probado: probada === texto,
    marcarProbado: () => setProbada(texto),
    mandado: mandada === texto,
    marcarMandado() {
      setMandada(texto)
      if (borrador) anotar(borradores.filter((b) => b.id !== borrador)) // ya vive en Enviados
      setBorrador(null)
    },
  }
}

export function Admin() {
  const [datos, setDatos] = useState<Datos | null>(null)
  const [ventanas, setVentanas] = useState<Abierta[]>([])
  const [dialogo, mostrar] = useState<ReactNode>(null)
  const [elegido, setElegido] = useState<AppId | null>(null)
  const [menu, setMenu] = useState(false)
  const [globo, setGlobo] = useState(true)
  const [mudo, setMudo] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const z = useRef(10)
  const movil = useMovil()

  const recargar = useCallback(async () => {
    const d = await pedir("datos")
    if (!d.error) setDatos(d)
  }, [])

  useEffect(() => {
    if (!esMovil()) setVentanas(inicio())
    recargar()
  }, [recargar])

  const preguntar = useCallback<Sistema["preguntar"]>(({ titulo, texto, icono = "aviso", si = "Aceptar", no }) => {
    sonar(icono === "info" ? "abrir" : "error")
    return new Promise((resolver) => {
      const contestar = (r: boolean) => {
        mostrar(null)
        resolver(r)
      }
      mostrar(
        <Dialogo key={titulo + texto} titulo={titulo} onCerrar={() => contestar(false)}>
          <ConIcono icono={icono}><p className="aviso-texto">{texto}</p></ConIcono>
          <div className="botones centro">
            <button autoFocus={!no} onClick={() => contestar(true)}>{si}</button>
            {no && <button autoFocus onClick={() => contestar(false)}>{no}</button>}
          </div>
        </Dialogo>,
      )
    })
  }, [])

  const correo = useCorreo(preguntar)

  const abrir: Sistema["abrir"] = useCallback((app, envio) => {
    sonar("abrir")
    setMenu(false)
    const clave = envio ? `${app}-${envio.id}` : app
    const orden = ++z.current
    setVentanas((vs) => {
      if (vs.some((v) => v.clave === clave)) return vs.map((v) => (v.clave === clave ? { ...v, min: false, z: orden } : v))
      const W = innerWidth
      const H = innerHeight - BARRA
      const w = Math.min(APPS[app].w, W - 16)
      const h = APPS[app].h && Math.min(APPS[app].h, H - 16)
      const paso = (vs.length % 6) * 22
      return [...vs, nueva(app, orden, {
        clave, id: envio?.id ?? "", titulo: envio?.titulo ?? APPS[app].titulo, w, h, foco: true,
        x: Math.max(0, Math.min(Math.round((W - w) / 2) + paso, W - w)),
        y: Math.max(0, Math.min(Math.round((H - (h ?? 380)) / 2) - 40 + paso, H - (h ?? 380))),
      })]
    })
  }, [])

  const cerrar = useCallback((clave: string) => {
    sonar("cerrar")
    setVentanas((vs) => vs.filter((v) => v.clave !== clave))
    document.getElementById(`icono-${clave}`)?.focus({ preventScroll: true })
  }, [])

  const cambiar = (clave: string, cambio: Partial<Abierta>) => setVentanas((vs) => vs.map((v) => (v.clave === clave ? { ...v, ...cambio } : v)))
  const activa = ventanas.reduce<Abierta | null>((a, v) => (!v.min && (!a || v.z > a.z) ? v : a), null)

  const alternarMudo = () => {
    sonido.mudo = !mudo
    setMudo(!mudo)
  }
  const salir = async () => {
    await pedir("sesion", undefined, "DELETE")
    location.reload()
  }

  // El menú Inicio se cierra con Escape o al tocar fuera.
  useEffect(() => {
    if (!menu) return
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false)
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

  const activos = datos?.contactos?.filter((c) => !c.baja).length ?? 0
  const pendiente = !datos ? null
    : !datos.clave ? { titulo: "Falta la clave de Resend", texto: "Sin RESEND_API_KEY nadie se puede suscribir." }
    : !datos.dominio?.verificado ? { titulo: "Falta verificar unko.world", texto: "Ya puedes mandarte pruebas, pero todavía no enviar a todos." }
    : null

  const sistema: Sistema = { datos, recargar, activos, abrir, cerrar, mostrar, preguntar, ...correo }

  return (
    <AdminContext.Provider value={sistema}>
      <main className="u98 admin" onPointerDownCapture={() => { despertar(); sonar("clic") }} onKeyDownCapture={despertar}>
        <h1 className="oculto">UNKO 98, webmaster</h1>
        <Fondo />
        {movil ? (
          <PalmAdmin ventanas={ventanas} mudo={mudo} alternarMudo={alternarMudo} salir={salir} />
        ) : (
          <>
            <div className="iconos" onPointerDown={(e) => e.target === e.currentTarget && setElegido(null)}>
              {ICONOS.map((app) => (
                <button
                  key={app}
                  id={`icono-${app}`}
                  className={`plano icono ${elegido === app ? "elegido" : ""}`}
                  aria-label={`Abrir ${APPS[app].etiqueta}`}
                  onFocus={() => setElegido(app)}
                  onClick={(e) => (e.detail === 0 ? abrir(app) : setElegido(app))} // detail 0 = teclado
                  onDoubleClick={() => abrir(app)}
                >
                  <img src={`/icons/98/${APPS[app].icono}.png`} alt="" width={48} height={48} draggable={false} />
                  <span>{APPS[app].etiqueta}</span>
                </button>
              ))}
            </div>

            <div id="rastros" aria-hidden="true" />

            {ventanas.map((v) => (
              <Ventana
                key={v.clave}
                titulo={v.titulo}
                icono={APPS[v.app].icono}
                x={v.x} y={v.y} w={v.w} h={v.h} z={v.z}
                activa={activa?.clave === v.clave}
                minimizada={v.min}
                maximizada={v.max}
                alerta={false}
                tomarFoco={v.foco}
                onFrente={() => activa?.clave !== v.clave && cambiar(v.clave, { z: ++z.current })}
                onMover={(x, y) => cambiar(v.clave, { x, y })}
                onMinimizar={() => cambiar(v.clave, { min: true })}
                onMaximizar={() => cambiar(v.clave, { max: !v.max })}
                onCerrar={() => cerrar(v.clave)}
              >
                {PROGRAMAS[v.app](v.id)}
              </Ventana>
            ))}

            {globo && pendiente && (
              <div className="globo" role="status">
                <button className="plano globo-texto" onClick={() => { setGlobo(false); abrir("estado") }}>
                  <b>{pendiente.titulo}</b>
                  {pendiente.texto}
                </button>
                <button className="globo-cerrar" aria-label="Cerrar aviso" onClick={() => setGlobo(false)}>×</button>
              </div>
            )}

            {menu && (
              <div className="window menu-inicio" ref={menuRef} id="menu-inicio">
                <div className="franja" aria-hidden="true"><b>UNKO</b>98</div>
                <nav aria-label="Menú Inicio">
                  {ICONOS.map((app) => (
                    <button key={app} className="plano" onClick={() => abrir(app)}>
                      <img src={`/icons/98/${APPS[app].icono}.png`} alt="" width={24} height={24} />
                      {APPS[app].etiqueta}
                    </button>
                  ))}
                  <hr />
                  <button className="plano" onClick={() => { setMenu(false); open("/", "_blank", "noopener") }}>
                    <img src="/icons/98/mundo.png" alt="" width={24} height={24} />
                    Ver unko.world
                  </button>
                  <button className="plano" onClick={salir}>
                    <img src="/icons/98/inicio.png" alt="" width={24} height={24} />
                    Cerrar sesión…
                  </button>
                </nav>
              </div>
            )}

            <footer className="barra">
              <button id="inicio" className={menu ? "presionado" : ""} aria-expanded={menu} aria-controls="menu-inicio" onClick={() => setMenu(!menu)}>
                <img src="/icons/98/inicio.png" alt="" width={20} height={20} />
                Inicio
              </button>
              <div className="tareas">
                {ventanas.map((v) => {
                  const esActiva = activa?.clave === v.clave
                  return (
                    <button key={v.clave} className={esActiva ? "presionado" : ""} aria-pressed={esActiva} title={v.titulo}
                      onClick={() => cambiar(v.clave, esActiva ? { min: true } : { min: false, z: ++z.current })}>
                      <img src={`/icons/98/${APPS[v.app].icono}.png`} alt="" width={16} height={16} />
                      <span>{v.titulo}</span>
                    </button>
                  )
                })}
              </div>
              <div className="bandeja">
                <button className="plano cuenta-bandeja" title="Suscriptores" aria-label={`${activos} suscriptores`} onClick={() => abrir("suscritos")}>
                  <img src="/icons/98/creators.png" alt="" width={16} height={16} /> {activos}
                </button>
                <button className="plano" aria-label={mudo ? "Activar sonido" : "Silenciar"} onClick={alternarMudo}>
                  <img src={`/icons/98/${mudo ? "mudo" : "bocina"}.png`} alt="" width={16} height={16} />
                </button>
                <Reloj />
              </div>
            </footer>
          </>
        )}
        {dialogo}
        <div className="grano" aria-hidden="true" />
        <div className="vhs" aria-hidden="true" />
      </main>
    </AdminContext.Provider>
  )
}
