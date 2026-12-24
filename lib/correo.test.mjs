// bun test lib/correo.test.mjs   (bun entiende los @/ y el JSX; aquí nada sale a internet)
import assert from "node:assert/strict"
import { beforeEach, test } from "bun:test"
import { POST as admin } from "../app/admin/correo/route.ts"
import { GET as datos } from "../app/admin/datos/route.ts"
import { DELETE as cancelar, GET as verEnvio } from "../app/admin/envios/route.ts"
import { DELETE as borrar, POST as agregar } from "../app/admin/lista/route.ts"
import { POST as entrar } from "../app/admin/sesion/route.ts"
import { POST } from "../app/api/correo/route.ts"
import { TIPOS, leerMensaje } from "../components/correo/mensaje.ts"
import { DURA, codigoCorrecto, codigoDe, crearSesion, sesionValida } from "./admin.ts"
import { nombreDe } from "./medallon.ts"
import { SEGMENTO } from "./resend.ts"

let llamadas, respuestas
globalThis.fetch = async (url, o) => {
  const ruta = url.replace("https://api.resend.com", "")
  llamadas.push([ruta, o.body && JSON.parse(o.body), o.method])
  const [estado, datos] = respuestas[ruta.split("?")[0]] ?? [200, {}]
  return Response.json(datos, { status: estado })
}
console.error = console.warn = () => {}
const CLAVE = "luna:llena:fullmoon"
const TOTP = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ" // el de los ejemplos del RFC 6238
beforeEach(() => {
  llamadas = []
  respuestas = {}
  process.env.RESEND_API_KEY = "prueba"
  process.env.ADMIN_CLAVE = CLAVE
  process.env.ADMIN_TOTP = TOTP
})

const pedir = (cuerpo, ip = "9.9.9.9") => POST(new Request("http://x/api/correo", { method: "POST", headers: { "x-forwarded-for": ip }, body: cuerpo }))
const con = (galleta = crearSesion()) => ({ headers: { cookie: `otra=1; unko_admin=${galleta}`, origin: "http://x" } })
const mandar = (cuerpo, opciones = con()) => admin(new Request("http://x/admin/correo", { method: "POST", ...opciones, body: JSON.stringify({ codigo: codigoDe(TOTP), ...cuerpo }) }))
const UUID = "14778882-df18-441f-af86-2a01f3b0b573"
const mensaje = TIPOS.merch.mensaje
const VERIFICADO = { "/domains": [200, { data: [{ name: "unko.world", status: "verified" }] }] }

test("suscribirse: lo inválido y los bots no llegan a Resend", async () => {
  for (const malo of ["no es json", "{}", '{"correo":"unko"}', '{"correo":["a@b.co"]}']) assert.equal((await pedir(malo)).status, 400)
  assert.equal((await pedir('{"correo":"a@b.co","sitio":"spam"}')).status, 200)
  assert.equal(llamadas.length, 0)
})

test("suscribirse: guarda el correo limpio en la lista y no finge éxito cuando algo falla", async () => {
  assert.equal((await pedir('{"correo":" Luna@Unko.World ","sitio":""}')).status, 200)
  assert.deepEqual(llamadas, [["/contacts/luna%40unko.world", undefined, "GET"], ["/contacts", { email: "luna@unko.world", segments: [{ id: SEGMENTO }] }, "POST"]]) // ya estaba: no se le repite la bienvenida
  respuestas["/contacts"] = [401, {}]
  assert.equal((await pedir('{"correo":"a@b.co"}')).status, 502)
  delete process.env.RESEND_API_KEY
  assert.equal((await pedir('{"correo":"a@b.co"}')).status, 503)
})

