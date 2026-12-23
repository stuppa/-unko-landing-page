"use client"

import dynamic from "next/dynamic"
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import {
  ABOUT, AVISOS, BIENVENIDA, CONTRASENA, CREADORES, DONAR, FECHA_TEXTO, GLOSARIO, GRACIAS, ILUSTRACION,
  LANZAMIENTO, LUNA, PORTAL, MANIFIESTO, MERCH, PAPELERA, PLATAFORMAS, RECUERDOS, REDES, SERVIDORES, SHAREWARE,
  TIENDA, VIDEO_SECRETO, YOUTUBE_VISUAL_ID, type AppId, type Aviso, VENTANAS,
} from "@/lib/unko-data"
import { Buscarecuerdos } from "./buscarecuerdos"
import { Reproductor } from "./reproductor"
import { useSistema, type Datos, type Sistema } from "./sistema"

// three.js pesa: solo se descarga al abrir un juego
const Juego = dynamic(() => import("./juego/juego"), { ssr: false })
const NoCorras = dynamic(() => import("./nocorras/nocorras"), { ssr: false })

type Props = { datos: Datos; clave: string }

/** Link con cara de botón. Si todavía no hay link, avisa en vez de romperse. */
function Enlace({ nombre, href, className = "boton" }: { nombre: string; href: string; className?: string }) {
  const { avisar } = useSistema()
  if (!href) return <button onClick={() => avisar(AVISOS.sinLink(nombre))}>{nombre}</button>
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {nombre}
    </a>
  )
}

function ConIcono({ icono, children }: { icono: string; children: ReactNode }) {
  return (
    <div className="con-icono">
      <img src={`/icons/98/${icono}.png`} alt="" width={48} height={48} />
      <div>{children}</div>
    </div>
  )
}

/** Barra de herramientas y dirección de un navegador viejo; children es la página. */
function Navegador({ direccion, children }: { direccion: string; children: ReactNode }) {
  const { abrir, avisar } = useSistema()
  const pagina = useRef<HTMLDivElement>(null)
  const id = useId()
  const barra: [string, string, () => void][] = [
    ["atras", "Atrás", () => avisar(AVISOS.atras)],
    ["adelante", "Adelante", () => avisar(AVISOS.adelante)],
    ["casa", "Inicio", () => pagina.current?.scrollTo({ top: 0 })],
    ["megafono", "Advertise", () => avisar(AVISOS.advertise)],
    ["shareware", "Shareware", () => abrir("apoya")],
    ["lupa", "Buscar", () => avisar(AVISOS.buscar)],
    ["sobre", "E-mail", () => abrir("bienvenida")],
  ]
  return (
    <>
      <div className="herramientas">
        {barra.map(([icono, nombre, alUsar]) => (
          <button key={nombre} className="plano" onClick={alUsar}>
            <img src={`/icons/98/${icono}.png`} alt="" width={24} height={24} />
            {nombre}
          </button>
        ))}
      </div>
      <div className="direccion">
        <label htmlFor={id}>Dirección</label>
        <input id={id} type="text" readOnly value={direccion} />
      </div>
      <div className="hundido pagina" ref={pagina} tabIndex={0}>
        {children}
      </div>
    </>
  )
}

/** unko.world y las gracias lado a lado, sin taparse. En pantallas chicas unko.world se angosta. */
function abrirJuntas(abrir: Sistema["abrir"]) {
  const aire = 10
  const g = VENTANAS.gracias
  const w = Math.min(VENTANAS.mundo.w, innerWidth - g.w - aire * 3)
  const x = Math.round((innerWidth - w - aire - g.w) / 2)
  abrir("mundo", {}, { x, y: 40, w })
  // un instante después, para que se quede con el foco
  setTimeout(() => abrir("gracias", {}, { x: x + w + aire, y: 40 }), 300)
}

