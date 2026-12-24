// node --experimental-strip-types --test lib/nocorras.test.mjs
import assert from "node:assert/strict"
import test from "node:test"
import { brazo } from "../components/unko98/nocorras/gestos.ts"
import { CARRIL, CERCA, crearCorrida, enTunel, gesto, leerReto, pasar } from "./nocorras.ts"

const quitar = (c, que) => c.eventos.splice(0).filter((e) => e.que === que).length
/** Un pasillo vacío con una sola fila a unos metros. */
function con(fila, d = 6) {
  const c = crearCorrida(1)
  Object.assign(c, { monedas: [], peluche: null, hasta: 1e6, estorbos: [] })
  const TIPOS = { p: "platano", r: "reloj", m: "medallon", f: "frasco", t: "tele", c: "cinta" }
  ;[...fila].forEach((k, i) => TIPOS[k] && c.estorbos.push({ id: i, tipo: TIPOS[k], d, carril: i - 1, cruzado: false, roto: false }))
  return c
}
const correr = (c, s) => { for (let t = 0; t < s; t += 1 / 60) pasar(c, 1 / 60) }
/** Avanza hasta que falten s segundos para la primera fila. */
const hastaQueFalten = (c, s) => { while ((c.estorbos[0].d - c.dist) / c.v > s) pasar(c, 1 / 240) }

test("el pasillo siempre tiene salida: quien no se equivoca no se golpea nunca", () => {
  for (let semilla = 1; semilla <= 60; semilla++) {
    const c = crearCorrida(semilla)
    let vista = -1, plan = null
    while (c.dist < 4000) {
      const sig = c.estorbos.find((e) => e.d > c.dist)
      if (sig.d !== vista) {
        vista = sig.d
        const en = (k) => c.estorbos.find((e) => e.d === sig.d && e.carril === k)?.tipo
        const a = [-1, 0, 1].filter((k) => en(k) !== "frasco").sort((x, y) => Math.abs(x - c.carril) - Math.abs(y - c.carril))[0]
        while (c.carril !== a) gesto(c, a > c.carril ? "der" : "izq")
        plan = en(a)
      }
      if (plan && (sig.d - c.dist) / c.v < 0.2) { gesto(c, plan === "medallon" ? "baja" : "salta"); plan = null }
      pasar(c, 1 / 120)
      assert.equal(quitar(c, "tropiezo") + quitar(c, "salvada"), 0, `semilla ${semilla}, metro ${c.dist.toFixed(0)}`)
    }
  }
})

const aparato = (e) => e.tipo === "tele" || e.tipo === "cinta"
test("las teles y las cintas siempre se pueden rodear, y los sustos dejan tiempo de ver lo que sigue", () => {
  for (let semilla = 1; semilla <= 60; semilla++) {
    const c = crearCorrida(semilla)
    const sustos = [0, 0, 0]
    let vista = -1, plan = null, asustada = null
    while (c.dist < 4000) {
      const adelante = c.estorbos.filter((e) => e.d > c.dist)
      const sig = adelante.find((e) => !aparato(e))
      if (sig.d !== vista) {
        if (asustada && !c.dispersa && !c.invul) assert.ok(c.hora - asustada > 1.1, `semilla ${semilla}, metro ${c.dist.toFixed(0)}: el susto tapa la fila que sigue`)
        asustada = null
        // en cuanto pasa una fila escoge por dónde va a pasar la que sigue
        vista = sig.d
        const en = (k) => c.estorbos.find((e) => e.d === sig.d && e.carril === k)?.tipo
        const medio = adelante[0] !== sig && adelante[0].carril
        const a = [-1, 0, 1].filter((k) => en(k) !== "frasco" && k !== medio).sort((x, y) => Math.abs(x - c.carril) - Math.abs(y - c.carril))[0]
        assert.notEqual(a, undefined, `semilla ${semilla}, metro ${c.dist.toFixed(0)}: no hay por dónde`)
        while (c.carril !== a) gesto(c, a > c.carril ? "der" : "izq")
        plan = en(a)
      }
      if (plan && (sig.d - c.dist) / c.v < 0.2) { gesto(c, plan === "medallon" ? "baja" : "salta"); plan = null }
      pasar(c, 1 / 120)
      for (const e of c.eventos.splice(0)) {
        assert.ok(!["tropiezo", "salvada", "aparato"].includes(e.que), `semilla ${semilla}, metro ${c.dist.toFixed(0)}: ${e.que}`)
        if (e.que !== "susto") continue
        sustos[Math.floor(c.dist / 1800)]++
        assert.ok(enTunel(c.dist))
        assert.ok(!aparato(c.estorbos.find((x) => x.d > c.dist)))
        asustada = c.hora
      }
    }
    assert.ok(Math.max(...sustos) <= 5, `demasiados: ${sustos}`)
  }
})

test("tocar una tele o una cinta ensucia la imagen un rato, y nada más", () => {
  for (const fila of ["ttt", "ccc"]) {
    const c = con(fila)
    Object.assign(c, { conejo: true, cerca: 5 }) // ni con mamá atrás se acaba, ni gasta el conejo
    correr(c, 1)
    assert.ok(c.falla > 2 && c.conejo && !c.fin && !c.tropiezo)
    correr(c, 4)
    assert.equal(c.falla, 0)
    assert.equal(quitar(c, "limpia"), 1)
  }
  const c = con("ttt")
  hastaQueFalten(c, 0.2)
  gesto(c, "salta")
  correr(c, 0.6)
  assert.ok(!c.falla) // también se brincan
})

