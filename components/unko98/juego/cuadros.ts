// Las ventanas de texto, pintadas dentro de la imagen como en un juego de PS1:
// degradado azul en diagonal, marco gris redondeado y letra bitmap blanca con sombra.
// Son las mismas ventanas "ff7-Unko" de unkoworld. Luego todo pasa por la cinta.
import type { UI, Zona } from "./motor"

export const LETRA = '11px "Pixelated MS Sans Serif", "Unko Pixel Acentos", monospace'
const RENGLON = 13
const ORO = "#e8c860"

// La manita de los menús de PS1, pixel por pixel: X = contorno, w = guante
const MANITA = [
  "..XXXX......",
  ".XwwwwXXXXX.",
  "XwwwwwwwwwwX",
  "XwwwwwXXXXX.",
  "XwwwwwwX....",
  "XwwwwwwX....",
  ".XwwwwX.....",
  "..XXXX......",
]

function ventana(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const anillo = (i: number, color: string | CanvasGradient) => {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x + i, y + i, w - i * 2, h - i * 2, Math.max(1, 4 - i))
    c.fill()
  }
  anillo(0, "#16161e")
  anillo(1, "#dcdce4")
  anillo(2, "#8e8ea0")
  const fondo = c.createLinearGradient(x, y, x + w * 0.8, y + h * 1.6)
  fondo.addColorStop(0, "#1414b8")
  fondo.addColorStop(1, "#00001c")
  anillo(3, fondo)
}

function texto(c: CanvasRenderingContext2D, t: string, x: number, y: number, color = "#ececf2", alinear: CanvasTextAlign = "left") {
  c.textAlign = alinear
  c.fillStyle = "#101018"
  c.fillText(t, x + 1, y + 1)
  c.fillStyle = color
  c.fillText(t, x, y)
}

function manita(c: CanvasRenderingContext2D, x: number, y: number) {
  MANITA.forEach((fila, j) => [...fila].forEach((p, i) => {
    if (p === ".") return
    c.fillStyle = p === "X" ? "#101018" : "#f4f4f8"
    c.fillRect(x + i, y + j, 1, 1)
  }))
}

function partir(c: CanvasRenderingContext2D, t: string, ancho: number) {
  const lineas: string[] = []
  for (const parrafo of t.split("\n")) {
    let linea = ""
    for (const palabra of parrafo.split(" ")) {
      const prueba = linea ? `${linea} ${palabra}` : palabra
      if (linea && c.measureText(prueba).width > ancho) {
        lineas.push(linea)
        linea = palabra
      } else linea = prueba
    }
    lineas.push(linea)
  }
  return lineas
}

