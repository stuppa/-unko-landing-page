// La isla. Se arma alrededor del camino: poner otra canción en lib/mapa.ts la alarga sola.
import * as THREE from "three"
import type { Mundo } from "@/lib/mapa"
import { T, aTextura, afuera, bola, caja, cil, conejo, crearUnko, florOjo, grupo, malla, pintura, plano, reloj, type Caras } from "../juego/modelos"
import { mat, type Escena, type Luz, type Motor, type Ps1 } from "../juego/motor"
import type { Musica } from "./musica"

type XZ = readonly [x: number, z: number]
const PASO = 2.7 // metros por segundo
const { clamp, lerp, smoothstep } = THREE.MathUtils

// La misma isla para todos: siempre con la misma semilla
let semilla = 98
const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646
const entre = (a: number, b: number) => a + azar() * (b - a)

export type Avisos = {
  /** Llegó a un lugar (el último es la orilla), o va caminando (null). */
  lugar: (i: number | null) => void
}

export function crearIsla(g: Motor, caras: Caras, musica: Musica, { canciones, orilla }: Mundo, inicio: number | null, avisos: Avisos) {
  semilla = 98
  // ── El camino: sale de la puerta, pasa por cada canción y se acaba en la orilla
  const lugares: XZ[] = [...canciones.map((c) => c.lugar), orilla.lugar]
  const puerta: XZ = [lugares[0][0] - 0.2, lugares[0][1] - 2.1]
  const puntos = [puerta, ...lugares].flatMap((p, i, todos) => {
    const q = todos[i + 1]
    if (!q || i === 0) return [p]
    const n = Math.round((q[0] - p[0]) / 4.5) // entre canción y canción, el camino serpentea
    return [p, ...Array.from({ length: n - 1 }, (_, k): XZ => {
      const t = (k + 1) / n
      return [lerp(p[0], q[0], t), lerp(p[1], q[1], t) + (k % 2 ? -1.5 : 1.7)]
    })]
  })
  const camino = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal")
  const largo = camino.getLength()
  const huellas = camino.getSpacedPoints(110)
  const lejos = (x: number, z: number) => {
    let d = Infinity
    for (const h of huellas) d = Math.min(d, (h.x - x) ** 2 + (h.z - z) ** 2)
    return Math.sqrt(d)
  }
  /** A cuántos metros del principio queda cada lugar. */
  const metros = lugares.map(([x, z]) => {
    let mejor = 0, d = Infinity
    for (let i = 0; i <= 600; i++) {
      const p = camino.getPointAt(i / 600)
      const e = (p.x - x) ** 2 + (p.z - z) ** 2
      if (e < d) { d = e; mejor = i }
    }
    return (mejor / 600) * largo
  })

  // ── El terreno
  const x0 = lugares[0][0] - 11, x1 = orilla.lugar[0] + 11
  const ANCHO = x1 - x0, FONDO = 30, CX = (x0 + x1) / 2
  const mantra = canciones.findIndex((c) => c.que === "circulo")
  const [mx, mz] = lugares[mantra]
  /** Qué tan adentro de la isla queda un punto: 0 en la orilla, 1 en el camino. Negativo es agua. */
  const adentro = (x: number, z: number, d = lejos(x, z)) =>
    1 - d / (4.6 + Math.sin(x * 0.55 + 1) * 0.7 + Math.sin(z * 0.8 + x * 0.3) * 0.8 + (z < 0 ? 1.4 : 0) + 1.6 * Math.exp(-((x - mx) ** 2) / 14))
  function altura(x: number, z: number) {
    const d = lejos(x, z)
    const k = adentro(x, z, d)
    const llano = Math.min(smoothstep(d, 1.1, 3.2), smoothstep(Math.hypot(x - mx, z - mz), 3, 4.6)) // plano donde se camina y en el círculo
    const lomas = 0.42 + 0.5 * Math.sin(x * 0.5 + 0.6) * Math.cos(z * 0.55) + (z < 0 ? 0.35 : -0.1)
    return smoothstep(k, 0, 0.16) * 0.34 - 0.12 + Math.max(0, lomas) * llano * smoothstep(k, 0.12, 0.45)
  }

  // el mapa va pintado, como en los juegos de antes: pasto, camino y la orilla de alberca
  const EW = 448, EH = Math.round((EW * FONDO) / ANCHO)
  const aqui = (i: number, j: number): XZ => [x0 + ((i + 0.5) / EW) * ANCHO, ((j + 0.5) / EH - 0.5) * FONDO]
  const color = (hex: string) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16))
  const PASTO = ["#1f6a3c", "#267a42", "#319049", "#195a38"].map(color), TIERRA = ["#4f8a46", "#5a944c", "#477e40"].map(color), ANILLO = ["#b4d080", "#c6dc90"].map(color)
  const ALBERCA = color("#b8e4ee"), JUNTA = color("#5aa0b4"), CLARA = ["#7dffdc", "#22f0b8", "#10c8a0", "#0c9a8c"].map(color)
  function pintar(cual: (k: number, d: number, x: number, z: number, i: number, j: number) => number[] | null) {
    return aTextura(pintura(EW, EH, (c) => {
      const img = c.createImageData(EW, EH)
      for (let j = 0; j < EH; j++) for (let i = 0; i < EW; i++) {
        const [x, z] = aqui(i, j)
        const d = lejos(x, z)
        const p = cual(adentro(x, z, d), d, x, z, i, j)
        if (!p) continue
        const n = (azar() - 0.5) * 16
        const o = (j * EW + i) * 4
        for (let q = 0; q < 3; q++) img.data[o + q] = p[q] + n
        img.data[o + 3] = 255
      }
      c.putImageData(img, 0, 0)
    }))
  }
  const deEstos = (l: number[][]) => l[Math.floor(azar() * l.length)]
  const texTierra = pintar((k, d, x, z, i, j) => {
    if (k < 0.13) return i % 5 === 0 || j % 5 === 0 ? JUNTA : ALBERCA
    if (d < 0.5 + Math.sin(x * 3 + z * 2) * 0.09) return deEstos(TIERRA)
    const r = Math.hypot(x - mx, z - mz)
    if (r < 3.3 && Math.floor(r * 2.2) % 2 && azar() > 0.2) return deEstos(ANILLO) // los anillos del mantra
    return deEstos(PASTO)
  })
  const texLaguna = pintar((k) => {
    const hondo = (-k + azar() * 0.16) / 0.2
    return hondo > 4 || k > 0.2 ? null : CLARA[Math.max(0, Math.floor(hondo))]
  })

  const gt = new THREE.PlaneGeometry(ANCHO, FONDO, 96, 54).rotateX(-Math.PI / 2).translate(CX, 0, 0)
  const pos = gt.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setY(i, altura(pos.getX(i), pos.getZ(i)))
  const idx = [...gt.index!.array]
  gt.setIndex(idx.filter((_, i) => { const t = i - (i % 3); return idx.slice(t, t + 3).some((v) => pos.getY(v) > -0.11) })) // lo hundido no se ve: ni se dibuja
  gt.computeVertexNormals()
  const tierra = malla(gt, mat({ map: texTierra, propia: 0.62, afin: 0.2 }))

  const laguna = malla(new THREE.PlaneGeometry(ANCHO, FONDO, 60, 40), mat({ map: texLaguna, propia: 0.95, afin: 0.2 }), CX, 0.05, 0)
  const mar = plano(150, 90, mat({ map: T.agua(), color: 0xd8ffff, propia: 1 }), 46, 28, 60)
  const olas = plano(ANCHO, FONDO, mat({ map: T.agua(), opac: 0.2, propia: 1 }), 15, 9, 60)
  mar.position.set(CX, 0, -12)
  olas.position.set(CX, 0.1, 0)
  for (const a of [laguna, mar, olas]) a.rotation.x = -Math.PI / 2

  const { cielo, luna } = afuera()
  luna.scale.setScalar(1.9)
  luna.position.set(-8, 9, -30)
  const firmamento = grupo(cielo, luna)
  for (const o of [cielo, luna]) (o.material as Ps1).uniforms.uCurva = { value: new THREE.Vector2() } // el mundo se dobla; el cielo no

  // ── Lo que brota: las flores están en botón y se abren por donde pasa
  const uElla = { value: new THREE.Vector3() }
  const uVisto = { value: -99 } // hasta qué x ya floreció
  const uLatido = { value: 0 }
  function sembrar(tex: THREE.Texture, w: number, h: number, donde: XZ[], cerrada = 0.3) {
    const m = mat({ map: tex, doble: true, propia: tex === T.matas() ? 0.55 : 0.9, afin: 0 })
    Object.assign(m.uniforms, { uElla, uVisto, uLatido })
    m.vertexShader = m.vertexShader
      .replace("uniform vec3 uAmb;", "uniform vec3 uAmb; uniform vec3 uElla; uniform float uVisto; uniform float uLatido;")
      .replace("vec4 mundo = m * vec4(position, 1.0);", /* glsl */ `
        vec3 raiz = (m * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float cerca = 1.0 - smoothstep(0.7, 3.2, distance(raiz.xz, uElla.xz));
        float abre = max(cerca, 1.0 - smoothstep(uVisto - 1.2, uVisto + 0.8, raiz.x + h(raiz) * 1.4));
        float talla = mix(${cerrada.toFixed(2)}, 1.0 + 0.16 * cerca + 0.3 * uLatido * h(raiz.zyx), abre);
        vec4 mundo = m * vec4(position * talla, 1.0);
        mundo.x += sin(uHora * 1.3 + raiz.x * 1.9 + raiz.z) * 0.13 * position.y;`)
    const plana = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0)
    const im = new THREE.InstancedMesh(plana, m, donde.length)
    const o = new THREE.Object3D()
    donde.forEach(([x, z], i) => {
      o.position.set(x, altura(x, z) - 0.02, z)
      o.rotation.y = entre(-0.7, 0.7)
      o.scale.setScalar(entre(0.75, 1.35))
      o.updateMatrix()
      im.setMatrixAt(i, o.matrix)
    })
    im.frustumCulled = false
    return im
  }
  const enElPrado = (n: number, junto = 0.8) => Array.from({ length: n }, (): XZ => {
    for (;;) {
      const x = entre(x0 + 4, x1 - 4), z = entre(-9, 8), d = lejos(x, z)
      if (d > junto && adentro(x, z, d) > 0.2 && Math.hypot(x - mx, z - mz) > 3.4 && Math.hypot(x - puerta[0], z - puerta[1] + 1.4) > 1.9) return [x, z]
    }
  })
  /** Círculos de flores alrededor del mantra, con el hueco por donde pasa el camino. */
  const enCirculo = (r: number, n: number) => Array.from({ length: n }, (_, i): XZ => [mx + Math.sin((i / n) * Math.PI * 2) * r, mz + Math.cos((i / n) * Math.PI * 2) * r])
    .filter(([x, z]) => lejos(x, z) > 0.7)
  const amarilla = T.florecita("#ffd400"), rosa = T.florecita("#ff5a9c"), blanca = T.florecita("#f4f6ff"), morada = T.florecita("#9a5cff")
  const prado = grupo(
    sembrar(T.matas(), 0.6, 0.42, enElPrado(620, 0.6), 0.75),
    sembrar(amarilla, 0.42, 0.74, [...enElPrado(280), ...enCirculo(3.1, 46)]),
    sembrar(rosa, 0.44, 0.7, [...enElPrado(300), ...enCirculo(2.55, 36)]),
    sembrar(blanca, 0.32, 0.56, [...enElPrado(220), ...enCirculo(2.05, 28)]),
    sembrar(morada, 0.42, 0.66, [...enElPrado(280), ...enCirculo(1.6, 20)]),
  )

  // losas del camino: la primera sale de la puerta y las últimas ya no terminan de cargarse
  const nLosas = Math.floor(largo / 0.62)
  const losa = new THREE.CylinderGeometry(0.23, 0.27, 0.07, 7).toNonIndexed()
  losa.computeVertexNormals()
  const ponerLosas = (de: number, a: number, m: Ps1) => {
    const im = new THREE.InstancedMesh(losa, m, a - de)
    const o = new THREE.Object3D()
    for (let i = de; i < a; i++) {
      const p = camino.getPointAt(Math.min(1, (i + 0.5) / nLosas))
      o.position.set(p.x + entre(-0.1, 0.1), altura(p.x, p.z) + 0.02, p.z + entre(-0.08, 0.08))
      o.rotation.y = entre(0, 3)
      o.scale.setScalar(entre(0.85, 1.2))
      o.updateMatrix()
      im.setMatrixAt(i - de, o.matrix)
    }
    im.frustumCulled = false
    return im
  }
  const rotas = 5
  const losas = grupo(ponerLosas(0, nLosas - rotas, mat({ color: 0xdde6da, propia: 0.7 })), ponerLosas(nLosas - rotas, nLosas, mat({ nieve: 2 })))

  // ── La casa: por fuera es más chica que por dentro
  const muro = mat({ map: T.tapizSala(), propia: 0.25 }), teja = mat({ map: T.tela("#7c1d24"), propia: 0.2 }), marco = mat({ color: 0xc8c4b0, propia: 0.3 }), prendida = mat({ color: 0xffd890, propia: 1 })
  const techo = cil(0.05, 1.95, 1.25, 4, teja, 0, 2.35, 0)
  techo.rotation.y = Math.PI / 4
  const hoja = grupo(caja(0.62, 1.2, 0.05, mat({ map: T.puerta(), propia: 0.3 }), 0.31, 0.6, 0), bola(0.04, marco, 0.52, 0.6, 0.05))
  hoja.position.set(-0.31, 0, 1.02)
  hoja.rotation.y = -1.9
  const ventanita = (x: number) => grupo(caja(0.44, 0.5, 0.05, marco), caja(0.34, 0.4, 0.06, prendida), caja(0.03, 0.42, 0.08, marco), caja(0.36, 0.03, 0.08, marco)).translateX(x).translateY(1.05).translateZ(1.01)
  const casa = grupo(caja(2.3, 1.8, 2, muro, 0, 0.9, 0), techo, caja(0.3, 0.8, 0.3, muro, 0.6, 2.5, -0.2), malla(new THREE.PlaneGeometry(0.62, 1.2), prendida, 0, 0.6, 1.012), hoja, ventanita(-0.78), ventanita(0.78))
  casa.position.set(puerta[0], altura(...puerta) + 0.02, puerta[1] - 1.05)
  casa.rotation.z = 0.035 // nunca quedó derecha

  // ── El mantra: girasoles con ojo que no la pierden de vista, y un infinito de luces encima
  const enormes = [
    ...Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI + (i - 3) * 0.52
      return [mx + Math.sin(a) * 3.9, mz + Math.cos(a) * 3.5, 2 + (i % 2) * 0.75 + (i === 3 ? 0.5 : 0), 0xf0cc30] as const
    }),
    ...([[-13.2, -1.6, 1.7, 0xf0cc30], [-5.6, 3.1, 1.2, 0xe07a98], [-3.6, -3.6, 2.4, 0xf0cc30], [-0.9, 2.9, 1.3, 0xf0cc30], [0.1, -4.2, 1.9, 0xc0c0ea], [9.6, 3.6, 1.4, 0xe07a98], [10.6, -3, 2.2, 0xf0cc30]] as const),
  ].map(([x, z, alto, tono]) => {
    const f = florOjo(tono, alto)
    f.g.position.set(x, altura(x, z) - 0.05, z)
    f.cabeza.scale.setScalar(1.25 + alto * 0.28)
    return f
  })
  const LUCES = 46
  const infinito = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.07), mat({ color: 0xfff0b8, propia: 1 }), LUCES)
  infinito.frustumCulled = false
  const uno = new THREE.Object3D()
  function girar(hora: number, fuerza: number) {
    for (let i = 0; i < LUCES; i++) {
      const a = (i / LUCES) * Math.PI * 2
      const q = 1 + Math.sin(a) ** 2
      const cometa = Math.exp(-THREE.MathUtils.euclideanModulo(a - hora * 1.1, Math.PI) * 1.5) // dos luces persiguiéndose para siempre
      uno.position.set(mx + (1.7 * Math.cos(a)) / q, 2.75 + (1.7 * Math.sin(a) * Math.cos(a)) / q + Math.sin(hora * 0.8) * 0.08, mz - 0.5 + Math.sin(a) * 0.35)
      uno.scale.setScalar(0.45 + cometa * 1.3 + fuerza * 0.7)
      uno.rotation.set(hora + i, hora * 1.3, 0)
      uno.updateMatrix()
      infinito.setMatrixAt(i, uno.matrix)
    }
    infinito.instanceMatrix.needsUpdate = true
  }

  // ── Lo que sigue: islotes de pura estática, del otro lado del agua
  const nieve = mat({ nieve: 2 })
  const [ox, oz] = orilla.lugar
  const islotes = ([[6.5, -1.5, 1.7], [10.5, 1.8, 1.1], [12.5, -4, 2.3]] as const).map(([x, z, r]) => grupo(cil(r, r * 0.8, 0.5, 7, nieve), cil(0, r * 0.5, r * 0.9, 5, nieve, r * 0.2, r * 0.6, 0)).translateX(ox + x).translateZ(oz + z))

  // ── Quien anda por ahí
  const relojito = reloj()
  relojito.g.scale.setScalar(0.62)
  relojito.prisa = 3
  const peluche = conejo()
  peluche.position.set(-1.9, altura(-1.9, -2.2) + 0.02, -2.2)
  peluche.scale.setScalar(1.5)
  const flotador = malla(new THREE.TorusGeometry(0.42, 0.17, 5, 9), mat({ color: 0xe890a4, propia: 0.6 }), 0, 0.1, 0)
  flotador.rotation.x = -Math.PI / 2

  const ella = crearUnko(caras)
  ella.ojos(true)
  ella.cabeza.scale.setScalar(1.5) // muñequito de mapa: cabezona, para que se le vea la cara desde arriba
  const sombra = malla(new THREE.CircleGeometry(0.34, 8), mat({ color: 0x04100c, opac: 0.45, propia: 1 }))
  sombra.rotation.x = -Math.PI / 2

  // ── Estado
  let s = inicio === null ? 0 : metros[inicio] // metros caminados
  let meta = inicio ?? 0
  let andando = inicio === null
  let visita = false
  let suyo = 0 // 0 en el mapa, 1 sentada en el círculo
  let compas = 0
  let pisada = 0
  let rumbo = 0
  let latido = 0
  let visto = inicio === null ? -99 : lugares[inicio][0] + 2
  const donde = new THREE.Vector3()
  const punto = new THREE.Vector3()
  const ojo = new THREE.Vector3()
  const linterna: Luz = { pos: [0, 2, 0], color: 0xd8e8c0, radio: 5.5 }
  const delMantra: Luz = { pos: [mx, 2.8, mz + 0.6], color: 0xffe08a, radio: 6 }

  function posar(fuerza: number, sentada: number) {
    const p = compas
    for (const [l, lado, f] of [[ella.I, -1, 0], [ella.D, 1, Math.PI]] as const) {
      const c = Math.sin(p + f)
      l.muslo.rotation.x = lerp(c * 0.55 * fuerza, -2.05, sentada)
      l.espinilla.rotation.x = lerp(Math.max(0, -Math.cos(p + f)) * 0.9 * fuerza, 2, sentada)
      l.brazo.rotation.set(lerp(-c * 0.5 * fuerza, -0.85, sentada), 0, lerp(0.16 * lado, 0, sentada))
      l.antebrazo.rotation.set(lerp(-0.25 - 0.3 * fuerza, -0.5, sentada), 0, -0.7 * lado * sentada)
    }
  }
  /** La cámara persigue sin alcanzar del todo; dt = 0 la pone de golpe. */
  function filmar(dt: number, hora: number) {
    const adelante = andando ? Math.sign(metros[meta] - s) * 0.9 : meta === lugares.length - 1 ? 1.9 : 0
    const k = dt ? 1 - Math.exp(-dt * 2.6) : 1
    const v = Math.sin(hora * 0.17) * 0.5
    const [cx, cz] = [donde.x, donde.z]
    punto.set(lerp(cx + adelante, mx + Math.sin(v) * 4.4, suyo), lerp(6.4, 1.75, suyo), lerp(cz + 7, mz + Math.cos(v) * 4.6, suyo))
    g.toma.pos.lerp(punto, k)
    punto.set(lerp(cx + adelante * 1.15, mx, suyo), lerp(0.5, 1.5, suyo), lerp(cz - 1.2, mz, suyo))
    g.toma.mira.lerp(punto, k)
  }

  const escena: Escena = {
    raiz: grupo(firmamento, mar, laguna, tierra, olas, prado, losas, casa, ...enormes.map((f) => f.g), infinito, ...islotes, relojito.g, peluche, flotador, ella.g, sombra),
    luces: [linterna, { pos: [puerta[0], 1.3, puerta[1] + 0.7], color: 0xffb860, radio: 4.2, parpadeo: 0.12 }, delMantra, { pos: [CX - 4, 9, -8], color: 0x9ad8d0, radio: 26 }],
    ambiente: 0x3a5a58,
    niebla: [0x1a5456, 13, 40],
    curva: new THREE.Vector2(0, -0.0065),
    tick(hora, dt) {
      suyo = clamp(suyo + (visita ? dt : -dt) / 1.1, 0, 1)
      const sentada = smoothstep(suyo, 0, 1)

      // caminar
      if (andando) {
        const falta = metros[meta] - s
        const paso = Math.min(Math.abs(falta), PASO * dt)
        s += Math.sign(falta) * paso
        compas += paso * 3.6
        if (Math.floor(compas / Math.PI) !== pisada) {
          pisada = Math.floor(compas / Math.PI)
          g.audio.ruido(0.05, 0.07, 700, "lowpass")
        }
        if (Math.abs(falta) < 0.01) { andando = false; avisos.lugar(meta) }
      }
      camino.getPointAt(clamp(s / largo, 0, 1), donde)
      const piso = Math.max(0.1, altura(donde.x, donde.z)) + 0.05
      if (andando) {
        const t = camino.getTangentAt(clamp(s / largo, 0, 1)).multiplyScalar(Math.sign(metros[meta] - s) || 1)
        rumbo = Math.atan2(t.x, t.z)
      } else rumbo = meta === lugares.length - 1 ? 1.25 : 0
      const vuelta = THREE.MathUtils.euclideanModulo(rumbo - ella.g.rotation.y + Math.PI, Math.PI * 2) - Math.PI
      ella.g.rotation.y += vuelta * Math.min(1, dt * 9)
      const brinco = andando ? Math.abs(Math.sin(compas)) * 0.05 : 0
      ella.g.position.set(donde.x, piso + brinco + sentada * (0.15 + Math.sin(hora * 1.1) * 0.07), donde.z)
      posar(andando ? 1 : 0, sentada)
      sombra.position.set(donde.x, piso + 0.03, donde.z)
      sombra.scale.setScalar(1 - sentada * 0.25)
      if (andando) { ella.mirar(null); ella.cabeza.rotation.y *= 1 - Math.min(1, dt * 6) }
      else ella.mirar(meta === lugares.length - 1 ? ojo.set(ox + 8, 1, oz) : g.toma.pos)
      ella.tick(hora, dt)

      // el prado
      visto = Math.max(visto, donde.x + 0.6)
      if (visita && visto < mx + 5) visto += dt * 2.5 // al sentarse florece el círculo entero
      uVisto.value = visto
      uElla.value.copy(donde)
      latido = Math.max(musica.nivel(), latido - dt * 2.2)
      uLatido.value = latido
      ojo.set(donde.x, piso + 1.2, donde.z)
      for (const [i, f] of enormes.entries()) {
        f.cabeza.lookAt(ojo)
        f.g.rotation.z = Math.sin(hora * 0.7 + i * 2) * 0.03
      }
      const alMantra = clamp(1 - Math.abs(s - metros[mantra]) / 7, 0, 1)
      girar(hora, latido * alMantra)
      delMantra.radio = 5 + alMantra * 1.5 + latido * alMantra * 2.5

      // el agua y lo demás
      ;(olas.material as Ps1).uniforms.uDes.value.set(Math.sin(hora * 0.2) * 0.1, hora * 0.035)
      ;(mar.material as Ps1).uniforms.uDes.value.set(hora * 0.012, hora * 0.02)
      flotador.position.set(mx - 4 + Math.sin(hora * 0.13) * 2, 0.1 + Math.sin(hora * 1.2) * 0.03, mz + 8.2)
      flotador.rotation.z = hora * 0.2
      islotes.forEach((o, i) => (o.position.y = 0.15 + Math.sin(hora * 0.7 + i * 2) * 0.12))
      const r = hora * 0.55 // el reloj da vueltas a la casa y nunca llega
      relojito.g.position.set(puerta[0] + Math.sin(r) * 2.3, 0, puerta[1] - 1 + Math.cos(r) * 2)
      relojito.g.position.y = altura(relojito.g.position.x, relojito.g.position.z) + 0.17
      relojito.g.rotation.y = r + Math.PI / 2
      relojito.tick(hora)
      if (!andando && meta === lugares.length - 1 && Math.random() < dt * 1.6) g.audio.ruido(0.18, 0.03, 2600)

      // cada canción se oye hasta la mitad del camino a la que sigue
      musica.mezclar(canciones.map((_, i) => {
        const vecino = metros[i] - s < 0 ? metros[i + 1] : (metros[i - 1] ?? 0)
        return smoothstep(1 - Math.abs(metros[i] - s) / (Math.abs(vecino - metros[i]) * 0.85), 0, 0.9) * (i === mantra && visita ? 1 : 0.8)
      }))

      firmamento.position.set(g.toma.pos.x, -11.5 * (1 - sentada), 0) // desde arriba no se alcanza a ver el cielo: baja él
      linterna.pos = [donde.x + 0.6, piso + 2.4, donde.z + 1.6]
      filmar(dt, hora)
    },
  }

  g.poner(escena)
  g.cam([0, 0, 0], [0, 0, 1], 44) // solo el ángulo: de lo demás se encarga filmar()
  camino.getPointAt(clamp(s / largo, 0, 1), donde)
  filmar(0, 0)
  g.calentar()

  return {
    /** -1 regresa, 1 avanza. A medio camino da la vuelta. Regresa si había a dónde. */
    ir(paso: 1 | -1) {
      if (visita) return false
      const n = andando
        ? paso > 0 ? metros.findIndex((m) => m > s) : metros.findLastIndex((m) => m < s)
        : meta + paso
      if (n < 0 || n >= lugares.length) return false
      meta = n
      if (!andando) avisos.lugar(null)
      andando = true
      return true
    },
    visitar(si: boolean) { visita = si },
  }
}
export type Isla = ReturnType<typeof crearIsla>
