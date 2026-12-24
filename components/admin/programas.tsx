"use client"

import { useEffect, useState, type ReactNode } from "react"
import { TIPOS, type Mensaje } from "@/components/correo/mensaje"
import { sonar } from "@/lib/sonido"
import { AbrirMapa, AgregarSuscriptor, EnviarATodos, EnviarPrueba } from "./dialogos"
import { fecha, pedir, useAdmin, type AppId } from "./sistema"

const CUPO = 1000 // contactos del plan gratis de Resend

type Boton = { icono: string; nombre: string; alUsar: () => void; apagado?: boolean; presionado?: boolean }

const Herramientas = ({ botones }: { botones: Boton[] }) => (
  <div className="herramientas">
    {botones.map((b) => (
      <button key={b.nombre} type="button" className={`plano ${b.presionado ? "hundido-boton" : ""}`} aria-pressed={b.presionado} disabled={b.apagado} onClick={b.alUsar}>
        <img src={`/icons/98/${b.icono}.png`} alt="" width={24} height={24} />
        {b.nombre}
      </button>
    ))}
  </div>
)

const Pie = ({ children }: { children: ReactNode[] }) => (
  <div className="status-bar">
    {children.map((c, i) => <p key={i} className="status-bar-field">{c}</p>)}
  </div>
)

const Vacio = ({ icono, children }: { icono: string; children: ReactNode }) => (
  <div className="vacio">
    <img src={`/icons/98/${icono}.png`} alt="" width={48} height={48} />
    <p>{children}</p>
  </div>
)

function Campo({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <label className="campo">
      <span>{nombre}</span>
      {children}
    </label>
  )
}

function Redactar() {
  const { m, setM, tipo, empezar, guardar, guardado, datos, activos, mostrar, abrir } = useAdmin()
  const campo = (k: keyof Mensaje) => ({
    value: m[k],
    onChange: (e: { target: { value: string } }) => setM({ ...m, [k]: e.target.value }),
  })
  const casa = datos?.dominio?.verificado ? datos.dominio.nombre : null
  return (
    <>
      <Herramientas
        botones={[
          { icono: "doc", nombre: "Nuevo", alUsar: () => empezar(tipo, TIPOS[tipo].mensaje) },
          { icono: "disco", nombre: "Guardar", alUsar: guardar },
          { icono: "lupa", nombre: "Ver", alUsar: () => abrir("vista") },
          { icono: "sobre", nombre: "Prueba", alUsar: () => mostrar(<EnviarPrueba />) },
          { icono: "megafono", nombre: "Enviar", alUsar: () => mostrar(<EnviarATodos />) },
        ]}
      />
      <div className="sobre-datos">
        <Campo nombre="De:"><output>{casa ? `UNKO <hola@${casa}>` : "UNKO <onboarding@resend.dev>"}</output></Campo>
        <Campo nombre="Para:"><output>Todos los suscriptores ({activos})</output></Campo>
        <Campo nombre="Asunto:"><input type="text" maxLength={150} {...campo("asunto")} /></Campo>
      </div>
      <div className="hoja" tabIndex={-1}>
        <Campo nombre="Plantilla">
          <select value={tipo} onChange={(e) => empezar(e.target.value, TIPOS[e.target.value].mensaje)}>
            {Object.entries(TIPOS).map(([k, t]) => <option key={k} value={k}>{t.nombre}</option>)}
          </select>
        </Campo>
        {!m.letrero && <Campo nombre="Letrero (este no parpadea)"><input type="text" maxLength={60} {...campo("titulo")} /></Campo>}
        <Campo nombre="Frase amarilla"><input type="text" maxLength={120} {...campo("frase")} /></Campo>
        <Campo nombre="Mensaje"><textarea rows={5} maxLength={3000} {...campo("texto")} /></Campo>
        <Campo nombre="Lista, una cosa por renglón (opcional)"><textarea rows={3} maxLength={800} {...campo("lista")} /></Campo>
        {m.lista.trim() && (
          <fieldset className="sellos">
            <legend>Sello de la lista</legend>
            {(["nuevo", "pronto"] as const).map((s) => (
              <div className="field-row" key={s}>
                <input type="radio" id={`sello-${s}`} name="sello" value={s} checked={m.sello === s} onChange={() => setM({ ...m, sello: s })} />
                <label htmlFor={`sello-${s}`}>{s === "nuevo" ? "¡NEW!" : "¡PRONTO!"}</label>
              </div>
            ))}
          </fieldset>
        )}
        <div className="dos">
          <Campo nombre="Botón"><input type="text" maxLength={40} {...campo("boton")} /></Campo>
          <Campo nombre="Link del botón"><input type="text" inputMode="url" placeholder="https://" {...campo("link")} /></Campo>
        </div>
        <Campo nombre="Link de una foto (opcional; si no, sale UNKO)"><input type="text" inputMode="url" placeholder="https://" {...campo("imagen")} /></Campo>
      </div>
      <Pie>{[guardado ? `Guardado: ${fecha(guardado)}` : "Sin guardar en Borradores", `${m.texto.length} de 3000`]}</Pie>
    </>
  )
}