/** Pinta la interfaz y devuelve dónde quedó cada cosa que se puede elegir (en fracciones de la imagen). */
export function dibujarUI(c: CanvasRenderingContext2D, w: number, h: number, ui: UI, marcado: number): Zona[] {
  c.font = LETRA
  c.textBaseline = "alphabetic"
  c.wordSpacing = "3px" // el espacio de esta letra es de 1 pixel; el sitio hace lo mismo con word-spacing
  const zonas: Zona[] = []
  const zona = (x: number, y: number, zw: number, zh: number, etiqueta: string, valor: number, queda = false) =>
    zonas.push({ x: x / w, y: y / h, w: zw / w, h: zh / h, etiqueta, valor, queda })

  if (ui.frase) { // los finales: máquina de escribir, blanca, del tamaño que quepa
    const lineas = ui.frase.split("\n")
    let t = Math.round(Math.min(w, h) * 0.085)
    const medir = () => (c.font = `bold ${t}px "Courier New", Courier, "Liberation Mono", monospace`, Math.max(...lineas.map((l) => c.measureText(l).width)))
    while (t > 9 && medir() > w * 0.9) t--
    const salto = Math.round(t * 1.4)
    lineas.forEach((l, i) => texto(c, l, w / 2, Math.round(h / 2 + (i - (lineas.length - 1) / 2) * salto + t * 0.35), "#f6f4ee", "center"))
    c.font = LETRA
  }

  if (ui.hud) { // como el letrero de la cámara
    texto(c, "sinforma:/", 8, 15)
    texto(c, "03:33", w - 22, 15, "#ffa040", "right")
  }

  const ancho = Math.min(w - 12, 300)
  const x0 = Math.round((w - ancho) / 2)
  let abajo = h - 6 // aquí se apilan las ventanas, de abajo hacia arriba

  const d = ui.dialogo
  const o = ui.objeto
  if (d || o) {
    const lineas = partir(c, d ? d.texto : o!.texto, ancho - 18)
    const extra = o ? 1 : 0
    const alto = 9 + RENGLON * (1 + lineas.length + extra) + 2
    const y = abajo - alto
    ventana(c, x0, y, ancho, alto)
    if (d) texto(c, d.quien, x0 + 9, y + 15, "#c8c8e0")
    else texto(c, `OBJETO ${o!.n}/4   ${o!.nombre}`, x0 + 9, y + 15, ORO)
    let quedan = d ? d.letras : Infinity
    lineas.forEach((l, i) => {
      texto(c, l.slice(0, Math.max(0, quedan)), x0 + 9, y + 15 + RENGLON * (i + 1))
      quedan -= l.length + 1
    })
    if (o) {
      const etiqueta = o.n < 4 ? "siguiente" : "dejarlo"
      const tx = x0 + ancho - 12
      const ty = y + 15 + RENGLON * (lineas.length + 1)
      texto(c, etiqueta, tx, ty, "#ececf2", "right")
      manita(c, tx - c.measureText(etiqueta).width - 15, ty - 8)
      zona(x0 + ancho / 2, ty - 11, ancho / 2, 15, etiqueta, 0)
    }
    abajo = y - 3
  }

  if (ui.opciones) { // ventana chica a la derecha, encima del diálogo
    const ow = Math.max(...ui.opciones.map((t) => c.measureText(t).width)) + 34
    const oh = 8 + ui.opciones.length * RENGLON + 2
    const ox = x0 + ancho - ow
    const oy = abajo - oh
    ventana(c, ox, oy, ow, oh)
    ui.opciones.forEach((t, i) => {
      const ty = oy + 14 + i * RENGLON
      texto(c, t, ox + 22, ty)
      if (i === marcado) manita(c, ox + 6, ty - 8)
      zona(ox, ty - 11, ow, RENGLON, t, i)
    })
  }

  if (ui.cuerpo !== null) {
    const titulo = "Selecciona tu cuerpo"
    const tw = Math.max(c.measureText(titulo).width, c.measureText(ui.cuerpo).width) + 28
    ventana(c, Math.round((w - tw) / 2), 22, tw, 36)
    texto(c, titulo, w / 2, 37, "#ececf2", "center")
    texto(c, ui.cuerpo, w / 2, 50, "#ffb0b8", "center")
    const flecha = (lado: number, valor: number, i: number) => { // triángulos de 1 bit
      const cx = lado < 0 ? 16 : w - 16
      const cy = Math.round(h * 0.48)
      c.fillStyle = "#101018"
      c.beginPath(); c.moveTo(cx + lado * 7 + 1, cy + 1); c.lineTo(cx - lado * 6 + 1, cy - 9 + 1); c.lineTo(cx - lado * 6 + 1, cy + 9 + 1); c.fill()
      c.fillStyle = marcado === i ? "#ffffff" : "#b8b8c8"
      c.beginPath(); c.moveTo(cx + lado * 7, cy); c.lineTo(cx - lado * 6, cy - 9); c.lineTo(cx - lado * 6, cy + 9); c.fill()
      zona(cx - 16, cy - 20, 32, 40, lado < 0 ? "Anterior" : "Siguiente", valor, true)
    }
    flecha(-1, -1, 0)
    flecha(1, 1, 1)
    const ew = c.measureText("este").width + 34
    const ex = Math.round((w - ew) / 2)
    ventana(c, ex, h - 30, ew, 22)
    texto(c, "este", ex + 22, h - 15)
    if (marcado === 2) manita(c, ex + 6, h - 23)
    zona(ex, h - 30, ew, 22, "este", 0)
  }
  return zonas
}
