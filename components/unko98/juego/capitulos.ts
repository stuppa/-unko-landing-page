// El guion. Cada capítulo se lee de arriba a abajo, como se juega.
import * as THREE from "three"
import { CUERPOS, campo, cargarCaras, cuarto, frasco, inspeccion, lago, medallon, pasillo, platano, reloj, sala, vestidor, type Caras, type Cosa } from "./modelos"
import { suave, type Motor } from "./motor"

const UNKO = "UNKO"
type V3 = [number, number, number]

// Las tomas fijas del cuarto
const CUARTO = { pos: [0.1, 2.25, 3.75] as V3, mira: [0.05, 0.8, -0.3] as V3, fov: 54 }

/** Lo que el juego recuerda de la persona entre capítulos. */
export type Memoria = { cap: number; abrio?: boolean }
const LLAVE = "unko-juego"
export function leerMemoria(): Memoria {
  try {
    const m = JSON.parse(localStorage.getItem(LLAVE) ?? "")
    if (m && [1, 2, 3].includes(m.cap)) return { cap: m.cap, abrio: m.abrio === true }
  } catch {} // sin permiso o dañado: se empieza de cero
  return { cap: 1 }
}
function guardar(cambio: Partial<Memoria>) {
  const m = leerMemoria()
  try {
    localStorage.setItem(LLAVE, JSON.stringify({ ...m, ...cambio, cap: Math.max(m.cap, cambio.cap ?? 1) }))
  } catch {}
}

// Tipografía de juego de CD-ROM de los 90: Times sobre negro, números romanos, fundidos a escalones.
const SERIF = '"Times New Roman", Times, "Liberation Serif", serif'
const MAQUINA = '"Courier New", Courier, "Liberation Mono", monospace'
const ROMANOS = ["I", "II", "III"]
const px = (h: number, k: number) => `${Math.round(h * k)}px`
/** Fundido por escalones, como cuando se cambiaba la paleta: nada de transiciones suaves. */
const fundir = (g: Motor, de: number, a: number, dura = 0.55) => g.anim(dura, (t) => (g.fx.luz = de + (a - de) * Math.ceil(t * 5) / 5))

async function titulo(g: Motor, n: number, nombre: string) {
  g.fx.luz = 0
  g.audio.ambiente(0)
  g.pintar({ hud: false, anuncio: `Capítulo ${n}: ${nombre}` })
  g.letrero((c, w, h) => {
    c.fillStyle = "#000"
    c.fillRect(0, 0, w, h)
    c.textAlign = "center"
    c.letterSpacing = `${Math.round(h * 0.016)}px`
    c.fillStyle = "#8a8780"
    c.font = `${px(h, 0.045)} ${SERIF}`
    c.fillText(`CAPÍTULO ${ROMANOS[n - 1]}`, w / 2, h * 0.42)
    c.fillRect(Math.round(w / 2 - h * 0.07), Math.round(h * 0.46), Math.round(h * 0.14), 1)
    c.letterSpacing = "0px"
    c.fillStyle = "#ece7dc"
    c.font = `italic ${px(h, 0.105)} ${SERIF}`
    c.fillText(nombre, w / 2, h * 0.58)
  })
  await fundir(g, 0, 1)
  g.audio.jingle()
  await g.esperar(1.9)
  await fundir(g, 1, 0)
  g.letrero(null)
  g.pintar({ hud: true })
}
function negro(g: Motor) {
  g.fx.luz = g.fx.nieve = g.fx.ojos = g.fx.glitch = 0
  g.audio.ambiente(0)
  g.pintar({ hud: false, dialogo: null })
}
async function golpes(g: Motor) {
  for (let i = 0; i < 3; i++) {
    g.audio.toque()
    g.fx.temblor = 0.012
    await g.esperar(0.12)
    g.fx.temblor = 0
    await g.esperar(0.36)
  }
}
/** Frase, estática y los ojos. Como terminan los reels. */
async function despedida(g: Motor, frase: string) {
  negro(g)
  await g.esperar(0.7)
  g.pintar({ anuncio: frase.replace(/\n/g, " ") })
  // como en los reels: máquina de escribir, blanco con resplandor
  g.letrero((c, w, h) => {
    c.fillStyle = "#000"
    c.fillRect(0, 0, w, h)
    c.textAlign = "center"
    c.font = `bold ${px(h, 0.068)} ${MAQUINA}`
    c.fillStyle = "#f2f0ea"
    c.shadowColor = "#fff"
    c.shadowBlur = h * 0.008
    const lineas = frase.split("\n")
    lineas.forEach((l, i) => c.fillText(l, w / 2, h * 0.5 + (i - (lineas.length - 1) / 2) * h * 0.095))
  })
  await fundir(g, 0, 1, 0.4)
  await g.esperar(3.8)
  g.letrero(null)
  g.fx.luz = g.fx.nieve = 1
  g.audio.ruido(2.4, 0.12, 2800)
  await g.esperar(0.5)
  await g.hacia("ojos", 1, 0.5)
  await g.esperar(1.4)
  negro(g)
}

