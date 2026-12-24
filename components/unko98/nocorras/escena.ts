// El pasillo de no_corras.exe. Aquí solo se dibuja: lo que pasa lo decide lib/nocorras.ts.
import * as THREE from "three"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"
import { ALTURA, CARRIL, CERCA, TUNEL, VISTA, VUELTA, pasar, type Corrida, type Estorbo, type Evento, type Tipo } from "@/lib/nocorras"
import {
  T, aTextura, afuera, bola, caja, cil, conejo, crearUnko, florOjo, frasco, grupo, malla, matorral, medallon, pintura, plano, platano, reloj,
  type Caras,
} from "../juego/modelos"
import { mat, suave, type Escena, type Luz, type Motor, type Ps1 } from "../juego/motor"

const LARGO = 8 // de cada tramo
const ATRAS = 10 // lo que sigue existiendo a espaldas de la cámara
const TRAMOS = Math.ceil((VISTA + ATRAS) / LARGO) + 1
const ANCHO = 3.9
const ALTO = 3.5

// ── Por dónde se corre ─────────────────────────────────────────────
// el último respaldo ya no tiene paredes, solo la cuadrícula: sus rayas caen casi entre carril y carril
let rejilla: THREE.Texture | null = null
const REJILLA = () => (rejilla ??= aTextura(pintura(48, 32, (c) => {
  c.fillStyle = "#07060f"
  c.fillRect(0, 0, 48, 32)
  c.fillStyle = "#4a44a8"
  for (const x of [0, 16, 32]) c.fillRect(x, 0, 1, 32)
  c.fillRect(0, 0, 48, 1)
})))
type Zona = {
  desde: number; nombre: string; afuera?: boolean
  pared: () => THREE.Texture; piso: () => THREE.Texture; techo: () => THREE.Texture
  foco: number; frente: number; ambiente: number; niebla: number; lejos: number
  mama?: number // donde todo es negro, ella no puede serlo
}
const ZONAS: Zona[] = [
  { desde: 0, nombre: "el pasillo", pared: T.ojos, piso: T.linoleo, techo: T.techo, foco: 0xe0a858, frente: 0x8a8068, ambiente: 0x3a3c30, niebla: 0x060605, lejos: 38 },
  { desde: 200, nombre: "la sala", pared: T.tapizSala, piso: T.piso, techo: T.techo, foco: 0x88b0e0, frente: 0x7088a0, ambiente: 0x343c4c, niebla: 0x04060c, lejos: 38 },
  { desde: 420, nombre: "el baño", pared: T.celosia, piso: T.linoleo, techo: T.muro, foco: 0xa0e0a0, frente: 0x7c9078, ambiente: 0x343e36, niebla: 0x040a07, lejos: 38 },
  { desde: 680, nombre: "el prado", afuera: true, pared: T.ojos, piso: T.pasto, techo: T.techo, foco: 0x90c0d0, frente: 0x90b0b8, ambiente: 0x58727a, niebla: 0x123a44, lejos: 44 },
  { desde: TUNEL[0], nombre: "por dentro", pared: T.cruda, piso: T.cruda, techo: T.cruda, foco: 0xff7058, frente: 0xa07060, ambiente: 0x4c2c2c, niebla: 0x120204, lejos: 36 },
  { desde: TUNEL[1], nombre: "el último respaldo", pared: REJILLA, piso: REJILLA, techo: REJILLA, foco: 0x8080ff, frente: 0x9090c0, ambiente: 0x9090b0, niebla: 0x05040e, lejos: 46, mama: 0x5a50c0 },
]
const zonaDe = (d: number) => {
  const r = ((d % VUELTA) + VUELTA) % VUELTA
  return ZONAS.findLastIndex((z) => z.desde <= r)
}

// ── Que la tarjeta de video trabaje poco ───────────────────────────
/** Junta en una sola malla lo que se ve igual: un dibujo en vez de uno por pieza. Lo que se mueva por su cuenta, aparte. */
function fundir(...piezas: THREE.Object3D[]) {
  const g = grupo(...piezas)
  g.updateMatrixWorld(true)
  const iguales = new Map<string, { m: Ps1; formas: THREE.BufferGeometry[] }>()
  g.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    const m = o.material as Ps1
    const f = (o.geometry as THREE.BufferGeometry).clone()
    if (!f.index) f.setIndex([...Array(f.attributes.position.count).keys()])
    f.attributes.position.applyMatrix4(o.matrixWorld)
    f.attributes.normal.transformDirection(o.matrixWorld) // como lo hace el shader: sin corregir las escalas disparejas
    const k = m.side + Object.values(m.uniforms).map((u) => u.value?.uuid ?? JSON.stringify(u.value)).join()
    if (!iguales.has(k)) iguales.set(k, { m, formas: [] })
    iguales.get(k)!.formas.push(f)
  })
  return grupo(...[...iguales.values()].map(({ m, formas }) => Object.assign(malla(mergeGeometries(formas), m), { matrixAutoUpdate: false })))
}
const mallasDe = (g: THREE.Object3D) => {
  const lista: THREE.Mesh[] = []
  g.traverse((o) => { if (o instanceof THREE.Mesh) lista.push(o) })
  return lista
}
/** Dos cosas hechas igual comparten forma y material: a la tarjeta de video solo sube la primera. */
function compartir(g: THREE.Object3D, molde: THREE.Object3D) {
  const de = mallasDe(molde)
  mallasDe(g).forEach((m, i) => { m.geometry = de[i].geometry; m.material = de[i].material })
}

