// UNKO, sus cosas y los cuartos. Todo hecho con pocas caras y texturas de 64 px pintadas a mano.
import * as THREE from "three"
import { LETRA } from "./cuadros"
import { mat, type Escena, type Luz, type Ps1 } from "./motor"

// ── Texturas ───────────────────────────────────────────────────────
type C2 = CanvasRenderingContext2D
let semilla = 7
const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646
const entre = (a: number, b: number) => a + azar() * (b - a)

function aTextura(c: HTMLCanvasElement, rx = 1, ry = rx) {
  const t = new THREE.CanvasTexture(c)
  t.magFilter = t.minFilter = THREE.NearestFilter
  t.generateMipmaps = false
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.userData = { rx, ry }
  return t
}
function pintura(w: number, h: number, pinta: (c: C2) => void) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const x = c.getContext("2d")!
  x.imageSmoothingEnabled = false
  pinta(x)
  return c
}
/** Mugre: cada texel sube o baja un poco de brillo. */
function mugre(c: C2, fuerza = 26) {
  const d = c.getImageData(0, 0, c.canvas.width, c.canvas.height)
  for (let i = 0; i < d.data.length; i += 4) {
    const n = (azar() - 0.5) * fuerza
    for (let k = 0; k < 3; k++) d.data[i + k] += n
  }
  c.putImageData(d, 0, 0)
}
function lisa(color: string, fuerza = 26, extra?: (c: C2) => void, w = 64, h = 64) {
  const grande = pintura(w, h, (c) => {
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    extra?.(c)
    mugre(c, fuerza)
  })
  // se guarda a la mitad: texeles gordos y un poco sucios, como en la consola
  return aTextura(pintura(w / 2, h / 2, (c) => {
    c.imageSmoothingEnabled = true
    c.drawImage(grande, 0, 0, w / 2, h / 2)
  }))
}
/** Chorreadas de humedad que bajan desde arriba. */
function humedad(c: C2, n = 7) {
  for (let i = 0; i < n; i++) {
    const x = entre(0, 64), a = entre(10, 64)
    c.fillStyle = "rgba(20,16,6,.28)"
    c.fillRect(x, 0, entre(2, 6), a)
    c.fillRect(x + 1, a, 2, entre(2, 8))
  }
}

const memoria = new Map<string, THREE.Texture>()
const una = (k: string, f: () => THREE.Texture) => memoria.get(k) ?? (memoria.set(k, f()), memoria.get(k)!)

