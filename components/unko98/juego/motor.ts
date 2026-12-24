// Motor del juego: material PS1, acabado VHS y las órdenes con las que se escribe el guion.
import * as THREE from "three"
import { crearAudio } from "./audio"
import { dibujarUI } from "./cuadros"

THREE.ColorManagement.enabled = false // colores crudos, como en la consola

// ── Material PS1 ───────────────────────────────────────────────────
const MAX_LUCES = 4
const COMUNES = {
  uHora: { value: 0 },
  uReja: { value: new THREE.Vector2(120, 90) },
  uTemblor: { value: 0 },
  uAmb: { value: new THREE.Color() },
  uNiebla: { value: new THREE.Color() },
  uNieblaR: { value: new THREE.Vector2(5, 20) },
  uLuzPos: { value: Array.from({ length: MAX_LUCES }, () => new THREE.Vector3()) },
  uLuzCol: { value: Array.from({ length: MAX_LUCES }, () => new THREE.Color(0)) },
  uLuzRad: { value: new Array(MAX_LUCES).fill(1) as number[] },
  uCurva: { value: new THREE.Vector2() },
}

const VERT = /* glsl */ `
uniform vec3 uLuzPos[${MAX_LUCES}]; uniform vec3 uLuzCol[${MAX_LUCES}]; uniform float uLuzRad[${MAX_LUCES}];
uniform vec3 uAmb; uniform vec2 uReja; uniform vec2 uCurva; uniform float uTemblor; uniform float uHora;
varying vec2 vUv2; varying vec3 vAfin; varying vec3 vLuz; varying float vDist;
float h(vec3 p) { return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.5); }
void main() {
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = m * instanceMatrix;
  #endif
  vec4 mundo = m * vec4(position, 1.0);
  vec3 n = normalize(mat3(m) * normal + vec3(0.0, 1e-5, 0.0));
  vec4 vista = viewMatrix * mundo;
  vista.xy += uCurva * vista.z * vista.z; // el mundo se dobla a lo lejos
  vec4 p = projectionMatrix * vista;
  if (p.w > 0.05) {
    float k = floor(uHora * 18.0);
    p.xy += (vec2(h(position + k), h(position.zxy + k)) - 0.5) * uTemblor * p.w;
    p.xy = floor(p.xy / p.w * uReja + 0.5) / uReja * p.w; // los vértices brincan de pixel en pixel
  }
  vec3 l = uAmb;
  for (int i = 0; i < ${MAX_LUCES}; i++) {
    vec3 d = uLuzPos[i] - mundo.xyz;
    float a = max(0.0, 1.0 - length(d) / uLuzRad[i]);
    l += uLuzCol[i] * a * a * (0.3 + 0.7 * max(dot(n, normalize(d)), 0.0));
  }
  vLuz = l;
  vUv2 = uv;
  vAfin = vec3(uv * p.w, p.w);
  vDist = -vista.z;
  gl_Position = p;
}`

const FRAG = /* glsl */ `
uniform sampler2D map; uniform vec3 uColor; uniform float uPropia; uniform float uNieve; uniform float uOpac;
uniform float uAfin; uniform vec2 uDes; uniform vec3 uNiebla; uniform vec2 uNieblaR; uniform float uHora;
varying vec2 vUv2; varying vec3 vAfin; varying vec3 vLuz; varying float vDist;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float b2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
void main() {
  vec4 t = texture2D(map, mix(vUv2, vAfin.xy / vAfin.z, uAfin) + uDes);
  if (t.a < 0.4) discard;
  float propia = uPropia;
  // nieve 1 = solo donde la textura es verde chroma, 2 = todo
  if (uNieve > 1.5 || (uNieve > 0.5 && t.g > 0.6 && t.r < 0.45 && t.b < 0.45)) {
    vec2 q = vec2(floor(gl_FragCoord.x / 3.0), gl_FragCoord.y) + floor(uHora * 14.0) * 7.13;
    float g = h(q);
    t.rgb = mix(vec3(g), vec3(h(q + 1.0), h(q + 2.0), h(q + 3.0)), 0.35);
    propia = 0.75;
  }
  vec3 c = t.rgb * uColor * mix(vLuz, vec3(1.0), propia);
  c = mix(c, uNiebla, smoothstep(uNieblaR.x, uNieblaR.y, vDist));
  float d = b2(0.5 * gl_FragCoord.xy) * 0.25 + b2(gl_FragCoord.xy); // dithering de 15 bits, como la consola
  gl_FragColor = vec4(floor(c * 31.0 + d) / 31.0, uOpac);
}`

