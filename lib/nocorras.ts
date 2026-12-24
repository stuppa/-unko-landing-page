// Lógica pura de no_corras.exe: el pasillo, los golpes y las lunas.
// Sin three ni DOM: la escena solo dibuja lo que hay aquí, y las pruebas lo corren en node.

export const CARRIL = 1.08 // metros entre un carril y otro
export const ALTURA = 1.3 // hasta dónde sube el salto
/** Lo que alcanza a verse del pasillo; de aquí para allá ya está sembrado. */
export const VISTA = 48

const PASO = 1 / 120 // lo más que avanza la física de un jalón, dé los cuadros que dé el equipo
const V0 = 8.5
const VMAX = 19
const FONDO = 0.42 // medio grueso de un golpe, a lo largo del pasillo
const ROCE = 0.56 // medio ancho de un golpe
const SALTABLE = 0.5
const LATERAL = CARRIL / 0.115 // cambia de carril en 115 ms
const AGACHADA = 0.55
const PELO = 0.27 // esquivar a menos de esto del golpe es "por un pelo"
export const CERCA = 7 // segundos que mamá te sigue de cerca después de un tropiezo
export const DISPERSA = 5.5
export const VUELTA = 1800 // y otra vez el pasillo
export const TUNEL = [1020, 1400] // el túnel rojo, en cada vuelta: ahí adentro hay quien se asoma
const FALLA = 4 // segundos que queda echada a perder la imagen

export type Gesto = "izq" | "der" | "salta" | "baja"
/** No duelen: si los tocas, echan a perder la imagen un rato. */
export type Aparato = "tele" | "cinta"
export type Tipo = "platano" | "reloj" | "medallon" | "frasco" | Aparato
export type Estorbo = { id: number; tipo: Tipo; d: number; carril: number; cruzado: boolean; roto: boolean }
export type Luna = { d: number; x: number; y: number; n: number }
export type Evento =
  | { que: "luna"; racha: number }
  | { que: "pelo"; veces: number }
  | { que: "aparato"; cual: Aparato }
  | { que: "carril" | "salta" | "cae" | "baja" | "tropiezo" | "salvada" | "atrapada" | "llena" | "solida" | "atraviesa" | "conejo" | "cien" | "limpia" | "susto" }

const TIPOS: Record<string, Tipo> = { p: "platano", r: "reloj", m: "medallon", f: "frasco" }

// Cada renglón es una fila de tres carriles. p y r se saltan, por debajo de m se pasa agachada, f no se puede.
// El número es qué tan avanzado hay que ir (0 a 1) para que salga. Se voltean al azar, izquierda por derecha.
const PATRONES: [number, ...string[]][] = [
  [0, ".f."], [0, "f.f"], [0, "ff."], [0, "ppp"], [0, "p.f"], [0, "mmm"], [0, "fp."],
  [0.08, "fpf"], [0.08, ".rf"], [0.1, "fmf"], [0.12, "mfp"], [0.14, "rrr"],
  [0.14, "ff.", "f.f"], [0.18, "ffp"], [0.18, "ppp", "ppp"], [0.2, "ffm"], [0.22, "f.f", "fpf"],
  [0.26, "ff.", ".ff"], [0.28, "mmm", "ppp"], [0.3, "ppp", "mmm"], [0.32, "rfr", "f.f"], [0.34, "ff.", "f.f", ".ff"],
  [0.4, "fpf", "fmf"], [0.42, "f.f", ".f.", "f.f"], [0.46, "ffp", "f.f"], [0.5, "rrr", "rrr", "mmm"],
  [0.54, "ffp", "pff"], [0.56, "ffm", "fmf", "mff"], [0.6, "mmm", "ppp", "mmm"], [0.66, "fpf", "ffp", "fmf"],
  [0.72, "ff.", ".ff", "ff."], [0.78, "ffr", "rff", "fmf"],
]