const T = {
  // tapiz con ojitos, amarillo enfermo, con humedad
  ojos: () => una("ojosTapiz", () => lisa("#5d6038", 30, (c) => {
    for (let x = 0; x < 64; x += 16) { c.fillStyle = "#4c5030"; c.fillRect(x, 0, 6, 64) }
    for (let y = 6; y < 64; y += 21) for (let x = 4 + (y % 2) * 16; x < 64; x += 32) {
      c.fillStyle = "#c8c2a0"; c.fillRect(x, y + 1, 9, 3); c.fillRect(x + 2, y, 5, 5)
      c.fillStyle = "#7a1010"; c.fillRect(x + 3, y + 1, 3, 3)
      c.fillStyle = "#100808"; c.fillRect(x + 4, y + 2, 1, 1)
    }
    humedad(c)
  })),
  // celosía como la de la foto de pascua
  celosia: () => una("celosia", () => lisa("#b4b0a2", 34, (c) => {
    c.fillStyle = "#1c1a1c"
    for (let y = 0; y < 64; y += 16) for (let x = 0; x < 64; x += 16) {
      c.beginPath(); c.moveTo(x + 8, y + 2); c.lineTo(x + 14, y + 8); c.lineTo(x + 8, y + 14); c.lineTo(x + 2, y + 8); c.fill()
    }
    humedad(c, 5)
  })),
  linoleo: () => una("linoleo", () => lisa("#66644f", 40, (c) => {
    c.fillStyle = "#1a1914"
    for (let y = 0; y < 64; y += 16) for (let x = (y / 16) % 2 ? 16 : 0; x < 64; x += 32) c.fillRect(x, y, 16, 16)
    for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(60,40,10,.25)"; c.beginPath(); c.arc(entre(0, 64), entre(0, 64), entre(3, 9), 0, 7); c.fill() }
  })),
  colchon: () => una("colchon", () => lisa("#8a8670", 30, (c) => {
    c.fillStyle = "rgba(90,60,20,.45)"; c.beginPath(); c.ellipse(38, 30, 14, 9, 0.4, 0, 7); c.fill()
    c.fillStyle = "rgba(60,30,10,.35)"; c.beginPath(); c.ellipse(20, 44, 6, 4, 0, 0, 7); c.fill()
  })),
  garabato: () => una("garabato", () => aTextura(pintura(128, 96, (c) => {
    c.fillStyle = "#7a0c0c"
    for (let i = 0; i < 13; i++) {
      c.save(); c.translate(entre(-10, 70), 8 + i * 7 + entre(-2, 2)); c.rotate(entre(-0.12, 0.12))
      c.font = `${Math.floor(entre(7, 11))}px monospace`; c.fillText("no corras", 0, 0); c.restore()
    }
  }))),
  tapiz: () => una("tapiz", () => lisa("#2f5a58", 22, (c) => {
    for (let x = 0; x < 64; x += 16) { c.fillStyle = "#27504f"; c.fillRect(x, 0, 7, 64) }
    for (let y = 8; y < 64; y += 32) for (let x = 3; x < 64; x += 32) { // lunitas
      c.fillStyle = "#6f9a86"; c.fillRect(x, y, 5, 7)
      c.fillStyle = "#27504f"; c.fillRect(x + 2, y + 1, 4, 5)
    }
  })),
  tapizSala: () => una("tapizSala", () => lisa("#2c4a5e", 22, (c) => {
    for (let x = 0; x < 64; x += 8) { c.fillStyle = x % 16 ? "#243e52" : "#35566a"; c.fillRect(x, 0, 2, 64) }
  })),
  piso: () => una("piso", () => lisa("#4a3026", 30, (c) => {
    for (let y = 0; y < 64; y += 16) {
      c.fillStyle = ["#533628", "#432a22", "#4d3227", "#3f2820"][y / 16]
      c.fillRect(0, y, 64, 16)
      c.fillStyle = "#1f120f"
      c.fillRect(0, y, 64, 1)
      c.fillRect((y * 5) % 64, y, 1, 16)
    }
  })),
  techo: () => una("techo", () => lisa("#1c2b33", 14)),
  alfombra: () => una("alfombra", () => lisa("#5a1a2a", 34, (c) => {
    c.strokeStyle = "#a08040"; c.lineWidth = 2; c.strokeRect(4, 4, 56, 56)
    c.strokeStyle = "#2c0d18"; c.strokeRect(10, 10, 44, 44)
  })),
  madera: () => una("madera", () => lisa("#6a4224", 30, (c) => {
    for (let y = 0; y < 64; y += 5) { c.fillStyle = "#54331c"; c.fillRect(0, y + entre(0, 2), 64, 1) }
  })),
  palo: () => una("palo", () => lisa("#b98a5c", 20, (c) => {
    for (let x = 0; x < 64; x += 3) { c.fillStyle = "#8f6238"; c.fillRect(x, entre(0, 30), 1, entre(12, 40)) }
  })),
  cruda: () => una("cruda", () => lisa("#8d2226", 26, (c) => {
    for (let y = 0; y < 64; y += 2) { c.fillStyle = azar() > 0.5 ? "#3d0a10" : "#c04444"; c.fillRect(entre(-20, 40), y, entre(16, 50), 1) }
  })),
  venas: () => una("venas", () => lisa("#d9d5cb", 12, (c) => {
    c.strokeStyle = "#2a2226"
    for (let i = 0; i < 9; i++) {
      let x = entre(0, 64), y = entre(0, 64)
      c.beginPath(); c.moveTo(x, y)
      for (let k = 0; k < 5; k++) c.lineTo((x += entre(-9, 9)), (y += entre(-9, 9)))
      c.stroke()
    }
  })),
  piel: () => una("piel", () => lisa("#c4bcba", 10)),
  mezclilla: () => una("mezclilla", () => lisa("#1b2348", 22)),
  medias: () => una("medias", () => lisa("#17121a", 12, (c) => {
    for (let y = 0; y < 64; y += 16) { c.fillStyle = "#b04a38"; c.fillRect(0, y, 64, 8) }
  })),
  playera: (color: string) => una("playera" + color, () => lisa(color, 20, (c) => {
    c.fillStyle = "#d9b52a"
    c.beginPath(); c.arc(32, 25, 9, 0, 7); c.fill()
    c.strokeStyle = c.fillStyle = "#1c1408"
    for (const x of [28, 36]) { c.fillRect(x - 2, 21, 1, 1); c.fillRect(x - 1, 22, 1, 1); c.fillRect(x, 21, 1, 1); c.fillRect(x - 2, 23, 1, 1); c.fillRect(x, 23, 1, 1) }
    c.fillRect(27, 28, 11, 1); c.fillRect(29, 29, 7, 1)
  })),
  tela: (color: string) => una("tela" + color, () => lisa(color, 24, (c) => {
    for (let i = 0; i < 14; i++) { c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(entre(0, 60), entre(0, 60), entre(1, 3), entre(8, 30)) }
  })),
  puerta: () => una("puerta", () => lisa("#3a2016", 20, (c) => {
    c.strokeStyle = "#1a0c08"; c.lineWidth = 2
    c.strokeRect(10, 6, 44, 22); c.strokeRect(10, 34, 44, 24)
  })),
  poster: () => una("poster", () => aTextura(pintura(48, 64, (c) => {
    c.fillStyle = "#060c10"; c.fillRect(0, 0, 48, 64)
    c.fillStyle = "#123c40"; c.fillRect(14, 4, 22, 46)
    c.fillStyle = "#7df0e0"; c.fillRect(22, 12, 6, 7); c.fillRect(20, 19, 10, 16); c.fillRect(21, 35, 3, 13); c.fillRect(26, 35, 3, 13)
    c.font = "9px monospace"; c.fillStyle = "#5ff09a"; c.fillText("sinforma:/", 1, 60, 46)
  }))),
  luna: () => una("luna", () => aTextura(pintura(48, 48, (c) => {
    c.fillStyle = "#e9e2c4"; c.beginPath(); c.arc(24, 24, 22, 0, 7); c.fill()
    c.fillStyle = "#c2b994"
    for (const [x, y, r] of [[16, 16, 5], [31, 22, 4], [20, 33, 6], [34, 34, 3]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
  }))),
  cielo: () => una("cielo", () => aTextura(pintura(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, "#070a1c"); g.addColorStop(0.55, "#123a4a"); g.addColorStop(1, "#1c5a5c")
    c.fillStyle = g; c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(90,130,150,${entre(0.03, 0.12)})`; c.fillRect(entre(-40, 500), entre(30, 180), entre(20, 110), entre(2, 9)) }
    for (let i = 0; i < 260; i++) { c.fillStyle = azar() > 0.7 ? "#dfe8f0" : "#7f9ab0"; c.fillRect(Math.floor(entre(0, 512)), Math.floor(entre(0, 125)), 1, 1) }
    mugre(c, 8)
  }))),
  pasto: () => una("pasto", () => lisa("#16302c", 22, (c) => {
    for (let i = 0; i < 90; i++) { c.fillStyle = azar() > 0.5 ? "#1f4438" : "#0d1f20"; c.fillRect(entre(0, 64), entre(0, 64), 1, entre(2, 5)) }
  })),
  matas: () => una("matas", () => aTextura(pintura(32, 32, (c) => {
    for (let i = 0; i < 26; i++) { c.fillStyle = azar() > 0.5 ? "#2a5a48" : "#173830"; const a = entre(8, 26); c.fillRect(entre(0, 31), 32 - a, 1, a) }
  }))),
  florecita: (color: string) => una("florecita" + color, () => aTextura(pintura(16, 32, (c) => {
    c.fillStyle = "#234a3c"; c.fillRect(7, 10, 1, 22)
    c.fillStyle = color; c.fillRect(6, 3, 3, 9); c.fillRect(3, 6, 9, 3); c.fillRect(4, 4, 7, 7)
    c.fillStyle = "#d9b52a"; c.fillRect(6, 6, 3, 3)
  }))),
  agua: () => una("agua", () => lisa("#143f4c", 16, (c) => {
    for (let i = 0; i < 26; i++) { c.fillStyle = azar() > 0.4 ? "#1e5a66" : "#0d2c3a"; c.fillRect(entre(0, 50), entre(0, 64), entre(6, 22), 1) }
  })),
  iris: (color: string) => una("iris" + color, () => aTextura(pintura(32, 32, (c) => {
    c.fillStyle = "#101014"; c.beginPath(); c.arc(16, 16, 15, 0, 7); c.fill()
    c.fillStyle = color; c.beginPath(); c.arc(16, 16, 13, 0, 7); c.fill()
    c.fillStyle = "#08080a"; c.beginPath(); c.arc(16, 16, 6, 0, 7); c.fill()
    c.fillStyle = "#fff"; c.fillRect(18, 9, 4, 4)
  }))),
  caratula: () => una("caratula", () => aTextura(pintura(48, 48, (c) => {
    c.fillStyle = "#d8d2b8"; c.fillRect(0, 0, 48, 48)
    c.fillStyle = "#1a1410"
    for (let i = 0; i < 12; i++) c.fillRect(Math.round(24 + Math.sin(i * Math.PI / 6) * 19) - 1, Math.round(24 - Math.cos(i * Math.PI / 6) * 19) - 1, i % 3 ? 2 : 3, i % 3 ? 2 : 3)
    c.strokeStyle = "#1a1410"; c.lineWidth = 3
    const aguja = (a: number, l: number) => { c.beginPath(); c.moveTo(24, 24); c.lineTo(24 + Math.sin(a) * l, 24 - Math.cos(a) * l); c.stroke() }
    aguja((3.55 / 12) * Math.PI * 2, 10); c.lineWidth = 2; aguja((33 / 60) * Math.PI * 2, 16)
    mugre(c, 14)
  }))),
  medallon: () => una("medallon", () => aTextura(pintura(64, 64, (c) => {
    c.fillStyle = "#7a6020"; c.fillRect(0, 0, 64, 64)
    c.strokeStyle = "#e0bc50"; c.lineWidth = 2
    c.beginPath(); c.arc(32, 32, 27, 0, 7); c.stroke()
    c.beginPath()
    for (let i = 0; i <= 5; i++) { const a = Math.PI + (i * 4 * Math.PI) / 5; c.lineTo(32 + Math.sin(a) * 26, 32 - Math.cos(a) * 26) }
    c.stroke()
    c.fillStyle = "#2a1c08" // la cabra
    c.beginPath(); c.moveTo(22, 24); c.lineTo(42, 24); c.lineTo(36, 50); c.lineTo(28, 50); c.fill()
    c.beginPath(); c.moveTo(24, 25); c.lineTo(13, 10); c.lineTo(29, 22); c.fill()
    c.beginPath(); c.moveTo(40, 25); c.lineTo(51, 10); c.lineTo(35, 22); c.fill()
    c.beginPath(); c.moveTo(22, 27); c.lineTo(10, 31); c.lineTo(23, 32); c.moveTo(42, 27); c.lineTo(54, 31); c.lineTo(41, 32); c.fill()
    mugre(c, 18)
  }))),
  reja: () => una("reja", () => aTextura(pintura(32, 32, (c) => {
    c.fillStyle = "#07060f"; c.fillRect(0, 0, 32, 32)
    c.fillStyle = "#1d1a40"; c.fillRect(0, 0, 32, 1); c.fillRect(0, 0, 1, 32)
  }))),
  muro: () => una("muro", () => lisa("#27384a", 20, (c) => {
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${azar() > 0.5 ? "130,160,180" : "5,10,20"},.14)`; c.fillRect(entre(0, 60), entre(0, 60), entre(3, 14), entre(2, 16)) }
  })),
}

// ── Geometría ──────────────────────────────────────────────────────
const malla = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  return o
}
const facetas = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n }
/** Repite la textura metiendo la repetición en las UV (el material no usa matrices). */
const repetir = (g: THREE.BufferGeometry, rx: number, ry: number) => {
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry)
  return g
}
const caja = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => malla(new THREE.BoxGeometry(w, h, d), m, x, y, z)
const cil = (a: number, b: number, h: number, n: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  malla(facetas(new THREE.CylinderGeometry(a, b, h, n)), m, x, y, z)
const bola = (r: number, m: THREE.Material, x = 0, y = 0, z = 0, n = 5) => malla(facetas(new THREE.SphereGeometry(r, n, 4)), m, x, y, z)
const plano = (w: number, h: number, m: THREE.Material, rx = 1, ry = 1, seg = 8) =>
  malla(repetir(new THREE.PlaneGeometry(w, h, seg, seg), rx, ry), m)
const grupo = (...hijos: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...hijos); return g }