/** Azar fijo por tramo: el mismo tramo siempre se viste igual. */
const suerte = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function crearTramo(caras: Caras, mats: { pared: Ps1; piso: Ps1; techo: Ps1 }[]) {
  const piso = plano(ANCHO, LARGO, mats[0].piso, 2, 4)
  piso.rotation.x = -Math.PI / 2
  const techo = plano(ANCHO, LARGO, mats[0].techo, 2, 4)
  techo.rotation.x = Math.PI / 2
  techo.position.y = ALTO
  const muro = (s: number) => {
    const m = plano(LARGO, ALTO, mats[0].pared, 4, 1.5)
    m.position.set((ANCHO / 2) * s, ALTO / 2, 0)
    m.rotation.y = (-Math.PI / 2) * s
    return m
  }
  const paredes = fundir(muro(-1), muro(1)).children[0] as THREE.Mesh
  const oscuro = mat({ color: 0x14100f })
  const zoclos = fundir(...[-1, 1].map((s) => caja(0.04, 0.14, LARGO, oscuro, (ANCHO / 2 - 0.02) * s, 0.07, 0)))
  const foco = grupo(cil(0.05, 0.05, 0.08, 5, oscuro, 0, ALTO - 0.04, 0), bola(0.09, mat({ color: 0xfff0c0, propia: 1 }), 0, ALTO - 0.14, 0))

  // lo que cuelga de las paredes. El lado y el lugar cambian con cada tramo
  const puerta = grupo(caja(0.06, 2.1, 0.95, mat({ map: T.puerta() }), 0, 1.05, 0), bola(0.04, mat({ color: 0x8a7a40 }), 0.05, 1, 0.36))
  const abierta = grupo( // entreabierta, y del otro lado no hay cuarto
    malla(new THREE.PlaneGeometry(0.9, 2.05, 2, 4), mat({ nieve: 2 }), 0.015, 1.03, 0),
    caja(0.09, 2.15, 0.07, oscuro, 0, 1.07, -0.48), caja(0.09, 2.15, 0.07, oscuro, 0, 1.07, 0.48), caja(0.09, 0.07, 1.03, oscuro, 0, 2.12, 0),
  )
  abierta.children[0].rotation.y = Math.PI / 2
  const fotos = grupo(...[0, 1, 2].map((i) => {
    const f = grupo(caja(0.44, 0.52, 0.04, mat({ color: 0x7a6020 })), malla(new THREE.PlaneGeometry(0.36, 0.42), mat({ map: caras.tex[[0, 2, 4][i]], color: 0xa09a90, propia: 0.2 }), 0, 0, 0.025))
    f.position.set(0.03, 1.72 + (i % 2) * 0.12, (i - 1) * 0.8)
    f.rotation.set(0, Math.PI / 2, (i - 1) * 0.09)
    return f
  }))
  const letras = malla(new THREE.PlaneGeometry(2.4, 1.8), mat({ map: T.garabato(), propia: 0.25 }), 0.03, 1.4, 0)
  letras.rotation.y = Math.PI / 2
  const marco = mat({ color: 0x6c6a5e })
  const luna = malla(new THREE.PlaneGeometry(0.75, 0.75), mat({ map: T.luna(), propia: 1, afin: 0 }), 0, 0.12, 0.012)
  const vidrio = grupo(malla(new THREE.PlaneGeometry(1.1, 1.2), mat({ map: T.cielo(), propia: 0.9 })), luna,
    caja(1.2, 0.07, 0.07, marco, 0, 0.62, 0), caja(1.2, 0.07, 0.07, marco, 0, -0.62, 0), caja(0.07, 1.25, 0.07, marco, -0.58, 0, 0), caja(0.07, 1.25, 0.07, marco, 0.58, 0, 0), caja(0.04, 1.2, 0.05, marco))
  vidrio.position.set(0.03, 1.65, 0)
  vidrio.rotation.y = Math.PI / 2
  const adornos = [puerta, abierta, fotos, letras, vidrio].map((a) => fundir(a))
  const casa = grupo(piso, techo, paredes, zoclos, foco, ...adornos)

  // el prado: llano, con flores que no se marchitan
  const pasto = plano(44, LARGO, mat({ map: T.pasto() }), 26, 5, 10)
  pasto.rotation.x = -Math.PI / 2
  const vereda = plano(ANCHO - 0.4, LARGO, mat({ map: T.pasto(), color: 0xc8b8e0 }), 2, 5)
  vereda.rotation.x = -Math.PI / 2
  vereda.position.y = 0.012
  const lado = (cerca: number, lejos: number) => (): [number, number] => {
    const x = cerca + Math.random() ** 1.6 * (lejos - cerca)
    return [Math.random() < 0.5 ? -x : x, (Math.random() - 0.5) * LARGO]
  }
  const flores = [[0xd8b428, 1.5], [0xc8586a, 1.05], [0xb8b8d8, 1.9]].map(([color, alto]) => {
    const f = florOjo(color, alto)
    f.g.add(fundir(...f.g.children.slice(1))) // tallo y hoja
    f.cabeza.add(fundir(...f.cabeza.children)) // la cabeza voltea aparte
    return f
  })
  const plantas = grupo(vereda, matorral(T.matas(), 70, 0.55, 0.5, lado(2, 13)), matorral(T.florecita("#c8c8e8"), 26, 0.24, 0.5, lado(2, 9)),
    matorral(T.florecita("#8a6ac0"), 22, 0.24, 0.44, lado(2, 9)), ...flores.map((f) => f.g))
  const prado = grupo(pasto, plantas)

  const g = grupo(casa, prado)
  return {
    g, prado, plantas, flores, i: NaN,
    vestir(i: number) {
      this.i = i
      const n = zonaDe(i * LARGO + LARGO / 2)
      const z = ZONAS[n]
      casa.visible = !z.afuera
      prado.visible = !!z.afuera
      piso.material = mats[n].piso
      techo.material = mats[n].techo
      paredes.material = mats[n].pared
      zoclos.visible = n < 3
      // en la casa hay de todo; más adentro ya solo quedan las puertas abiertas
      adornos.forEach((a, k) => {
        a.visible = n < 3 ? suerte(i, k) < [0.6, 0.16, 0.45, 0.34, 0.3][k] : k === 1 && suerte(i, k) < 0.5
        const s = suerte(i, k + 10) < 0.5 ? -1 : 1
        a.position.set((ANCHO / 2 - 0.02) * s, 0, (k - 2) * 1.5 + (suerte(i, k + 20) - 0.5) * 0.5)
        a.rotation.y = s < 0 ? 0 : Math.PI
      })
      flores.forEach((f, k) => {
        const s = suerte(i, k + 30) < 0.5 ? -1 : 1
        f.g.position.set((2.5 + suerte(i, k + 40) * 2.6) * s, 0, (k - 1) * 2.6)
      })
    },
  }
}

/** Marco con el que empieza cada zona. Del lado del prado se ve la fachada de la casa. */
function crearPortal() {
  const madera = mat({ map: T.madera(), propia: 0.25 })
  const fachada = mat({ color: 0x1a1512 })
  const jambas = fundir(caja(0.22, ALTO, 0.3, madera, -ANCHO / 2, ALTO / 2, 0), caja(0.22, ALTO, 0.3, madera, ANCHO / 2, ALTO / 2, 0), caja(ANCHO + 0.22, 0.24, 0.3, madera, 0, ALTO - 0.05, 0))
  const muros = fundir(caja(4, 4.4, 0.2, fachada, -ANCHO / 2 - 2, 2.2, 0), caja(4, 4.4, 0.2, fachada, ANCHO / 2 + 2, 2.2, 0), caja(ANCHO + 8, 1.6, 0.2, fachada, 0, ALTO + 0.8, 0))
  return { g: grupo(jambas, muros), muros }
}