function Portal({ clave }: { clave: string }) {
  const { abrir, cerrar } = useSistema()
  const [estado, setEstado] = useState<"" | "enviando" | "error">("")

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const datos = Object.fromEntries(new FormData(e.currentTarget))
    setEstado("enviando")
    const ok = await fetch("/api/correo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    }).then((r) => r.ok, () => false)
    if (!ok) return setEstado("error")
    cerrar(clave)
    abrirJuntas(abrir)
  }

  return (
    <div className="hundido portal">
      <img src={PORTAL.dibujo} alt="Unko saluda con las dos manos" />
      <div>
        <h1>{PORTAL.titulo}</h1>
        <p>{PORTAL.texto}</p>
        <form onSubmit={enviar}>
          <input type="email" name="correo" aria-label="Tu correo" placeholder="tu@correo.com" autoComplete="email" maxLength={254} required />
          <input className="oculto" type="text" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button disabled={estado === "enviando"}>{estado === "enviando" ? "Enviando…" : "Enviar"}</button>
        </form>
        <p role="status" className={estado === "error" ? "rojo" : "gris"}>{estado === "error" ? PORTAL.error : PORTAL.nota}</p>
        <button
          className="plano link"
          onClick={() => {
            cerrar(clave)
            abrir("mundo")
          }}
        >
          {PORTAL.entrar}
        </button>
      </div>
    </div>
  )
}

function Gracias({ clave }: { clave: string }) {
  const { cerrar } = useSistema()
  return (
    <div className="hundido portal gracias">
      <img src={PORTAL.dibujo} alt="" />
      <div>
        <h1>{GRACIAS.titulo}</h1>
        <p>{GRACIAS.texto}</p>
        <p className="gris">{GRACIAS.nota}</p>
        <button onClick={() => cerrar(clave)}>Aceptar</button>
      </div>
    </div>
  )
}

function Mundo() {
  const { abrir } = useSistema()
  return (
    <Navegador direccion={BIENVENIDA.direccion}>
        <div className="marquesina">
          <span>{BIENVENIDA.marquesina}</span>
          <span aria-hidden="true">{BIENVENIDA.marquesina}</span>
        </div>
        <h1>{BIENVENIDA.titulo}</h1>
        <p className="subtitulo">{BIENVENIDA.subtitulo}</p>
        {BIENVENIDA.recuadros.map((r) => (
          <div className="recuadro" key={r.titulo}>
            <h2>{r.titulo}</h2>
            {r.lineas.map((l) => <p key={l}>{l}</p>)}
          </div>
        ))}
        <p className="links">
          {BIENVENIDA.links.map((l, i) => (
            <span key={l.texto}>
              {i > 0 && " | "}
              <button className="plano link" onClick={() => abrir(l.abre)}>{l.texto}</button>
            </span>
          ))}
        </p>
        <hr />
        <footer>
          {BIENVENIDA.pie.map((l) => (
            <p key={l}>
              {l.endsWith("Founder") ? <>{l.slice(0, -7)}<Enlace nombre="Founder" href="https://founder.com.mx" className="" /></> : l}
            </p>
          ))}
          <p className="rojo">{BIENVENIDA.pieRojo}</p>
        </footer>
    </Navegador>
  )
}

function Visor({ nombre, src, zoom, foco }: { nombre: string; src: string; zoom?: number; foco?: string }) {
  const [medida, setMedida] = useState("")
  return (
    <>
      <div className="hundido lienzo">
        <img
          src={src}
          alt={nombre}
          style={{ transform: zoom ? `scale(${zoom})` : undefined, transformOrigin: foco }}
          onLoad={(e) => setMedida(`${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight}`)}
        />
      </div>
      <div className="status-bar">
        <p className="status-bar-field">{nombre}</p>
        <p className="status-bar-field">{medida}</p>
      </div>
    </>
  )
}

const Luna = () => (
  <div className="hundido luna">
    <video src={LUNA} autoPlay muted loop playsInline aria-label="Una luna con cara que gira y llora negro" ref={(v) => void (v && (v.muted = true))} />
  </div>
)

