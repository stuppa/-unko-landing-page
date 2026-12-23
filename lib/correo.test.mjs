// node --experimental-strip-types --test lib/correo.test.mjs
import assert from "node:assert/strict"
import test from "node:test"
import { POST } from "../app/api/correo/route.ts"

const pedir = (cuerpo) => POST(new Request("http://x/api/correo", { method: "POST", body: cuerpo }))
const llamadas = []
let estado = 201
globalThis.fetch = async (url, o) => (llamadas.push([url, o]), Response.json({}, { status: estado }))
console.error = () => {}

test("lo inválido y los bots no llegan a Resend", async () => {
  process.env.RESEND_API_KEY = "prueba"
  for (const malo of ["no es json", "{}", '{"correo":"unko"}', '{"correo":["a@b.co"]}'])
    assert.equal((await pedir(malo)).status, 400)
  assert.equal((await pedir('{"correo":"a@b.co","sitio":"spam"}')).status, 200)
  assert.equal(llamadas.length, 0)
})

test("guarda el correo limpio y no finge éxito cuando algo falla", async () => {
  assert.equal((await pedir('{"correo":" Luna@Unko.World ","sitio":""}')).status, 200)
  assert.equal(llamadas[0][0], "https://api.resend.com/contacts")
  assert.deepEqual(JSON.parse(llamadas[0][1].body), { email: "luna@unko.world" })
  estado = 401
  assert.equal((await pedir('{"correo":"a@b.co"}')).status, 502)
  delete process.env.RESEND_API_KEY
  assert.equal((await pedir('{"correo":"a@b.co"}')).status, 503)
})
