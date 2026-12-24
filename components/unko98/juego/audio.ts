// Todo el sonido del juego, sintetizado. Sin archivos.
export type Audio = ReturnType<typeof crearAudio>

// Formantes aproximados de cada vocal: UNKO "canta" las vocales de lo que dice.
const VOCALES: Record<string, [number, number]> = {
  a: [800, 1250], e: [480, 1900], i: [320, 2300], o: [500, 900], u: [340, 750],
}
const ESCALA = [220, 246.9, 261.6, 329.6, 349.2, 440] // la menor incompleta, para la cajita de música

export function crearAudio() {
  const ctx = new AudioContext()
  // Un teléfono deja sonar al levantar el dedo o con un clic, no al tocar (y la cruceta juega desde que se toca).
  // Al volver de un bloqueo hay que pedírselo otra vez.
  let pausado = false
  const fin = new AbortController()
  const despertar = () => void (pausado || ctx.state === "running" || ctx.resume())
  for (const ev of ["touchend", "click"]) addEventListener(ev, despertar, { capture: true, signal: fin.signal })
  const salida = ctx.createGain()
  salida.connect(ctx.destination)

  const eco = ctx.createDelay(1)
  const vuelta = ctx.createGain()
  eco.delayTime.value = 0.37
  vuelta.gain.value = 0.42
  eco.connect(vuelta).connect(eco)
  eco.connect(salida)

  const blanco = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const datos = blanco.getChannelData(0)
  for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1

  // ── Ambiente: zumbido grave + aire. "fondo" baja cuando la canción se ahoga.
  const fondo = ctx.createGain()
  fondo.gain.value = 0
  fondo.connect(salida)
  const graves = [55, 55.4, 82.6].map((hz) => {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = "triangle"
    o.frequency.value = hz
    g.gain.value = 0.09
    o.connect(g).connect(fondo)
    o.start()
    return o
  })
  const aire = ctx.createBufferSource()
  const filtroAire = ctx.createBiquadFilter()
  const volAire = ctx.createGain()
  aire.buffer = blanco
  aire.loop = true
  filtroAire.type = "lowpass"
  filtroAire.frequency.value = 420
  volAire.gain.value = 0.05
  aire.connect(filtroAire).connect(volAire).connect(fondo)
  aire.start()

  function nota(hz: number, dura: number, vol: number, tipo: OscillatorType = "sine", en = 0, conEco = false) {
    const t = ctx.currentTime + en
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = tipo
    o.frequency.value = hz
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura)
    o.connect(g).connect(salida)
    if (conEco) g.connect(eco)
    o.start(t)
    o.stop(t + dura + 0.02)
    return o
  }

  function ruido(dura: number, vol: number, hz = 2500, tipo: BiquadFilterType = "bandpass", en = 0) {
    const t = ctx.currentTime + en
    const s = ctx.createBufferSource()
    const f = ctx.createBiquadFilter()
    const g = ctx.createGain()
    s.buffer = blanco
    s.loop = true
    f.type = tipo
    f.frequency.value = hz
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura)
    s.connect(f).connect(g).connect(salida)
    s.start(t, Math.random())
    s.stop(t + dura)
  }

  let cajita = 0
  let musica = 1
  return {
    ctx,
    salida,
    nota,
    ruido,
    voz(vocal: string, base: number) {
      const t = ctx.currentTime
      const formantes = VOCALES[vocal]
      if (!formantes) return
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = "sawtooth"
      o.frequency.setValueAtTime(base * (0.94 + Math.random() * 0.14), t)
      o.frequency.linearRampToValueAtTime(base * 0.93, t + 0.17)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.22, t + 0.025)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
      for (const hz of formantes) {
        const f = ctx.createBiquadFilter()
        f.type = "bandpass"
        f.frequency.value = hz
        f.Q.value = 9
        o.connect(f).connect(g)
      }
      g.connect(salida)
      g.connect(eco)
      o.start(t)
      o.stop(t + 0.22)
    },
    toque: () => { nota(90, 0.22, 0.5); ruido(0.07, 0.35, 300, "lowpass") },
    jingle: () => [659, 784, 988].forEach((hz, i) => nota(hz, 0.3, 0.06, "square", i * 0.09, true)),
    elegir: () => { nota(880, 0.08, 0.05, "square"); nota(1320, 0.12, 0.05, "square", 0.06) },
    paso: () => nota(1900, 0.018, 0.04, "square"),
    tic: (alto: boolean) => nota(alto ? 2400 : 1900, 0.03, 0.07, "square"),
    cinta: () => ruido(0.32, 0.22, 3200),
    glitch: (dura: number) => { for (let t = 0; t < dura; t += 0.05) ruido(0.05, 0.16, 400 + Math.random() * 5000, "bandpass", t) },
    rechinar() {
      const o = nota(300, 0.8, 0.035, "sawtooth")
      for (let i = 0; i < 10; i++) o.frequency.linearRampToValueAtTime(260 + Math.random() * 260, ctx.currentTime + i * 0.08)
    },
    /** Cambia el color del ambiente. Con tono 0 se apaga. */
    ambiente(tono: number, vol = 1) {
      fondo.gain.setTargetAtTime(tono ? vol : 0, ctx.currentTime, tono ? 0.8 : 0.08)
      musica = tono ? vol : 0
      if (tono) graves.forEach((o, i) => o.frequency.setTargetAtTime([55, 55.4, 82.6][i] * tono, ctx.currentTime, 0.5))
    },
    /** Llamar cada cuadro: suelta una nota de la cajita de música cada tanto. */
    tick(dt: number) {
      cajita -= dt
      if (cajita > 0 || musica < 0.2) return
      cajita = 0.5 + Math.floor(Math.random() * 4) * 0.45
      nota(ESCALA[Math.floor(Math.random() * ESCALA.length)] * 2 * (0.985 + Math.random() * 0.02), 1.6, 0.022 * musica, "sine", 0, true)
    },
    mudo: (m: boolean) => salida.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.02),
    pausa: (p: boolean) => void ((pausado = p) ? ctx.suspend() : ctx.resume()),
    cerrar() { fin.abort(); void ctx.close() },
  }
}