function Notas({ texto }: { texto: string }) {
  const { avisar } = useSistema()
  return (
    <>
      <div className="menu-barra">
        {["Archivo", "Edición", "Buscar", "Ayuda"].map((m) => (
          <button key={m} className="plano" onClick={() => avisar(AVISOS.soloLectura)}>
            <u>{m[0]}</u>
            {m.slice(1)}
          </button>
        ))}
      </div>
      <div className="hundido notas" tabIndex={0}>{texto}</div>
    </>
  )
}

function Glosario() {
  const [i, setI] = useState(0)
  return (
    <div className="glosario">
      <ul className="hundido">
        {GLOSARIO.map((g, n) => (
          <li key={g.termino}>
            <button className="plano fila" aria-pressed={n === i} onClick={() => setI(n)}>{g.termino}</button>
          </li>
        ))}
      </ul>
      <div className="hundido definicion" aria-live="polite">
        <h2>{GLOSARIO[i].termino}</h2>
        <p>{GLOSARIO[i].definicion}</p>
      </div>
    </div>
  )
}

// Una ilustración grande a la vez: tocarla pasa a la siguiente
function Galeria() {
  const [i, setI] = useState(0)
  const r = RECUERDOS[i]
  const ir = (paso: number) => setI((i + paso + RECUERDOS.length) % RECUERDOS.length)
  return (
    <div className="galeria">
      <button className="plano hundido lienzo" aria-label={`fragment_${i + 1}.png, siguiente`} onClick={() => ir(1)}>
        <img src={r.src} alt="" style={{ transform: r.zoom ? `scale(${r.zoom})` : undefined, transformOrigin: r.foco }} />
      </button>
      <nav>
        <button onClick={() => ir(-1)}>◄ Anterior</button>
        <span aria-live="polite">fragment_{i + 1}.png · {i + 1} / {RECUERDOS.length}</span>
        <button onClick={() => ir(1)}>Siguiente ►</button>
      </nav>
    </div>
  )
}

function Apoya({ clave }: Props) {
  const { cerrar } = useSistema()
  return (
    <>
      <ConIcono icono="shareware">
        <p><b>{SHAREWARE.titulo}</b></p>
        <p>{SHAREWARE.texto}</p>
      </ConIcono>
      <div className="botones">
        <Enlace nombre="Donar" href={DONAR} />
        <Enlace nombre="Comprar merch" href={MERCH} />
        <button onClick={() => cerrar(clave)}>Más tarde</button>
      </div>
    </>
  )
}