test("bienvenida: sale sola, una vez, con el medallón a nombre de quien llegó", async () => {
  respuestas["/contacts/luna.perez92%40unko.world"] = [404, {}]
  assert.equal((await pedir('{"correo":"luna.perez92@unko.world"}')).status, 200)
  const [ruta, correo] = llamadas.at(-1)
  assert.equal(ruta, "/emails")
  assert.equal(correo.to, "luna.perez92@unko.world")
  assert.equal(correo.subject, "Bienvenido a unkoworld, Luna")
  assert.ok(correo.html.includes('src="cid:medallon"') && correo.html.includes("Dice LUNA."))
  assert.equal(correo.attachments[0].content_id, "medallon")
  assert.equal(Buffer.from(correo.attachments[0].content, "base64").subarray(0, 6).toString(), "GIF89a")
  respuestas["/emails"] = [429, { name: "daily_quota_exceeded" }] // se acabaron los del día: la suscripción sí vale
  assert.equal((await pedir('{"correo":"luna.perez92@unko.world"}')).status, 200)
  // si no se guardó, o no se sabe si ya estaba, no se manda nada
  for (const [ver, guardar, estado] of [[404, 500, 502], [500, 200, 200], [429, 200, 200]]) {
    llamadas = []
    respuestas = { "/contacts/a%40b.co": [ver, {}], "/contacts": [guardar, {}] }
    assert.equal((await pedir('{"correo":"a@b.co"}')).status, estado)
    assert.ok(!llamadas.some((l) => l[0] === "/emails"))
  }
})

test("bienvenida: desde una misma conexión solo salen 20, pero todos quedan suscritos", async () => {
  respuestas = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [`/contacts/a${i}%40b.co`, [404, {}]]))
  const r = await Promise.all(Array.from({ length: 25 }, (_, i) => pedir(`{"correo":"a${i}@b.co"}`, "7.7.7.7")))
  assert.ok(r.every((x) => x.status === 200))
  assert.equal(llamadas.filter((l) => l[0] === "/contacts").length, 25)
  assert.equal(llamadas.filter((l) => l[0] === "/emails").length, 20)
}, 60_000)

test("bienvenida: el nombre sale del correo, y si no hay queda vacío", () => {
  for (const [correo, nombre] of [["rafakk860@x.co", "Rafakk"], ["luna.perez92@x.co", "Luna"], ["j.perez@x.co", "Perez"], ["xx_dark_xx@x.co", "Dark"], ["ana+unko@x.co", "Ana"], ["contacto@x.co", ""], ["12345@x.co", ""], ["rafaelcontreras7@x.co", "Rafael"], ["marianagomez@x.co", "Mariana"], ["lunatica@x.co", "Lunatica"], ["sombradelabismoeterno@x.co", "Sombradelabismoete"]]) assert.equal(nombreDe(correo), nombre)
})

test("admin: el código es el mismo que enseñan las apps, y solo vale un ratito", () => {
  for (const [t, c] of [[59, "287082"], [1111111109, "081804"], [1234567890, "005924"], [20000000000, "353130"]]) assert.equal(codigoDe(TOTP, t * 1000), c)
  const t = 1111111109_000
  for (const [corrido, vale] of [[0, true], [30, true], [-30, true], [90, false], [-90, false]]) assert.equal(codigoCorrecto("081 804", t + corrido * 1000), vale)
})