type Nivel = [y: number, rx: number, rz: number, cz?: number]
/** Cuerpo por anillos con la textura proyectada de frente. Las caras de atrás usan "atras" (una coordenada fija de la textura). */
function anillos(niveles: Nivel[], lados = 8, atras?: [number, number]) {
  const y0 = niveles[0][0]
  const alto = niveles[niveles.length - 1][0] - y0
  const ancho = Math.max(...niveles.map((n) => n[1])) * 2
  const p = (n: Nivel, i: number) => {
    const a = ((i + 0.5) / lados) * Math.PI * 2
    return [Math.sin(a) * n[1], n[0], Math.cos(a) * n[2] + (n[3] ?? 0)]
  }
  const pos: number[] = []
  const uv: number[] = []
  const tri = (...v: number[][]) => {
    const detras = atras && v.reduce((s, q) => s + q[2], 0) < -0.02
    for (const q of v) {
      pos.push(...q)
      uv.push(...(detras ? atras : [q[0] / ancho + 0.5, (q[1] - y0) / alto]))
    }
  }
  for (let k = 0; k + 1 < niveles.length; k++)
    for (let i = 0; i < lados; i++) {
      const a = p(niveles[k], i), b = p(niveles[k], i + 1), c = p(niveles[k + 1], i), d = p(niveles[k + 1], i + 1)
      tri(a, b, d)
      tri(a, d, c)
    }
  const abajo = niveles[0], arriba = niveles[niveles.length - 1]
  for (let i = 0; i < lados; i++) {
    tri([0, abajo[0], abajo[3] ?? 0], p(abajo, i + 1), p(abajo, i))
    tri([0, arriba[0], arriba[3] ?? 0], p(arriba, i), p(arriba, i + 1))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

// ── Caras (atlas de 6, sacadas de los dibujos) ─────────────────────
export type Caras = { tex: THREE.Texture[] }
export const CARA = { cerrada: 0, abierta: 1, torcida: 2, cruda: 3, puppet: 4, nula: 5 }
export async function cargarCaras(): Promise<Caras> {
  const img = new Image()
  img.src = "/juego/caras.png"
  await Promise.all([img.decode(), document.fonts.load(LETRA, "Aaáéíóúñ¿¡"), document.fonts.load(`11px "Unko Pixel Acentos"`, "áéíóúñ¿¡")])
  const lienzos = Array.from({ length: 6 }, (_, i) => pintura(64, 64, (c) => {
    c.imageSmoothingEnabled = true
    c.drawImage(img, i * 128, 0, 128, 128, 0, 0, 64, 64)
  }))
  return { tex: lienzos.map((c) => aTextura(c)) }
}

// ── UNKO ───────────────────────────────────────────────────────────
export const CUERPOS = ["UNKO001", "Forma Torcida", "Unko cruda", "Puppet Unko", "UNKO_NULL404"]
export type Unko = ReturnType<typeof crearUnko>

/** cuerpo: -1 = la de siempre (playera y mezclilla); 0..4 = los de "Selecciona tu cuerpo". */
export function crearUnko(caras: Caras, cuerpo = -1) {
  const entero = [null, T.venas, T.cruda, T.palo, null][cuerpo] ?? null
  const nieve = cuerpo === 4 ? 2 : 0
  const m = (map: THREE.Texture) => mat({ map, nieve })
  const piel = m(entero?.() ?? T.piel())
  const negro = mat({ color: 0x0c0a12 })
  const tela = entero || nieve ? piel : m(T.playera(cuerpo === 0 ? "#d8d4cc" : "#8a3a1c"))
  const pierna = entero || nieve ? piel : m(cuerpo === 0 ? T.medias() : T.mezclilla())

  const matCara = mat({ map: caras.tex[[0, CARA.torcida, CARA.cruda, CARA.puppet, CARA.nula][cuerpo] ?? 0], propia: 0.25, nieve: cuerpo === 4 ? 1 : 0, afin: 0 })
  const cabeza = grupo(malla(anillos([
    [0, 0.185, 0.13], [0.1, 0.185, 0.15], [0.22, 0.18, 0.16], [0.3, 0.16, 0.15], [0.36, 0.11, 0.11], [0.385, 0.045, 0.05],
  ], 8, [0.03, 0.97]), matCara))
  cabeza.position.y = 1.24
  if (cuerpo === 1) cabeza.scale.y = 1.2
  const ladeo = cuerpo === 1 ? 0.28 : 0 // en su dibujo trae la cabeza ladeada

  const torso = malla(anillos([
    [0.74, 0.17, 0.11], [0.84, 0.15, 0.1], [0.95, 0.125, 0.085], [1.08, 0.155, 0.11, 0.01], [1.18, 0.17, 0.09], [1.22, 0.07, 0.06],
  ], 6, entero ? undefined : [0.1, 0.2]), tela)
  const cuello = cil(0.045, 0.05, 0.1, 5, cuerpo >= 1 ? piel : negro, 0, 1.25, 0)
  const cadera = malla(anillos([[0.62, 0.15, 0.1], [0.72, 0.18, 0.125], [0.78, 0.15, 0.1]], 8), pierna)
  const falda = cuerpo === 0 ? cil(0.15, 0.27, 0.2, 8, m(T.tela("#2a2f58")), 0, 0.7, 0) : null

  const lado = (s: number) => {
    const antebrazo = grupo(cil(0.036, 0.028, 0.24, 4, piel, 0, -0.12, 0))
    antebrazo.position.y = -0.25
    const manita = grupo(caja(0.05, 0.085, 0.028, piel, 0, -0.04, 0), caja(0.016, 0.05, 0.02, piel, 0.03 * -s, -0.02, 0.01))
    manita.position.y = -0.24
    antebrazo.add(manita)
    const brazo = grupo(cil(0.045, 0.037, 0.26, 4, piel, 0, -0.12, 0), antebrazo)
    if (!entero && !nieve) brazo.add(cil(0.06, 0.062, 0.12, 5, tela, 0, -0.05, 0), cil(0.064, 0.064, 0.018, 5, negro, 0, -0.115, 0))
    if (cuerpo === 3) brazo.add(bola(0.05, negro), bola(0.042, negro, 0, -0.25, 0))
    brazo.position.set(0.178 * s, 1.17, 0)
    brazo.rotation.z = 0.16 * s
    antebrazo.rotation.x = -0.25

    const espinilla = grupo(cil(0.064, 0.042, 0.36, 5, pierna, 0, -0.17, 0), caja(0.075, 0.05, 0.16, cuerpo >= 1 ? piel : negro, 0, -0.36, 0.035))
    espinilla.position.y = -0.33
    const muslo = grupo(cil(0.092, 0.066, 0.36, 5, pierna, 0, -0.16, 0), espinilla)
    if (cuerpo === 3) muslo.add(bola(0.07, negro, 0, -0.33, 0))
    muslo.position.set(0.083 * s, 0.715, 0)
    return { brazo, antebrazo, mano: manita, muslo, espinilla }
  }
  const I = lado(-1)
  const D = lado(1)
  const g = grupo(cabeza, torso, cuello, cadera, I.brazo, D.brazo, I.muslo, D.muslo)
  if (falda) g.add(falda)

  // Forma Torcida: cuatro piernas y los brazos hacia atrás, pero asomados. En no_corras, cerrada, solo se ve su silueta: derecha y sin brazos parecía otra cosa
  const atras = cuerpo === 1 ? [lado(-1), lado(1)] : []
  if (cuerpo === 1) {
    for (const [l, s] of [[atras[0], -1], [atras[1], 1]] as const) {
      l.muslo.position.z = -0.1
      l.muslo.rotation.set(0.1, 0, 0.05 * s)
      g.add(l.muslo)
    }
    for (const [l, s] of [[I, -1], [D, 1]] as const) {
      l.brazo.rotation.set(0.6, 0, 0.7 * s)
      l.antebrazo.rotation.x = 0.6
      l.muslo.rotation.z = 0.5 * s
      l.espinilla.rotation.z = -0.35 * s
      l.espinilla.rotation.y = Math.PI
    }
  }
  if (cuerpo === 2) for (const [l, s] of [[I, -1], [D, 1]] as const) { l.brazo.rotation.set(0.45, 0, -0.12 * s); l.antebrazo.rotation.x = 0.3; l.muslo.rotation.z = -0.06 * s }
  if (cuerpo === 3) {
    for (const [l, s] of [[I, -1], [D, 1]] as const) { l.brazo.rotation.z = 0.75 * s; l.antebrazo.rotation.set(-0.5, 0, 0.5 * s); l.muslo.rotation.z = 0.12 * s }
    const hilo = mat({ color: 0x111018 })
    for (const [x, y] of [[-0.45, 0.95], [0.45, 0.95], [-0.08, 1.55], [0.08, 1.55]]) g.add(cil(0.004, 0.004, 3, 3, hilo, x, y + 1.5, 0))
  }
  if (cuerpo === 4) for (const [l, s] of [[I, -1], [D, 1]] as const) { l.brazo.rotation.z = 0.7 * s; l.antebrazo.rotation.x = 0 }

  let abiertos = false
  let mirada: THREE.Vector3 | null = null
  let parpadeo = 3
  const aux = new THREE.Object3D()
  const u = {
    g, cabeza, torso, I, D, atras, matCara,
    partes: {
      manos: [I.mano, D.mano] as THREE.Object3D[],
      cuerpo: [torso, cadera, I.brazo, D.brazo, I.muslo, D.muslo] as THREE.Object3D[],
      cabeza: [cabeza, cuello] as THREE.Object3D[],
    },
    ojos(si: boolean) {
      abiertos = si
      if (cuerpo <= 0) matCara.uniforms.map.value = caras.tex[si ? CARA.abierta : CARA.cerrada]
    },
    mirar: (p: THREE.Vector3 | null) => (mirada = p),
    /** Sentada abrazándose las piernas. */
    sentar() {
      for (const l of [I, D, ...atras]) {
        l.muslo.rotation.x = -2.05
        l.espinilla.rotation.x = 2.0
        l.brazo.rotation.set(-0.85, 0, 0)
        l.antebrazo.rotation.set(-0.5, 0, l === I ? 0.7 : -0.7)
      }
      g.position.y = -0.4
    },
    /** Estática encima de unas piezas. */
    nevar(piezas: THREE.Object3D[], si: boolean) {
      piezas.forEach((p) => p.traverse((x) => {
        if (!(x instanceof THREE.Mesh)) return
        if (!x.userData.suyo) { // clon con su propia nieve, para no contagiar a las demás piezas
          const propio = x.material as Ps1
          x.material = propio.clone()
          ;(x.material as Ps1).uniforms = { ...propio.uniforms, uNieve: { value: 0 } }
          x.userData.suyo = true
        }
        ;(x.material as Ps1).uniforms.uNieve.value = si ? 2 : nieve
      }))
    },
    tick(hora: number, dt: number) {
      const r = Math.sin(hora * 1.6)
      torso.scale.set(1 + r * 0.008, 1, 1 + r * 0.03)
      cabeza.position.y = 1.24 + r * 0.004
      if (mirada) {
        aux.position.copy(cabeza.getWorldPosition(new THREE.Vector3()))
        aux.lookAt(mirada)
        const y = THREE.MathUtils.euclideanModulo(aux.rotation.y - g.rotation.y + Math.PI, Math.PI * 2) - Math.PI
        cabeza.rotation.y += (THREE.MathUtils.clamp(y, -1, 1) - cabeza.rotation.y) * Math.min(1, dt * 5)
      } else cabeza.rotation.z = ladeo + Math.sin(hora * 0.6) * 0.04
      if (!abiertos || cuerpo > 0) return
      parpadeo -= dt
      if (parpadeo < 0) parpadeo = 1.5 + Math.random() * 4
      matCara.uniforms.map.value = caras.tex[parpadeo < 0.12 ? CARA.cerrada : CARA.abierta]
    },
  }
  return u
}

// ── Objetos ────────────────────────────────────────────────────────
export type Cosa = { g: THREE.Object3D; tick?: (hora: number, dt: number) => void }

function globoOcular(r: number, color: string) {
  const iris = malla(new THREE.CircleGeometry(r * 0.55, 7), mat({ map: T.iris(color), propia: 0.5, afin: 0 }), 0, 0, r * 1.01)
  return grupo(bola(r, mat({ color: 0xe8e0d8, propia: 0.25 }), 0, 0, 0, 6), iris)
}

export function frasco(): Cosa {
  const ojo = globoOcular(0.15, "#4a7ab0")
  ojo.position.y = -0.02
  const g = grupo(
    ojo,
    cil(0.21, 0.21, 0.36, 6, mat({ color: 0x4f9c74, opac: 0.4, propia: 0.35 }), 0, -0.06, 0),
    cil(0.23, 0.23, 0.46, 6, mat({ color: 0xa8d0d8, opac: 0.2, propia: 0.4 })),
    cil(0.19, 0.2, 0.09, 6, mat({ map: T.madera() }), 0, 0.27, 0),
  )
  let x = 0, y = 0, sig = 0
  return { g, tick(hora) { // voltea a saltos
    if (hora > sig) { sig = hora + 0.4 + Math.random(); x = (Math.random() - 0.5) * 0.9; y = (Math.random() - 0.5) * 1.8 }
    ojo.rotation.x += (x - ojo.rotation.x) * 0.5
    ojo.rotation.y += (y - ojo.rotation.y) * 0.5
  } }
}

export function reloj() {
  const metal = mat({ color: 0x9c3a34 })
  const patita = (s: number) => {
    const p = grupo(cil(0.016, 0.014, 0.2, 4, mat({ color: 0xc4bcba }), 0, -0.1, 0), caja(0.05, 0.03, 0.1, mat({ color: 0x151015 }), 0, -0.21, 0.02))
    p.position.set(0.09 * s, -0.18, 0)
    return p
  }
  const a = patita(-1), b = patita(1)
  const caratula = malla(new THREE.CircleGeometry(0.19, 8), mat({ map: T.caratula(), propia: 0.3, afin: 0 }), 0, 0, 0.073)
  const aro = cil(0.22, 0.22, 0.14, 8, metal)
  aro.rotation.x = Math.PI / 2
  const segundero = caja(0.008, 0.15, 0.006, mat({ color: 0xd01020, propia: 0.6 }), 0, 0.06, 0.002)
  const eje = grupo(segundero)
  eje.position.z = 0.078
  const g = grupo(aro, caratula, eje, a, b, bola(0.075, metal, -0.12, 0.23, 0, 6), bola(0.075, metal, 0.12, 0.23, 0, 6), cil(0.012, 0.012, 0.09, 4, metal, 0, 0.25, 0))
  return { g, prisa: 1, tick(hora: number) {
    eje.rotation.z = -Math.floor(hora * 2) * (Math.PI / 30)
    a.rotation.x = Math.sin(hora * 9 * this.prisa) * 0.6
    b.rotation.x = -a.rotation.x
  } }
}

export function platano(): Cosa {
  const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.28, 0.14, 0), new THREE.Vector3(0, -0.24, 0), new THREE.Vector3(0.28, 0.14, 0))
  const punta = mat({ color: 0x3a2a10 })
  return { g: grupo(
    malla(facetas(new THREE.TubeGeometry(curva, 5, 0.065, 4)), mat({ map: T.tela("#d8b428") })),
    cil(0.03, 0.05, 0.08, 5, punta, 0.3, 0.17, 0), cil(0.05, 0.03, 0.05, 5, punta, -0.29, 0.16, 0),
  ) }
}