test("cada estorbo se pasa a su manera", () => {
  for (const [fila, g, bien] of [["ppp", "salta", true], ["rrr", "salta", true], ["mmm", "baja", true], ["fff", "salta", false], ["mmm", "salta", false], ["ppp", "baja", false], [".f.", "izq", true], ["ff.", "izq", false]]) {
    const c = con(fila)
    hastaQueFalten(c, 0.2)
    gesto(c, g)
    correr(c, 0.6)
    assert.equal(c.cerca === 0, bien, `${fila} con ${g}`)
  }
})

test("un golpe te delata, el segundo acaba, y si aguantas mamá se va", () => {
  const c = con("fff")
  correr(c, 1)
  assert.ok(c.cerca > 0 && !c.fin)
  correr(c, CERCA + 0.5)
  assert.equal(c.cerca, 0)
  const golpear = () => c.estorbos.push({ id: 9, tipo: "frasco", d: c.dist + 1, carril: 0, cruzado: false, roto: false })
  golpear(); correr(c, 1.5)
  assert.ok(!c.fin)
  golpear(); correr(c, 1)
  assert.ok(c.fin)
})

test("el conejo aguanta un golpe y dispersa lo atraviesa todo", () => {
  const a = con("fff")
  a.conejo = true
  correr(a, 1)
  assert.ok(!a.conejo && a.cerca === 0 && !a.fin)
  const b = con("fff")
  b.carga = b.meta - 1
  b.monedas = [{ d: 1, x: 0, y: 0.6, n: 1 }]
  correr(b, 1)
  assert.ok(b.dispersa > 0 && b.cerca === 0)
  assert.equal(b.eventos.filter((e) => e.que === "atraviesa").length, 1) // solo el de su carril
})

test("saltar tarde por encima es por un pelo; con tiempo, no", () => {
  for (const [falta, pelos] of [[0.14, 1], [0.32, 0]]) {
    const c = con("ppp")
    hastaQueFalten(c, falta)
    gesto(c, "salta")
    correr(c, 0.6)
    assert.equal(c.cerca, 0)
    assert.equal(quitar(c, "pelo"), pelos)
  }
})

test("lo que se pide en el aire sale al caer", () => {
  const c = con("...")
  gesto(c, "salta"); correr(c, 0.5); gesto(c, "salta"); correr(c, 0.25)
  assert.ok(c.y > 0) // volvió a saltar
  gesto(c, "baja"); correr(c, 0.15)
  assert.ok(c.y === 0 && c.baja > 0)
  gesto(c, "izq"); gesto(c, "izq"); gesto(c, "izq"); correr(c, 0.4)
  assert.equal(c.x, -CARRIL) // no se sale del pasillo
})

test("la lección detiene la cinta hasta que haces lo que pide", () => {
  const c = crearCorrida(3, true)
  for (const [pide, mal, bien] of [["esquiva", "salta", "der"], ["salta", "baja", "salta"], ["agacha", "izq", "baja"]]) {
    correr(c, 4)
    assert.equal(c.espera, pide)
    const d = c.dist
    gesto(c, mal); correr(c, 1)
    assert.equal(c.dist, d)
    gesto(c, bien)
  }
  correr(c, 0.5)
  assert.ok(!c.espera && c.cerca === 0)
})

test("avanza parejo en cualquier pantalla", () => {
  for (const hz of [30, 60, 75, 90, 144]) {
    const c = con("...")
    correr(c, 1)
    for (let i = 0; i < hz; i++) {
      const d = c.dist
      pasar(c, 1 / hz)
      assert.ok(Math.abs((c.dist - d) * hz / c.v - 1) < 0.02, `${hz} Hz`)
    }
  }
})

test("la cruceta: cada brazo es el suyo, y el temblor del pulgar no manda de más", () => {
  assert.deepEqual([[-60, 8], [60, -8], [5, -50], [-5, 90]].map(([x, y]) => brazo(x, y)), ["izq", "der", "salta", "baja"])
  // apoyado en la diagonal, tiembla y se queda en el brazo que ya pisaba
  for (const antes of ["izq", "salta"]) for (const [x, y] of [[-40, -42], [-42, -40], [-41, -41]]) assert.equal(brazo(x, y, antes), antes)
  // rueda de un lado al otro por el centro sin agacharse ni saltar a medio camino
  let g = brazo(-60, 6)
  const manda = [g]
  for (let x = -60; x <= 60; x += 2) { const n = brazo(x, 6, g); if (n !== g) manda.push((g = n)) }
  assert.deepEqual(manda, ["izq", "der"])
})

test("el reto solo acepta metros de verdad", () => {
  assert.equal(leerReto("?reto=432"), 432)
  for (const mal of ["", "?reto=", "?reto=-5", "?reto=1e9", "?reto=4.5", "?reto=<b>"]) assert.equal(leerReto(mal), 0, mal)
})
