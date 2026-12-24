import { createHash, createHmac, timingSafeEqual } from "node:crypto"

// La entrada a /admin: contraseña (ADMIN_CLAVE) más el código de 6 dígitos del celular (ADMIN_TOTP).
// Si falta una, o es débil, no entra nadie. Al cambiar cualquiera de las dos se cierran todas las sesiones.

export const COOKIE = "unko_admin"
export const DURA = 60 * 60 * 12 // medio día, en segundos

/** Las dos llaves, o null si no están bien puestas. */
export function llaves() {
  const { ADMIN_CLAVE: clave = "", ADMIN_TOTP: totp = "" } = process.env
  return clave.length >= 16 && /^[A-Z2-7]{32,}$/.test(totp) ? { clave, totp } : null
}

/** Compara sin que el tiempo que tarda dé pistas. */
const igual = (a: string, b: string) => {
  const huella = (s: string) => createHash("sha256").update(s).digest()
  return timingSafeEqual(huella(a), huella(b))
}

export const claveCorrecta = (intento: string) => {
  const l = llaves()
  return Boolean(l) && igual(intento, l!.clave)
}

/** El código que enseña la app del celular en ese momento (RFC 6238: SHA-1, 6 dígitos, 30 segundos). */
export function codigoDe(totp: string, ahora = Date.now()) {
  const bits = [...totp].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("")
  const llave = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
  const paso = Buffer.alloc(8)
  paso.writeBigUInt64BE(BigInt(Math.floor(ahora / 30_000)))
  const h = createHmac("sha1", llave).update(paso).digest()
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1_000_000).padStart(6, "0")
}

/** Acepta también el código de antes y el de después, por si el reloj del celular anda corrido. */
// ponytail: un código sirve hasta 90 s aunque ya se haya usado; para que sea de un solo uso hace falta una base de datos
export function codigoCorrecto(intento: string, ahora = Date.now()) {
  const l = llaves()
  const limpio = intento.replace(/\s/g, "")
  return Boolean(l) && [-1, 0, 1].map((n) => igual(limpio, codigoDe(l!.totp, ahora + n * 30_000))).includes(true)
}

const firma = (vence: string, l: { clave: string; totp: string }) =>
  createHmac("sha256", `${l.clave}:${l.totp}`).update(`unko98:${vence}`).digest("base64url")

export function crearSesion(ahora = Date.now()) {
  const vence = String(ahora + DURA * 1000)
  return `${vence}.${firma(vence, llaves()!)}`
}

export function sesionValida(valor: string | undefined, ahora = Date.now()) {
  const l = llaves()
  const [vence, sello] = valor?.split(".") ?? []
  return Boolean(l && vence && sello) && igual(sello, firma(vence, l!)) && Number(vence) > ahora
}

const ESPERA = 15 * 60_000
const fallos = new Map<string, { n: number; hasta: number }>()

/** Cinco fallos (o `max`) y a esperar 15 minutos. Cuenta el intento antes de revisarlo, para que mil a la vez no se cuelen. */
// ponytail: la cuenta vive en la memoria de cada instancia; lo que de verdad protege es la clave larga más el código
export function intentar(quien: string, bien: () => boolean, max = 5): "bien" | "mal" | "espera" {
  const ahora = Date.now()
  const f = fallos.get(quien)
  const n = f && f.hasta > ahora ? f.n : 0
  if (n >= max) return "espera"
  if (fallos.size > 1000) for (const [k, v] of fallos) if (v.hasta <= ahora) fallos.delete(k)
  fallos.set(quien, { n: n + 1, hasta: ahora + ESPERA })
  if (!bien()) return "mal"
  fallos.delete(quien)
  return "bien"
}

export const error = (texto: string, status: number) => Response.json({ error: texto }, { status })
export const ESPERAR = "Demasiados intentos. Espera 15 minutos."

/** Lo que cambia algo solo se acepta desde la propia página: ni otro sitio ni otro subdominio de unko.world. */
export function mismoSitio(req: Request) {
  const origen = req.headers.get("origin")
  if (!origen) return req.method === "GET"
  return URL.canParse(origen) && new URL(origen).host === (req.headers.get("host") ?? new URL(req.url).host)
}

/** Envuelve una ruta de /admin: sin sesión, o desde otro sitio, no pasa nada. */
export const conSesion = (ruta: (req: Request) => Promise<Response>) => async (req: Request) => {
  if (!mismoSitio(req)) return error("Esa petición no salió del admin.", 403)
  const cookie = req.headers.get("cookie")?.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))?.[1]
  return sesionValida(cookie) ? ruta(req) : error("Tu sesión terminó. Vuelve a entrar.", 401)
}