export function medallon() {
  const ojos = [-0.045, 0.045].map((x) => malla(new THREE.CircleGeometry(0.02, 6), mat({ color: 0xff1a20, propia: 1 }), x, 0.045, 0.034))
  ojos.forEach((o) => (o.visible = false))
  const oro = mat({ color: 0xb08a34 })
  const canto = cil(0.23, 0.23, 0.05, 9, oro)
  canto.rotation.x = Math.PI / 2
  const cadena = malla(facetas(new THREE.TorusGeometry(0.16, 0.012, 3, 7)), oro, 0, 0.38, 0)
  const cara = (z: number) => malla(new THREE.CircleGeometry(0.215, 9), mat({ map: T.medallon(), propia: 0.15, afin: 0 }), 0, 0, z)
  const atras = cara(-0.028)
  atras.rotation.y = Math.PI
  return { g: grupo(canto, cara(0.028), atras, cadena, ...ojos), ojos: (si: boolean) => ojos.forEach((o) => (o.visible = si)) }
}

// ── Escenas ────────────────────────────────────────────────────────
function habitacion(w: number, h: number, d: number, pared: THREE.Texture, suelo?: THREE.Texture) {
  const mp = mat({ map: pared })
  const piso = plano(w, d, mat({ map: suelo ?? T.piso() }), w / 1.5, d / 1.5)
  piso.rotation.x = -Math.PI / 2
  const techo = plano(w, d, mat({ map: T.techo() }), 3, 3)
  techo.rotation.x = Math.PI / 2
  techo.position.y = h
  const fondo = plano(w, h, mp, w / 1.9, h / 1.9)
  fondo.position.set(0, h / 2, -d / 2)
  const izq = plano(d, h, mp, d / 1.9, h / 1.9)
  izq.position.set(-w / 2, h / 2, 0)
  izq.rotation.y = Math.PI / 2
  const der = plano(d, h, mp, d / 1.9, h / 1.9)
  der.position.set(w / 2, h / 2, 0)
  der.rotation.y = -Math.PI / 2
  const zoclo = mat({ color: 0x14100f })
  return grupo(piso, techo, fondo, izq, der, caja(w, 0.12, 0.03, zoclo, 0, 0.06, -d / 2 + 0.015), caja(0.03, 0.12, d, zoclo, -w / 2 + 0.015, 0.06, 0), caja(0.03, 0.12, d, zoclo, w / 2 - 0.015, 0.06, 0))
}

