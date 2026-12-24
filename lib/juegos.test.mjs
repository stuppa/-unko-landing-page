// bun test lib/juegos.test.mjs   (nada sale a internet)
import assert from "node:assert/strict"
import { beforeEach, mock, test } from "bun:test"

const frescas = []
mock.module("next/cache", () => ({ revalidateTag: (...r) => frescas.push(r), unstable_cache: (f) => f }))
const { GET, POST } = await import("../app/admin/juegos/route.ts")
const { codigoDe, crearSesion } = await import("./admin.ts")
const { mapaAbierto } = await import("./juegos.ts")
const { MUNDO } = await import("./mapa.ts")

// un Resend de mentiras que sí se acuerda
let guardado, caido
globalThis.fetch = async (url, o) => {
  if (caido) return Response.json({ message: "caído" }, { status: 500 })
  const id = url.match(/contact-properties\/(\w+)/)?.[1]
  const cuerpo = o.body && JSON.parse(o.body)
  if (o.method === "POST") guardado.push({ id: `p${guardado.length}`, ...cuerpo })
  if (o.method === "PATCH") Object.assign(guardado.find((p) => p.id === id), cuerpo)
  return Response.json({ data: guardado, has_more: false })
}
console.error = console.warn = () => {}
const TOTP = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"
beforeEach(() => {
  guardado = []
  caido = false
  frescas.length = 0
  Object.assign(process.env, { RESEND_API_KEY: "prueba", ADMIN_CLAVE: "luna:llena:fullmoon", ADMIN_TOTP: TOTP })
})
const con = (o = {}) => ({ headers: { cookie: `unko_admin=${crearSesion()}`, origin: "http://x" }, ...o })
const mover = (cuerpo, o = con()) => POST(new Request("http://x/admin/juegos", { method: "POST", ...o, body: JSON.stringify(cuerpo) }))
const codigo = () => codigoDe(TOTP)

test("el mapa nace oculto, y solo lo abre quien trae sesión y código", async () => {
  assert.equal(await mapaAbierto(), false)
  assert.equal((await mover({ abierto: true, codigo: codigo() }, { headers: { origin: "http://x" } })).status, 401)
  assert.equal((await mover({ abierto: true, codigo: codigo() }, con({ headers: { ...con().headers, origin: "http://otro" } }))).status, 403)
  assert.equal((await mover({ abierto: true })).status, 403)
  assert.equal((await mover({ abierto: true, codigo: "000000" })).status, 403)
  assert.equal((await mover({ abierto: "sí", codigo: codigo() })).status, 400)
  assert.deepEqual([guardado, frescas], [[], []])
})

test("abrir y esconder se guarda y refresca la página de todos", async () => {
  assert.deepEqual(await (await mover({ abierto: true, codigo: codigo() })).json(), { abierto: true })
  assert.equal(await mapaAbierto(), true)
  assert.equal((await (await GET(new Request("http://x/admin/juegos", con()))).json()).abierto, true)
  assert.deepEqual(await (await mover({ abierto: false })).json(), { abierto: false })
  assert.equal(await mapaAbierto(), false)
  assert.equal(guardado.length, 1)
  assert.deepEqual(frescas, [["mapa", { expire: 0 }], ["mapa", { expire: 0 }]])
})

test("si Resend se cae: la página sigue en pie y el admin no finge que se abrió", async () => {
  caido = true
  assert.equal(await mapaAbierto(), false)
  assert.equal((await mover({ abierto: true, codigo: codigo() })).status, 502)
  assert.equal(frescas.length, 0)
})

test("las canciones van de izquierda a derecha y con espacio para caminar", () => {
  const xs = [...MUNDO.canciones.map((c) => c.lugar), MUNDO.orilla.lugar].map(([x]) => x)
  xs.slice(1).forEach((x, i) => assert.ok(x - xs[i] >= 8, `${x} queda muy cerca de ${xs[i]}`))
  assert.equal(new Set(MUNDO.canciones.map((c) => c.nombre)).size, MUNDO.canciones.length)
})