// ── CAP 1 ──────────────────────────────────────────────────────────
async function laCasa(g: Motor, caras: Caras) {
  await titulo(g, 1, "la casa")
  g.audio.ambiente(1)
  const s = sala(caras)
  await g.corte(s, [0.15, 1.35, 2.7], [0.1, 0.95, -0.9], 44)
  await g.esperar(1)
  await g.decir(UNKO, "mamá decía no corras.")

  await g.tocar([{ nombre: "la tele", obj: s.tele }, { nombre: "el cuadro", obj: s.cuadroMarco }], 0, 4).then(async (i) => {
    if (i === 1) {
      await g.salto([-0.5, 1.6, -0.4], [-0.8, 1.72, -1.96], 34)
      await g.esperar(0.7)
    } else {
      s.unko.mirar(new THREE.Vector3(1.5, 1, -1.2))
      await g.salto([1.0, 0.95, 0.1], [1.52, 0.76, -1.1], 34)
      await g.hacia("ojos", 1, 0.1)
      g.fx.nieve = 1
      await g.esperar(0.25)
      g.fx.ojos = 0
    }
  })

  const c = cuarto(caras)
  c.dentro.visible = true
  await g.corte(c, CUARTO.pos, CUARTO.mira, CUARTO.fov)
  await g.decir(UNKO, "te enseño lo que guardo.")
  await g.tocar([{ nombre: "el cofre", obj: c.cofre }], 0, 1.5)
  if (await g.elegir("abrir", "no abrir")) {
    await g.decir(UNKO, "…")
    await g.decir(UNKO, "ya lo abriste.")
  }
  g.audio.rechinar()
  await Promise.all([
    g.salto([-0.55, 1.15, 1.75], [-0.75, 0.25, 0.75], 40),
    g.anim(0.9, (t) => (c.tapa.rotation.x = -1.9 * suave(t))),
  ])
  await g.esperar(0.7)

  const m = medallon()
  const r = reloj()
  const lista: [string, string, Cosa][] = [
    ["FRASCO CON OJO", "Todavía mira cuando nadie lo ve.", frasco()],
    ["RELOJ CON PATAS", "Siempre marca las 3:33. A veces se va solo.", r],
    ["PLÁTANO", "Es solo un plátano. … creo.", platano()],
    ["MEDALLÓN DE BAPHOMET", "No es mío. Apareció en el último respaldo.", m],
  ]
  for (const [i, [nombre, texto, cosa]] of lista.entries()) {
    g.audio.ambiente(1 - i * 0.12, i === 3 ? 0.35 : 0.8) // la canción se va ahogando
    await g.corte(inspeccion(cosa, g.giro), [0, -0.12, 1.9], [0, -0.17, 0], 38)
    await g.verObjeto(i + 1, nombre, texto)
    if (cosa === r) { r.prisa = 4; await g.anim(0.5, (t) => (r.g.position.x = t * t * 1.6)) }
  }
  // el medallón se queda quieto, viendo a la cámara
  m.ojos(true)
  g.giro.x = g.giro.y = 0
  g.audio.ambiente(0)
  await g.salto([0, 0.02, 0.85], [0, 0.02, 0], 36)
  g.audio.glitch(0.9)
  g.fx.glitch = 1
  await g.esperar(0.9)
  g.fx.glitch = 0

  const c2 = cuarto(caras)
  c2.unko.ojos(true)
  await g.corte(c2, [0.35, 1.42, 0.75], [0.35, 1.36, -0.35], 34)
  g.audio.ambiente(0.8, 0.5)
  await g.esperar(0.8)
  await g.decir(UNKO, "no le digas a mamá.", true)
  if (await g.elegir("no le digo", "¿por qué?")) await g.decir(UNKO, "porque pregunta.")

  const p = pasillo()
  await g.corte(p, [0, 0.16, 3.6], [0.05, 0.72, -2], 52)
  let paso = 0
  await g.anim(4.6, (t) => {
    p.reloj.g.position.z = -3.8 + t * 6.9
    p.reloj.g.rotation.z = Math.sin(t * 60) * 0.06
    if (Math.floor(t * 14) !== paso) g.audio.tic((paso = Math.floor(t * 14)) % 2 === 0)
  })

  const c3 = cuarto(caras)
  c3.unko.ojos(true)
  await g.corte(c3, CUARTO.pos, CUARTO.mira, CUARTO.fov)
  await g.esperar(0.6)
  await g.decir(UNKO, "vuelve cuando quieras.")
  negro(g)
  guardar({ cap: 2 })
  await g.esperar(1.2)
}