export function sala(caras: Caras) {
  const rojo = mat({ map: T.tela("#7c1d24") })
  const sillon = grupo(caja(1.5, 0.3, 0.7, rojo, 0, 0.27, 0), caja(1.5, 0.62, 0.2, rojo, 0, 0.62, -0.3), caja(0.2, 0.4, 0.75, rojo, -0.75, 0.42, 0.02), caja(0.2, 0.4, 0.75, rojo, 0.75, 0.42, 0.02),
    caja(0.6, 0.1, 0.5, mat({ map: T.tela("#8e252c") }), -0.32, 0.46, 0.05), caja(0.6, 0.1, 0.5, mat({ map: T.tela("#8e252c") }), 0.32, 0.46, 0.05))
  sillon.position.set(-0.75, 0, -1.5)
  const gris = mat({ color: 0x2c2a30 })
  const pantalla = malla(new THREE.PlaneGeometry(0.5, 0.38, 2, 2), mat({ nieve: 2 }), -0.04, 0.75, 0.262)
  const tele = grupo(caja(0.75, 0.55, 0.5, gris, 0, 0.75, 0), pantalla, caja(0.85, 0.45, 0.5, mat({ map: T.madera() }), 0, 0.23, 0),
    cil(0.006, 0.006, 0.5, 3, gris, -0.12, 1.2, -0.05), cil(0.006, 0.006, 0.5, 3, gris, 0.12, 1.2, -0.05))
  tele.children[3].rotation.z = 0.4
  tele.children[4].rotation.z = -0.4
  tele.position.set(1.55, 0, -1.2)
  tele.rotation.y = -0.6
  const cuadroMarco = grupo(caja(0.66, 0.8, 0.05, mat({ color: 0x7a6020 })), malla(new THREE.PlaneGeometry(0.54, 0.68), mat({ map: caras.tex[CARA.torcida], color: 0x777788 }), 0, 0, 0.03))
  cuadroMarco.position.set(-0.8, 1.75, -1.96)
  const unko = crearUnko(caras)
  unko.g.position.set(0.45, 0, -0.9)
  const luzTele: Luz = { pos: [1.2, 0.9, -0.6], color: 0x9ab8d8, radio: 3.6 }
  const plastico = caja(1.75, 0.95, 0.85, mat({ color: 0xd8e0e0, opac: 0.22, propia: 0.5 }), -0.75, 0.47, -1.45)
  const raiz = grupo(habitacion(5, 2.7, 4, T.celosia(), T.linoleo()), sillon, plastico, tele, cuadroMarco, unko.g)
  return {
    raiz, unko, tele, cuadroMarco,
    luces: [luzTele, { pos: [-1.2, 2.3, 0.6], color: 0xb09a60, radio: 4 }] as Luz[], ambiente: 0x242826, niebla: [0x050605, 3, 9.5] as Escena["niebla"],
    tick(hora: number, dt: number) {
      unko.tick(hora, dt)
      luzTele.radio = 3.4 + Math.sin(hora * 23) * Math.sin(hora * 9) * 0.35
    },
  }
}

/** Conejo de peluche con ojos de botón. Una oreja ya no se sostiene. */
function conejo() {
  const felpa = mat({ map: T.tela("#b88a90") })
  const boton = mat({ color: 0x080606, propia: 0.4 })
  const oreja = (s: number, caida: number) => {
    const o = caja(0.05, 0.2, 0.025, felpa, 0.05 * s, 0.1, 0)
    const g = grupo(o)
    g.position.set(0.04 * s, 0.09, 0)
    g.rotation.z = (0.15 + caida) * -s
    return g
  }
  const cabeza = grupo(bola(0.1, felpa), oreja(-1, 0), oreja(1, 1.7), caja(0.025, 0.025, 0.01, boton, -0.04, 0.01, 0.09), caja(0.025, 0.025, 0.01, boton, 0.04, 0.01, 0.09), caja(0.05, 0.006, 0.01, mat({ color: 0x3a1010 }), 0, -0.05, 0.095))
  cabeza.position.y = 0.27
  cabeza.rotation.z = 0.35
  return grupo(bola(0.13, felpa, 0, 0.11, 0), cabeza, bola(0.04, felpa, -0.12, 0.08, 0.06), bola(0.04, felpa, 0.12, 0.08, 0.06), bola(0.05, felpa, -0.06, 0.02, 0.11), bola(0.05, felpa, 0.06, 0.02, 0.11))
}

