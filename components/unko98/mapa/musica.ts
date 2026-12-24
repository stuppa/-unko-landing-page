// Todas las canciones suenan a la vez y desde el principio; lo que cambia al caminar es cuál se oye.
// De lejos llega ahogada, como detrás de una pared, y se aclara al acercarse.
import type { Cancion } from "@/lib/mapa"
import type { Audio } from "../juego/audio"

const TRAMO = "bytes=0-1999999" // alcanza para más de un minuto de cada una, y no ocupa la memoria de un teléfono

export function crearMusica({ ctx, salida }: Audio, canciones: Cancion[]) {
  const fin = new AbortController()
  const bus = ctx.createGain()
  const oido = ctx.createAnalyser()
  oido.fftSize = 512
  const onda = new Uint8Array(oido.fftSize)
  bus.connect(salida)
  bus.connect(oido)

  const pistas = canciones.map(({ audio: { src, desde, volumen } }) => {
    const velo = ctx.createBiquadFilter()
    const vol = ctx.createGain()
    velo.type = "lowpass"
    velo.frequency.value = 300
    vol.gain.value = 0
    velo.connect(vol).connect(bus)
    // desde la memoria y no con un <audio>: así da la vuelta sin hueco y el iPhone no la calla
    fetch(src, { signal: fin.signal, headers: { range: TRAMO } })
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((cinta) => {
        if (fin.signal.aborted) return
        const s = ctx.createBufferSource()
        s.buffer = cinta
        s.loop = true
        s.loopStart = desde
        s.loopEnd = cinta.duration - 0.05
        s.connect(velo)
        s.start(0, desde)
      })
      .catch(() => {}) // sin señal se camina en silencio
    return { velo, vol, volumen, cerca: -1 }
  })

  return {
    /** Qué tan cerca se está de cada canción, de 0 a 1. */
    mezclar(cerca: number[]) {
      pistas.forEach((p, i) => {
        if (Math.abs(cerca[i] - p.cerca) < 0.01) return
        p.cerca = cerca[i]
        p.vol.gain.setTargetAtTime(p.volumen * p.cerca ** 1.3, ctx.currentTime, 0.15)
        p.velo.frequency.setTargetAtTime(280 * 70 ** p.cerca, ctx.currentTime, 0.15)
      })
    },
    /** Qué tan fuerte suena en este instante, de 0 a 1: con esto laten las flores. */
    nivel() {
      oido.getByteTimeDomainData(onda)
      let suma = 0
      for (const v of onda) suma += (v - 128) ** 2
      return Math.min(1, Math.sqrt(suma / onda.length) / 34)
    },
    cerrar: () => fin.abort(),
  }
}
export type Musica = ReturnType<typeof crearMusica>
