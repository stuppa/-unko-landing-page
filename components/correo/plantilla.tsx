import type { CSSProperties, ReactNode } from "react"
import type { Mensaje } from "./mensaje"

// La plantilla de los correos de UNKO; el contenido se escribe en /admin. Un correo no es una página: solo tablas y estilos en línea,
// y todo lo que se mueve es un GIF (public/correo/), porque Gmail borra las animaciones de CSS.
// Modo oscuro: Gmail voltea los colores del texto y de los fondos lisos, pero no las imágenes ni los degradados. Por eso lo que se lee
// va siempre sobre un color liso (cambian juntos); encima de las estrellas solo van imágenes y rojo, que volteado sigue siendo rojo.

const SITIO = "https://www.unko.world"

const TIMES = '"Times New Roman", Times, serif'
const SISTEMA = '"MS Sans Serif", Tahoma, Arial, sans-serif'
const SALIENTE = { borderStyle: "solid", borderWidth: 2, borderColor: "#ffffff #404040 #404040 #ffffff" }
const HUNDIDO = { borderStyle: "solid", borderWidth: 2, borderColor: "#808080 #ffffff #ffffff #808080" }
const NEGRO = "linear-gradient(#000000, #000000)" // así el modo oscuro no lo vuelve blanco

const ICONOS = [
  { icono: "music", texto: "Música" },
  { icono: "art", texto: "Galería" },
  { icono: "manifesto", texto: "Manifiesto" },
  { icono: "juego", texto: "Juegos" },
]

/** Tabla de acomodo: es la única forma de que se vea igual en todos los lectores de correo. */
function Tabla({ children, style, fondo }: { children: ReactNode; style?: CSSProperties; fondo?: string }) {
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} style={style} {...(fondo ? { background: fondo } : {})}>
      <tbody>{children}</tbody>
    </table>
  )
}

const Fila = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <tr>
    <td align="center" style={style}>{children}</td>
  </tr>
)

/** El correo ya en HTML. */
export async function pintar(m: Mensaje, opciones: Omit<Parameters<typeof Correo>[0], "m"> = {}) {
  const { renderToStaticMarkup } = await import("react-dom/server") // Next no deja importarlo arriba
  // React agrega precargas de imágenes; en un correo estorban
  return "<!DOCTYPE html>" + renderToStaticMarkup(<Correo m={m} {...opciones} />).replace(/<link rel="preload"[^>]*>/g, "")
}

/**
 * `sitio`: de dónde salen las imágenes. `baja`: link para darse de baja; en los Broadcasts de Resend es {{{RESEND_UNSUBSCRIBE_URL}}}.
 * `medallon`: su imagen y el nombre que trae grabado; va en lugar de la foto y las lunas.
 */