const DERECHO = new THREE.Vector2()
const BLANCA = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
BLANCA.needsUpdate = true

export type Ps1 = THREE.ShaderMaterial
type OpcionesMat = {
  map?: THREE.Texture; color?: number; propia?: number; nieve?: number; opac?: number; doble?: boolean; afin?: number
}
export function mat(o: OpcionesMat = {}): Ps1 {
  return new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: o.doble ? THREE.DoubleSide : THREE.FrontSide,
    transparent: o.opac !== undefined,
    depthWrite: o.opac === undefined,
    uniforms: {
      ...COMUNES,
      map: { value: o.map ?? BLANCA },
      uColor: { value: new THREE.Color(o.color ?? 0xffffff) },
      uPropia: { value: o.propia ?? 0 },
      uNieve: { value: o.nieve ?? 0 },
      uOpac: { value: o.opac ?? 1 },
      uAfin: { value: o.afin ?? 0.85 },
      uDes: { value: new THREE.Vector2() },
    },
  })
}

// ── Acabado VHS ────────────────────────────────────────────────────
const POST = /* glsl */ `
uniform sampler2D uImg; uniform sampler2D uLetrero; uniform sampler2D uUI; uniform sampler2D uCara; uniform vec2 uRes; uniform vec2 uFuente; uniform float uHora;
uniform float uGlitch; uniform float uNieve; uniform float uSenal; uniform float uOjos; uniform float uLuz;
varying vec2 vUv2;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 yiq(vec2 uv) {
  vec3 c = texture2D(uImg, uv).rgb;
  #ifdef LETRAS
  vec4 l = texture2D(uLetrero, uv);
  c = mix(c, l.rgb, l.a);
  #endif
  return mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312) * c; }
void main() {
  vec2 uv = vUv2;
  float fila = floor(uv.y * uRes.y);
  float k = floor(uHora * 30.0);
  // la cinta no corre derecho: cada línea tiembla, todo ondula y abajo truena el cambio de cabezas
  uv.x += (h(vec2(fila, k)) - 0.5) * 0.0018 + sin(uv.y * 6.0 + uHora * 1.3) * 0.0014;
  float cabezas = smoothstep(0.045, 0.0, uv.y);
  uv.x += cabezas * (0.025 + 0.03 * h(vec2(fila, k)));
  float tira = h(vec2(floor(fila / 7.0), k));
  if (tira > 0.78) uv.x += (h(vec2(tira, k)) - 0.5) * 0.3 * uGlitch;

  // luma con poca definición y halo; el color, todavía más corrido y con retraso
  float p = 1.0 / uFuente.x;
  vec3 c0 = yiq(uv);
  float y = c0.x * 0.36 + (yiq(uv - vec2(p, 0.0)).x + yiq(uv + vec2(p, 0.0)).x) * 0.22 + (yiq(uv - vec2(2.0 * p, 0.0)).x + yiq(uv + vec2(2.0 * p, 0.0)).x) * 0.1;
  float ancho = (yiq(uv - vec2(4.0 * p, 0.0)).x + yiq(uv + vec2(4.0 * p, 0.0)).x) * 0.5;
  y += (y - ancho) * 0.45;
  vec2 iq = vec2(0.0);
  for (int i = 0; i < 6; i++) iq += yiq(uv + vec2((float(i) - 1.5) * 1.6 * p, 0.0)).yz;
  iq = iq / 6.0 * 0.62;
  iq += (vec2(h(floor(uv * vec2(18.0, 90.0)) + k), h(floor(uv * vec2(18.0, 90.0)) + k + 9.0)) - 0.5) * 0.035;
  y += (h(gl_FragCoord.xy + k) - 0.5) * 0.085;
  vec3 c = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703) * vec3(y, iq);

  // negros lavados, tono enfermo, como cinta vieja
  c = pow(max(c, 0.0), vec3(0.85)) * vec3(0.95, 1.0, 0.84) * 1.08 + 0.045;
  float banda = fract(vUv2.y * 0.7 + uHora * 0.05);
  c += smoothstep(0.96, 1.0, banda) * 0.04;
  if (h(vec2(fila, floor(uHora * 30.0) * 0.37)) > 0.9984) { // pérdida de señal: un rayón blanco
    float a = h(vec2(fila, k + 3.0));
    if (uv.x > a && uv.x < a + 0.12) c = mix(c, vec3(0.92), 0.75);
  }

  // estática de cinta: rayas horizontales, como en los reels
  vec2 q = vec2(floor((gl_FragCoord.x + h(vec2(fila, k)) * 60.0) / (3.0 + 9.0 * h(vec2(fila, 2.0)))), floor(fila / 2.0)) + k * 3.7;
  vec3 ruido = mix(vec3(h(q)), vec3(h(q + 1.0), h(q + 2.0), h(q + 3.0)), 0.3);
  if (uOjos > 0.0) {
    // los ojos se sacan de la textura de la cara, quitándole la piel
    vec2 e = (vUv2 - vec2(0.5, 0.52)) * vec2(uRes.x / uRes.y, 1.0);
    e /= min(1.0, uRes.x / uRes.y) * 0.95;
    vec2 cu = vec2(0.5 + e.x, 0.4 + e.y);
    if (abs(e.x) < 0.285 && e.y < 0.05 && e.y > -0.2) {
      vec3 o = texture2D(uCara, cu).rgb;
      float m = max(step(o.g, 0.35), step(0.95, o.g)); // negro, rojo y blanco sí; piel no
      ruido = mix(ruido, o, m * uOjos * smoothstep(0.02, 0.07, abs(e.x)));
    }
  }
  // sin señal: poquita estática en todo y una franja que va subiendo
  float franja = fract(vUv2.y - uHora * 0.35);
  float senal = uSenal * (0.2 + 0.5 * smoothstep(0.0, 0.05, franja) * (1.0 - smoothstep(0.17, 0.22, franja)));
  c = mix(c, ruido * 0.85, max(max(uNieve, senal), cabezas * 0.5));

  vec2 v = vUv2 - 0.5;
  c *= 1.0 - dot(v, v) * 0.9;
  c *= uLuz;
  #ifdef LETRAS
  // los cuadros de texto los pone la consola encima de la imagen: van después de la cinta, nítidos y legibles
  vec4 u = texture2D(uUI, vUv2);
  vec3 t = vec3(texture2D(uUI, vUv2 + vec2(0.6 / uFuente.x, 0.0)).r, u.g, texture2D(uUI, vUv2 - vec2(0.6 / uFuente.x, 0.0)).b);
  c = mix(c, t * (0.96 + (h(gl_FragCoord.xy + k) - 0.5) * 0.08), u.a);
  #endif
  gl_FragColor = vec4(c, 1.0);
}`