export function cuarto(caras: Caras) {
  const ancho = 4.4, alto = 2.6, fondo = 4
  const madera = mat({ map: T.madera() })
  const fierro = mat({ color: 0x5a5c58 })
  const cuarto = habitacion(ancho, alto, fondo, T.ojos(), T.linoleo())
  // el techo baja hacia la puerta
  cuarto.children[1].rotation.set(Math.PI / 2, 0.11, 0)
  cuarto.children[1].position.y = 2.36

  // cama de hospital, con conejo
  const cama = grupo(caja(0.95, 0.16, 1.85, mat({ map: T.colchon() }), 0, 0.56, 0), caja(0.5, 0.1, 0.32, mat({ map: T.colchon() }), 0, 0.68, -0.7),
    caja(0.98, 0.03, 1.9, fierro, 0, 0.47, 0), ...[[-0.46, -0.92], [0.46, -0.92], [-0.46, 0.92], [0.46, 0.92]].map(([x, z]) => cil(0.018, 0.018, 0.5, 4, fierro, x, 0.24, z)),
    cil(0.018, 0.018, 0.75, 4, fierro, -0.46, 0.85, -0.93), cil(0.018, 0.018, 0.75, 4, fierro, 0.46, 0.85, -0.93), caja(0.94, 0.025, 0.025, fierro, 0, 1.2, -0.93), caja(0.94, 0.025, 0.025, fierro, 0, 1.0, -0.93))
  cama.position.set(-1.62, 0, -0.98)
  const peluche = conejo()
  peluche.position.set(-1.6, 0.66, -1.45)
  peluche.rotation.y = 0.25

  // escritorio y PC
  const beige = mat({ color: 0x86806a })
  const lienzo = pintura(64, 48, () => {})
  const texPc = aTextura(lienzo)
  const escribirPc = (lineas: string[], fondo = "#0a1aa0") => {
    const c = lienzo.getContext("2d")!
    c.fillStyle = fondo
    c.fillRect(0, 0, 64, 48)
    c.fillStyle = "#e8e8ff"
    c.font = "8px monospace"
    lineas.forEach((l, i) => c.fillText(l, 3, 9 + i * 9, 60))
    texPc.needsUpdate = true
  }
  escribirPc(["UNKO 98", "C:\\>", "sigues ahi?"])
  const monitor = grupo(caja(0.5, 0.42, 0.4, beige), malla(new THREE.PlaneGeometry(0.4, 0.3, 2, 2), mat({ map: texPc, propia: 1 }), 0, 0.02, 0.203), caja(0.3, 0.05, 0.25, beige, 0, -0.23, 0))
  monitor.position.set(0, 1.0, 0)
  const pc = grupo(monitor, caja(0.5, 0.03, 0.17, beige, 0, 0.765, 0.3), caja(0.22, 0.45, 0.45, beige, 0.5, 0.25, 0.05))
  const mesa = grupo(caja(1.35, 0.05, 0.75, madera, 0, 0.73, 0.05), caja(0.06, 0.72, 0.65, madera, -0.62, 0.36, 0.05), caja(0.06, 0.72, 0.65, madera, 0.62, 0.36, 0.05))
  const escritorio = grupo(mesa, pc)
  escritorio.position.set(1.2, 0, -1.6)

  // ventana: la luna no cabe
  const marco = mat({ color: 0x6c6a5e })
  const luna = malla(new THREE.PlaneGeometry(0.62, 0.62), mat({ map: T.luna(), propia: 1, afin: 0 }), 0.12, 0.1, 0.012)
  const ventana = grupo(malla(new THREE.PlaneGeometry(0.85, 1), mat({ map: T.cielo(), propia: 0.9 })), luna,
    caja(0.95, 0.06, 0.07, marco, 0, 0.52, 0), caja(0.95, 0.06, 0.07, marco, 0, -0.52, 0), caja(0.06, 1.05, 0.07, marco, -0.45, 0, 0), caja(0.06, 1.05, 0.07, marco, 0.45, 0, 0), caja(0.03, 1, 0.04, marco), caja(0.85, 0.03, 0.04, marco))
  ventana.position.set(-0.28, 1.5, -1.97)

  // siete relojes, todos en 3:33
  const relojes = grupo(...[[0.55, 1.95, 0.13], [0.86, 1.7, 0.09], [1.12, 2.02, 0.17], [1.5, 1.76, 0.11], [1.78, 2.0, 0.08], [0.92, 2.14, 0.07], [1.95, 1.62, 0.12]].map(([x, y, r]) => {
    const aro = cil(r * 1.12, r * 1.12, 0.04, 7, mat({ color: 0x2a2420 }))
    aro.rotation.x = Math.PI / 2
    return grupo(aro, malla(new THREE.CircleGeometry(r, 7), mat({ map: T.caratula(), propia: 0.2, afin: 0 }), 0, 0, 0.022)).translateX(x).translateY(y)
  }))
  relojes.position.z = -1.96

  // pared izquierda: "no corras" a plumón, y fotos de ella con otros cuerpos
  const garabato = malla(new THREE.PlaneGeometry(1.9, 1.4), mat({ map: T.garabato(), propia: 0.1 }), -2.185, 1.35, 0.45)
  garabato.rotation.y = Math.PI / 2
  const fotos = grupo(...[0, 2, 3, 4, 1].map((cara, i) => {
    const f = grupo(caja(0.2, 0.25, 0.01, mat({ color: 0xc8c4b4 })), malla(new THREE.PlaneGeometry(0.17, 0.17), mat({ map: caras.tex[cara], color: 0x9a9284 }), 0, 0.02, 0.006))
    f.position.set(0, 1.7 + (i % 2) * 0.3, -0.9 + i * 0.24)
    f.rotation.set(0, Math.PI / 2, (i - 2) * 0.12)
    return f
  }))
  fotos.position.x = -2.17

  // la puerta es demasiado chica, con estática detrás
  const DA = 1.3
  const hoja = grupo(caja(0.05, DA, 0.6, mat({ map: T.puerta() }), 0, DA / 2, 0.3), bola(0.03, mat({ color: 0x8a7a40 }), -0.05, DA * 0.5, 0.52))
  hoja.position.set(2.17, 0, 0.25)
  const hueco = malla(new THREE.PlaneGeometry(0.6, DA, 2, 4), mat({ nieve: 2 }), 2.185, DA / 2, 0.55)
  hueco.rotation.y = -Math.PI / 2
  hueco.visible = false
  const jamba = mat({ color: 0x1c110c })
  const puerta = grupo(hoja, hueco, caja(0.09, DA + 0.08, 0.06, jamba, 2.17, DA / 2 + 0.04, 0.22), caja(0.09, DA + 0.08, 0.06, jamba, 2.17, DA / 2 + 0.04, 0.88), caja(0.09, 0.06, 0.72, jamba, 2.17, DA + 0.06, 0.55))

  // la silla de la visita, viendo a la esquina
  const silla = grupo(caja(0.42, 0.04, 0.42, madera, 0, 0.45, 0), caja(0.42, 0.5, 0.04, madera, 0, 0.72, -0.19),
    ...[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z]) => caja(0.035, 0.45, 0.035, madera, x, 0.225, z)))
  silla.position.set(-1.72, 0, 1.45)
  silla.rotation.y = Math.PI * 0.75

  // teles apiladas: dos con nieve y una que la está viendo
  const tv = (w: number, pantalla: THREE.Material) => grupo(caja(w, w * 0.78, w * 0.85, mat({ color: 0x2a2826 })), malla(new THREE.PlaneGeometry(w * 0.74, w * 0.56), pantalla, -w * 0.04, 0, w * 0.43))
  const teles = grupo(tv(0.55, mat({ nieve: 2 })), tv(0.42, mat({ map: caras.tex[CARA.abierta], propia: 1, color: 0x8aa0a0 })), tv(0.36, mat({ nieve: 2 })))
  teles.children[0].position.set(0, 0.22, 0)
  teles.children[1].position.set(0.05, 0.6, 0.02)
  teles.children[1].rotation.y = 0.12
  teles.children[2].position.set(-0.4, 0.15, 0.25)
  teles.children[2].rotation.y = 0.5
  teles.position.set(1.72, 0, 1.25)
  teles.rotation.y = -0.75

  // brazos de muñeco colgando del techo
  const palo = mat({ map: T.palo() })
  const hilo = mat({ color: 0x111111 })
  const colgados = [[0.95, 0.2, 0.6], [-0.55, 1.1, 0.75], [1.55, -0.55, 0.5]].map(([x, z, largo]) => {
    const brazo = grupo(cil(0.004, 0.004, largo, 3, hilo, 0, -largo / 2, 0), cil(0.03, 0.025, 0.42, 4, palo, 0, -largo - 0.21, 0), caja(0.05, 0.09, 0.025, palo, 0, -largo - 0.46, 0))
    brazo.position.set(x, 2.4, z)
    return brazo
  })

  // cofre
  const herraje = mat({ color: 0x6a5a30 })
  const tapa = grupo(caja(0.74, 0.14, 0.46, madera, 0, 0.07, 0.23), caja(0.07, 0.15, 0.48, herraje, -0.25, 0.07, 0.23), caja(0.07, 0.15, 0.48, herraje, 0.25, 0.07, 0.23), caja(0.1, 0.1, 0.03, herraje, 0, 0, 0.47))
  tapa.position.set(0, 0.36, -0.23)
  const cosas = { frasco: frasco(), reloj: reloj(), platano: platano(), medallon: medallon() }
  const dentro = grupo(cosas.frasco.g, cosas.reloj.g, cosas.platano.g, cosas.medallon.g)
  ;[[-0.23, 0.02, -0.04], [0.04, 0.02, -0.08], [0.06, -0.02, 0.11], [0.25, 0.02, 0]].forEach(([x, y, z], i) => {
    dentro.children[i].position.set(x, y, z)
    dentro.children[i].scale.setScalar(0.5)
  })
  dentro.position.y = 0.29
  dentro.visible = false
  const cofre = grupo(caja(0.72, 0.05, 0.44, madera, 0, 0.025, 0), caja(0.72, 0.36, 0.04, madera, 0, 0.18, 0.21), caja(0.72, 0.36, 0.04, madera, 0, 0.18, -0.21), caja(0.04, 0.36, 0.44, madera, -0.34, 0.18, 0), caja(0.04, 0.36, 0.44, madera, 0.34, 0.18, 0),
    caja(0.07, 0.37, 0.02, herraje, -0.25, 0.18, 0.232), caja(0.07, 0.37, 0.02, herraje, 0.25, 0.18, 0.232), tapa, dentro)
  cofre.position.set(-0.75, 0, 0.75)
  cofre.rotation.y = 0.3

  const unko = crearUnko(caras)
  unko.g.position.set(0.35, 0, -0.35)
  const platanoPiso = platano()
  platanoPiso.g.position.set(1.15, 0.1, 0.55)
  platanoPiso.g.scale.setScalar(0.7)
  const relojPiso = reloj()
  relojPiso.g.position.set(-1.0, 0.22, 0.28)
  relojPiso.g.scale.setScalar(0.55)
  relojPiso.g.visible = platanoPiso.g.visible = false

  // foco pelón que se mece
  const cable = cil(0.005, 0.005, 0.45, 3, hilo, 0, -0.22, 0)
  const bombilla = bola(0.05, mat({ color: 0xfff0b0, propia: 1 }), 0, -0.47, 0)
  const lampara = grupo(cable, bombilla)
  lampara.position.set(0.25, 2.4, 0.35)
  const foco: Luz = { pos: [0.25, 1.9, 0.35], color: 0xc8b878, radio: 4.2, parpadeo: 0.25 }

  const raiz = grupo(cuarto, cama, peluche, escritorio, ventana, relojes, garabato, fotos, puerta, silla, teles, ...colgados, cofre, lampara, unko.g, platanoPiso.g, relojPiso.g)
  return {
    raiz, unko, cofre, tapa, dentro, cosas, pc, escribirPc, ventana, luna, puerta, hoja, hueco, foco, platanoPiso, relojPiso, peluche, silla, teles,
    luces: [foco, { pos: [-0.2, 1.6, -1.4], color: 0x5a6a90, radio: 2.6 }, { pos: [1.2, 1.05, -1.1], color: 0x2a44e0, radio: 1.7 }, { pos: [1.45, 0.7, 0.75], color: 0x7a8a98, radio: 1.9, parpadeo: 0.5 }] as Luz[],
    ambiente: 0x1c201a, niebla: [0x040503, 4, 11] as Escena["niebla"],
    tick(hora: number, dt: number) {
      unko.tick(hora, dt)
      for (const c of Object.values(cosas)) if ("tick" in c) c.tick?.(hora, dt)
      relojPiso.tick(hora)
      lampara.rotation.z = Math.sin(hora * 0.9) * 0.14
      foco.pos[0] = 0.25 + Math.sin(lampara.rotation.z) * 0.47
      colgados.forEach((b, i) => (b.rotation.y = Math.sin(hora * 0.4 + i * 2) * 0.6))
    },
  }
}