const Correo = ({ html, chico = false }: { html: string; chico?: boolean }) => (
  <div className="hundido mesa">
    <iframe title="El correo" sandbox="" srcDoc={html} style={chico ? { width: 375 } : undefined} />
  </div>
)

function Vista() {
  const { m, mostrar } = useAdmin()
  const [html, setHtml] = useState("")
  const [error, setError] = useState("")
  const [chico, setChico] = useState(false)
  useEffect(() => {
    let vigente = true
    const id = setTimeout(async () => {
      const r = await pedir("correo", { accion: "ver", mensaje: m })
      if (!vigente) return
      if (r.html) setHtml(r.html)
      setError(r.error ?? "")
    }, 350)
    return () => {
      vigente = false
      clearTimeout(id)
    }
  }, [m])
  return (
    <>
      <Herramientas
        botones={[
          { icono: "tv", nombre: "Compu", alUsar: () => setChico(false), presionado: !chico },
          { icono: "imagen", nombre: "Celular", alUsar: () => setChico(true), presionado: chico },
          { icono: "sobre", nombre: "Prueba", alUsar: () => mostrar(<EnviarPrueba />) },
        ]}
      />
      <Correo html={html} chico={chico} />
      <Pie>{[error ? <span key="e" className="rojo" role="alert">{error}</span> : html ? "Así se va a ver" : "Cargando…"]}</Pie>
    </>
  )
}