export function Correo({ m, sitio = SITIO, baja, medallon }: { m: Mensaje; sitio?: string; baja?: string; medallon?: { src: string; nombre: string } }) {
  const titulo = m.letrero ? m.asunto : m.titulo
  const lista = m.lista.split("\n").map((l) => l.trim()).filter(Boolean)
  const gif = (nombre: string) => `${sitio}/correo/${nombre}.gif`
  const icono = (nombre: string) => `${sitio}/icons/98/${nombre}.png`
  const foto: CSSProperties = { display: "block", width: "100%", height: "auto", border: 0 }

  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{m.asunto}</title>
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: "#057372" }}>
        {/* lo que se lee junto al asunto en la bandeja */}
        <div style={{ display: "none", maxHeight: 0, overflow: "hidden" }}>{m.frase || m.texto.slice(0, 120)}</div>
        <Tabla style={{ backgroundColor: "#057372" }}>
          <Fila style={{ padding: "20px 8px" }}>
            <Tabla style={{ maxWidth: 600, margin: "0 auto", backgroundColor: "#c0c0c0", ...SALIENTE }}>
              {/* barra de título */}
              <Fila style={{ padding: 2 }}>
                <Tabla style={{ backgroundColor: "#000080" }}>
                  <tr>
                    <td width={24} style={{ padding: "4px 0 4px 5px" }}>
                      <img src={icono("sobre")} alt="" width={16} height={16} style={{ display: "block" }} />
                    </td>
                    <td align="left" style={{ font: `bold 13px ${SISTEMA}`, color: "#ffffff" }}>Tienes un mensaje</td>
                    <td align="right" style={{ padding: "3px 4px" }}>
                      {["_", "□", "×"].map((c) => (
                        <span key={c} aria-hidden="true" style={{ display: "inline-block", width: 14, marginLeft: 2, backgroundColor: "#c0c0c0", color: "#000000", font: `bold 11px/12px ${SISTEMA}`, textAlign: "center", ...SALIENTE, borderWidth: 1 }}>{c}</span>
                      ))}
                    </td>
                  </tr>
                </Tabla>
              </Fila>
              {/* encabezado del mensaje */}
              <Fila style={{ padding: "6px 10px 8px" }}>
                <Tabla>
                  {[["De:", "UNKO, desde el limbo digital"], ["Para:", medallon?.nombre || "ti"], ["Asunto:", m.asunto]].map(([campo, valor]) => (
                    <tr key={campo}>
                      <td align="left" width={62} style={{ padding: "1px 0", font: `bold 13px ${SISTEMA}`, color: "#000000" }}>{campo}</td>
                      <td align="left" style={{ padding: "1px 0", font: `13px ${SISTEMA}`, color: "#000000" }}>{valor}</td>
                    </tr>
                  ))}
                </Tabla>
              </Fila>
              {/* la página */}
              <Fila style={{ padding: "0 4px 4px" }}>
                <Tabla fondo={gif("estrellas")} style={{ backgroundColor: "#000000", backgroundImage: `url(${gif("estrellas")})`, ...HUNDIDO }}>
                  <Fila>
                    <img src={gif("marquesina")} alt="★ UNKO.WORLD necesita tu ayuda!! ★" width={560} style={foto} />
                  </Fila>
                  <Fila style={{ padding: "22px 16px 14px", font: `bold 44px/1.05 ${TIMES}`, color: "#ff1a1a" }}>
                    {m.letrero ? <img src={gif(m.letrero)} alt={titulo} width={460} style={{ ...foto, maxWidth: 460, margin: "0 auto", color: "#ff1a1a", font: `bold 38px ${TIMES}` }} /> : titulo}
                  </Fila>
                  {medallon ? (
                    <Fila><img src={medallon.src} alt={`Medallón de oro con un macho cabrío. Dice ${medallon.nombre.toUpperCase() || "SIN NOMBRE"}.`} width={264} style={{ ...foto, maxWidth: 264, margin: "0 auto", color: "#d9a93a", font: `bold 20px ${TIMES}` }} /></Fila>
                  ) : (
                  <Fila style={{ padding: "0 10px" }}>
                    <Tabla>
                      <tr>
                        <td width="19%" align="center"><img src={gif("luna")} alt="" width={100} style={foto} /></td>
                        <td align="center" style={{ padding: "0 10px" }}>
                          <img src={m.imagen || gif("saluda")} alt={m.imagen ? "" : "Unko saluda con las dos manos"} width={320} style={{ ...foto, boxSizing: "border-box", maxWidth: 328, margin: "0 auto", border: "4px ridge #c0c0c0" }} />
                        </td>
                        <td width="19%" align="center"><img src={gif("luna")} alt="" width={100} style={foto} /></td>
                      </tr>
                    </Tabla>
                  </Fila>
                  )}
                  {(m.frase || m.texto || lista.length > 0) && (
                    <Fila style={{ padding: "18px 10px 20px" }}>
                      <Tabla style={{ maxWidth: 500, margin: "0 auto", backgroundColor: "#c0c0c0", ...SALIENTE }}>
                        <tr>
                          <td align="left" style={{ padding: "4px 7px", backgroundColor: "#000080", font: `bold 13px ${SISTEMA}`, color: "#ffffff" }}>{medallon ? "medallon" : "mensaje"}.txt - Bloc de notas</td>
                        </tr>
                        <tr>
                          <td align="left" style={{ padding: "16px 16px 18px", backgroundColor: "#ffffff", font: `18px/1.45 ${TIMES}`, color: "#000000", ...HUNDIDO }}>
                            {m.frase && <div style={{ paddingBottom: 12, font: `bold 25px/1.2 ${TIMES}`, color: "#c00000" }}>{m.frase}</div>}
                            {m.texto.split("\n").map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}
                            {lista.length > 0 && (
                              <table role="presentation" cellPadding={0} cellSpacing={0} border={0} style={{ marginTop: 12 }}>
                                <tbody>
                                  {lista.map((l, i) => (
                                    <tr key={i}>
                                      <td style={{ padding: "5px 10px 5px 0" }}><img src={gif(m.sello)} alt="★" width={60} style={{ display: "block", color: "#c00000" }} /></td>
                                      <td align="left" style={{ font: `bold 20px/1.2 ${TIMES}`, color: "#000080" }}>{l}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </td>
                        </tr>
                      </Tabla>
                    </Fila>
                  )}
                  <Fila><img src={gif("arcoiris")} alt="" width={560} style={foto} /></Fila>
                  {m.boton && m.link && (
                    <Fila style={{ padding: "24px 16px" }}>
                      <a href={m.link} style={{ display: "inline-block", padding: "11px 20px", backgroundColor: "#c0c0c0", color: "#000080", font: `bold 19px ${TIMES}`, textDecoration: "underline", ...SALIENTE, borderWidth: 3 }}>
                        » {m.boton} «
                      </a>
                    </Fila>
                  )}
                  <Fila style={{ padding: "0 10px 20px" }}>
                    <Tabla style={{ maxWidth: 420, margin: "0 auto", backgroundColor: "#c0c0c0", ...SALIENTE }}>
                      <tr>
                        {ICONOS.map((i) => (
                          <td key={i.icono} width="25%" align="center" style={{ padding: "8px 0", font: `13px ${SISTEMA}`, color: "#000000" }}>
                            <a href={SITIO} style={{ color: "#000000", textDecoration: "none" }}>
                              <img src={icono(i.icono)} alt="" width={40} height={40} style={{ display: "block", margin: "0 auto 5px", border: 0 }} />
                              {i.texto}
                            </a>
                          </td>
                        ))}
                      </tr>
                    </Tabla>
                  </Fila>
                  <Fila style={{ backgroundImage: NEGRO, padding: "14px 0 4px" }}>
                    <img src={gif("ojos")} alt="" width={240} style={{ display: "block", border: 0 }} />
                  </Fila>
                  <Fila style={{ backgroundImage: NEGRO, padding: "0 0 16px", font: `italic 17px ${TIMES}`, color: "#ff1a1a" }}>
                    te estoy viendo
                  </Fila>
                </Tabla>
              </Fila>
              {/* barra de estado */}
              <Fila style={{ padding: "2px 10px 10px", font: `12px/1.5 ${SISTEMA}`, color: "#000000" }}>
                Mejor visto en UNKO 98 a 800 × 600.
                <br />
                Te llegó este correo porque te suscribiste en unko.world.
                {medallon && <> Te escribiremos poco: cuando haya merch, música nueva o algo cambie. Cada aviso trae su link para darte de baja.</>}
                {baja && <> <a href={baja} style={{ color: "#000080" }}>Darme de baja</a></>}
              </Fila>
            </Tabla>
          </Fila>
        </Tabla>
      </body>
    </html>
  )
}