export function pasillo() {
  const largo = 10
  const tubo = habitacion(1.9, 2.4, largo, T.ojos(), T.linoleo())
  const marco = mat({ color: 0xc8c4b0 })
  const ventana = grupo(malla(new THREE.PlaneGeometry(0.8, 1.2), mat({ color: 0xe8f0d8, propia: 1 })), caja(0.04, 1.2, 0.04, marco), caja(0.8, 0.04, 0.04, marco), caja(0.8, 0.04, 0.04, marco, 0, 0.3, 0), caja(0.8, 0.04, 0.04, marco, 0, -0.3, 0))
  ventana.position.set(0, 1.35, -largo / 2 + 0.03)
  const rayo = malla(new THREE.PlaneGeometry(0.9, 3.6), mat({ color: 0xb8d0b0, opac: 0.12, propia: 1, doble: true }), 0, 0.02, -largo / 2 + 1.9)
  rayo.rotation.x = -Math.PI / 2
  const foco = grupo(cil(0.006, 0.006, 0.5, 3, mat({ color: 0x111111 }), 0, 2.15, 0), bola(0.06, mat({ color: 0xffe0a0, propia: 1 }), 0, 1.88, 0))
  foco.position.z = 1.4
  const mp = mat({ map: T.puerta() })
  const puertas = [-2.6, 0.2].map((z, i) => caja(0.05, 1.95, 0.85, mp, i ? 0.94 : -0.94, 0.98, z))
  const r = reloj()
  r.g.position.set(0.1, 0.41, -3.8)
  const raiz = grupo(tubo, ventana, rayo, foco, ...puertas, r.g)
  return {
    raiz, reloj: r,
    luces: [{ pos: [0, 1.8, 1.4], color: 0xd8a050, radio: 3.6, parpadeo: 0.85 }, { pos: [0, 1.3, -4.2], color: 0xc0d8b0, radio: 4 }] as Luz[],
    ambiente: 0x1c2228, niebla: [0x05080a, 4, 14] as Escena["niebla"],
    tick: (hora: number) => r.tick(hora),
  }
}

export function inspeccion(cosa: Cosa, giro: { x: number; y: number }) {
  const fondo = plano(9, 7, mat({ map: T.reja(), propia: 1, afin: 0 }), 22, 17, 1)
  fondo.position.z = -2
  const g = grupo(cosa.g)
  return {
    raiz: grupo(fondo, g), g,
    luces: [{ pos: [0.9, 1, 1.4], color: 0xfff0d8, radio: 4 }, { pos: [-1.2, -0.4, 0.8], color: 0x5048c0, radio: 3 }] as Luz[],
    ambiente: 0x383850, niebla: [0x07060f, 10, 20] as Escena["niebla"],
    tick(hora: number, dt: number) {
      cosa.tick?.(hora, dt)
      g.rotation.set(giro.x + Math.sin(hora * 0.9) * 0.12, giro.y + Math.sin(hora * 0.8) * 0.55, Math.sin(hora * 1.1) * 0.06)
    },
  }
}

function afuera() {
  const cielo = malla(new THREE.SphereGeometry(38, 12, 8), mat({ map: T.cielo(), propia: 1, doble: true, afin: 0 }))
  ;(cielo.material as Ps1).uniforms.uNieblaR = { value: new THREE.Vector2(900, 1000) } // el cielo no se nubla
  const luna = malla(new THREE.PlaneGeometry(5, 5), mat({ map: T.luna(), propia: 1, afin: 0 }), -2.6, 6.6, -26)
  ;(luna.material as Ps1).uniforms.uNieblaR = { value: new THREE.Vector2(900, 1000) }
  const cerro = mat({ color: 0x0a1a24, propia: 1 })
  ;(cerro as Ps1).uniforms.uNieblaR = { value: new THREE.Vector2(900, 1000) }
  const cerros = [-22, -9, 6, 20].map((x, i) => cil(0, 10 + i * 1.5, 5 + (i % 2) * 2.5, 5, cerro, x, 1, -32))
  return { cielo, luna, cerros }
}
function matorral(tex: THREE.Texture, n: number, w: number, h: number, zona: (i: number) => [number, number] | null) {
  const g = new THREE.PlaneGeometry(w, h)
  g.translate(0, h / 2, 0)
  const im = new THREE.InstancedMesh(g, mat({ map: tex, doble: true, propia: 0.35, afin: 0 }), n)
  const o = new THREE.Object3D()
  for (let i = 0; i < n; i++) {
    const p = zona(i)
    o.position.set(p?.[0] ?? 0, p ? 0 : -50, p?.[1] ?? 0)
    o.rotation.y = entre(-0.9, 0.9)
    o.scale.setScalar(entre(0.7, 1.35))
    o.updateMatrix()
    im.setMatrixAt(i, o.matrix)
  }
  im.frustumCulled = false
  return im
}
const suelo = () => {
  const p = plano(60, 60, mat({ map: T.pasto() }), 40, 40, 30)
  p.rotation.x = -Math.PI / 2
  return p
}

/** Flor con ojo, como las de la ilustración. Sigue a la manita. */
function florOjo(color: number, alto: number) {
  const petalo = mat({ color, propia: 0.2 })
  const cabeza = grupo(globoOcular(0.15, "#3a5a88"))
  for (let i = 0; i < 8; i++) {
    const p = malla(facetas(new THREE.ConeGeometry(0.085, 0.26, 4)), petalo)
    const a = (i / 8) * Math.PI * 2
    p.position.set(Math.sin(a) * 0.24, Math.cos(a) * 0.24, -0.03)
    p.rotation.z = -a
    p.scale.z = 0.4
    cabeza.add(p)
  }
  cabeza.position.y = alto
  const hoja = malla(facetas(new THREE.ConeGeometry(0.09, 0.5, 4)), mat({ color: 0x2c7a4c }), 0.2, alto * 0.4, 0)
  hoja.rotation.z = -1.1
  hoja.scale.z = 0.3
  return { g: grupo(cabeza, cil(0.022, 0.03, alto, 5, mat({ color: 0x3a1c18 }), 0, alto / 2, 0), hoja), cabeza }
}