test("admin: se entra solo con las dos llaves, y a los cinco fallos hay que esperar", async () => {
  const probar = (clave, codigo, ip, origin = "http://x") => entrar(new Request("http://x/admin/sesion", { method: "POST", headers: { "x-forwarded-for": ip, ...(origin && { origin }) }, body: JSON.stringify({ clave, codigo }) }))
  const ahorita = codigoDe(TOTP)
  const bien = await probar(CLAVE, ahorita, "1.1.1.1")
  const galleta = bien.headers.get("set-cookie")
  assert.ok(/HttpOnly; SameSite=Strict/.test(galleta))
  assert.ok(sesionValida(galleta.match(/unko_admin=([^;]+)/)[1]))
  for (const [clave, codigo] of [[CLAVE, undefined], [CLAVE, codigoDe(TOTP, 0)], ["luna", ahorita], [null, ahorita], [`${CLAVE} `, ahorita]]) {
    const r = await probar(clave, codigo, "2.2.2.2")
    assert.equal(r.status, 401)
    assert.equal(r.headers.get("set-cookie"), null)
  }
  assert.equal((await probar(CLAVE, ahorita, "2.2.2.2")).status, 429)
  const juntos = await Promise.all(Array.from({ length: 50 }, () => probar("luna", ahorita, "4.4.4.4"))) // de golpe tampoco
  assert.equal(juntos.filter((r) => r.status === 401).length, 5)
  for (const origin of ["https://malo.co", "http://otro.x", "null", null]) assert.equal((await probar(CLAVE, ahorita, "5.5.5.5", origin)).status, 403)
  for (const [n, v] of [["ADMIN_CLAVE", "corta"], ["ADMIN_CLAVE"], ["ADMIN_TOTP", "ABC"], ["ADMIN_TOTP"]]) {
    const antes = process.env[n]
    if (v) process.env[n] = v
    else delete process.env[n]
    assert.equal((await probar(v ?? "undefined", "undefined", "3.3.3.3")).status, 503)
    assert.equal(sesionValida(galleta.match(/unko_admin=([^;]+)/)[1]), false)
    process.env[n] = antes
  }
})

test("admin: otro sitio no puede usar tu sesión", async () => {
  for (const origin of ["https://malo.co", "http://otro.x", "null", undefined]) {
    const o = con()
    if (origin) o.headers.origin = origin
    else delete o.headers.origin
    assert.equal((await mandar({ accion: "todos", mensaje }, o)).status, 403)
    assert.equal((await borrar(new Request(`http://x/admin/lista?id=${UUID}`, { method: "DELETE", ...o }))).status, 403)
  }
  assert.equal(llamadas.length, 0)
})

test("admin: sin sesión válida ninguna ruta hace nada", async () => {
  const buena = crearSesion()
  const [vence, sello] = buena.split(".")
  const vencida = crearSesion(Date.now() - DURA * 1000 - 1)
  for (const g of ["", "x.y", `${+vence + 1}.${sello}`, vence, vencida]) {
    const o = con(g)
    for (const r of [
      mandar({ accion: "todos", mensaje }, o),
      datos(new Request("http://x/admin/datos", o)),
      agregar(new Request("http://x/admin/lista", { method: "POST", ...o, body: '{"correo":"a@b.co"}' })),
      borrar(new Request(`http://x/admin/lista?id=${UUID}`, { method: "DELETE", ...o })),
      verEnvio(new Request(`http://x/admin/envios?id=${UUID}`, o)),
      cancelar(new Request(`http://x/admin/envios?id=${UUID}`, { method: "DELETE", ...o })),
    ]) assert.equal((await r).status, 401)
  }
  process.env.ADMIN_CLAVE = "otra:clave:igual:de:larga" // cambiar la contraseña cierra las sesiones abiertas
  assert.equal((await mandar({ accion: "todos", mensaje }, con(buena))).status, 401)
  delete process.env.ADMIN_CLAVE
  assert.equal((await mandar({ accion: "todos", mensaje }, con(buena))).status, 401)
  assert.equal(llamadas.length, 0)
})

test("admin: solo borra o cancela lo que se le pide, por id", async () => {
  for (const malo of ["", "../domains", "1"]) assert.equal((await borrar(new Request(`http://x/admin/lista?id=${malo}`, { method: "DELETE", ...con() }))).status, 400)
  assert.equal(llamadas.length, 0)
  await borrar(new Request(`http://x/admin/lista?id=${UUID}`, { method: "DELETE", ...con() }))
  await cancelar(new Request(`http://x/admin/envios?id=${UUID}`, { method: "DELETE", ...con() }))
  assert.deepEqual(llamadas.map((l) => [l[2], l[0]]), [["DELETE", `/contacts/${UUID}`], ["DELETE", `/broadcasts/${UUID}`]])
})