function Tabla({ columnas, filas }: { columnas: string[]; filas: ReactNode[][] }) {
  return (
    <div className="hundido tabla">
      <table>
        <thead>
          <tr>{columnas.map((c) => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {filas.map((fila, i) => (
            <tr key={i}>{fila.map((celda, j) => <td key={j}>{celda}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const Servidores = () => (
  <Tabla
    columnas={["Servidor", "Función", "Estado"]}
    filas={SERVIDORES.map((s) => [s.nombre, s.funcion, s.estado])}
  />
)

const Creadores = () => (
  <Tabla
    columnas={["Nombre", "Servicio", "Contacto"]}
    filas={CREADORES.map((c) => [
      <b key="n">{c.nombre}</b>,
      c.rol,
      c.href ? <Enlace key="l" nombre={c.href.includes("instagram.com") ? "Instagram" : new URL(c.href).hostname} href={c.href} className="" /> : "—",
    ])}
  />
)

const Links = ({ icono, titulo, links }: { icono: string; titulo: string; links: { nombre: string; href: string }[] }) => (
  <>
    <ConIcono icono={icono}><p><b>{titulo}</b></p></ConIcono>
    <div className="rejilla-botones">
      {links.map((l) => <Enlace key={l.nombre} {...l} />)}
    </div>
  </>
)

const Visuales = () => (
  <>
    <iframe
      className="hundido"
      src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VISUAL_ID}`}
      title="Visual de sinforma:/"
      allow="encrypted-media; picture-in-picture; fullscreen"
    />
    <div className="botones">
      <Enlace nombre="Ver en YouTube" href={`https://youtu.be/${YOUTUBE_VISUAL_ID}`} />
    </div>
  </>
)

function Secreto({ clave }: Props) {
  const { abrir, avisar, cerrar } = useSistema()
  function probar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const intento = String(new FormData(e.currentTarget).get("contrasena"))
    if (intento.trim().toLowerCase() !== CONTRASENA) return avisar(AVISOS.contrasenaMal)
    cerrar(clave)
    abrir("video")
  }
  return (
    <form onSubmit={probar}>
      <ConIcono icono="video">
        <p>Archivo multimedia recuperado — acceso restringido.</p>
        <div className="field-row-stacked">
          <label htmlFor="contrasena">Contraseña:</label>
          <input id="contrasena" name="contrasena" type="password" autoComplete="off" autoFocus />
        </div>
      </ConIcono>
      <div className="botones">
        <button type="submit">Aceptar</button>
        <button type="button" onClick={() => cerrar(clave)}>Cancelar</button>
      </div>
    </form>
  )
}

const About = () => (
  <>
    <div className="about">
      <img className="hundido" src={ABOUT.imagen} alt="Unko" />
      <dl>
        {ABOUT.datos.map((d) => (
          <div key={d.campo}>
            <dt>{d.campo}:</dt>
            <dd className={d.rojo ? "rojo" : ""}>{d.valor}</dd>
          </div>
        ))}
      </dl>
    </div>
    <div className="hundido about-texto" tabIndex={0}>
      {ABOUT.texto.map((p) => <p key={p}>{p}</p>)}
    </div>
  </>
)

function Cuenta() {
  const [ahora, setAhora] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const s = Math.floor((Date.parse(LANZAMIENTO.fecha) - ahora) / 1000)
  if (s <= 0) return <div className="cuenta"><div className="ya">YA SALIÓ</div></div>
  const partes: [number, string][] = [
    [Math.floor(s / 86400), "días"],
    [Math.floor(s / 3600) % 24, "horas"],
    [Math.floor(s / 60) % 60, "min"],
    [s % 60, "seg"],
  ]
  return (
    <div className="cuenta" role="timer">
      {partes.map(([n, unidad]) => (
        <div key={unidad}>
          <b>{String(n).padStart(2, "0")}</b>
          {unidad}
        </div>
      ))}
    </div>
  )
}

function Lanzamiento() {
  const { avisar, mudo } = useSistema()
  const audio = useRef<HTMLAudioElement>(null)
  const [suena, setSuena] = useState(false)
  function escuchar() {
    const a = audio.current
    if (!a) return avisar(AVISOS.sinLink("Escuchar 30 s"))
    if (suena) return a.pause()
    a.currentTime = 0
    a.play().catch(() => avisar(AVISOS.audioRoto))
  }
  return (
    <div className="lanzamiento">
      {LANZAMIENTO.portada ? (
        <img className="hundido portada" src={LANZAMIENTO.portada} alt={`Portada de ${LANZAMIENTO.nombre}`} />
      ) : (
        <div className="hundido portada sin-portada">portada aquí</div>
      )}
      <div>
        <fieldset>
          <legend>Nuevo lanzamiento</legend>
          <h2>{LANZAMIENTO.nombre}</h2>
          <p>{LANZAMIENTO.credito}</p>
          <Cuenta />
          <p>Sale el {FECHA_TEXTO}</p>
        </fieldset>
        <div className="botones izquierda">
          <Enlace nombre="Pre-save Spotify" href={LANZAMIENTO.spotify} />
          <Enlace nombre="Apple Music" href={LANZAMIENTO.appleMusic} />
          <button onClick={escuchar}>{suena ? "Detener" : "Escuchar 30 s"}</button>
        </div>
        {LANZAMIENTO.nota && <p className="gris">{LANZAMIENTO.nota}</p>}
        {LANZAMIENTO.preview && (
          <audio
            ref={audio}
            src={LANZAMIENTO.preview}
            preload="none"
            muted={mudo}
            onPlay={() => setSuena(true)}
            onPause={() => setSuena(false)}
            onTimeUpdate={(e) => e.currentTarget.currentTime >= 30 && e.currentTarget.pause()}
          />
        )}
      </div>
    </div>
  )
}

const Tienda = () => (
  <div className="hundido tienda">
    <img src="/icons/98/tienda.png" alt="Un maniquí" width={144} height={144} />
    <p>{TIENDA}</p>
  </div>
)

function Papelera() {
  const { abrir, avisar } = useSistema()
  return (
    <>
      <div className="hundido explorador">
        {PAPELERA.map((a) => (
          <button
            key={a.nombre}
            className="plano"
            onClick={() =>
              a.aviso
                ? avisar(a.aviso)
                : abrir("notas", { clave: `notas-${a.nombre}`, titulo: `${a.nombre} - Bloc de notas`, texto: a.texto })
            }
          >
            <img src={`/icons/98/${a.icono}.png`} alt="" width={48} height={48} />
            {a.nombre}
          </button>
        ))}
      </div>
      <div className="status-bar">
        <p className="status-bar-field">{PAPELERA.length} objeto(s)</p>
      </div>
    </>
  )
}

function Dialogo({ aviso, clave }: { aviso: Aviso; clave: string }) {
  const { abrir, cerrar } = useSistema()
  const { accion } = aviso
  return (
    <>
      <ConIcono icono={aviso.icono ?? "aviso"}>
        <p className="aviso-texto">{aviso.texto}</p>
      </ConIcono>
      <div className="botones centro">
        <button autoFocus onClick={() => cerrar(clave)}>Aceptar</button>
        {accion && (
          <button
            onClick={() => {
              cerrar(clave)
              abrir(accion.abre)
            }}
          >
            {accion.etiqueta}
          </button>
        )}
      </div>
    </>
  )
}

export const PROGRAMAS: Record<AppId, (p: Props) => ReactNode> = {
  mundo: () => <Mundo />,
  bienvenida: ({ clave }) => <Portal clave={clave} />,
  gracias: ({ clave }) => <Gracias clave={clave} />,
  imagen: () => <Visor {...ILUSTRACION} />,
  luna: () => <Luna />,
  manifiesto: () => <Notas texto={MANIFIESTO} />,
  glosario: () => <Glosario />,
  galeria: () => <Galeria />,
  apoya: (p) => <Apoya {...p} />,
  servidores: () => <Servidores />,
  reproductor: () => <Reproductor />,
  escucha: () => <Links icono="cdrom" titulo="♪ ESCUCHA LA ESTÁTICA ♪" links={PLATAFORMAS} />,
  visuales: () => <Visuales />,
  secreto: (p) => <Secreto {...p} />,
  creadores: () => <Creadores />,
  about: () => <About />,
  espejo: () => <Links icono="mirror" titulo="✧ descubre más sobre unko ✧" links={REDES} />,
  lanzamiento: () => <Lanzamiento />,
  tienda: () => <Tienda />,
  buscarecuerdos: () => <Buscarecuerdos />,
  juego: () => <Juego />,
  nocorras: () => <NoCorras />,
  papelera: () => <Papelera />,
  visor: ({ datos }) => <Visor nombre={datos.titulo ?? ""} src={datos.src ?? ""} zoom={datos.zoom} foco={datos.foco} />,
  notas: ({ datos }) => <Notas texto={datos.texto ?? ""} />,
  video: () => <video className="hundido secreto" src={VIDEO_SECRETO} controls autoPlay playsInline />,
  aviso: ({ datos, clave }) => datos.aviso && <Dialogo aviso={datos.aviso} clave={clave} />,
}