export function campo(caras: Caras, puntero: THREE.Vector2) {
  const { cielo, luna, cerros } = afuera()
  const unko = crearUnko(caras)
  unko.sentar()
  unko.g.rotation.y = Math.PI
  const flores = [florOjo(0xd8b428, 1.15), florOjo(0xc8586a, 0.85), florOjo(0xb8b8d8, 1.35)]
  ;([[-1.15, -0.1], [1.0, 0.35], [1.45, -0.9]] as const).forEach(([x, z], i) => flores[i].g.position.set(x, 0, z))
  const libre = (x: number, z: number): [number, number] | null => (Math.hypot(x, z) < 0.75 || (Math.abs(x) < 1.6 && z > 0.9) ? null : [x, z])
  const lugar = () => libre(entre(-9, 9), entre(-12, 2.6))
  // ojos sueltos: lo último que queda de ella
  const ojos = malla(new THREE.PlaneGeometry(0.5, 0.25), mat({ map: una("ojos", () => aTextura(pintura(64, 32, (c) => {
    for (const x of [14, 50]) {
      c.fillStyle = "#0a080c"; c.beginPath(); c.moveTo(x - 11, 10); c.lineTo(x + 11, 10); c.lineTo(x + 4, 18); c.lineTo(x, 31); c.lineTo(x - 4, 18); c.fill()
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x, 7, 9, 0, Math.PI); c.fill()
      c.fillStyle = "#d01818"; c.beginPath(); c.arc(x, 7, 5, 0, Math.PI); c.fill()
      c.fillStyle = "#1a0404"; c.beginPath(); c.arc(x, 7, 2, 0, Math.PI); c.fill()
    }
  }))), propia: 1, afin: 0 }), 0, 0.9, 0.12)
  ojos.visible = false
  const raiz = grupo(cielo, luna, ...cerros, suelo(), cil(0.34, 0.46, 0.22, 7, mat({ color: 0x3a4a50 }), 0, 0.11, 0), unko.g, ojos, ...flores.map((f) => f.g),
    matorral(T.matas(), 420, 0.5, 0.42, lugar), matorral(T.florecita("#c8c8e8"), 120, 0.2, 0.42, lugar), matorral(T.florecita("#8a6ac0"), 90, 0.2, 0.36, lugar))
  return {
    raiz, unko, flores, ojos,
    luces: [{ pos: [-2.5, 4, 2.5], color: 0x8ab8c8, radio: 9 }, { pos: [0.4, 1.4, 1.8], color: 0x6a6a90, radio: 3.4 }] as Luz[],
    ambiente: 0x2c4048, niebla: [0x123a44, 5, 17] as Escena["niebla"],
    tick(hora: number, dt: number) {
      unko.tick(hora, dt)
      flores.forEach((f, i) => {
        f.cabeza.rotation.set(-puntero.y * 0.5, puntero.x * 0.9, Math.sin(hora * 0.9 + i) * 0.08)
        f.g.rotation.z = Math.sin(hora * 0.7 + i * 2) * 0.03
      })
      ojos.position.y = 0.9 + Math.sin(hora * 1.3) * 0.02
    },
  }
}

export function vestidor(caras: Caras) {
  const fondo = plano(12, 7, mat({ map: T.muro(), propia: 0.5 }), 2, 1.2)
  fondo.position.set(0, 1.6, -2.4)
  const piso = plano(12, 8, mat({ map: T.muro(), color: 0x556070 }), 3, 2)
  piso.rotation.x = -Math.PI / 2
  const base = new THREE.Group()
  const raiz = grupo(fondo, piso, base)
  let u: Unko | null = null
  return {
    raiz, base,
    poner(i: number) {
      base.clear()
      u = crearUnko(caras, i)
      u.ojos(i === 0)
      base.add(u.g)
    },
    luces: [{ pos: [0.8, 2.2, 2], color: 0xc8d8e8, radio: 5 }, { pos: [-1.6, 1, 0.4], color: 0x405880, radio: 3.5 }] as Luz[],
    ambiente: 0x3a4656, niebla: [0x0a1018, 4, 12] as Escena["niebla"],
    tick(hora: number, dt: number) {
      u?.tick(hora, dt)
      base.rotation.y = Math.sin(hora * 0.7) * 0.45
    },
  }
}

export function lago(caras: Caras, cuerpo: number, reflejado: number) {
  const { cielo, luna, cerros } = afuera()
  const agua = plano(60, 34, mat({ map: T.agua(), opac: 0.42, propia: 0.35 }), 22, 14, 24)
  agua.rotation.x = -Math.PI / 2
  agua.position.set(0, 0, 0)
  const fondo = malla(new THREE.PlaneGeometry(60, 34), mat({ color: 0x06141c, propia: 1 }), 0, -3.4, 0)
  fondo.rotation.x = -Math.PI / 2
  const unko = crearUnko(caras, cuerpo)
  unko.ojos(false)
  unko.g.position.y = 0.02
  const reflejo = crearUnko(caras, reflejado)
  reflejo.ojos(true)
  const espejo = grupo(reflejo.g)
  espejo.scale.y = -1
  const lunaAgua = malla(new THREE.PlaneGeometry(5, 5), mat({ map: T.luna(), propia: 1, color: 0x8aa0a0, afin: 0 }), -2.6, -6.6, -26)
  // una puerta sola, del otro lado: solo se ve cuando la cámara voltea
  const jamba = mat({ map: T.madera() })
  const puerta = grupo(malla(new THREE.PlaneGeometry(0.9, 2), mat({ color: 0xffd890, propia: 1, doble: true }), 0, 1, 0), caja(0.1, 2.1, 0.12, jamba, -0.5, 1.05, 0), caja(0.1, 2.1, 0.12, jamba, 0.5, 1.05, 0), caja(1.1, 0.1, 0.12, jamba, 0, 2.1, 0))
  const sombra = malla(anillos([[0, 0.2, 0.1], [0.9, 0.16, 0.1], [1.3, 0.24, 0.1], [1.4, 0.06, 0.06], [1.48, 0.1, 0.1], [1.6, 0.125, 0.1], [1.7, 0.1, 0.09], [1.76, 0.05, 0.05]], 7), mat({ color: 0x050308, propia: 1 }), 0, 0, 0.1)
  puerta.add(sombra)
  puerta.position.set(0, 0, 12)
  puerta.rotation.y = Math.PI
  const orilla = suelo()
  orilla.position.set(0, 0.02, 33.2)
  const raiz = grupo(cielo, luna, lunaAgua, ...cerros, fondo, espejo, agua, unko.g, orilla, puerta,
    matorral(T.matas(), 260, 0.5, 0.45, () => [entre(-8, 8), entre(4.4, 15)]), matorral(T.florecita("#c8c8e8"), 80, 0.2, 0.42, () => [entre(-8, 8), entre(4.6, 14)]))
  return {
    raiz, unko, reflejo, espejo, puerta, sombra,
    luces: [{ pos: [-2, 3, 3], color: 0x9ac0d0, radio: 8 }, { pos: [0, 1.6, 11], color: 0xffc070, radio: 4.5 }, { pos: [0.4, -1, 2.6], color: 0x7aa0a8, radio: 4 }] as Luz[],
    ambiente: 0x2c4450, niebla: [0x123a44, 7, 24] as Escena["niebla"],
    tick(hora: number, dt: number) {
      unko.tick(hora, dt)
      reflejo.tick(hora, dt)
      ;(agua.material as Ps1).uniforms.uDes.value.set(Math.sin(hora * 0.2) * 0.1, hora * 0.02)
      espejo.position.x = Math.sin(hora * 1.4) * 0.015
    },
  }
}

// las piezas con las que no_corras.exe arma su pasillo
export { T, afuera, aTextura, bola, caja, cil, conejo, florOjo, grupo, malla, matorral, pintura, plano }