// ── CAP 2 ──────────────────────────────────────────────────────────
async function elCuarto(g: Motor, caras: Caras) {
  await titulo(g, 2, "el cuarto")
  g.audio.ambiente(0.9)
  const c = cuarto(caras)
  const { unko } = c
  c.platanoPiso.g.visible = c.relojPiso.g.visible = true
  await g.corte(c, [0.35, 1.45, 0.85], [0.35, 1.34, -0.35], 36)
  await g.esperar(0.5)
  await g.decir(UNKO, "volviste. ¿te enseño?", true)
  if (await g.elegir("sí", "mejor no")) await g.decir(UNKO, "igual te enseño.")
  else await g.decir(UNKO, "toca lo que quieras.")

  await g.corte(c, CUARTO.pos, CUARTO.mira, CUARTO.fov)
  // explorar: cada cosa contesta a su manera; a la segunda despierta el medallón
  let cerrado = false
  const cosas = [
    { nombre: "la ventana", obj: c.ventana, alPasar: () => { // la luna parpadea
      if (cerrado) return
      cerrado = true
      void g.anim(0.35, (t) => (c.luna.scale.y = Math.max(0.05, Math.abs(1 - t * 2)))).then(() => (cerrado = false))
    } },
    { nombre: "el plátano", obj: c.platanoPiso.g as THREE.Object3D },
    { nombre: "el conejo", obj: c.peluche as THREE.Object3D },
    { nombre: "la silla", obj: c.silla as THREE.Object3D },
    { nombre: "las teles", obj: c.teles as THREE.Object3D },
    { nombre: "el reloj", obj: c.relojPiso.g as THREE.Object3D },
    { nombre: "el cofre", obj: c.cofre as THREE.Object3D },
  ]
  for (let vistas = 0; vistas < 2; vistas++) {
    const i = await g.tocar(cosas, 0, 4)
    const { nombre } = cosas.splice(i, 1)[0]
    if (nombre === "la ventana") await g.decir(UNKO, "esa luna no es de aquí.")
    if (nombre === "el plátano") { await g.esperar(0.9); await g.decir(UNKO, "es un plátano.") }
    if (nombre === "el cofre") await g.decir(UNKO, "eso ya te lo enseñé.")
    if (nombre === "el conejo") { c.peluche.rotation.y += 0.6; await g.decir(UNKO, "no lo veas mucho. se da cuenta.") }
    if (nombre === "la silla") await g.decir(UNKO, "ahí se sienta la visita.")
    if (nombre === "las teles") await g.decir(UNKO, "esa me está viendo a mí. creo.")
    if (nombre === "el reloj") { // corre a esconderse debajo de la cama
      c.relojPiso.prisa = 4
      const { x, z } = c.relojPiso.g.position
      for (let k = 0; k < 4; k++) g.audio.tic(k % 2 === 0)
      await g.anim(0.8, (t) => c.relojPiso.g.position.set(x - t * 0.7, 0.16, z - t * 1.1))
      c.relojPiso.g.visible = false
      await g.decir(UNKO, "a veces se va solo.")
    }
  }

  // despierta
  g.audio.ambiente(0.6, 0.5)
  const m = medallon()
  m.g.position.set(-0.75, 0.3, 0.75)
  c.raiz.add(m.g)
  g.audio.rechinar()
  await Promise.all([
    g.anim(0.5, (t) => (c.tapa.rotation.x = -1.9 * suave(t))),
    g.anim(1.5, (t) => { m.g.position.set(-0.75 + t * 0.15, 0.3 + suave(t) * 1.05, 0.75 + t * 0.35); m.g.rotation.y = t * 12.56; m.g.scale.setScalar(0.6 + t * 0.5) }),
  ])
  unko.mirar(m.g.position)
  await g.decir(UNKO, "ese no es mío.")
  await g.tocar([{ nombre: "el medallón", obj: m.g }], 0, 1)
  m.ojos(true)
  g.audio.glitch(0.4)
  g.fx.glitch = 0.8
  await g.salto([0.15, 1.6, 3.0], [-0.1, 1.15, 0.2], 40)
  g.fx.glitch = 0.08
  await g.decir("MEDALLÓN", "¿de quién soy?", true)
  const mio = await g.elegir("de ella", "mío")
  if (mio) {
    await g.decir("MEDALLÓN", "entonces dame la mano.")
    g.audio.glitch(0.5)
    g.fx.glitch = 1
    await g.hacia("manoRota", 1, 0.5)
    g.fx.glitch = 0.08
  } else {
    unko.ojos(true)
    unko.nevar([unko.g], true)
    g.audio.glitch(1.1)
    await g.anim(1.1, (t) => { unko.g.position.y = t * 0.5; unko.g.scale.set(1 + t * 0.6, 1 - t * 0.92, 1) })
    unko.g.visible = false
  }
  await g.salto(CUARTO.pos, CUARTO.mira, CUARTO.fov)

  // la computadora es la salida
  c.escribirPc(["ultimo_", "respaldo", "[ abrir ]"], "#a01020")
  c.luces[2].color = 0xff3040
  c.luces[2].radio = 2.6
  await g.tocar([{ nombre: "la computadora", obj: c.pc }], 0, 0.6)
  await g.salto([1.2, 1.08, -0.55], [1.2, 1.02, -1.6], 36)
  c.escribirPc(["respaldo:", " sinforma", " unko_03", " medallon"])
  const archivos = ["sinforma.wav", "unko_copia_03.bak", "medallon.obj"]
  const contesta: Record<string, string> = {
    "sinforma.wav": "se está reproduciendo en otra parte.",
    "unko_copia_03.bak": "no se puede abrir: se está usando.",
  }
  for (;;) {
    const cual = archivos[await g.elegir(...archivos)]
    if (contesta[cual]) {
      await g.decir("C:\\>", contesta[cual])
      archivos.splice(archivos.indexOf(cual), 1)
    } else if (await g.elegir("borrar", "dejarlo")) await g.decir("C:\\>", "te sigue viendo.")
    else break
  }
  c.escribirPc(["borrando", "...", "87%"], "#101010")
  await g.esperar(0.5)

  // la única vez que la cámara voltea
  g.fx.glitch = 0.2
  g.audio.rechinar()
  c.hueco.visible = true
  m.g.position.set(0.9, 0.7, 0.55)
  await Promise.all([
    g.cam([-1.1, 1.25, 1.6], [2.2, 0.68, 0.55], 46, 0.9),
    g.anim(1, (t) => (c.hoja.rotation.y = -1.9 * suave(t))),
  ])
  g.audio.ruido(1.6, 0.3, 1400)
  await g.anim(1.3, (t) => {
    const k = t * t
    m.g.position.x = 0.9 + k * 1.35
    m.g.scale.set(1.1 + k * 3, 1.1 * (1 - k * 0.92), 1.1 * (1 - k * 0.8))
    m.g.rotation.y += 0.02
    g.fx.glitch = 0.2 + k * 0.8
  })
  m.g.visible = false
  await g.anim(0.14, (t) => (c.hoja.rotation.y = -1.9 * (1 - t)))
  c.hueco.visible = false
  g.audio.toque()
  g.audio.ambiente(0)
  g.fx.glitch = g.fx.manoRota = 0
  await g.esperar(1.5)

  // silencio. vuelve
  unko.g.visible = true
  unko.g.scale.set(1, 1, 1)
  unko.g.position.set(0.35, 0, -0.5)
  unko.mirar(null)
  unko.cabeza.rotation.y = 0
  unko.ojos(false)
  unko.nevar([unko.g], true)
  await g.corte(c, [0.35, 1.3, 2.5], [0.35, 0.95, -0.4], 42)
  g.audio.ruido(0.7, 0.1, 3000)
  await g.esperar(0.7)
  unko.nevar([unko.g], false)
  await g.esperar(0.7)
  unko.ojos(true)
  await g.anim(1.5, (t) => {
    unko.g.position.z = -0.5 + suave(t) * 1.75
    unko.g.position.y = Math.abs(Math.sin(t * 12)) * 0.02
    unko.I.muslo.rotation.x = Math.sin(t * 12) * 0.35
    unko.D.muslo.rotation.x = -Math.sin(t * 12) * 0.35
    g.toma.mira.y = 0.95 + t * 0.38
    g.toma.pos.y = 1.3 + t * 0.08
  })
  unko.I.muslo.rotation.x = unko.D.muslo.rotation.x = 0
  await g.decir(UNKO, "no le digas a mamá.")
  await g.esperar(0.5)
  await golpes(g)
  unko.cabeza.rotation.y = 0.5
  const abrio = (await g.elegir("callar", "abrir")) === 1
  negro(g)
  guardar({ cap: 3, abrio })
  await g.esperar(1.4)
}