// ── Tipos ──────────────────────────────────────────────────────────
/** Dibuja en un lienzo del tamaño de la escena (224 líneas de alto). */
export type Letrero = (c: CanvasRenderingContext2D, w: number, h: number) => void
export type Luz = { pos: [number, number, number]; color: number; radio: number; parpadeo?: number }
export type Escena = {
  raiz: THREE.Object3D
  luces: Luz[]
  ambiente: THREE.ColorRepresentation
  niebla: [color: THREE.ColorRepresentation, desde: number, hasta: number]
  /** Cuánto se dobla el mundo a lo lejos. */
  curva?: THREE.Vector2
  tick?: (hora: number, dt: number) => void
}
export type Tocable = { nombre: string; obj: THREE.Object3D; alPasar?: () => void }

export type UI = {
  hud: boolean
  dialogo: { quien: string; texto: string; letras: number } | null
  opciones: string[] | null
  objeto: { n: number; nombre: string; texto: string } | null
  cuerpo: string | null
  tocables: string[]
  /** Frase grande y nítida, por encima de la cinta (los finales). */
  frase: string | null
  /** Lo que solo se ve dibujado en la imagen, dicho para lectores de pantalla. */
  anuncio: string | null
  /** Botones invisibles encima de lo que se pinta en la imagen. */
  zonas: Zona[]
}
/** Algo elegible de la imagen, en fracciones de su ancho y alto. queda = el botón sigue ahí después de usarse. */
export type Zona = { x: number; y: number; w: number; h: number; etiqueta: string; valor: number; queda: boolean }
export const UI_VACIA: UI = {
  hud: false, dialogo: null, opciones: null, objeto: null, cuerpo: null, tocables: [], frase: null, anuncio: null, zonas: [],
}