test("admin: la lista junta todas las páginas, y si una falla no da una cuenta a medias", async () => {
  const c = (n) => ({ id: `c${n}`, email: `${n}@b.co`, created_at: "", unsubscribed: n === 1 })
  const original = globalThis.fetch
  let falla = false
  globalThis.fetch = async (url) => {
    if (!url.includes("/contacts")) return Response.json({ data: [], has_more: false })
    if (url.includes("after=c1")) return falla ? Response.json({}, { status: 500 }) : Response.json({ data: [c(2)], has_more: false })
    return Response.json({ data: [c(1)], has_more: true })
  }
  const pedirDatos = async () => (await datos(new Request("http://x/admin/datos", con()))).json()
  assert.deepEqual((await pedirDatos()).contactos.map((x) => [x.correo, x.baja]), [["1@b.co", true], ["2@b.co", false]])
  falla = true
  assert.equal((await pedirDatos()).contactos, null)
  globalThis.fetch = original
})

test("admin: ver y mandar prueba nunca tocan la lista", async () => {
  respuestas = { ...VERIFICADO }
  const { html } = await (await mandar({ accion: "ver", mensaje: { ...mensaje, texto: "<script>x</script>" } })).json()
  assert.ok(html.includes("&lt;script&gt;") && !html.includes("<script"))
  assert.equal(llamadas.length, 0)
  assert.equal((await mandar({ accion: "prueba", mensaje, para: "a@b.co" })).status, 200)
  assert.deepEqual(llamadas.map((l) => l[0]), ["/domains?limit=100", "/emails"])
  assert.equal(llamadas[1][1].to, "a@b.co")
})

test("admin: a todos solo con dominio verificado, una vez y con link de baja", async () => {
  assert.equal((await mandar({ accion: "todos", mensaje })).status, 409)
  assert.ok(!llamadas.some((l) => l[0] === "/broadcasts"))
  llamadas = []
  respuestas = { ...VERIFICADO }
  assert.equal((await mandar({ accion: "todos", mensaje })).status, 200)
  const envios = llamadas.filter((l) => l[0] === "/broadcasts")
  assert.equal(envios.length, 1)
  assert.equal(envios[0][1].segment_id, SEGMENTO)
  assert.equal(envios[0][1].from, "UNKO <hola@unko.world>")
  assert.ok(envios[0][1].html.includes('href="{{{RESEND_UNSUBSCRIBE_URL}}}"'))
  assert.deepEqual(leerMensaje(envios[0][1].html), mensaje) // se puede volver a usar
  assert.equal(envios[0][1].scheduled_at, undefined)
  const cuando = new Date(Date.now() + 3600_000).toISOString()
  assert.equal((await mandar({ accion: "todos", mensaje, cuando })).status, 200)
  assert.equal(llamadas.at(-1)[1].scheduled_at, cuando)
  const antes = llamadas.filter((l) => l[0] === "/broadcasts").length
  assert.equal((await mandar({ accion: "todos", mensaje, cuando: new Date(0).toISOString() })).status, 400)
  assert.equal(llamadas.filter((l) => l[0] === "/broadcasts").length, antes)
  for (const link of ["javascript:alert(1)", "http://x.co", "unko.world"]) assert.equal((await mandar({ accion: "todos", mensaje: { ...mensaje, link } })).status, 400)
})

test("admin: a todos pide el código otra vez, y no se puede adivinar", async () => {
  respuestas = { ...VERIFICADO }
  for (const codigo of ["", "123", codigoDe(TOTP, 0), "abc", "0"]) assert.equal((await mandar({ accion: "todos", mensaje, codigo })).status, 403)
  assert.equal((await mandar({ accion: "todos", mensaje })).status, 403) // ya con el bueno: toca esperar
  assert.ok(!llamadas.some((l) => l[0] === "/broadcasts"))
})