/** Listón de lado a lado, con los metros que hay que pasar. */
function crearMarca(color: string) {
  const lienzo = pintura(192, 32, () => {})
  const tex = aTextura(lienzo)
  const g = grupo(
    malla(new THREE.PlaneGeometry(ANCHO, 0.55), mat({ map: tex, propia: 1, afin: 0 }), 0, ALTO - 0.7, 0),
    malla(new THREE.PlaneGeometry(ANCHO, 0.22), mat({ color: new THREE.Color(color).getHex(), propia: 1 }), 0, 0.02, 0),
  )
  g.children[1].rotation.x = -Math.PI / 2
  return {
    g, d: 0,
    poner(que: string, metros: number) {
      this.d = metros
      const c = lienzo.getContext("2d")!
      c.fillStyle = color
      c.fillRect(0, 0, 192, 32)
      c.fillStyle = "#08060a"
      c.font = 'bold 21px "Courier New", monospace'
      c.textAlign = "center"
      c.fillText(`${que} ${metros} m`, 96, 23, 184)
      tex.needsUpdate = true
    },
  }
}

// ── Lo que estorba ─────────────────────────────────────────────────
const NIEVE = () => mat({ nieve: 2 })
type Vista = { g: THREE.Object3D; tipo: Tipo; tick: (hora: number, ella: number) => void; mallas: [THREE.Mesh, THREE.Material | THREE.Material[]][]; de: number; vuela: number }
const TIPOS: Tipo[] = ["platano", "reloj", "medallon", "frasco", "tele", "cinta"]

function crearEstorbo(tipo: Tipo): Omit<Vista, "mallas" | "de" | "vuela" | "tipo"> {
  if (tipo === "platano") {
    const p = fundir(platano().g)
    p.scale.setScalar(1.75)
    p.position.y = 0.21
    return { g: grupo(p), tick: (h) => (p.rotation.z = Math.sin(h * 6) * 0.13) }
  }
  if (tipo === "reloj") { // corre hacia ti
    const r = reloj()
    r.prisa = 2.6
    r.g.add(fundir(...r.g.children.filter((x) => x instanceof THREE.Mesh))) // la manecilla y las patas se mueven aparte
    r.g.scale.setScalar(1.35)
    return { g: grupo(r.g), tick(h) { r.tick(h); r.g.position.y = 0.55 + Math.abs(Math.sin(h * 23)) * 0.06; r.g.rotation.z = Math.sin(h * 23) * 0.09 } }
  }
  if (tipo === "medallon") { // cuelga a la altura de la cara
    const m = medallon()
    m.ojos(true)
    m.g.scale.setScalar(2.35)
    m.g.position.y = 1.4 - ALTO
    const pendulo = fundir(m.g, cil(0.018, 0.018, 6, 4, mat({ color: 0xb08a34, propia: 0.3 }), 0, 5.3 - ALTO, 0))
    pendulo.position.y = ALTO
    const fase = Math.random() * 6
    return { g: grupo(pendulo), tick: (h) => (pendulo.rotation.z = Math.sin(h * 2.6 + fase) * 0.07) }
  }
  if (tipo === "tele") { // sin señal
    const gris = mat({ color: 0x4a4854 })
    const antena = (s: number) => { const a = cil(0.012, 0.012, 0.42, 3, gris, 0.13 * s, 0.72, -0.05); a.rotation.z = -0.55 * s; return a }
    const t = fundir(caja(0.74, 0.54, 0.44, gris, 0, 0.29, 0), malla(new THREE.PlaneGeometry(0.58, 0.42), NIEVE(), 0, 0.3, 0.23), antena(-1), antena(1))
    t.scale.setScalar(1.25)
    t.rotation.x = -0.25 // de espaldas al piso, para que la pantalla se vea desde arriba
    return { g: grupo(t), tick: () => {} }
  }
  if (tipo === "cinta") { // un VHS parado, y su sombra de colores corridos
    const v = fundir(
      malla(new THREE.PlaneGeometry(0.86, 0.5), mat({ color: 0xff2050, propia: 1 }), -0.05, 0, -0.07), malla(new THREE.PlaneGeometry(0.86, 0.5), mat({ color: 0x20e0e0, propia: 1 }), 0.05, 0, -0.08),
      caja(0.86, 0.5, 0.12, mat({ color: 0x23202a })), malla(new THREE.PlaneGeometry(0.74, 0.16), mat({ color: 0xe8e0c8, propia: 0.6 }), 0, 0.13, 0.065),
      ...[-1, 1].map((s) => malla(new THREE.CircleGeometry(0.1, 7), mat({ color: 0xb8b4b0, propia: 0.6 }), 0.2 * s, -0.09, 0.065)),
    )
    v.scale.setScalar(1.2)
    v.rotation.x = -0.35
    return { g: grupo(v), tick: (h) => v.position.set(Math.sin(Math.floor(h * 12) * 12.9) * 0.045, 0.34, 0) }
  }
  const f = frasco() // no hay por dónde: hay que rodearlo. El ojo te sigue
  const ojo = f.g.children[0]
  f.g.scale.set(2.1, 3.7, 2.1)
  f.g.position.y = 0.86
  ojo.scale.set(1.25, 1.25 * (2.1 / 3.7), 1.25)
  const x = grupo(f.g)
  return { g: x, tick: (_, ella) => ojo.rotation.set(0.15, THREE.MathUtils.clamp((ella - x.position.x) * 0.45, -0.7, 0.7), 0) }
}

// ── Quien se asoma en el túnel ─────────────────────────────────────
/** Otro cuerpo de ella, de la cintura para arriba: lo demás sigue adentro de la pared. */
function crearAsomado(caras: Caras, cuerpo: number) {
  const u = crearUnko(caras, cuerpo)
  for (const [l, s] of [[u.I, -1], [u.D, 1]] as const) { l.brazo.rotation.set(-1.5, 0, 0.5 * s); l.antebrazo.rotation.set(-0.4, 0, 0) }
  const m = fundir(u.cabeza, u.torso, u.I.brazo, u.D.brazo)
  m.position.y = -1.42 // gira desde la cara
  for (const o of mallasDe(m)) (o.material as Ps1).uniforms.uPropia.value = 0.8
  const g = grupo(m)
  g.scale.setScalar(3.4)
  return g
}

// ── Mamá ───────────────────────────────────────────────────────────
// Nunca se le ve la cara. Mientras corres son dos brazos que entran por los lados.
function crearMama() {
  const negro = mat({ color: 0x07040a, propia: 1 })
  const brazo = (s: number) => {
    const dedos = [-1.5, -0.5, 0.5, 1.5].map((k) => {
      const punta = grupo(cil(0.012, 0.005, 0.26, 4, negro, 0, 0.13, 0))
      punta.position.y = 0.24
      const d = grupo(cil(0.018, 0.013, 0.25, 4, negro, 0, 0.12, 0), punta)
      d.position.set(k * 0.042, 0.1, 0)
      d.rotation.z = -k * 0.13
      return { d, punta }
    })
    const mano = grupo(caja(0.17, 0.2, 0.05, negro, 0, 0, 0), ...dedos.map((x) => x.d))
    return { g: grupo(cil(0.035, 0.075, 3.4, 5, negro, 0, -1.8, 0), mano), dedos, s }
  }
  const brazos = [brazo(-1), brazo(1)]
  const marco = grupo(...brazos.map((b) => b.g))
  // y cuando te alcanza, el bulto que se vio en la puerta del lago, pero encorvado contra el techo
  const cuerpo = fundir(
    cil(0.34, 0.52, 1.7, 7, negro, 0, 0.85, 0), cil(0.2, 0.36, 0.5, 7, negro, 0, 1.9, 0.06), bola(0.27, negro, 0, 2.36, -0.16, 7),
    ...[-1, 1].map((s) => { const m = cil(0.17, 0.05, 1.5, 4, negro, 0.24 * s, 1.95, -0.1); m.rotation.z = 0.1 * s; return m }), // el pelo
  )
  cuerpo.visible = false
  return { g: grupo(cuerpo, marco), marco, brazos, cuerpo, negro }
}