/** Azar con semilla (mulberry32): el mismo número da el mismo pasillo. */
function dado(semilla: number) {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** De 0 a 1: qué tan difícil está el pasillo a esa distancia. */
export const avance = (d: number) => 1 - Math.exp(-Math.max(0, d) / 750)
/** Casi todo sube al principio, pero nunca deja de subir: la casa siempre gana. */
export const velocidad = (d: number) => V0 + (VMAX - V0) * avance(d) + Math.min(6, d / 1500)
/** Lo que dura un salto: más corto entre más rápido, para que quepa entre dos filas. */
export const vuelo = (d: number) => 0.64 - 0.13 * avance(d)
/** Segundos entre una fila y la siguiente. */
const respiro = (d: number) => 1.12 - 0.5 * avance(d)
export const enTunel = (d: number) => d % VUELTA > TUNEL[0] && d % VUELTA < TUNEL[1]
const esAparato = (t: Tipo): t is Aparato => t === "tele" || t === "cinta"

type Leccion = { d: number; tipo: "esquiva" | "salta" | "agacha" }

export type Corrida = ReturnType<typeof crearCorrida>
export function crearCorrida(semilla = Math.floor(Math.random() * 2 ** 31), conLeccion = false) {
  const c = {
    azar: dado(semilla),
    hora: 0,
    dist: 0,
    v: V0,
    // ella
    carril: 0, // -1, 0 o 1: a dónde va
    x: 0,
    y: 0,
    vy: 0,
    baja: 0, // lo que le falta de ir agachada
    // lo pedido antes de tiempo se guarda un instante y sale en cuanto se puede
    pideSalto: -1,
    pideBaja: false,
    tCarril: -9,
    deCarril: 0,
    tSalto: -9,
    tBaja: -9,
    // cómo va
    tropiezo: 0,
    invul: 0,
    cerca: 0, // lo que falta para que mamá deje de oírla; otro golpe antes de eso y ya
    conejo: false,
    fin: false,
    // la luna
    lunas: 0,
    carga: 0,
    meta: 32,
    dispersa: 0,
    racha: 0,
    tLuna: -9,
    pelos: 0,
    tPelo: -9,
    ultimoPelo: -1,
    // la imagen
    falla: 0, // lo que le falta para limpiarse
    cual: "tele" as Aparato, // quién la echó a perder
    // el pasillo
    estorbos: [] as Estorbo[],
    monedas: [] as Luna[],
    peluche: null as Luna | null,
    sigPeluche: 240,
    sustos: [] as number[], // en qué metros
    sigSusto: 0,
    sigAparato: 300,
    hasta: 0, // última fila sembrada
    ruta: 0, // carril por el que van las lunas
    patron: -1,
    seguidos: 0,
    lecciones: [] as Leccion[],
    /** La cinta se detiene hasta que hagas esto. Solo en la primera corrida. */
    espera: null as Leccion["tipo"] | null,
    ids: 0,
    eventos: [] as Evento[],
  }
  if (conLeccion) {
    for (const [d, fila, tipo] of [[20, ".f.", "esquiva"], [40, "ppp", "salta"], [60, "mmm", "agacha"]] as const) {
      ponerFila(c, d, fila, false)
      c.lecciones.push({ d, tipo })
    }
  } else c.hasta = 12
  sembrar(c)
  return c
}

// ── El pasillo ─────────────────────────────────────────────────────
function ponerFila(c: Corrida, d: number, fila: string, conLunas: boolean, conAparato = false) {
  const v = velocidad(d)
  const estorbo = (tipo: Tipo, d: number, carril: number) => c.estorbos.push({ id: ++c.ids, tipo, d, carril, cruzado: false, roto: false })
  // las lunas van por un carril donde sí se puede: también enseñan el camino
  const pasa = [-1, 0, 1].filter((k) => fila[k + 1] !== "f")
  const cerca = pasa.filter((k) => Math.abs(k - c.ruta) <= 1)
  const lista = cerca.length ? cerca : pasa
  const a = c.ruta
  const b = lista[Math.floor(c.azar() * lista.length)]
  // el aparato va a medio camino, en el carril que las lunas dejan: quien las sigue no lo toca nunca
  if (conAparato) {
    const otros = a === b ? [-1, 0, 1].filter((k) => k !== b) : [a]
    estorbo(c.azar() < 0.5 ? "tele" : "cinta", c.hasta + (d - c.hasta) * 0.55, otros[Math.floor(c.azar() * otros.length)])
  }
  ;[...fila].forEach((k, i) => TIPOS[k] && estorbo(TIPOS[k], d, i - 1))
  if (conLunas) {
    const desde = c.hasta + v * 0.36
    const k = fila[b + 1]
    const T = vuelo(d)
    const previo = k === "p" || k === "r" ? T / 2 : 0.2
    const paso = v * 0.095 // en tiempo, no en metros: suenan siempre al mismo ritmo
    const hasta = d - v * (previo + 0.06)
    for (let z = desde; z < hasta; z += paso) {
      const t = Math.min(1, Math.max(0, ((z - desde) / (hasta - desde) - (conAparato ? 0 : 0.3)) / 0.35))
      c.monedas.push({ d: z, x: (a + (b - a) * t * t * (3 - 2 * t)) * CARRIL, y: 0.62, n: 1 })
    }
    if (k === "p" || k === "r")
      for (let t = 0.12; t < 0.92; t += 0.19) c.monedas.push({ d: d + (t - 0.5) * T * v, x: b * CARRIL, y: 0.62 + 4 * ALTURA * t * (1 - t), n: 1 })
    else for (let t = -0.12; t < 0.2; t += 0.095) c.monedas.push({ d: d + t * v, x: b * CARRIL, y: k === "m" ? 0.35 : 0.62, n: 1 })
  }
  // el conejo va por otro lado que las lunas: hay que escoger
  if (conLunas && d > c.sigPeluche) {
    c.peluche = { d: (c.hasta + d) / 2, x: (b === 0 ? (c.azar() < 0.5 ? -1 : 1) : -b) * CARRIL, y: 0.7, n: 0 }
    c.sigPeluche = d + 480 + c.azar() * 300
  }
  c.ruta = b
  c.hasta = d
}

function sembrar(c: Corrida) {
  while (c.hasta < c.dist + VISTA) {
    const k = avance(c.hasta)
    const salen = PATRONES.filter(([min]) => min <= k)
    let i: number
    do i = Math.floor(salen.length * Math.sqrt(c.azar())) // tira hacia los más nuevos, que son los difíciles
    while (i === c.patron)
    c.patron = i
    const alReves = c.azar() < 0.5
    // cada tantos patrones, un descanso: sin él la tensión deja de sentirse
    const descanso = ++c.seguidos % 6 === 0 ? 0.8 : 0
    // en el túnel hay sustos y más aparatos, pero nunca los dos en el mismo hueco
    const rojo = enTunel(c.hasta)
    const susto = rojo && enTunel(c.hasta + 20) && c.hasta > c.sigSusto && c.azar() < 0.6
    const aparato = !susto && c.hasta > c.sigAparato && c.azar() < (rojo ? 0.6 : 0.35)
    if (aparato) c.sigAparato = c.hasta + (rojo ? 45 : 90)
    ;(salen[i].slice(1) as string[]).forEach((fila, n) => {
      const v = velocidad(c.hasta)
      let hueco = n ? Math.max(0.56, respiro(c.hasta) * 0.82) : respiro(c.hasta) * 1.1 + descanso
      if (aparato && !n) hueco = Math.max(hueco, 1.15) // cabe brincarlo y todavía caer antes de la otra fila
      if (susto && !n) { // se asoma en cuanto pasas una fila, y se va con más de medio segundo para ver la otra
        hueco = Math.max(hueco, 1.35)
        c.sustos.push(c.hasta + 1.5)
        c.sigSusto = c.hasta + 90
      }
      ponerFila(c, c.hasta + v * hueco, alReves ? [...fila].reverse().join("") : fila, c.azar() < 0.72 || descanso > 0, aparato && !n)
    })
  }
}

// ── Los controles ──────────────────────────────────────────────────
function saltar(c: Corrida) {
  c.vy = (4 * ALTURA) / vuelo(c.dist)
  c.y = 0.001
  c.baja = 0
  c.pideSalto = -1
  c.tSalto = c.hora
  c.eventos.push({ que: "salta" })
}
function agachar(c: Corrida) {
  c.baja = AGACHADA
  c.pideBaja = false
  c.tBaja = c.hora
  c.eventos.push({ que: "baja" })
}

export function gesto(c: Corrida, g: Gesto) {
  if (c.fin) return
  if (c.espera) {
    const bien = c.espera === "esquiva" ? g === "izq" || g === "der" : c.espera === "salta" ? g === "salta" : g === "baja"
    if (!bien) return
    c.espera = null
    c.lecciones.shift()
    c.y = c.vy = 0
  }
  if (g === "izq" || g === "der") {
    const a = Math.max(-1, Math.min(1, c.carril + (g === "izq" ? -1 : 1)))
    if (a === c.carril) return
    c.deCarril = c.carril
    c.carril = a
    c.tCarril = c.hora
    c.eventos.push({ que: "carril" })
  } else if (g === "salta") {
    if (c.y > 0) c.pideSalto = c.hora + 0.2
    else saltar(c)
    c.pideBaja = false
  } else if (c.y > 0) { // en el aire: cae de golpe y sigue agachada
    c.vy = Math.min(c.vy, -15)
    c.pideBaja = true
    c.pideSalto = -1
  } else agachar(c)
}

// ── El tiempo ──────────────────────────────────────────────────────
function choca(c: Corrida, e: Estorbo) {
  if (Math.abs(c.x - e.carril * CARRIL) > ROCE) return false
  if (e.tipo === "frasco") return true
  if (e.tipo === "medallon") return !(c.baja > 0 && c.y < 0.3)
  if (esAparato(e.tipo)) return c.y < 0.7
  return c.y < SALTABLE
}

function golpe(c: Corrida, e: Estorbo) {
  e.roto = true
  if (c.dispersa > 0) {
    c.lunas += 2
    c.eventos.push({ que: "atraviesa" })
    return
  }
  if (c.invul > 0) return
  if (esAparato(e.tipo)) {
    c.falla = FALLA
    c.cual = e.tipo
    c.eventos.push({ que: "aparato", cual: e.tipo })
  } else if (c.conejo) {
    c.conejo = false
    c.invul = 1.2
    c.eventos.push({ que: "salvada" })
  } else if (c.cerca > 0) {
    c.fin = true
    c.eventos.push({ que: "atrapada" })
  } else {
    c.cerca = CERCA
    c.tropiezo = 0.55
    c.invul = 1.1
    c.eventos.push({ que: "tropiezo" })
  }
}

/** ¿Lo esquivó en el último instante? */
function porUnPelo(c: Corrida, e: Estorbo) {
  if (c.dispersa > 0 || c.invul > 0 || e.roto || e.d === c.ultimoPelo || esAparato(e.tipo)) return false
  if (Math.abs(c.x - e.carril * CARRIL) > ROCE) return c.deCarril === e.carril && c.carril !== e.carril && c.hora - c.tCarril < PELO
  return c.hora - (e.tipo === "medallon" ? c.tBaja : c.tSalto) < PELO - 0.06
}

function llenar(c: Corrida, n: number) {
  c.lunas += n
  if (c.dispersa > 0) return
  c.carga += n
  if (c.carga < c.meta) return
  c.carga = 0
  c.meta += 9
  c.dispersa = DISPERSA
  c.cerca = c.tropiezo = c.falla = 0
  c.eventos.push({ que: "llena" })
}

function unPaso(c: Corrida, dt: number) {
  const l = c.lecciones[0]
  if (l) {
    const falta = (l.d - c.dist) / c.v
    const ya = l.tipo === "esquiva" ? c.carril !== 0 : l.tipo === "salta" ? c.y > 0.3 && c.vy > 0 : c.baja > 0.35
    if (falta < (l.tipo === "esquiva" ? 0.42 : 0.27)) {
      if (!ya) return void (c.espera = l.tipo)
      c.lecciones.shift()
    }
  }

  c.hora += dt
  const antes = c.dist
  const quiere = velocidad(c.dist) * (c.dispersa > 0 ? 1.5 : c.tropiezo > 0 ? 0.5 : 1)
  c.v += (quiere - c.v) * Math.min(1, dt * 7)
  c.dist += c.v * dt
  if (Math.floor(c.dist / 100) > Math.floor(antes / 100)) c.eventos.push({ que: "cien" })

  // ella
  const falta = c.carril * CARRIL - c.x
  c.x += Math.sign(falta) * Math.min(Math.abs(falta), LATERAL * dt)
  c.baja = Math.max(0, c.baja - dt)
  if (c.y > 0) {
    const g = (8 * ALTURA) / vuelo(c.dist) ** 2
    c.vy -= g * dt
    c.y += c.vy * dt
    if (c.y <= 0) {
      c.y = c.vy = 0
      c.eventos.push({ que: "cae" })
      if (c.pideBaja) agachar(c)
      else if (c.pideSalto > c.hora) saltar(c)
    }
  }

  c.tropiezo = Math.max(0, c.tropiezo - dt)
  c.invul = Math.max(0, c.invul - dt)
  c.cerca = Math.max(0, c.cerca - dt)
  if (c.falla > 0 && !(c.falla = Math.max(0, c.falla - dt))) c.eventos.push({ que: "limpia" })
  if (c.dist > c.sustos[0]) {
    c.sustos.shift()
    if (!c.cerca && !c.falla) c.eventos.push({ que: "susto" }) // con mamá atrás o la imagen echada a perder ya es bastante
  }
  if (c.dispersa > 0) {
    c.dispersa = Math.max(0, c.dispersa - dt)
    if (!c.dispersa) { // un respiro para no cuajar adentro de algo
      c.invul = 1.2
      c.eventos.push({ que: "solida" })
    }
  }

  for (const e of c.estorbos) {
    const z = e.d - c.dist
    if (z > FONDO) break // van en orden
    if (z > -FONDO && !e.roto && choca(c, e)) golpe(c, e)
    if (c.fin) return
    if (z <= 0 && !e.cruzado) {
      e.cruzado = true
      if (porUnPelo(c, e)) {
        c.pelos = c.hora - c.tPelo < 5 ? c.pelos + 1 : 1
        c.tPelo = c.hora
        c.ultimoPelo = e.d
        c.eventos.push({ que: "pelo", veces: c.pelos })
        llenar(c, Math.min(5, 2 + c.pelos))
      }
    }
  }

  // dispersa, las lunas se le vienen de todos los carriles
  const alcance = c.dispersa > 0 ? 9 : 0.62
  const toca = (m: Luna) => Math.abs(m.d - c.dist) < 0.55 && Math.abs(m.x - c.x) < alcance && (alcance > 1 || Math.abs(m.y - (c.y + (c.baja > 0 ? 0.35 : 0.7))) < 0.75)
  c.monedas = c.monedas.filter((m) => {
    if (m.d < c.dist - 4) return false
    if (!toca(m)) return true
    c.racha = c.hora - c.tLuna < 0.5 ? c.racha + 1 : 0
    c.tLuna = c.hora
    c.eventos.push({ que: "luna", racha: c.racha })
    llenar(c, m.n)
    return false
  })
  if (c.peluche && toca(c.peluche)) {
    c.conejo = true
    c.peluche = null
    c.eventos.push({ que: "conejo" })
  } else if (c.peluche && c.peluche.d < c.dist - 4) c.peluche = null
}

/** Avanza la corrida. Lo que pasó queda en c.eventos; quien dibuja los saca. */
export function pasar(c: Corrida, dt: number) {
  // pedazos parejos y no de tamaño fijo: si sobrara tiempo de un cuadro a otro, el pasillo avanzaría a tirones
  const n = Math.ceil(dt / PASO - 0.01)
  for (let i = 0; i < n && !c.fin && !c.espera; i++) unPaso(c, dt / n)
  while (c.estorbos.length && c.estorbos[0].d < c.dist - 6) c.estorbos.shift()
  sembrar(c)
}

// ── Lo que se guarda ───────────────────────────────────────────────
export type Memoria = { record: number; lunas: number; cuerpo: number; visto: boolean }
const LLAVE = "unko-nocorras"
const entero = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0)

export function leerMemoria(): Memoria {
  try {
    const m = JSON.parse(localStorage.getItem(LLAVE) ?? "{}") ?? {}
    return { record: entero(m.record), lunas: entero(m.lunas), cuerpo: entero(m.cuerpo), visto: m.visto === true }
  } catch {
    return { record: 0, lunas: 0, cuerpo: 0, visto: false } // sin permiso o dañado: se empieza de cero
  }
}
export function guardarMemoria(m: Memoria) {
  try {
    localStorage.setItem(LLAVE, JSON.stringify(m))
  } catch {}
}

/** ?reto=432 en la dirección: los metros que alguien más corrió. */
export function leerReto(busca: string): number {
  const n = Number(new URLSearchParams(busca).get("reto"))
  return Number.isInteger(n) && n > 0 && n < 100000 ? n : 0
}