function Suscritos() {
  const { datos, activos, recargar, mostrar, preguntar } = useAdmin()
  const [busca, setBusca] = useState("")
  const todos = datos?.contactos
  const visibles = todos?.filter((c) => c.correo.includes(busca.trim().toLowerCase())) ?? []

  function exportar() {
    // comillas dobladas, y un apóstrofo si empieza como fórmula: Excel las ejecuta
    const celda = (s: string) => `"${(/^[=+\-@]/.test(s) ? "'" : "") + s.replaceAll('"', '""')}"`
    const csv = ["correo,desde,estado", ...(todos ?? []).map((c) => [c.correo, c.desde, c.baja ? "baja" : "suscrito"].map(celda).join(","))].join("\n")
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }))
    a.download = `suscriptores-unko-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function borrar(id: string, correo: string) {
    if (!(await preguntar({ titulo: "Borrar suscriptor", texto: `¿Borrar a ${correo} de la lista?\n\nYa no le llegará nada, a menos que se vuelva a suscribir.`, si: "Borrar", no: "Cancelar" }))) return
    const r = await pedir(`lista?id=${id}`, undefined, "DELETE")
    await recargar()
    if (!r.ok) preguntar({ titulo: "Borrar suscriptor", texto: r.error, icono: "error" })
  }

  return (
    <>
      <Herramientas
        botones={[
          { icono: "creators", nombre: "Agregar", alUsar: () => mostrar(<AgregarSuscriptor />) },
          { icono: "disco", nombre: "Exportar", alUsar: exportar, apagado: !todos?.length },
          { icono: "mundo", nombre: "Actualizar", alUsar: recargar },
        ]}
      />
      <div className="direccion">
        <label htmlFor="busca">Buscar</label>
        <input id="busca" type="text" inputMode="email" autoCapitalize="none" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>
      <div className="hundido tabla">
        {visibles.length ? (
          <table>
            <thead><tr><th>Correo</th><th>Desde</th><th>Estado</th><th><span className="oculto">Acciones</span></th></tr></thead>
            <tbody>
              {visibles.map((c) => (
                <tr key={c.id}>
                  <td className="correo-largo">{c.correo}</td>
                  <td>{fecha(c.desde, false)}</td>
                  <td>{c.baja ? "De baja" : "Suscrito"}</td>
                  <td><button aria-label={`Borrar a ${c.correo}`} onClick={() => borrar(c.id, c.correo)}>Borrar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Vacio icono="creators">
            {!datos ? "Leyendo la lista…" : !todos ? "No pude leer la lista. Revisa Estado." : busca ? "Nadie con ese correo entre la estática." : "Todavía no hay nadie. Aquí caen los que se suscriban en unko.world."}
          </Vacio>
        )}
      </div>
      <Pie>{[`${activos} suscritos`, `${(todos?.length ?? 0) - activos} de baja`, `Lugares libres: ${Math.max(0, CUPO - (todos?.length ?? 0))}`]}</Pie>
    </>
  )
}

const ESTADOS: Record<string, string> = { draft: "Borrador en Resend", scheduled: "Programado", queued: "Saliendo…", sent: "Enviado", canceled: "Cancelado" }

function Enviados() {
  const { datos, abrir, recargar, preguntar } = useAdmin()
  const envios = datos?.envios
  async function cancelar(id: string, asunto: string) {
    if (!(await preguntar({ titulo: "Cancelar envío", texto: `¿Cancelar “${asunto}”? Ya no saldrá y se borra de esta lista.\n\nSi lo quieres conservar, ábrelo antes y elige “Usar de base”.`, si: "Cancelar envío", no: "Dejarlo" }))) return
    const r = await pedir(`envios?id=${id}`, undefined, "DELETE")
    await recargar()
    if (!r.ok) preguntar({ titulo: "Cancelar envío", texto: r.error, icono: "error" })
  }
  return (
    <>
      <Herramientas botones={[{ icono: "sobre", nombre: "Escribir", alUsar: () => abrir("redactar") }, { icono: "mundo", nombre: "Actualizar", alUsar: recargar }]} />
      <div className="hundido tabla">
        {envios?.length ? (
          <table>
            <thead><tr><th>Asunto</th><th>Estado</th><th>Fecha</th><th><span className="oculto">Acciones</span></th></tr></thead>
            <tbody>
              {envios.map((e) => (
                <tr key={e.id}>
                  <td><button className="plano link" onClick={() => abrir("envio", { id: e.id, titulo: e.asunto })}>{e.asunto}</button></td>
                  <td>{ESTADOS[e.estado] ?? e.estado}</td>
                  <td>{fecha(e.fecha)}</td>
                  <td>{e.estado === "scheduled" && <button onClick={() => cancelar(e.id, e.asunto)}>Cancelar</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Vacio icono="megafono">{!datos ? "Leyendo…" : !envios ? "No pude leer los envíos. Revisa Estado." : "Todavía no has mandado ninguna señal."}</Vacio>
        )}
      </div>
      <Pie>{[`${envios?.length ?? 0} correos`]}</Pie>
    </>
  )
}

function EnvioAbierto({ id }: { id: string }) {
  const { empezar, abrir } = useAdmin()
  const [r, setR] = useState<{ html?: string; mensaje?: Mensaje | null; error?: string }>({})
  useEffect(() => {
    let vigente = true
    pedir(`envios?id=${id}`).then((r) => vigente && setR(r))
    return () => {
      vigente = false
    }
  }, [id])
  return (
    <>
      <Herramientas
        botones={[{ icono: "doc", nombre: "Usar de base", apagado: !r.mensaje, alUsar: async () => { if (await empezar("otro", r.mensaje!)) abrir("redactar") } }]}
      />
      <Correo html={r.html ?? ""} />
      <Pie>{[r.error ?? (!r.html ? "Cargando…" : r.mensaje ? "Así salió" : "Este se hizo en Resend: se puede ver, pero no usar de base")]}</Pie>
    </>
  )
}

function Borradores() {
  const { borradores, borrarBorrador, empezar, abrir, preguntar } = useAdmin()
  return (
    <>
      <div className="hundido tabla">
        {borradores.length ? (
          <table>
            <thead><tr><th>Asunto</th><th>Guardado</th><th><span className="oculto">Acciones</span></th></tr></thead>
            <tbody>
              {borradores.map((b) => (
                <tr key={b.id}>
                  <td><button className="plano link" onClick={async () => { if (await empezar(b.tipo, b.m, b.id)) abrir("redactar") }}>{b.m.asunto || "(sin asunto)"}</button></td>
                  <td>{fecha(b.fecha)}</td>
                  <td>
                    <button aria-label={`Borrar ${b.m.asunto}`} onClick={async () => {
                      if (await preguntar({ titulo: "Borrar borrador", texto: `¿Borrar “${b.m.asunto || "(sin asunto)"}”?`, si: "Borrar", no: "Cancelar" })) borrarBorrador(b.id)
                    }}>Borrar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Vacio icono="txt">Nada guardado. En “Escribir correo”, usa Guardar.</Vacio>
        )}
      </div>
      <Pie>{["Se guardan solo en este navegador"]}</Pie>
    </>
  )
}

function Juegos() {
  const { mostrar, preguntar } = useAdmin()
  const [r, setR] = useState<{ nombre?: string; texto?: string; abierto?: boolean; pendientes?: string[]; error?: string }>({})
  const leer = () => pedir("juegos").then(setR)
  useEffect(() => void leer(), [])
  const abierto = r.abierto

  async function esconder() {
    if (!(await preguntar({ titulo: "Esconder", texto: "¿Esconderlo otra vez?\n\nQuien ya lo tenga abierto lo seguirá viendo hasta que recargue.", si: "Esconder", no: "Dejarlo abierto" }))) return
    const q = await pedir("juegos", { abierto: false })
    if (q.error) preguntar({ titulo: "Esconder", texto: q.error, icono: "error" })
    leer()
  }

  return (
    <>
      <div className="juegos">
        <img src="/icons/98/juego.png" alt="" width={48} height={48} />
        <div>
          <h3>{r.nombre ?? "Lo que sigue"}</h3>
          <p>{r.texto}</p>
        </div>
      </div>
      <p className={`hundido interruptor ${abierto ? "abierto" : ""}`} role="status">
        {r.error ?? (abierto === undefined ? "Revisando…" : abierto ? "ABIERTO para todos (tarda hasta un minuto en verse)" : "OCULTO: solo tú lo puedes ver")}
      </p>
      {abierto === false && Boolean(r.pendientes?.length) && (
        <fieldset>
          <legend>Falta antes del estreno</legend>
          <ul className="puntos">
            {r.pendientes!.map((p) => <li key={p}><img src="/icons/98/aviso.png" alt="Pendiente:" width={20} height={20} /><span>{p}</span></li>)}
          </ul>
        </fieldset>
      )}
      <div className="botones">
        <a className="boton" href="/admin/mapa" target="_blank" rel="noopener">Ver cómo queda</a>
        {r.error && <button onClick={leer}>Revisar otra vez</button>}
        {abierto === false && <button onClick={() => mostrar(<AbrirMapa alAbrir={leer} />)}>Abrir para todos…</button>}
        {abierto && <button onClick={esconder}>Esconder…</button>}
      </div>
    </>
  )
}

function Estado() {
  const { datos, activos, recargar } = useAdmin()
  const total = datos?.contactos?.length ?? 0
  const puntos: [boolean, string, ReactNode][] = !datos ? [] : [
    [datos.clave, "Clave de Resend", datos.clave ? "conectada" : "falta RESEND_API_KEY"],
    [Boolean(datos.dominio?.verificado), "Dominio", datos.dominio?.verificado ? datos.dominio.nombre : (
      <>{datos.dominio ? `${datos.dominio.nombre} sin verificar.` : "falta agregar unko.world."} <a href="https://resend.com/domains" target="_blank" rel="noopener noreferrer">Abrir Resend</a></>
    )],
    [datos.contactos !== null && datos.envios !== null, "Listas", datos.contactos && datos.envios ? "se leen bien" : "no se pudieron leer"],
  ]
  return (
    <>
      <div className="estado">
        <img src="/correo/saluda.gif" alt="" width={120} height={128} />
        <div>
          <div className="pantalla"><span>suscriptores</span><b>{String(activos).padStart(6, "0")}</b></div>
          <div className="hundido avance" role="img" aria-label={`${total} de ${CUPO} lugares del plan gratis`}><i style={{ width: `${Math.min(100, (total / CUPO) * 100)}%` }} /></div>
          <p>{total} de {CUPO.toLocaleString("es-MX")} lugares del plan gratis</p>
        </div>
      </div>
      <fieldset>
        <legend>Sistema</legend>
        <ul className="puntos">
          {puntos.map(([bien, nombre, texto]) => (
            <li key={nombre}><img src={`/icons/98/${bien ? "info" : "aviso"}.png`} alt={bien ? "Bien:" : "Pendiente:"} width={20} height={20} /><span><b>{nombre}:</b> {texto}</span></li>
          ))}
          {!datos && <li>Revisando…</li>}
        </ul>
      </fieldset>
      <div className="botones"><button onClick={() => { sonar("abrir"); recargar() }}>Revisar otra vez</button></div>
    </>
  )
}

export const PROGRAMAS: Record<AppId, (id: string) => ReactNode> = {
  redactar: () => <Redactar />,
  vista: () => <Vista />,
  suscritos: () => <Suscritos />,
  enviados: () => <Enviados />,
  borradores: () => <Borradores />,
  juegos: () => <Juegos />,
  estado: () => <Estado />,
  envio: (id) => <EnvioAbierto id={id} />,
}
