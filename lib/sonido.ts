// Sonidos de sistema sintetizados: [frecuencia Hz, duración s]. Sin archivos.
const TONOS = {
  clic: [[1700, 0.012]],
  abrir: [[523, 0.06], [784, 0.09]],
  cerrar: [[587, 0.06], [392, 0.09]],
  error: [[208, 0.14], [196, 0.26]],
}

export const sonido = { mudo: false }
let ctx: AudioContext | undefined

// Los navegadores solo dejan sonar después de una interacción. Con el dedo, el permiso llega al levantarlo y no al tocar:
// un contexto creado al tocar nace callado, y hacer otro en cada toque cuesta 30 ms, que jugando se sienten.
if (typeof window !== "undefined")
  for (const ev of ["pointerdown", "touchend", "keydown"])
    addEventListener(ev, (e) => {
      if (!e.isTrusted || ctx?.state === "running" || (ev === "pointerdown" && (e as PointerEvent).pointerType !== "mouse")) return
      // al bloquear o salir del navegador queda "suspended" o "interrupted" (iOS), y resume() no siempre lo revive.
      // Uno nuevo sí, porque esto corre dentro del toque. Los tonos no guardan nada en el viejo.
      void ctx?.close().catch(() => {})
      ctx = new AudioContext()
    }, true)

export function sonar(cual: keyof typeof TONOS) {
  if (!ctx || sonido.mudo) return
  let t = ctx.currentTime
  for (const [hz, dura] of TONOS[cual]) {
    const osc = ctx.createOscillator()
    const vol = ctx.createGain()
    osc.type = cual === "error" ? "sawtooth" : "square"
    osc.frequency.value = hz
    vol.gain.setValueAtTime(0.05, t)
    vol.gain.exponentialRampToValueAtTime(0.0001, t + dura)
    osc.connect(vol).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + dura)
    t += dura
  }
}