// ── CAP 3 ──────────────────────────────────────────────────────────
async function quienEsUnko(g: Motor, caras: Caras) {
  await titulo(g, 3, "¿quién es UNKO?")
  g.audio.ambiente(1.12)
  const s = campo(caras, g.puntero)
  const { unko } = s
  await g.corte(s, [0.1, 1.15, 3.5], [0.05, 0.75, -0.2], 46)
  await g.esperar(1.2)
  await g.decir(UNKO, leerMemoria().abrio ? "abriste." : "no abriste. se abrió sola.")
  await g.decir(UNKO, "¿ya sabes quién soy?", true)
  await g.elegir("sí", "no")
  await g.decir(UNKO, "yo tampoco.")

  // entre más averiguas, menos queda
  const versiones = ["nació de un archivo que nadie guardó.", "fue una niña. o la foto de una.", "nadie la hizo. la encontraron encendida."]
  const piezas = [unko.partes.manos, unko.partes.cuerpo, unko.partes.cabeza]
  const flores = s.flores.map((f, i) => ({ nombre: `la flor ${["amarilla", "rosa", "blanca"][i]}`, obj: f.cabeza as THREE.Object3D }))
  for (let n = 0; n < 3; n++) {
    const i = await g.tocar(flores, 0, n ? 4 : 2)
    const { obj } = flores.splice(i, 1)[0]
    void g.anim(0.5, (t) => obj.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.35))
    await g.decir("???", versiones[n])
    unko.nevar(piezas[n], true)
    g.audio.ruido(0.6, 0.14, 3000)
    if (n === 0) void g.anim(1.1, (t) => (unko.g.rotation.y = Math.PI * (1 - suave(t) * 0.88))) // voltea
    await g.esperar(0.6)
    piezas[n].forEach((p) => (p.visible = false))
    g.audio.ambiente(1.12 - (n + 1) * 0.1, 1 - (n + 1) * 0.25)
  }
  s.ojos.visible = true
  await g.salto([0, 0.98, 1.7], [0, 0.88, 0], 40)
  await g.decir(UNKO, "así me pasa cuando me explican.", true)
  const seguir = (await g.elegir("seguir", "parar")) === 0
  if (!seguir) await g.decir(UNKO, "gracias. pero ya no me acuerdo cómo iba.")

  // selecciona tu cuerpo
  const v = vestidor(caras)
  let i = 0
  v.poner(0)
  await g.corte(v, [0, 1.1, 3.7], [0, 0.88, 0], 40)
  g.audio.ambiente(0.8, 0.7)
  const nombre = () => (seguir ? CUERPOS[i].replace(/\S/g, "▒") : CUERPOS[i])
  for (;;) {
    const r = await g.verCuerpo(nombre())
    if (r === 0) break
    i = (i + r + CUERPOS.length) % CUERPOS.length
    g.fx.nieve = 0.7
    v.poner(i)
    void g.hacia("nieve", 0, 0.2)
  }
  g.pintar({ cuerpo: null })

  // el lago: el reflejo nunca es el cuerpo que elegiste
  const l = lago(caras, i, (i + 1 + Math.floor(Math.random() * 4)) % 5)
  l.reflejo.g.rotation.y = 0.5
  await g.corte(l, [0.5, 1.35, 4.1], [0, 0.18, 0], 50)
  g.audio.ambiente(0.7, 0.6)
  await g.esperar(1)
  l.unko.cabeza.rotation.x = 0.35
  await g.decir(UNKO, "me queda bien. ¿de quién era?")
  await g.tocar([{ nombre: "el reflejo", obj: l.espejo }], 0, 1.5)
  g.audio.nota(160, 1.2, 0.2, "sine", 0, true)
  await g.anim(0.5, (t) => { // voltea a verte
    l.reflejo.g.rotation.y = 0.5 - t * 0.38
    l.reflejo.cabeza.rotation.x = -0.35 * t
    l.espejo.scale.x = 1 + Math.sin(t * 9) * 0.06
  })
  await g.salto([0.3, 0.75, 2.7], [0, -0.75, 0], 46)
  await g.esperar(0.7)
  g.audio.ambiente(0)
  await g.decir("MAMÁ", "¿unko?")

  // la que voltea es la cámara
  const { pos, mira } = { pos: g.toma.pos.clone(), mira: g.toma.mira.clone() }
  const dir = mira.sub(pos)
  const a0 = Math.atan2(dir.x, dir.z)
  await g.anim(1.1, (t) => {
    const a = a0 + (Math.PI * 2 - a0) * suave(t)
    g.toma.pos.set(pos.x * (1 - t), pos.y + (1.35 - pos.y) * t, pos.z + (4.6 - pos.z) * t)
    g.toma.mira.set(g.toma.pos.x + Math.sin(a), g.toma.pos.y - 0.45 * (1 - t), g.toma.pos.z + Math.cos(a))
  })
  g.audio.ambiente(0.5, 0.4)
  void g.cam([0, 1.35, 6.2], [0, 1.2, 12], 40, 6)
  await g.esperar(0.8)
  if (await g.elegir("¿sí?", "quedarte callado")) await g.esperar(1.6)
  await g.decir("???", "¿sí?") // si te callas, alguien contesta por ti
  g.audio.glitch(0.25)
  await despedida(g, "¿Alguna vez contestaste\ncuando no era a ti\na quien llamaban?")
}

export const CAPITULOS = [
  { nombre: "la casa", jugar: laCasa },
  { nombre: "el cuarto", jugar: elCuarto },
  { nombre: "¿quién es UNKO?", jugar: quienEsUnko },
]

/** Fondo del menú: el cuarto, con ella de espaldas a todo. */
export function fondoMenu(g: Motor, caras: Caras) {
  const c = cuarto(caras)
  c.luces[0].radio = 2.2
  g.poner(c)
  g.cam([0.35, 1.5, 1.3], [0.2, 1.28, -0.35], 40)
  g.fx.luz = 0.75
  g.letrero((x, w, h) => {
    const m = Math.min(w, h)
    x.fillStyle = "#e9e4d8"
    x.shadowColor = "#000"
    x.shadowOffsetX = x.shadowOffsetY = 1
    x.letterSpacing = `${Math.round(m * 0.014)}px`
    x.font = `${px(m, 0.045)} ${SERIF}`
    x.fillText("EL CUARTO DE", m * 0.08, m * 0.13)
    x.letterSpacing = "0px"
    x.font = `italic ${px(m, 0.16)} ${SERIF}`
    x.fillText("Unko", m * 0.07, m * 0.27)
  })
}
export { cargarCaras }
