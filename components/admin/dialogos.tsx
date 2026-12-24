"use client"

import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react"
import { sonar } from "@/lib/sonido"
import { fecha, pedir, personas, useAdmin } from "./sistema"

/** Cuadro de diálogo. <dialog> ya trae el foco atrapado, Escape y lo de atrás bloqueado. */
export function Dialogo({ titulo, onCerrar, children }: { titulo: string; onCerrar?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      className="window dialogo cuadro"
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault()
        onCerrar?.()
      }}
    >
      <div className="title-bar">
        <div className="title-bar-text">{titulo}</div>
        {onCerrar && (
          <div className="title-bar-controls"><button className="ctl-cerrar" aria-label="Cerrar" onClick={onCerrar} /></div>
        )}
      </div>
      <div className="contenido">{children}</div>
    </dialog>
  )
}

export const ConIcono = ({ icono, children }: { icono: string; children: ReactNode }) => (
  <div className="con-icono">
    <img src={`/icons/98/${icono}.png`} alt="" width={48} height={48} />
    <div>{children}</div>
  </div>
)

/** Los 6 dígitos de la app del celular. */
export const Codigo = (p: InputHTMLAttributes<HTMLInputElement>) => (
  <input type="text" name="codigo" inputMode="numeric" autoComplete="one-time-code" pattern="\s*(\d\s*){6}" title="Los 6 números de tu app" placeholder="000000" required {...p} />
)

/** El sobre que vuela de una carpeta a otra, como cuando Windows copiaba archivos. */
function Volando({ texto }: { texto: string }) {
  return (
    <div className="volando" role="status">
      <div aria-hidden="true">
        <img src="/icons/98/inicio.png" alt="" width={36} height={36} />
        <img className="sobre" src="/icons/98/sobre.png" alt="" width={24} height={24} />
        <img src="/icons/98/creators.png" alt="" width={36} height={36} />
      </div>
      <p>{texto}</p>
      <div className="hundido avance" aria-hidden="true"><i /></div>
    </div>
  )
}

const PARA = "unko-admin-prueba"

export function EnviarPrueba() {
  const { m, mostrar, marcarProbado } = useAdmin()
  const [para, setPara] = useState(() => localStorage.getItem(PARA) ?? "")
  const [estado, setEstado] = useState<"" | "enviando" | "listo">("")
  const [error, setError] = useState("")
  const cerrar = () => mostrar(null)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setEstado("enviando")
    const r = await pedir("correo", { accion: "prueba", mensaje: m, para })
    sonar(r.ok ? "abrir" : "error")
    setEstado(r.ok ? "listo" : "")
    setError(r.error ?? "")
    if (!r.ok) return
    localStorage.setItem(PARA, para)
    marcarProbado()
  }

  if (estado === "enviando") return <Dialogo titulo="Enviando prueba…"><Volando texto={`Mandando “${m.asunto}” a ${para}`} /></Dialogo>
  if (estado === "listo")
    return (
      <Dialogo titulo="Prueba enviada" onCerrar={cerrar}>
        <ConIcono icono="info"><p>La prueba va en camino a <b className="correo-largo">{para}</b>. Si no la ves, busca en spam.</p></ConIcono>
        <div className="botones centro"><button autoFocus onClick={cerrar}>Aceptar</button></div>
      </Dialogo>
    )
  return (
    <Dialogo titulo="Enviar prueba" onCerrar={cerrar}>
      <form onSubmit={enviar}>
        <ConIcono icono="sobre">
          <label htmlFor="para">¿A qué correo te la mando? Solo le llega a esa persona.</label>
          <input id="para" type="email" autoFocus required placeholder="tu@correo.com" autoComplete="email" value={para} onChange={(e) => setPara(e.target.value)} />
          {error && <p className="rojo" role="alert">{error}</p>}
        </ConIcono>
        <div className="botones">
          <button>Enviar prueba</button>
          <button type="button" onClick={cerrar}>Cancelar</button>
        </div>
      </form>
    </Dialogo>
  )
}

/** Para <input type="datetime-local">, que quiere la hora de aquí y sin zona. */
const local = (d: Date) => new Date(+d - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)