type V3 = [number, number, number]
export const suave = (t: number) => t * t * (3 - 2 * t)
const TONO: Record<string, number> = { UNKO: 290, "MAMÁ": 130, "MEDALLÓN": 85, "???": 250 }
const SIN_ACENTO: Record<string, string> = { á: "a", é: "e", í: "i", ó: "o", ú: "u" }

const SIN_FX = {
  glitch: 0, nieve: 0, ojos: 0, luz: 0, temblor: 0, manoRota: 0,
  senal: 0, traba: 0, // estática y glitch que se quedan un rato, aparte de los golpes de arriba
}

export type Motor = ReturnType<typeof crearMotor>

/** cuadros: por segundo. 20 como la consola; los juegos de reflejos piden más. */
export function crearMotor(caja: HTMLElement, mano: HTMLElement, caraAbierta: THREE.Texture, avisar: (u: Partial<UI>) => void, cuadros = 20) {
  const lienzo = document.createElement("canvas")
  lienzo.setAttribute("aria-hidden", "true")
  caja.prepend(lienzo)
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false })
  render.outputColorSpace = THREE.LinearSRGBColorSpace
  render.autoClear = true
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.15 : 1
  const audio = crearAudio()

  const tablero = document.createElement("canvas")
  tablero.width = 320
  tablero.height = 240
  const texLetrero = new THREE.CanvasTexture(tablero)
  const tableroUI = document.createElement("canvas")
  const texUI = new THREE.CanvasTexture(tableroUI)
  texUI.magFilter = texUI.minFilter = THREE.NearestFilter // pixel limpio, como la letra de la consola
  texUI.generateMipmaps = false
  const rt = new THREE.WebGLRenderTarget(320, 240, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })
  const fx = { ...SIN_FX }
  const post = new THREE.ShaderMaterial({
    vertexShader: "varying vec2 vUv2; void main() { vUv2 = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: POST,
    defines: cuadros > 30 ? {} : { LETRAS: 1 }, // los juegos de reflejos ponen sus letras en HTML: leerlas aquí es la mitad del trabajo
    depthTest: false,
    uniforms: {
      uImg: { value: rt.texture }, uLetrero: { value: texLetrero }, uUI: { value: texUI }, uCara: { value: caraAbierta }, uRes: { value: new THREE.Vector2(320, 240) }, uFuente: { value: new THREE.Vector2(320, 240) },
      uHora: { value: 0 }, uGlitch: { value: 0 }, uNieve: { value: 0 }, uSenal: { value: 0 }, uOjos: { value: 0 }, uLuz: { value: 1 },
    },
  })
  const escenaPost = new THREE.Scene()
  // texto que se "graba" en la cinta: títulos, frases. Se dibuja a la resolución de la escena.
  let letreroActual: Letrero | null = null
  let vista: UI = UI_VACIA
  let marcado = 0
  function redibujar() {
    const c = tablero.getContext("2d")!
    c.clearRect(0, 0, tablero.width, tablero.height)
    c.save()
    letreroActual?.(c, tablero.width, tablero.height)
    c.restore()
    texLetrero.needsUpdate = true
    const u = tableroUI.getContext("2d")!
    u.clearRect(0, 0, tableroUI.width, tableroUI.height)
    const zonas = dibujarUI(u, tableroUI.width, tableroUI.height, vista, marcado)
    texUI.needsUpdate = true
    return zonas
  }
  function letrero(dibujo: Letrero | null) {
    letreroActual = dibujo
    redibujar()
  }
  /** Cambia la interfaz: se pinta en la imagen y React pone los botones invisibles encima. */
  function pintar(u: Partial<UI>) {
    if ("opciones" in u || "objeto" in u || "cuerpo" in u) marcado = 0
    vista = { ...vista, ...u }
    avisar({ ...u, zonas: redibujar() })
  }
  const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post)
  cuadro.frustumCulled = false
  escenaPost.add(cuadro)

  const mundo = new THREE.Scene()
  const fondo = (mundo.background = new THREE.Color(0))
  const camara = new THREE.PerspectiveCamera(45, 4 / 3, 0.05, 80)
  const toma = { pos: new THREE.Vector3(0, 1, 4), mira: new THREE.Vector3(0, 1, 0), fov: 45 }
  let actual: Escena | null = null

  // Caja roja translúcida de "objeto seleccionable"
  const cubo = new THREE.BoxGeometry(1, 1, 1)
  const seleccion = new THREE.Group()
  const relleno = new THREE.MeshBasicMaterial({ color: 0xd01020, transparent: true, opacity: 0.16, depthWrite: false })
  seleccion.add(
    new THREE.Mesh(cubo, relleno),
    new THREE.LineSegments(new THREE.EdgesGeometry(cubo), new THREE.LineBasicMaterial({ color: 0xff2a3a })),
  )
  seleccion.visible = false
  mundo.add(seleccion)

  // ── Tiempo: todas las esperas corren dentro del cuadro, así que pausar el juego las pausa.
  let hora = 0
  const tareas = new Set<(dt: number) => boolean>()
  function anim(dura: number, fn: (t: number) => void = () => {}) {
    return new Promise<void>((listo) => {
      let t = 0
      tareas.add((dt) => {
        t = Math.min(1, t + dt / dura)
        fn(t)
        if (t < 1) return false
        listo()
        return true
      })
    })
  }
  const esperar = (s: number) => anim(s)

  // ── Entrada ──
  const puntero = new THREE.Vector2(0, 0) // -1..1
  const giro = { x: 0, y: 0 }
  let manoX = 0
  let manoY = 0
  let arrastrando = false
  let tocando: { lista: Tocable[]; pista?: number; desde: number; listo: (i: number) => void } | null = null
  let encima = -1
  let foco = -1 // elegido con teclado
  let responder: ((v: number) => void) | null = null
  let avanzar: (() => void) | null = null
  const rayo = new THREE.Raycaster()

  function ubicar(e: PointerEvent) {
    const r = lienzo.getBoundingClientRect()
    manoX = e.clientX - r.left
    manoY = e.clientY - r.top
    puntero.set((manoX / r.width) * 2 - 1, 1 - (manoY / r.height) * 2)
    mano.style.visibility = e.pointerType === "mouse" ? "visible" : "hidden"
  }
  const alMover = (e: PointerEvent) => {
    if (arrastrando) {
      giro.y += e.movementX * 0.012
      giro.x = THREE.MathUtils.clamp(giro.x + e.movementY * 0.012, -1.1, 1.1)
    }
    foco = -1
    ubicar(e)
  }
  const alBajar = (e: PointerEvent) => {
    ubicar(e)
    if ((e.target as Element).closest("button")) return
    arrastrando = true
    audio.pausa(false)
    if (avanzar) return avanzar()
    if (tocando) {
      encima = apuntado()
      if (encima >= 0) tocar1(encima)
    }
  }
  const alSubir = () => (arrastrando = false)
  const alSalir = () => (mano.style.visibility = "hidden")
  caja.addEventListener("pointermove", alMover)
  caja.addEventListener("pointerdown", alBajar)
  caja.addEventListener("pointerleave", alSalir)
  addEventListener("pointerup", alSubir)
  addEventListener("pointercancel", alSubir)

  function apuntado() {
    if (!tocando) return -1
    const p = puntero.clone()
    p.x += (temblorMano.x / (lienzo.clientWidth || 1)) * 2
    p.y -= (temblorMano.y / (lienzo.clientHeight || 1)) * 2
    rayo.setFromCamera(p, camara)
    // contra la caja, no contra la malla: los objetos chicos se pueden tocar con el dedo
    let mejor = -1
    let cerca = Infinity
    const b = new THREE.Box3()
    const donde = new THREE.Vector3()
    tocando.lista.forEach((t, i) => {
      b.setFromObject(t.obj).expandByScalar(0.05)
      if (!rayo.ray.intersectBox(b, donde)) return
      const d = donde.distanceTo(camara.position)
      if (d < cerca) { cerca = d; mejor = i }
    })
    return mejor
  }
  function tocar1(i: number) {
    const t = tocando
    if (!t) return
    tocando = null
    encima = foco = -1
    seleccion.visible = false
    pintar({ tocables: [] })
    audio.elegir()
    t.listo(i)
  }

  // ── Cámara ──
  function encuadrar() {
    const asp = camara.aspect
    const r = THREE.MathUtils.degToRad(toma.fov)
    // en vertical se abre el ángulo para que siga cabiendo lo mismo a lo ancho
    const v = 2 * Math.atan(Math.tan(r / 2) * Math.max(1, 1.2 / asp))
    camara.fov = Math.min(88, THREE.MathUtils.radToDeg(v))
    camara.updateProjectionMatrix()
  }
  function cam(pos: V3, mira: V3, fov = 45, dura = 0) {
    const a = { pos: toma.pos.clone(), mira: toma.mira.clone(), fov: toma.fov }
    const b = { pos: new THREE.Vector3(...pos), mira: new THREE.Vector3(...mira), fov }
    const poner = (t: number) => {
      const s = suave(t)
      toma.pos.lerpVectors(a.pos, b.pos, s)
      toma.mira.lerpVectors(a.mira, b.mira, s)
      toma.fov = a.fov + (b.fov - a.fov) * s
      encuadrar()
    }
    if (dura) return anim(dura, poner)
    poner(1)
    return Promise.resolve()
  }

  function tirar(o: THREE.Object3D) {
    mundo.remove(o)
    o.traverse((x) => {
      if (!(x instanceof THREE.Mesh || x instanceof THREE.LineSegments)) return
      x.geometry.dispose()
      ;[x.material].flat().forEach((m) => m.dispose())
    })
  }
  function poner(e: Escena) {
    if (actual) tirar(actual.raiz)
    actual = e
    mundo.add(e.raiz)
    giro.x = giro.y = 0
  }

  const hacia = (que: keyof typeof fx, valor: number, dura: number) => {
    const a = fx[que]
    return anim(dura, (t) => (fx[que] = a + (valor - a) * t))
  }
  /** Corte con ruido de cinta. */
  async function corte(e: Escena, pos: V3, mira: V3, fov?: number) {
    audio.cinta()
    fx.nieve = 1
    await esperar(0.14)
    poner(e)
    cam(pos, mira, fov)
    fx.luz = 1
    await hacia("nieve", 0, 0.22)
  }

  /** Cambio de toma sin moverse: corte seco con un respiro de ruido. */
  async function salto(pos: V3, mira: V3, fov?: number) {
    audio.ruido(0.12, 0.12, 3400)
    fx.nieve = 0.8
    await esperar(0.06)
    cam(pos, mira, fov)
    await hacia("nieve", 0, 0.12)
  }

  // ── Guion ──
  async function decir(quien: string, texto: string, quedarse = false) {
    const tono = TONO[quien]
    let n = 0
    let reloj = 0
    const leer = 1 + texto.length * 0.055
    pintar({ dialogo: { quien, texto, letras: 0 } })
    await new Promise<void>((listo) => {
      let leido = 0
      let fin = false
      avanzar = () => {
        if (n < texto.length) {
          n = texto.length
          pintar({ dialogo: { quien, texto, letras: n } })
        } else fin = true
      }
      tareas.add((dt) => {
        if (n < texto.length) {
          reloj += dt
          const pausa = /[.…?,]/.test(texto[n - 1] ?? "") ? 0.16 : 0.048
          if (reloj < pausa) return false
          reloj = 0
          const letra = texto[n++].toLowerCase()
          const antes = SIN_ACENTO[texto[n - 2]?.toLowerCase()] ?? texto[n - 2]?.toLowerCase()
          const v = SIN_ACENTO[letra] ?? letra
          if (tono && "aeiou".includes(v) && !"aeiou".includes(antes ?? "-")) audio.voz(v, tono)
          pintar({ dialogo: { quien, texto, letras: n } })
          return false
        }
        leido += dt
        if (leido < leer && !fin) return false
        avanzar = null
        listo()
        return true
      })
    })
    if (!quedarse) pintar({ dialogo: null })
  }

  function pedir(u: Partial<UI>, limpio: Partial<UI>) {
    pintar(u)
    return new Promise<number>((listo) => {
      responder = (v) => {
        responder = null
        audio.elegir()
        pintar(limpio)
        listo(v)
      }
    })
  }
  const elegir = (...opciones: string[]) => pedir({ opciones }, { opciones: null, dialogo: null })
  const verObjeto = (n: number, nombre: string, texto: string) => {
    audio.jingle()
    return pedir({ objeto: { n, nombre, texto } }, { objeto: null })
  }
  const verCuerpo = (cuerpo: string) => pedir({ cuerpo }, {})

  /** Espera a que se toque uno de los objetos. "pista" es el que brilla si la persona se atora. */
  function tocar(lista: Tocable[], pista?: number, desde = 5) {
    pintar({ tocables: lista.map((t) => t.nombre) })
    return new Promise<number>((listo) => (tocando = { lista, pista, desde: hora + desde, listo }))
  }

  // ── Cuadro ──
  const temblorMano = { x: 0, y: 0 }
  const b3 = new THREE.Box3()
  let antes = 0
  let id = 0
  let pausado = false
  let acumulado = 0
  // calidad que se ajusta sola: si el equipo no llega a los cuadros pedidos, la cinta baja de resolución
  let escala = 1
  let ultimoCuadro = 0
  let contados = 0
  let suma = 0
  let alPrincipio = 0 // lo que tardaba cada cuadro antes de bajarle
  let decidido = false
  function medirRitmo(ahora: number) {
    if (ultimoCuadro) { suma += Math.min(5 / cuadros, (ahora - ultimoCuadro) / 1000); contados++ } // un tirón suelto no cuenta
    ultimoCuadro = ahora
    if (contados < 45 || decidido) return
    const ritmo = suma / contados
    contados = suma = 0
    if (ritmo < 1.5 / cuadros) return
    // de un solo golpe y no poco a poco: cada cambio de tamaño es un tirón
    if (escala === 1) { alPrincipio = ritmo; escala = 0.5 }
    else {
      decidido = true
      if (ritmo < alPrincipio * 0.9) return
      escala = 1 // ni así mejoró: lo frena la pantalla (ahorro de batería), no el equipo. Se regresa la calidad
    }
    ajustar()
  }
  function cuadroSig(ahora: number) {
    id = requestAnimationFrame(cuadroSig)
    mano.style.transform = `translate(${manoX + temblorMano.x - 8}px, ${manoY + temblorMano.y - 2}px)`
    acumulado += (ahora - antes) / 1000
    antes = ahora
    // el margen perdona el vaivén de la pantalla; con 60 es más, para que una de 75 o 90 Hz no caiga a la mitad
    if (acumulado < (cuadros > 30 ? 0.6 : 0.9) / cuadros) return
    const dt = Math.min(0.1, acumulado)
    acumulado = 0
    medirRitmo(ahora)
    const quieto = !lienzo.clientWidth // ventana minimizada
    if (quieto !== pausado) audio.pausa((pausado = quieto))
    if (quieto) return
    hora += dt
    audio.tick(dt)
    for (const t of [...tareas]) if (t(dt)) tareas.delete(t)
    actual?.tick?.(hora, dt)

    // cada cuadro y no al poner la escena: estos valores los comparten todos los motores abiertos
    if (actual) {
      COMUNES.uAmb.value.set(actual.ambiente)
      COMUNES.uNiebla.value.set(actual.niebla[0])
      COMUNES.uNieblaR.value.set(actual.niebla[1], actual.niebla[2])
      fondo.set(actual.niebla[0])
    }
    COMUNES.uCurva.value.copy(actual?.curva ?? DERECHO)
    COMUNES.uReja.value.set(rt.width * 0.28, rt.height * 0.28)
    COMUNES.uHora.value = hora
    COMUNES.uTemblor.value = (fx.temblor + fx.glitch * 0.12) * calma
    for (let i = 0; i < MAX_LUCES; i++) {
      const l = actual?.luces[i]
      COMUNES.uLuzRad.value[i] = l?.radio ?? 1
      COMUNES.uLuzCol.value[i].set(l?.color ?? 0)
      if (!l) continue
      COMUNES.uLuzPos.value[i].set(...l.pos)
      if (l.parpadeo) COMUNES.uLuzCol.value[i].multiplyScalar(1 - l.parpadeo * calma * (Math.sin(hora * 31) * Math.sin(hora * 7.3) > 0.45 ? 1 : 0))
    }

    camara.position.copy(toma.pos)
    camara.lookAt(toma.mira)

    if (fx.manoRota) {
      const k = Math.floor(hora * 14)
      temblorMano.x = Math.sin(k * 12.9) * 26 * fx.manoRota
      temblorMano.y = Math.cos(k * 7.7) * 26 * fx.manoRota
    } else temblorMano.x = temblorMano.y = 0

    if (tocando) {
      camara.updateMatrixWorld()
      const i = foco >= 0 ? foco : apuntado()
      if (i !== encima) {
        encima = i
        if (i >= 0) { audio.paso(); tocando.lista[i].alPasar?.() }
      }
      const pista = tocando.pista !== undefined && hora > tocando.desde ? tocando.pista : -1
      const m = encima >= 0 ? encima : pista
      seleccion.visible = m >= 0
      if (m >= 0) {
        b3.setFromObject(tocando.lista[m].obj)
        b3.getCenter(seleccion.position)
        b3.getSize(seleccion.scale).addScalar(0.06)
        relleno.opacity = encima >= 0 ? 0.2 : 0.1 + Math.sin(hora * 5) * 0.08
      }
    }

    const u = post.uniforms
    u.uHora.value = calma < 1 ? Math.floor(hora * 2) / 2 : hora
    u.uGlitch.value = Math.max(fx.glitch, fx.traba) * calma
    u.uNieve.value = fx.nieve
    u.uSenal.value = fx.senal
    u.uOjos.value = fx.ojos
    u.uLuz.value = fx.luz
    render.setRenderTarget(rt)
    render.render(mundo, camara)
    render.setRenderTarget(null)
    render.render(escenaPost, camara)
  }

  function ajustar() {
    const w = caja.clientWidth
    const h = caja.clientHeight
    if (!w || !h) return
    // la escena a 224 líneas; la cinta, a más resolución para que el ruido sea fino
    const k = 224 / Math.min(w, h)
    const rw = Math.round(w * k)
    const rh = Math.round(h * k)
    const c = Math.min(devicePixelRatio, 560 / Math.min(w, h)) * escala
    render.setPixelRatio(1)
    render.setSize(Math.round(w * c), Math.round(h * c), false)
    rt.setSize(rw, rh)
    tableroUI.width = tablero.width = rw
    tableroUI.height = tablero.height = rh
    // three aparta la textura en la GPU con medida fija: sin soltarla, al crecer el texto ya no se sube y desaparece
    texUI.dispose()
    texLetrero.dispose()
    avisar({ zonas: redibujar() })
    post.uniforms.uRes.value.set(Math.round(w * c), Math.round(h * c))
    post.uniforms.uFuente.value.set(rw, rh)
    camara.aspect = w / h
    encuadrar()
  }
  const medir = new ResizeObserver(ajustar)
  medir.observe(caja)
  const alOcultar = () => audio.pausa(document.hidden)
  document.addEventListener("visibilitychange", alOcultar)
  id = requestAnimationFrame((t) => { antes = t; cuadroSig(t) })

  return {
    fx, audio, giro, puntero, camara, toma,
    anim, esperar, hacia, cam, poner, corte, salto, letrero, decir, elegir, verObjeto, verCuerpo, tocar, pintar,
    responder: (v: number) => responder?.(v),
    avanzar: () => avanzar?.(),
    enfocar: (i: number) => (foco = i),
    /** La manita se pone en la opción que tiene el mouse o el foco. */
    marcar(i: number) {
      if (i === marcado) return
      marcado = i
      redibujar()
      audio.paso()
    },
    tocarPorNombre: tocar1,
    /** Dibuja una vez la escena entera, hasta lo escondido: lo que tenga que subir a la tarjeta de video sube ahora y no a media partida. */
    calentar() {
      const ocultos: THREE.Object3D[] = []
      actual?.raiz.traverse((o) => { if (!o.visible) { o.visible = true; ocultos.push(o) } })
      render.setRenderTarget(rt)
      render.render(mundo, camara)
      render.setRenderTarget(null)
      for (const o of ocultos) o.visible = false
    },
    /** Deja todo como al inicio: lo que estuviera a medias se queda sin terminar y se recolecta. */
    reiniciar() {
      tareas.clear()
      tocando = responder = avanzar = null
      encima = foco = -1
      seleccion.visible = false
      Object.assign(fx, SIN_FX)
      letreroActual = null
      pintar(UI_VACIA)
    },
    cerrar() {
      cancelAnimationFrame(id)
      medir.disconnect()
      document.removeEventListener("visibilitychange", alOcultar)
      removeEventListener("pointerup", alSubir)
      removeEventListener("pointercancel", alSubir)
      caja.removeEventListener("pointermove", alMover)
      caja.removeEventListener("pointerdown", alBajar)
      caja.removeEventListener("pointerleave", alSalir)
      tareas.clear()
      audio.cerrar()
      render.dispose()
      render.forceContextLoss()
      lienzo.remove()
    },
  }
}
