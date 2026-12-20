// Lógica pura del minijuego. Las celdas van en un arreglo plano de LADO × LADO.
export const LADO = 9
export const CORRUPTOS = 10

export function vecinos(i: number): number[] {
  const x = i % LADO
  const y = Math.floor(i / LADO)
  const lista: number[] = []
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx
      const ny = y + dy
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < LADO && ny < LADO) lista.push(ny * LADO + nx)
    }
  return lista
}

/** Reparte los recuerdos corruptos. La celda del primer clic nunca es uno. */
export function sembrar(primera: number): Set<number> {
  const minas = new Set<number>()
  while (minas.size < CORRUPTOS) {
    const i = Math.floor(Math.random() * LADO * LADO)
    if (i !== primera) minas.add(i)
  }
  return minas
}

export const cuenta = (minas: Set<number>, i: number) => vecinos(i).filter((v) => minas.has(v)).length

/** Abre una celda y, si está vacía, toda la zona vacía que la rodea. Respeta banderas. */
export function abrirCelda(minas: Set<number>, abiertas: Set<number>, banderas: Set<number>, i: number): Set<number> {
  const nuevas = new Set(abiertas)
  const pila = [i]
  while (pila.length) {
    const c = pila.pop()!
    if (nuevas.has(c) || banderas.has(c)) continue
    nuevas.add(c)
    if (!minas.has(c) && cuenta(minas, c) === 0) pila.push(...vecinos(c))
  }
  return nuevas
}

export const gano = (abiertas: Set<number>) => abiertas.size === LADO * LADO - CORRUPTOS
