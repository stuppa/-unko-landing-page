import { readFile } from "node:fs/promises"
import { join } from "node:path"
import sharp from "sharp"
import LETRAS from "./medallon-letras.json"

// El medallón de Baphomet con el nombre de quien se suscribe, en GIF.
// medallon.webp son los cuadros del balanceo, uno abajo del otro y sin el nombre (cómo se hicieron: originales/LEEME.txt).
// Las letras van como dibujos y no como tipografía, porque el servidor no tiene ninguna instalada.

const ANCHO = 264, ALTO = 310, CUADROS = 16
const RADIO = 126, CX = 132, CY = 180.2 // dónde quedó el disco en cada cuadro
const giro = (i: number) => 0.62 * Math.sin((2 * Math.PI * i) / CUADROS)

const GENERICOS = /^(hola|hello|info|contacto?|admin|ventas|sales|support|soporte|ayuda|mail|email|correo|no|noreply|test|prueba|office|oficina|team|equipo|web|webmaster|newsletter|spam)$/

// para partir los que vienen pegados: "rafaelcontreras" → "rafael"
const NOMBRES = `abigail abraham adrian adriana agustin alan alberto alejandra alejandro alexa alexander alexis alfonso alfredo alicia alma alondra alvaro amanda
andrea andres angel angela angelica anthony antonia antonio araceli ariana armando arturo ashley beatriz benjamin berenice brandon brenda brian bruno
camila carla carlos carmen carolina catalina cecilia cesar christian christopher clara claudia cristian cristina cynthia daniel daniela david diana
diego edgar eduardo elena elizabeth emilia emiliano emilio emma emmanuel enrique erick erika ernesto esmeralda esteban esther eugenia eugenio fabian
fabiola fatima felipe fernanda fernando francisca francisco frida gabriel gabriela gael gerardo gilberto giovanni gloria gonzalo graciela guadalupe
guillermo gustavo hector hernan hugo ignacio irene isaac isabel isabella ismael israel itzel ivan ivonne jaime jair james javier jazmin jennifer
jessica jesus jimena joaquin joel johan john jonathan jorge jose joseph josue juan juana julia julian juliana julieta julio karen karina karla
katherine kevin laura leonardo leonel leslie leticia lilia liliana lorena lorenzo lucas lucero lucia luciana luis luisa luna magdalena manuel marcela
marcelo marco marcos margarita maria mariana mariano maribel mario marisol martha martin mateo matias mauricio maximiliano mayra melanie melissa
mercedes michael michelle miguel miranda miriam moises monica monserrat montserrat nadia nancy natalia nicolas nicole norma octavio olivia omar oscar
pablo paola patricia patricio paula paulina pedro perla rafael ramiro ramon raquel raul rebeca regina renata rene ricardo roberto rocio rodolfo
rodrigo rogelio ruben salvador samantha samuel sandra santiago sara sarah saul sebastian sergio silvia sofia sonia stephanie susana tania teresa tomas
valentina valeria vanessa veronica vicente victor victoria virginia viviana william xavier ximena yahir yolanda zaira`.split(/\s/)

/** "luna.perez92@…" → "Luna". Si del correo no sale un nombre, regresa "". */
export function nombreDe(correo: string) {
  const partes = correo.split("@")[0].split("+")[0].toLowerCase().split(/[^a-z]+/).filter(Boolean)
  const parte = partes.find((p) => p.length > 2) ?? partes.find((p) => p.length > 1) ?? ""
  const conocido = parte.length > 8 && NOMBRES.filter((n) => parte.startsWith(n)).sort((a, b) => b.length - a.length)[0]
  const nombre = conocido || parte.slice(0, 18)
  return GENERICOS.test(nombre) ? "" : nombre.replace(/^./, (c) => c.toUpperCase())
}

const R = RADIO * 0.8175 // el centro de la franja
const glifo = (c: string) => (LETRAS as unknown as Record<string, [ancho: number, dibujo: string]>)[c] ?? [40, ""]

/** Reparte un texto en la franja, centrado arriba o abajo. `k`: tamaño. */
function enArco(texto: string, k: number, abajo = false) {
  const anchos = [...texto].map((c) => glifo(c)[0] * k + 1.4)
  let x = -anchos.reduce((a, b) => a + b, 0) / 2
  return [...texto].map((c, i) => {
    const ang = (x + anchos[i] / 2) / R
    x += anchos[i]
    const grados = ((abajo ? -ang : ang) * 180) / Math.PI
    // 35 = media mayúscula: la centra en la franja
    return { x: Math.sin(ang), d: glifo(c)[1], pos: `translate(${Math.sin(ang) * R} ${(abajo ? 1 : -1) * Math.cos(ang) * R}) rotate(${grados}) scale(${k}) translate(${-glifo(c)[0] / 2} 35)` }
  })
}

function grabado(letras: ReturnType<typeof enArco>, cuadro: number) {
  const c = Math.cos(giro(cuadro)), s = Math.sin(giro(cuadro))
  const una = ({ x, d, pos }: (typeof letras)[number]) => {
    const luz = 0.28 + Math.exp(-((x * c + 0.35 - s * 2.4) ** 2) / 0.16) // el brillo le pasa por encima conforme gira
    const oro = [[176, 255], [124, 240], [46, 178]].map(([a, b]) => Math.round(a + (b - a) * Math.min(1, luz)))
    // sombra, filo con luz y letra
    return [["#140b02", 1.4, 1.6], ["#fff0b4", -0.6, -0.7], [`rgb(${oro})`, 0, 0]].map(([color, dx, dy]) => `<path transform="translate(${dx} ${dy}) ${pos}" d="${d}" fill="${color}"/>`).join("")
  }
  return `<g transform="translate(${CX - s * 0.055 * RADIO} ${CY + cuadro * ALTO}) scale(${c} 1)">${letras.map(una).join("")}</g>`
}

/** El GIF. Sin nombre dice SIN NOMBRE. */
export async function medallon(nombre: string) {
  const letras = [...enArco((nombre || "sin nombre").toUpperCase(), 0.28), ...enArco("UNKOWORLD", 0.215, true)]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO * CUADROS}">${Array.from({ length: CUADROS }, (_, i) => grabado(letras, i)).join("")}</svg>`
  const { data, info } = await sharp(await readFile(join(process.cwd(), "lib/medallon.webp"))).composite([{ input: Buffer.from(svg) }]).raw().toBuffer({ resolveWithObject: true })
  return sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels as 4, pageHeight: ALTO } })
    .gif({ delay: Array(CUADROS).fill(130), loop: 0, colours: 64, dither: 0, effort: 3 })
    .toBuffer()
}
