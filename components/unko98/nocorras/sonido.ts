// Lo que suena al correr: la canción de verdad, que se ahoga, se dispersa y se frena con la corrida, y los golpes encima.
import type { Corrida, Evento } from "@/lib/nocorras"
import type { Audio } from "../juego/audio"

// La menor pentatónica, el tono de sinforma: juntar lunas seguidas va subiendo la escala
const LUNAS = [880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136, 3520]
// Lo que se baja primero, para que haya canción pronto aunque la señal sea mala: 83 s a 192 kbps. Tiene que alcanzar a pasar de "desde"
const PRINCIPIO = "bytes=0-1999999"

export type Sonidos = ReturnType<typeof crearSonidos>
export function crearSonidos(audio: Audio, { src, desde, volumen }: { src: string; desde: number; volumen: number }) {
  const { ctx, salida, nota, ruido } = audio
  const ahogo = ctx.createBiquadFilter()
  const humo = ctx.createBiquadFilter()
  const vol = ctx.createGain()
  ahogo.type = "lowpass"
  ahogo.frequency.value = 20000
  humo.type = "highpass"
  humo.frequency.value = 10
  vol.gain.value = volumen
  ahogo.connect(humo).connect(vol).connect(salida)

  let ritmo = 1
  let quiere = 1
  let latido = 0

  // La canción se toca desde la memoria y no con un <audio>: Safari lo deja mudo cada vez que se le cambia la velocidad,
  // y frenarla como cinta es cambiársela en cada cuadro. ponytail: entera pesa ~100 MB ya leída; a pedazos si un teléfono no la aguanta
  let cinta: AudioBuffer | null = null
  let suena: AudioBufferSourceNode | null = null
  let girando = false // aunque todavía no haya llegado la canción
  let quieto = true // nadie está corriendo
  let aqui = 0 // el segundo por el que va
  let contado = 0
  function contar() {
    if (suena) aqui += (ctx.currentTime - contado) * ritmo
    contado = ctx.currentTime
    if (cinta && aqui > cinta.duration) aqui += desde - cinta.duration // se acabó: vuelve a donde cae
  }
  function parar() {
    contar()
    suena?.stop()
    suena = null
    girando = false
  }
  function tocar() {
    parar()
    girando = true
    if (!cinta) return
    suena = ctx.createBufferSource()
    suena.buffer = cinta
    suena.loop = true
    suena.loopStart = desde
    suena.loopEnd = cinta.duration
    suena.playbackRate.value = ritmo
    suena.connect(ahogo)
    suena.start(0, aqui)
  }
  const cerrada = new AbortController()
  async function leer(range?: string) {
    const r = await fetch(src, { signal: cerrada.signal, headers: range ? { range } : {} })
    const baja = await r.blob()
    // Leer la canción entera traba el juego un instante: espera a que nadie corra, o a que el principio ya se vaya a acabar
    while (!quieto && cinta && aqui < cinta.duration - 8) await new Promise((sigue) => setTimeout(sigue, 200))
    cerrada.signal.throwIfAborted()
    const nueva = await ctx.decodeAudioData(await baja.arrayBuffer())
    contar()
    cinta = nueva
    if (girando) tocar() // sigue en el mismo punto, sin que se note el cambio
    if (r.status === 206) await leer()
  }
  leer(PRINCIPIO).catch(() => {}) // sin archivo o sin señal: se corre en silencio

  const filtrar = (grave: number, agudo: number) => {
    ahogo.frequency.setTargetAtTime(grave, ctx.currentTime, 0.12)
    humo.frequency.setTargetAtTime(agudo, ctx.currentTime, 0.12)
  }
  const sube = (de: number, a: number, dura: number, v: number, tipo: OscillatorType = "triangle") =>
    nota(de, dura, v, tipo).frequency.exponentialRampToValueAtTime(a, ctx.currentTime + dura * 0.9)

  return {
    /** El principio callado de la canción. */
    menu() {
      parar()
      quiere = ritmo = 1
      filtrar(20000, 10)
      if (aqui > desde - 1.5) aqui = 0
      tocar()
    },
    /** La primera vez entra justo antes de que caiga; después sigue donde se quedó la cinta. */
    correr() {
      audio.ambiente(0)
      filtrar(20000, 10)
      parar()
      quiere = 1
      if (aqui < desde - 1.2) aqui = desde - 1.2
      if (ritmo < 0.5) ritmo = 0.5
      tocar()
      ruido(0.35, 0.2, 3000)
    },
    pausa(si: boolean) {
      if (si) parar()
      else tocar()
    },
    paso: (izq: boolean) => ruido(0.045, 0.1, izq ? 320 : 380, "lowpass"),
    evento(e: Evento, c: Corrida) {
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
      if (e.que === "aparato") {
        audio.glitch(0.35)
        if (e.cual === "tele" && !c.cerca) filtrar(2600, 480) // como radio mal sintonizado. La cinta mascada va en tick
      }
      if (e.que === "limpia" && !c.cerca) filtrar(20000, 10)
      if (e.que === "susto") { // un grito corto, más quedo que un tropiezo, y la cinta brinca
        ruido(0.3, 0.2, 2600)
        audio.voz("a", 430)
        audio.voz("i", 610)
        sube(760, 1500, 0.24, 0.045, "sawtooth")
        ritmo = 0.8
      }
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
      contar()
      quieto = !c || c.fin || !girando
      const antes = ritmo
      const va = quiere && c && c.falla > 0 && c.cual === "cinta" ? 1 + Math.sin(c.hora * 9) * 0.3 : quiere // mascada: sube y baja de tono
      ritmo += (va - ritmo) * Math.min(1, dt * (quiere ? 4 : 5))
      if (Math.abs(va - ritmo) < 0.01) ritmo = va
      if (ritmo !== antes) {
        if (ritmo < 0.1 && !quiere) { parar(); audio.ambiente(0.9, 0.6) }
        else if (suena) suena.playbackRate.value = ritmo // al frenarse baja de tono, como una cinta
      }
      if (!c || c.fin) return
      if (c.cerca > 0) {
        latido -= dt
        if (latido < 0) {
          latido = 0.42 + (1 - c.cerca / 7) * 0.4 // entre más lejos, más lento
          nota(58, 0.14, 0.55)
          nota(50, 0.16, 0.4, "sine", 0.13)
        }
        if (c.cerca < 0.6 && c.cerca + dt >= 0.6) filtrar(20000, 10)
      }
    },
    cerrar() {
      cerrada.abort()
      parar()
      quieto = true
    },
  }
}
