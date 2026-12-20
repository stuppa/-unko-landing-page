// node --experimental-strip-types --test lib/buscarecuerdos.test.mjs
import assert from "node:assert/strict"
import test from "node:test"
import { CORRUPTOS, LADO, abrirCelda, cuenta, gano, sembrar, vecinos } from "./buscarecuerdos.ts"

test("vecinos respeta las orillas", () => {
  assert.equal(vecinos(0).length, 3)
  assert.equal(vecinos(4).length, 5)
  assert.equal(vecinos(40).length, 8)
})

test("el primer clic nunca pierde", () => {
  for (let i = 0; i < LADO * LADO; i++) {
    const minas = sembrar(i)
    assert.equal(minas.size, CORRUPTOS)
    assert.ok(!minas.has(i))
  }
})

test("abrir una zona vacía se expande, no toca corruptos y respeta banderas", () => {
  const minas = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) // fila 0 completa + (0,1)
  const abiertas = abrirCelda(minas, new Set(), new Set([80]), 60)
  assert.ok([...abiertas].every((c) => !minas.has(c)))
  assert.ok(!abiertas.has(80))
  assert.equal(abiertas.size, 70)
  assert.ok(!gano(abiertas))
  assert.ok(gano(abrirCelda(minas, abiertas, new Set(), 80)))
  assert.equal(cuenta(minas, 10), 4)
})