// ── Cómo se mueve ella ─────────────────────────────────────────────
type Pose = { inclina: number; alto: number; muslo: [number, number]; rodilla: [number, number]; brazo: [number, number]; codo: number; abre: number }
const POSES = {
  quieta: { inclina: 0, alto: 0, muslo: [0, 0], rodilla: [0, 0], brazo: [0, 0], codo: 0, abre: 0 },
  salto: { inclina: -0.12, alto: 0, muslo: [-1.35, 0.25], rodilla: [1.5, 1.1], brazo: [-0.9, 0.7], codo: -0.7, abre: 0.75 },
  barrida: { inclina: 1.12, alto: 0.1, muslo: [-0.35, -0.95], rodilla: [0.1, 1.5], brazo: [0.5, -0.5], codo: -0.3, abre: 0.7 },
} satisfies Record<string, Pose>
const corriendo = (f: number, v: number): Pose => {
  const s = Math.sin(f), k = Math.cos(f)
  return {
    inclina: -0.16 - v * 0.006, alto: Math.abs(s) * 0.07,
    muslo: [-0.25 - s * 0.95, -0.25 + s * 0.95],
    rodilla: [0.25 + Math.max(0, k) * 1.35, 0.25 + Math.max(0, -k) * 1.35],
    brazo: [s * 1.05, -s * 1.05], codo: -1.25, abre: 0.05,
  }
}

function crearElla(caras: Caras, n: number) {
  const u = crearUnko(caras, n - 1)
  const eje = grupo(u.g) // se inclina desde los pies
  const g = grupo(eje)
  // cada cuerpo trae sus brazos y piernas a su manera: el movimiento se suma encima
  const lados = [u.I, u.D, ...u.atras]
  const base = lados.map((l) => ({ muslo: l.muslo.rotation.clone(), brazo: l.brazo.rotation.clone(), rodilla: l.espinilla.rotation.x, codo: l.antebrazo.rotation.x }))
  const peluche = fundir(conejo())
  peluche.scale.setScalar(0.85)
  peluche.position.set(0, 0.82, -0.24)
  peluche.rotation.set(0.1, Math.PI, 0)
  peluche.visible = false
  u.g.add(peluche)
  let p: Pose = { ...POSES.quieta }
  return {
    u, g, eje, peluche,
    posar(meta: Pose, k: number) {
      const a = (x: number, y: number) => x + (y - x) * k
      const dos = (x: [number, number], y: [number, number]): [number, number] => [a(x[0], y[0]), a(x[1], y[1])]
      p = { inclina: a(p.inclina, meta.inclina), alto: a(p.alto, meta.alto), muslo: dos(p.muslo, meta.muslo), rodilla: dos(p.rodilla, meta.rodilla), brazo: dos(p.brazo, meta.brazo), codo: a(p.codo, meta.codo), abre: a(p.abre, meta.abre) }
      eje.rotation.x = p.inclina
      u.g.position.y = p.alto
      lados.forEach((l, i) => {
        const s = i % 2 ? 1 : -1
        const j = i < 2 ? i : 3 - i // las piernas de atrás van al revés que las de adelante
        l.muslo.rotation.x = base[i].muslo.x + p.muslo[j]
        l.espinilla.rotation.x = base[i].rodilla + p.rodilla[j]
        l.brazo.rotation.set(base[i].brazo.x + p.brazo[j], base[i].brazo.y, base[i].brazo.z + p.abre * s)
        l.antebrazo.rotation.set(base[i].codo + p.codo, 0, 0)
      })
    },
    sentar() {
      eje.rotation.x = 0
      u.sentar()
      p = { ...POSES.quieta }
    },
  }
}

// ── Chispas ────────────────────────────────────────────────────────
function crearChispas() {
  const N = 60
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.075), mat({ propia: 1, doble: true }), N)
  im.frustumCulled = false
  const p = Array.from({ length: N }, () => ({ pos: new THREE.Vector3(0, -50, 0), vel: new THREE.Vector3(), vida: 0 }))
  const o = new THREE.Object3D()
  let sig = 0
  return {
    im,
    soltar(n: number, x: number, y: number, z: number, fuerza: number) {
      while (n--) {
        const c = p[(sig = (sig + 1) % N)]
        c.pos.set(x, y, z)
        c.vel.set((Math.random() - 0.5) * fuerza, Math.random() * fuerza * 0.7, (Math.random() - 0.5) * fuerza)
        c.vida = 0.3 + Math.random() * 0.3
      }
    },
    tick(dt: number, avanza: number) {
      im.visible = p.some((c) => c.vida > 0)
      if (im.visible) p.forEach((c, i) => {
        c.vida -= dt
        c.vel.y -= 9 * dt
        c.pos.addScaledVector(c.vel, dt)
        c.pos.z += avanza * 0.35 // se quedan un poco atrás
        o.position.copy(c.pos)
        o.scale.setScalar(c.vida > 0 ? Math.min(1, c.vida * 4) : 0)
        o.updateMatrix()
        im.setMatrixAt(i, o.matrix)
      })
      im.instanceMatrix.needsUpdate = true
    },
  }
}

// ── Todo junto ─────────────────────────────────────────────────────
type Avisos = {
  cuadro: (c: Corrida) => void
  evento: (e: Evento, c: Corrida) => void
  zona: (nombre: string, n: number) => void
  marca: (cual: "record" | "reto") => void
  paso: (izq: boolean) => void
  /** Ya te alcanzó y terminó la toma. */
  fin: (c: Corrida) => void
  /** Corre siempre, también en los menús. */
  tick: (dt: number, c: Corrida | null) => void
}