export function EnviarATodos() {
  const { m, datos, activos, mostrar, recargar, probado, mandado, marcarMandado, abrir } = useAdmin()
  const [programar, setProgramar] = useState(false)
  const [codigo, setCodigo] = useState("")
  const [cuando, setCuando] = useState(() => local(new Date(Date.now() + 24 * 3600_000)))
  const [estado, setEstado] = useState<"" | "enviando" | "listo">("")
  const [error, setError] = useState("")
  const cerrar = () => mostrar(null)

  const falta = !datos ? "Todavía estoy leyendo la lista. Intenta en un momento."
    : !datos.clave ? "Falta la clave de Resend (RESEND_API_KEY)."
    : !datos.dominio?.verificado ? "Falta verificar unko.world en Resend. Mientras tanto solo puedes mandar pruebas."
    : !datos.contactos ? "No pude leer la lista de suscriptores. Actualiza e intenta de nuevo."
    : !activos ? "Todavía no hay nadie suscrito."
    : mandado ? "Este mismo correo ya se envió. Cámbialo si quieres mandar otro."
    : ""

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setEstado("enviando")
    const r = await pedir("correo", { accion: "todos", mensaje: m, codigo, ...(programar && { cuando: new Date(cuando).toISOString() }) })
    sonar(r.ok ? "abrir" : "error")
    setEstado(r.ok ? "listo" : "")
    setError(r.ok ? "" : r.codigo ? r.error : `${r.error ?? "Algo falló."} Antes de reintentar, revisa en Enviados que no haya salido.`)
    if (r.ok) marcarMandado()
    else setCodigo("")
    recargar()
  }

  if (estado === "enviando") return <Dialogo titulo="Enviando…"><Volando texto={`Mandando “${m.asunto}” a ${personas(activos)}`} /></Dialogo>
  if (estado === "listo")
    return (
      <Dialogo titulo={programar ? "Correo programado" : "Correo enviado"} onCerrar={cerrar}>
        <ConIcono icono="info">
          <p>{programar ? `Saldrá el ${fecha(new Date(cuando).toISOString())} Puedes cancelarlo desde Enviados.` : `La señal va en camino a ${personas(activos)}.`}</p>
        </ConIcono>
        <div className="botones centro">
          <button autoFocus onClick={cerrar}>Aceptar</button>
          <button onClick={() => { cerrar(); abrir("enviados") }}>Ver enviados</button>
        </div>
      </Dialogo>
    )
  if (falta)
    return (
      <Dialogo titulo="Todavía no se puede enviar" onCerrar={cerrar}>
        <ConIcono icono="aviso"><p>{falta}</p></ConIcono>
        <div className="botones centro">
          <button autoFocus onClick={cerrar}>Aceptar</button>
          {datos?.clave && !datos.dominio?.verificado && <a className="boton" href="https://resend.com/domains" target="_blank" rel="noopener noreferrer">Abrir Resend</a>}
        </div>
      </Dialogo>
    )
  return (
    <Dialogo titulo="Enviar a todos" onCerrar={cerrar}>
      <form onSubmit={enviar}>
        <ConIcono icono="megafono">
          <p>Vas a mandar <b>“{m.asunto}”</b> a <b>{personas(activos)}</b>.</p>
          {!probado && <p className="rojo">No has mandado una prueba de esta versión.</p>}
        </ConIcono>
        <fieldset className="cuando">
          <legend>¿Cuándo?</legend>
          <div className="field-row">
            <input type="radio" id="ahora" name="cuando" checked={!programar} onChange={() => setProgramar(false)} />
            <label htmlFor="ahora">Ahora mismo (no se puede deshacer)</label>
          </div>
          <div className="field-row">
            <input type="radio" id="luego" name="cuando" checked={programar} onChange={() => setProgramar(true)} />
            <label htmlFor="luego">Programarlo</label>
          </div>
          {programar && <input type="datetime-local" aria-label="Fecha y hora" required min={local(new Date())} value={cuando} onChange={(e) => setCuando(e.target.value)} />}
        </fieldset>
        <label className="campo codigo"><span>Código de tu celular:</span><Codigo value={codigo} onChange={(e) => setCodigo(e.target.value)} /></label>
        {error && <p className="rojo" role="alert">{error}</p>}
        <div className="botones">
          <button>{programar ? "Programar" : `Enviar a ${personas(activos)}`}</button>
          <button type="button" autoFocus onClick={cerrar}>Cancelar</button>
        </div>
      </form>
    </Dialogo>
  )
}

/** Estrenar el mapa: se ve al momento, así que pide el código igual que mandar a todos. */
export function AbrirMapa({ alAbrir }: { alAbrir: () => void }) {
  const { mostrar } = useAdmin()
  const [error, setError] = useState("")
  const [ocupado, setOcupado] = useState(false)
  async function abrir(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setOcupado(true)
    const r = await pedir("juegos", { abierto: true, codigo: new FormData(form).get("codigo") })
    sonar(r.abierto ? "abrir" : "error")
    if (r.abierto) {
      alAbrir()
      return mostrar(null)
    }
    form.reset()
    setOcupado(false)
    setError(r.error ?? "Algo falló.")
  }
  return (
    <Dialogo titulo="Abrir para todos" onCerrar={() => mostrar(null)}>
      <form onSubmit={abrir}>
        <ConIcono icono="juego">
          <p>Todos los que entren a unko.world lo van a ver, <b>desde este momento</b>.</p>
        </ConIcono>
        <label className="campo codigo"><span>Código de tu celular:</span><Codigo autoFocus /></label>
        {error && <p className="rojo" role="alert">{error}</p>}
        <div className="botones">
          <button disabled={ocupado}>{ocupado ? "Abriendo…" : "Abrir para todos"}</button>
          <button type="button" onClick={() => mostrar(null)}>Cancelar</button>
        </div>
      </form>
    </Dialogo>
  )
}

export function AgregarSuscriptor() {
  const { mostrar, recargar } = useAdmin()
  const [error, setError] = useState("")
  const [ocupado, setOcupado] = useState(false)
  async function agregar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const correo = new FormData(e.currentTarget).get("correo")
    setOcupado(true)
    const r = await pedir("lista", { correo })
    if (r.ok) {
      await recargar()
      return mostrar(null)
    }
    sonar("error")
    setOcupado(false)
    setError(r.error ?? "Algo falló.")
  }
  return (
    <Dialogo titulo="Agregar suscriptor" onCerrar={() => mostrar(null)}>
      <form onSubmit={agregar}>
        <ConIcono icono="creators">
          <label htmlFor="nuevo">Agrega solo a quien te dio permiso de escribirle.</label>
          <input id="nuevo" name="correo" type="email" autoFocus required placeholder="alguien@correo.com" autoComplete="off" />
          {error && <p className="rojo" role="alert">{error}</p>}
        </ConIcono>
        <div className="botones">
          <button disabled={ocupado}>{ocupado ? "Agregando…" : "Agregar"}</button>
          <button type="button" onClick={() => mostrar(null)}>Cancelar</button>
        </div>
      </form>
    </Dialogo>
  )
}
