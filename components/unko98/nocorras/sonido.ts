// Lo que suena al correr: la canción de verdad, que se ahoga, se dispersa y se frena con la corrida, y los golpes encima.
import type { Corrida, Evento } from "@/lib/nocorras"
import type { Audio } from "../juego/audio"

// La menor pentatónica, el tono de sinforma: juntar lunas seguidas va subiendo la escala
const LUNAS = [880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136, 3520]

export type Sonidos = ReturnType<typeof crearSonidos>
export function crearSonidos(audio: Audio, { src, desde, volumen }: { src: string; desde: number; volumen: number }) {
  const { ctx, salida, nota, ruido } = audio
  const el = document.createElement("audio")
  el.preload = "auto"
  el.src = src
  el.preservesPitch = false // al frenarse baja de tono, como una cinta
  const ahogo = ctx.createBiquadFilter()
  const humo = ctx.createBiquadFilter()
  const vol = ctx.createGain()
  ahogo.type = "lowpass"
  ahogo.frequency.value = 20000
  humo.type = "highpass"
  humo.frequency.value = 10
  vol.gain.value = volumen
  ctx.createMediaElementSource(el).connect(ahogo).connect(humo).connect(vol).connect(salida)

  let ritmo = 1
  let quiere = 1
  let latido = 0
  const tocar = () => void el.play().catch(() => {}) // sin permiso o sin archivo: se corre en silencio
  const filtrar = (grave: number, agudo: number) => {
    ahogo.frequency.setTargetAtTime(grave, ctx.currentTime, 0.12)
    humo.frequency.setTargetAtTime(agudo, ctx.currentTime, 0.12)
  }
  const sube = (de: number, a: number, dura: number, v: number, tipo: OscillatorType = "triangle") =>
    nota(de, dura, v, tipo).frequency.exponentialRampToValueAtTime(a, ctx.currentTime + dura * 0.9)

  return {
    /** El principio callado de la canción. */
    menu() {
      quiere = ritmo = el.playbackRate = 1
      filtrar(20000, 10)
      if (el.currentTime > desde - 1.5) el.currentTime = 0
      tocar()
    },
    /** La primera vez entra justo antes de que caiga; después sigue donde se quedó la cinta. */
    correr() {
      audio.ambiente(0)
      filtrar(20000, 10)
      quiere = 1
      if (el.currentTime < desde - 1.2) el.currentTime = desde - 1.2
      if (ritmo < 0.5) ritmo = 0.5
      tocar()
      ruido(0.35, 0.2, 3000)
    },
    pausa(si: boolean) {
      if (si) el.pause()
      else tocar()
    },
    paso: (izq: boolean) => ruido(0.045, 0.1, izq ? 320 : 380, "lowpass"),
    evento(e: Evento) {
      if (e.que === "luna") nota(LUNAS[Math.min(e.racha, LUNAS.length - 1)], 0.16, 0.075, "triangle", 0, true)
      if (e.que === "carril") ruido(0.09, 0.12, 1700)
      if (e.que === "salta") { sube(260, 620, 0.17, 0.09); ruido(0.14, 0.07, 1200) }
      if (e.que === "cae") ruido(0.07, 0.28, 260, "lowpass")
      if (e.que === "baja") ruido(0.26, 0.17, 700)
      if (e.que === "pelo") {
        ruido(0.22, 0.22, 3200)
        ;[0, 0.06, 0.12].slice(0, e.veces + 1).forEach((t, i) => nota(1760 * [1, 1.189, 1.498][i], 0.14, 0.07, "square", t, true))
      }
      if (e.que === "tropiezo") {
        audio.toque()
        ruido(0.3, 0.4, 500, "lowpass")
        audio.glitch(0.2)
        ritmo = 0.6
        filtrar(480, 10)
        // "¿unko?"
        setTimeout(() => audio.voz("u", 128), 260)
        setTimeout(() => audio.voz("o", 118), 480)
        latido = 0.5
      }
      if (e.que === "llena") {
        LUNAS.slice(0, 8).forEach((hz, i) => nota(hz, 0.5, 0.06, "triangle", i * 0.035, true))
        ruido(0.9, 0.25, 5000, "highpass")
        filtrar(20000, 620)
      }
      if (e.que === "solida") { sube(900, 180, 0.35, 0.08); filtrar(20000, 10) }
      if (e.que === "atraviesa") { ruido(0.12, 0.2, 2400 + Math.random() * 2500); nota(1318.5, 0.1, 0.05, "square") }
      if (e.que === "conejo") [880, 1318.5, 1760].forEach((hz, i) => nota(hz, 0.18, 0.07, "square", i * 0.07, true))
      if (e.que === "salvada") { sube(1900, 500, 0.22, 0.1, "square"); ruido(0.25, 0.3, 1500) }
      if (e.que === "cien") nota(1760, 0.05, 0.03, "square")
      if (e.que === "atrapada") {
        audio.toque()
        audio.glitch(0.5)
        nota(46, 0.9, 0.4)
        quiere = 0 // la cinta se frena
      }
    },
    marca: () => audio.jingle(),
    tick(dt: number, c: Corrida | null) {
      const antes = ritmo
      ritmo += (quiere - ritmo) * Math.min(1, dt * (quiere ? 4 : 5))
      if (Math.abs(quiere - ritmo) < 0.01) ritmo = quiere
      if (ritmo !== antes) {
        if (ritmo < 0.1 && !quiere) { el.pause(); audio.ambiente(0.9, 0.6) }
        else el.playbackRate = Math.max(0.1, ritmo)
      }
      if (el.ended) { el.currentTime = desde; tocar() }
      if (!c || c.fin) return
      if (c.cerca > 0) {
        latido -= dt
        if (latido < 0) {
          latido = 0.42 + (1 - c.cerca / 7) * 0.4 // entre más lejos, más lento
          nota(58, 0.14, 0.55)
          nota(50, 0.16, 0.4, "sine", 0.13)
        }
        if (c.cerca < 0.6) filtrar(20000, 10)
      }
    },
    cerrar() {
      el.pause()
      el.removeAttribute("src")
      el.load()
    },
  }
}