export type Pasillo = ReturnType<typeof crearPasillo>
export function crearPasillo(g: Motor, caras: Caras, cuerpo: number, al: Avisos) {
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.2 : 1
  const mats = ZONAS.map((z) => ({
    pared: mat({ map: z.pared(), propia: z.nombre === "el último respaldo" ? 0.8 : 0 }),
    piso: mat({ map: z.piso(), propia: z.nombre === "el último respaldo" ? 0.8 : 0 }),
    techo: mat({ map: z.techo(), propia: z.nombre === "el último respaldo" ? 0.8 : 0 }),
  }))
  const tramos = Array.from({ length: TRAMOS }, () => crearTramo(caras, mats))
  for (const s of tramos) compartir(s.g, tramos[0].g)
  const portales = [crearPortal(), crearPortal()]
  const { cielo, luna, cerros } = afuera()
  const fuera = fundir(cielo, luna, ...cerros)
  const marcas = { record: crearMarca("#e8c860"), reto: crearMarca("#58e0d8") }
  const mama = crearMama()
  const chispas = crearChispas()
  const LUNAS = 110
  const monedas = new THREE.InstancedMesh(new THREE.CircleGeometry(0.17, 8), mat({ map: T.luna(), propia: 1, doble: true, afin: 0 }), LUNAS)
  monedas.frustumCulled = false
  const pelucheSuelto = fundir(conejo())
  pelucheSuelto.scale.setScalar(1.7)
  const sombra = malla(new THREE.CircleGeometry(0.34, 8), mat({ color: 0x000000, opac: 0.5, propia: 1 }), 0, 0.03, 0)
  sombra.rotation.x = -Math.PI / 2
  const objetos = new THREE.Group()
  const asomados = [1, 2, 3].map((n) => crearAsomado(caras, n))
  const raiz = grupo(fuera, ...tramos.map((t) => t.g), ...portales.map((p) => p.g), marcas.record.g, marcas.reto.g, mama.g, chispas.im, monedas, pelucheSuelto, sombra, objetos, ...asomados)

  let ella = crearElla(caras, cuerpo)
  raiz.add(ella.g)

  const nieve = NIEVE()
  const puestos = new Map<number, Vista>()
  const libres: Vista[] = []
  const moldes: Partial<Record<Tipo, THREE.Object3D>> = {}
  function sacar(e: Pick<Estorbo, "id" | "tipo">) {
    let v = puestos.get(e.id)
    if (v) return v
    const i = libres.findIndex((x) => x.tipo === e.tipo)
    if (i >= 0) v = libres.splice(i, 1)[0]
    else {
      const n = crearEstorbo(e.tipo)
      const suyas = mallasDe(n.g)
      for (const o of suyas) {
        o.frustumCulled = false
        const { uPropia } = (o.material as Ps1).uniforms // con algo de luz propia: lo que estorba se ve desde lejos
        uPropia.value = Math.max(0.5, uPropia.value)
      }
      compartir(n.g, (moldes[e.tipo] ??= n.g))
      v = { ...n, tipo: e.tipo, mallas: suyas.map((o) => [o, o.material]), de: 0, vuela: 0 }
    }
    v.vuela = 0
    objetos.add(v.g)
    v.g.visible = true
    v.g.rotation.set(0, 0, 0)
    puestos.set(e.id, v)
    return v
  }
  function guardar(id: number, v: Vista) {
    puestos.delete(id)
    v.g.removeFromParent()
    for (const [m, suyo] of v.mallas) m.material = suyo
    libres.push(v)
  }

  const luces: Luz[] = [
    { pos: [0, 2.3, 1.2], color: 0xffffff, radio: 5.5 },
    { pos: [0, 2.2, 0], color: 0, radio: 7.5 },
    { pos: [0, 2.2, -8], color: 0, radio: 7.5 },
    { pos: [0, 1.7, -11], color: 0, radio: 15 },
  ]
  const color = { foco: new THREE.Color(), frente: new THREE.Color(), ambiente: new THREE.Color(), niebla: new THREE.Color() }
  const aux = new THREE.Color()
  const ROJO = new THREE.Color(0xa01418)

  let c: Corrida | null = null
  let modo: "menu" | "corre" | "alcanza" | "sentada" = "menu"
  let dist = 0
  let t = 0 // en este modo
  let fase = 0
  let pie = 0
  let zona = 0
  let cerca = 0
  let lejos = 38
  let arranque = 0 // la cámara da la vuelta al empezar
  let freno = 1 // al volver de la pausa el tiempo regresa poco a poco
  let pausa = false
  let sacudida = 0
  let golpeFov = 0
  let ladeo = 0
  let dispersa = false
  let h = 0 // el reloj de aquí: se detiene con la pausa y con las lecciones
  let susto: { g: THREE.Object3D; lado: number; desde: number } | null = null
  const camara = { x: 0, y: 2.95, fov: 62 }
  const curva = new THREE.Vector2()
  const o3 = new THREE.Object3D()

  function pintarZona(n: number, k: number) {
    const z = ZONAS[n]
    color.foco.lerp(aux.set(z.foco), k)
    color.frente.lerp(aux.set(z.frente), k)
    color.ambiente.lerp(aux.set(z.ambiente), k)
    color.niebla.lerp(aux.set(z.niebla), k)
    lejos += (z.lejos - lejos) * k
  }

  function alEvento(e: Evento, c: Corrida) {
    const x = c.x
    if (e.que === "luna") chispas.soltar(2, x, c.y + 0.8, -0.2, 2.2)
    if (e.que === "pelo") golpeFov = 5
    if (e.que === "tropiezo") { sacudida = 1; g.fx.glitch = 0.75; void g.hacia("glitch", 0, 0.45); chispas.soltar(14, x, c.y + 0.7, -0.3, 6) }
    if (e.que === "salvada") { sacudida = 0.5; chispas.soltar(26, x, c.y + 0.9, 0, 7) }
    if (e.que === "conejo") chispas.soltar(16, x, c.y + 0.9, 0, 4)
    if (e.que === "atraviesa") { chispas.soltar(9, x, 0.9, -0.4, 7); golpeFov = Math.max(golpeFov, 3) }
    if (e.que === "aparato") { g.fx.nieve = 0.4; void g.hacia("nieve", 0, 0.2); chispas.soltar(12, x, 0.5, -0.3, 5) }
    if (e.que === "susto") {
      sacudida = 0.6
      g.fx.glitch = 0.3
      void g.hacia("glitch", 0, 0.25)
      susto = { g: asomados[Math.floor(Math.random() * asomados.length)], lado: -c.carril || (Math.random() < 0.5 ? -1 : 1), desde: h } // del otro lado: que no le tape su carril
    }
    if (e.que === "llena") { golpeFov = 12; g.fx.nieve = 0.55; void g.hacia("nieve", 0, 0.35) }
    if (e.que === "solida") { g.fx.glitch = 0.4; void g.hacia("glitch", 0, 0.3) }
    if (e.que === "atrapada") { modo = "alcanza"; t = 0; sacudida = 1.4; g.fx.glitch = 1; g.fx.senal = g.fx.traba = 0 }
    al.evento(e, c)
  }

  /** ¿Ya se la comió la niebla? El margen es por lo que la cámara mira hacia abajo. */
  const nublado = (z: number) => modo !== "alcanza" && g.toma.pos.z - z > lejos * 1.05

  function mundo(hora: number) {
    // el pasillo se recicla: cada tramo que queda atrás vuelve a salir adelante
    const primero = Math.floor((dist - ATRAS) / LARGO)
    for (let k = 0; k < TRAMOS; k++) {
      const i = primero + k
      const s = tramos[((i % TRAMOS) + TRAMOS) % TRAMOS]
      if (s.i !== i) s.vestir(i)
      s.g.position.z = dist - i * LARGO - LARGO / 2
    }
    fuera.visible = tramos.some((s) => s.prado.visible)
    for (const s of tramos) { // lo que quedó detrás de la cámara o adentro de la niebla no se dibuja. El llano sí: tapa el cielo
      const { z } = s.g.position
      s.plantas.visible = !nublado(z + LARGO / 2)
      s.g.visible = modo === "alcanza" || (z - LARGO / 2 < g.toma.pos.z && (s.plantas.visible || fuera.visible))
      if (s.g.visible && s.prado.visible) for (const f of s.flores) f.cabeza.lookAt(ella.g.position.x, 1.2, 1.5)
    }
    // marcos: el de la zona en que va y el de la que sigue
    const r = dist % VUELTA
    const vuelta = dist - r
    const aqui = zonaDe(dist)
    const orillas = [vuelta + ZONAS[aqui].desde, vuelta + (ZONAS[aqui + 1]?.desde ?? VUELTA)]
    portales.forEach((p, k) => {
      // los tramos miden 8: el marco va donde de veras cambia el papel tapiz
      const d = Math.round(orillas[k] / LARGO) * LARGO
      p.g.position.z = dist - d
      p.g.visible = d > 0
      p.muros.visible = !!(ZONAS[zonaDe(d + 1)].afuera || ZONAS[zonaDe(d - LARGO)].afuera)
    })
    for (const m of Object.values(marcas)) {
      m.g.position.z = dist - m.d
      m.g.visible = modo === "corre" && m.d > 0 && Math.abs(m.d - dist) < VISTA
    }

    luces[0].pos[0] = ella.g.position.x * 0.7
    for (const k of [0, 1]) {
      const i = Math.floor((dist - 1) / LARGO) + k
      const z = dist - i * LARGO - LARGO / 2
      const l = luces[k + 1]
      l.pos[2] = z
      const parpadea = suerte(i, 77) < 0.3 && Math.sin(hora * 31) * Math.sin(hora * 7.3 + i) > 0.35 ? 1 - 0.7 * calma : 1
      l.color = aux.copy(color.foco).multiplyScalar(THREE.MathUtils.clamp(1 - (z - 1) / 4, 0, 1) * parpadea).getHex()
    }
    luces[3].color = color.frente.getHex()
    escena.ambiente = aux.copy(color.ambiente).lerp(ROJO, cerca * 0.35).getHex()
    luces[0].color = aux.set(0xdcd4c4).lerp(ROJO, cerca * 0.6).getHex()
    escena.niebla = [color.niebla, lejos * 0.3, lejos]
    mama.negro.uniforms.uColor.value.set(ZONAS[zona].mama ?? 0x07040a)
  }

  function vaciar() {
    for (const [id, v] of [...puestos]) guardar(id, v)
    monedas.count = 0
    pelucheSuelto.visible = false
    for (const a of asomados) a.visible = false
    susto = null
  }

  function cosas(hora: number, dt: number, c: Corrida) {
    const vivos = new Set<number>()
    for (const e of c.estorbos) {
      const falta = e.d - c.dist
      if (falta > VISTA - 4) break
      vivos.add(e.id)
      const v = sacar(e)
      // el reloj viene corriendo, pero siempre llega a su fila justo cuando tú
      v.g.position.set(e.carril * CARRIL, 0, -falta * (e.tipo === "reloj" && falta > 0 ? 1.6 : 1))
      v.tick(hora, c.x)
      v.g.visible = falta > -2.2 && !nublado(v.g.position.z) // ya pasó: que no tape la cámara
      if (e.roto) {
        if (!v.vuela) {
          v.de = c.dispersa > 0 ? 0 : Math.sign(e.carril * CARRIL - c.x) || (Math.random() < 0.5 ? -1 : 1)
          for (const [m] of v.mallas) m.material = nieve
        }
        v.vuela += dt
        v.g.position.x += v.de * v.vuela * 5
        v.g.position.y = v.vuela * 3
        v.g.rotation.set(v.vuela * 4, 0, -v.de * v.vuela * 6)
      }
    }
    for (const [id, v] of puestos) if (!vivos.has(id)) guardar(id, v)

    let n = 0
    for (const m of c.monedas) {
      const falta = m.d - c.dist
      if (falta > VISTA - 6 || n >= LUNAS) break
      // dispersa, las lunas se le van viniendo
      const jala = c.dispersa > 0 && falta < 9 ? 1 - Math.max(0, falta) / 9 : 0
      o3.position.set(m.x + (c.x - m.x) * jala, m.y + (c.y + 0.7 - m.y) * jala + Math.sin(hora * 4 + m.d) * 0.03, -falta)
      o3.rotation.set(0, hora * 3.4 + m.d * 0.5, 0)
      o3.scale.setScalar(1)
      o3.updateMatrix()
      monedas.setMatrixAt(n++, o3.matrix)
    }
    monedas.count = n
    monedas.instanceMatrix.needsUpdate = true

    pelucheSuelto.visible = !!c.peluche
    if (c.peluche) {
      pelucheSuelto.position.set(c.peluche.x, 0.42 + Math.sin(hora * 3) * 0.08, -(c.peluche.d - c.dist))
      pelucheSuelto.rotation.y = Math.sin(hora * 2) * 0.5
    }

    if (!susto) return
    // sale de golpe, corre junto a ella por adentro de la pared y se vuelve a hundir. No toca: nomás asusta
    const k = (hora - susto.desde) / 0.7
    const sale = Math.min(1, k * 7, (1 - k) * 4)
    susto.g.visible = k < 1
    susto.g.position.set(susto.lado * (3.6 - sale * 2.05), 1.9, -4.5 + k * 3.5)
    susto.g.rotation.set(-0.12, susto.lado * -0.35, susto.lado * (0.5 + Math.sin(hora * 45) * 0.07))
    if (k >= 1) susto = null
  }

  function correr(hora: number, dt: number, c: Corrida) {
    const antes = c.dist
    if (!pausa) {
      freno = Math.min(1, freno + dt * 1.6)
      pasar(c, dt * freno * freno)
    }
    dist = c.dist
    const hecho = dist - antes
    for (const m of ["record", "reto"] as const) if (marcas[m].d && antes < marcas[m].d && dist >= marcas[m].d) al.marca(m)
    const n = zonaDe(dist)
    if (n !== zona) { zona = n; al.zona(ZONAS[n].nombre, n) }

    const { u } = ella
    ella.g.position.set(c.x, c.y, 0)
    const sale = c.carril * CARRIL - c.x
    ladeo += (sale - ladeo) * Math.min(1, dt * 14)
    ella.g.rotation.z = -ladeo * 0.32
    const enAire = c.y > 0
    if (!enAire && !c.baja && hecho) {
      const f = fase + dt * Math.PI * 2 * (1.9 + c.v * 0.065)
      if (Math.floor(f / Math.PI) !== Math.floor(fase / Math.PI)) al.paso((pie ^= 1) === 1)
      fase = f
    }
    const meta = enAire ? POSES.salto : c.baja > 0 ? POSES.barrida : corriendo(fase, c.v)
    if (!c.espera && !pausa) ella.posar(meta, Math.min(1, dt * (enAire || c.baja > 0 ? 24 : 30)))
    u.g.rotation.y += (Math.PI - u.g.rotation.y) * Math.min(1, dt * 11)
    ella.peluche.visible = c.conejo

    // dispersa es pura estática; y al cuajar parpadea hasta que vuelve a doler
    const esNieve = c.dispersa > 0
    if (esNieve !== dispersa) u.nevar([u.g], (dispersa = esNieve))
    ella.g.visible = esNieve ? c.dispersa > 1.2 || Math.floor(hora * 14) % 3 > 0 : !(c.invul > 0) || c.tropiezo > 0.4 || Math.floor(hora * 16) % 2 === 0
    sombra.position.set(c.x, 0.03, 0)
    sombra.scale.setScalar(1 - Math.min(0.6, c.y / ALTURA / 2))
    sombra.visible = !esNieve

    cerca += ((c.cerca > 0 ? 0.35 + (0.65 * c.cerca) / CERCA : 0) - cerca) * Math.min(1, dt * (c.cerca > 0 ? 9 : 2.5))
    const mala = Math.min(1, c.falla) // en el último segundo se va limpiando
    g.fx.senal = c.cual === "tele" ? mala : 0
    g.fx.traba = c.cual === "cinta" ? mala * 0.55 : 0
    for (const e of c.eventos.splice(0)) alEvento(e, c)
    if (modo === "corre") cosas(hora, dt, c)
    else vaciar() // que nada tape a mamá
    al.cuadro(c)
  }

  function brazos(hora: number) {
    // van pegados a la cámara: entran por las orillas de la pantalla, sea ancha o angosta, y tantean junto a ella
    const { position, quaternion, fov, aspect } = g.camara
    const alto = 2.3 * Math.tan((fov * Math.PI) / 360)
    mama.marco.position.copy(position)
    mama.marco.quaternion.copy(quaternion)
    mama.negro.depthTest = false // si no, la pared se los come
    for (const b of mama.brazos) {
      b.g.visible = cerca > 0.02 && modo !== "sentada"
      b.g.position.set(b.s * alto * aspect * (1.25 - cerca * 0.65) + Math.sin(hora * 3.1 + b.s * 2) * 0.05, alto * -0.36 + Math.sin(hora * 2.3 + b.s) * 0.09, -2.3 + Math.sin(hora * 5 + b.s) * 0.12)
      b.g.quaternion.setFromUnitVectors(ARRIBA, aV.set(-b.s * 0.75, 0.42, -0.5).normalize())
      b.dedos.forEach(({ d, punta }, i) => {
        d.rotation.x = 0.25 + Math.sin(hora * 7 + i * 0.9 + b.s) * 0.28
        punta.rotation.x = 0.5 + Math.sin(hora * 7 + i * 0.9 + b.s - 0.6) * 0.35
      })
    }
  }

  function tomas(hora: number, dt: number) {
    const ancha = g.camara.aspect > 1.05
    const { pos, mira } = g.toma
    sacudida = Math.max(0, sacudida - dt * 2.6)
    golpeFov = Math.max(0, golpeFov - dt * 22)
    const s = sacudida * sacudida * 0.16 * calma
    const tiembla = () => (Math.random() - 0.5) * s
    let fov = 62
    let rol = 0

    // menú: ella de frente, con sitio para las letras
    const lento = Math.sin(hora * 0.5) * 0.06
    const M = ancha
      ? { pos: [0.42 + lento, 1.42, 1.85], mira: [-0.5, 1.16, -0.6], fov: 46 }
      : { pos: [0.22 + lento, 1.45, 2.3], mira: [0, 0.72, -0.4], fov: 40 }

    if (modo === "corre" && c) {
      camara.x += (c.x * 0.66 - camara.x) * Math.min(1, dt * 9)
      camara.y += ((c.baja > 0 ? 2.6 : 2.95 + c.y * 0.12) - camara.y) * Math.min(1, dt * 8)
      camara.fov += (60 + Math.min(16, (c.v - 8.5) * 1.15) * (calma < 1 ? 0.3 : 1) - camara.fov) * Math.min(1, dt * 4)
      const paso = Math.abs(Math.sin(fase)) * 0.028 * calma
      // desde arriba: si no, ella tapa lo que viene en su propio carril
      pos.set(camara.x, camara.y + paso, ancha ? 3.6 : 3.1)
      mira.set(camara.x * 0.82 + c.x * 0.1, 0.75 + c.y * 0.08, -5)
      fov = camara.fov + golpeFov * calma
      rol = ladeo * 0.045 * calma
      if (arranque < 1) { // de la cara a la espalda, dando la vuelta por un lado
        arranque = Math.min(1, arranque + dt / 0.75)
        const k = suave(arranque)
        pos.lerp(aV.set(M.pos[0], M.pos[1], M.pos[2]), 1 - k)
        mira.lerp(aV.set(M.mira[0], M.mira[1], M.mira[2]), 1 - k)
        fov = M.fov + (fov - M.fov) * k
      }
    } else if (modo === "alcanza") {
      // la única vez que la cámara voltea: ella de frente y mamá detrás
      const k = suave(Math.min(1, t / 0.32))
      const x = c?.x ?? 0
      pos.set(x * 0.6 + 0.5 * k, 2.9 - 1.65 * k, 3.6 - 5.7 * k)
      mira.set(x, 1.0 + 0.45 * k, -5 + 6.2 * k)
      fov = 66
      rol = 0.12 * k * calma
    } else {
      pos.set(M.pos[0], M.pos[1], M.pos[2])
      mira.set(M.mira[0], M.mira[1], M.mira[2])
      fov = M.fov
      if (modo === "sentada") { // castigada, en el piso
        pos.y = 1.05
        mira.y = ancha ? 0.66 : 0.2
      }
    }
    pos.x += tiembla()
    pos.y += tiembla()
    g.camara.up.set(Math.sin(rol), Math.cos(rol), 0)
    if (Math.abs(g.toma.fov - fov) > 0.05) g.cam([pos.x, pos.y, pos.z], [mira.x, mira.y, mira.z], fov)
  }
  const aV = new THREE.Vector3()
  const ARRIBA = new THREE.Vector3(0, 1, 0)

  function alcanzar(hora: number, c: Corrida) {
    const k = Math.min(1, t / 0.6)
    mama.cuerpo.visible = t > 0.08
    mama.cuerpo.position.set(c.x, 0, 2.6 - suave(k) * 1.75)
    mama.cuerpo.scale.setScalar(0.95 + k * 0.2)
    mama.marco.position.set(0, 0, 0)
    mama.marco.quaternion.identity()
    mama.negro.depthTest = true
    for (const b of mama.brazos) { // la abraza por detrás
      b.g.visible = true
      b.g.rotation.set(-Math.PI / 2 + 0.12, 0, 0.16 * b.s)
      b.g.position.set(c.x + b.s * (0.95 - k * 0.55), 1.5 - k * 0.25, 1.9 - k * 1.6)
    }
    ella.g.position.set(c.x, c.y * (1 - k), 0)
    ella.g.visible = true
    ella.posar(POSES.salto, 0.1)
    if (t > 0.62) g.fx.nieve = Math.min(1, (t - 0.62) / 0.12)
    if (t < 0.8) return
    // se acabó la toma: queda ella sola, sentada en el pasillo
    modo = "sentada"
    t = 0
    cerca = 0
    mama.cuerpo.visible = false
    ella.peluche.visible = false
    ella.sentar()
    ella.g.position.set(0, 0, 0)
    ella.g.rotation.z = 0
    ella.u.g.rotation.y = 0.35
    sombra.visible = false
    g.fx.glitch = 0
    void g.hacia("nieve", 0, 0.3)
    al.fin(c)
  }

  const escena: Escena = {
    raiz, luces, curva, ambiente: 0, niebla: [0, 10, 38],
    tick(_, dt) {
      t += dt
      if (!pausa && !c?.espera) h += dt
      const hora = h
      if (modo === "corre" && c) correr(hora, dt, c)
      else if (modo === "alcanza" && c) alcanzar(hora, c)
      else {
        zona = zonaDe(dist)
        cerca = 0
        if (modo === "menu") ella.posar(POSES.quieta, 0.3)
      }
      pintarZona(zona, Math.min(1, dt * 2.5))
      if (!pausa && !c?.espera) {
        curva.set(Math.sin(dist * 0.011) * 0.0042, Math.sin(dist * 0.0073) * 0.0024).multiplyScalar(modo === "corre" ? calma : 0)
        chispas.tick(dt, modo === "corre" && c ? c.v * dt : 0)
        ella.u.tick(hora, dt)
      }
      tomas(hora, dt)
      mundo(hora)
      if (modo !== "alcanza") brazos(hora)
      al.tick(dt, modo === "corre" ? c : null)
    },
  }
  // el pasillo se dobla en la tarjeta de video: three no sabe dónde quedó cada cosa y la escondería antes de tiempo
  raiz.traverse((x) => (x.frustumCulled = false))
  color.foco.set(ZONAS[0].foco); color.frente.set(ZONAS[0].frente); color.ambiente.set(ZONAS[0].ambiente); color.niebla.set(ZONAS[0].niebla)
  sombra.visible = pelucheSuelto.visible = false
  monedas.count = 0
  ella.u.ojos(true)
  g.poner(escena)
  g.fx.luz = 1
  // todo lo que puede llegar a salir se dibuja una vez mientras carga: así nada sube a la tarjeta de video a media corrida
  tramos.forEach((s, k) => s.vestir(Math.ceil(ZONAS[k % ZONAS.length].desde / LARGO)))
  TIPOS.forEach((tipo, k) => { for (let n = 0; n < 8; n++) sacar({ id: -1 - k * 8 - n, tipo }) })
  marcas.record.poner("récord", 0) // la primera vez que se usa una letra también se tarda
  ella.u.nevar([ella.u.g], false)
  g.calentar()
  vaciar()
  for (const s of tramos) s.i = NaN

  return {
    /** conVuelta: la cámara sale de su cara y le da la vuelta. Sin ella, corte seco. */
    empezar(nueva: Corrida, record: number, reto: number, conVuelta: boolean) {
      c = nueva
      dist = c.dist
      modo = "corre"
      t = 0
      fase = 0
      arranque = conVuelta ? 0 : 1
      freno = 1
      pausa = dispersa = false
      cerca = sacudida = golpeFov = ladeo = 0
      zona = 0
      if (!conVuelta) {
        pintarZona(0, 1)
        Object.assign(camara, { x: 0, y: 2.95, fov: 62 })
        g.fx.nieve = 0.9
        void g.hacia("nieve", 0, 0.28)
      }
      g.fx.glitch = 0
      vaciar()
      const { u } = ella
      u.nevar([u.g], false)
      u.g.position.set(0, 0, 0)
      if (!conVuelta) u.g.rotation.y = Math.PI
      for (const m of ["record", "reto"] as const) {
        const d = { record, reto }[m]
        marcas[m].d = 0
        if (d >= 20) marcas[m].poner(m === "record" ? "récord" : "reto", d)
      }
    },
    menu() {
      modo = "menu"
      c = null
      dist = 0
      pausa = false
      cerca = 0
      vaciar()
      ella.peluche.visible = sombra.visible = mama.cuerpo.visible = false
      const { u } = ella
      u.nevar([u.g], (dispersa = false))
      ella.g.visible = true
      ella.g.position.set(0, 0, 0)
      ella.g.rotation.z = 0
      u.g.position.set(0, 0, 0)
      u.g.rotation.y = 0.12
      Object.assign(g.fx, { glitch: 0, nieve: 0.7, senal: 0, traba: 0 })
      void g.hacia("nieve", 0, 0.25)
    },
    pausar(si: boolean) {
      pausa = si
      freno = 0
    },
    /** cerrado: todavía no se abre, y se ve en pura estática. */
    cambiarCuerpo(n: number, cerrado: boolean) {
      raiz.remove(ella.g)
      ella.g.traverse((x) => {
        if (!(x instanceof THREE.Mesh)) return
        x.geometry.dispose()
        ;[x.material].flat().forEach((m: THREE.Material) => m.dispose())
      })
      ella = crearElla(caras, n)
      ella.g.traverse((x) => (x.frustumCulled = false))
      ella.u.ojos(true)
      raiz.add(ella.g)
      if (modo === "sentada") { ella.sentar(); ella.u.g.rotation.y = 0.35 } else ella.u.g.rotation.y = 0.12
      dispersa = false
      ella.u.nevar([ella.u.g], cerrado)
      g.calentar()
      g.fx.nieve = 0.6
      void g.hacia("nieve", 0, 0.18)
    },
  }
}
