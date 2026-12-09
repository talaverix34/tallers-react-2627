import { describe, expect, it } from 'vitest'
import reducer, {
  carregarTasques,
  creaTasca,
  actualitzaTasca,
  eliminaTasca,
} from './tasquesSlice.js'

const ESTAT_INICIAL = {
  items: [],
  carregant: false,
  error: null,
  enviant: false,
  errorAccio: null,
}

const TASCA_1 = { id: '1', text: 'Comprar pa', feta: false }
const TASCA_2 = { id: '2', text: 'Estudiar Vitest', feta: true }

describe('tasquesSlice reducer', () => {
  // 1. Estat inicial
  it('retorna l’estat inicial correcte', () => {
    expect(reducer(undefined, { type: '@@INIT' })).toEqual(ESTAT_INICIAL)
  })

  // 2. carregarTasques.pending
  it('activa carregant i neteja error amb carregarTasques.pending', () => {
    const estatPrevi = { ...ESTAT_INICIAL, error: 'Error antic' }
    const estat = reducer(estatPrevi, { type: carregarTasques.pending.type })

    expect(estat.carregant).toBe(true)
    expect(estat.error).toBeNull()
  })

  // 3. carregarTasques.fulfilled
  it('desa les tasques i desactiva carregant amb carregarTasques.fulfilled', () => {
    const estatPrevi = { ...ESTAT_INICIAL, carregant: true }
    const estat = reducer(estatPrevi, {
      type: carregarTasques.fulfilled.type,
      payload: [TASCA_1, TASCA_2],
    })

    expect(estat.carregant).toBe(false)
    expect(estat.items).toEqual([TASCA_1, TASCA_2])
  })

  // 4. carregarTasques.rejected
  it('desa l’error i desactiva carregant amb carregarTasques.rejected', () => {
    const estatPrevi = { ...ESTAT_INICIAL, carregant: true }
    const estat = reducer(estatPrevi, {
      type: carregarTasques.rejected.type,
      payload: 'Error de connexió',
      meta: { aborted: false },
    })

    expect(estat.carregant).toBe(false)
    expect(estat.error).toBe('Error de connexió')
  })

  // 5. creaTasca.fulfilled
  it('afegeix la nova tasca i desactiva enviant amb creaTasca.fulfilled', () => {
    const estatPrevi = { ...ESTAT_INICIAL, items: [TASCA_1], enviant: true }
    const estat = reducer(estatPrevi, {
      type: creaTasca.fulfilled.type,
      payload: TASCA_2,
    })

    expect(estat.enviant).toBe(false)
    expect(estat.items).toEqual([TASCA_1, TASCA_2])
  })

  // 6. actualitzaTasca.fulfilled
  it('substitueix la tasca actualitzada amb actualitzaTasca.fulfilled', () => {
    const estatPrevi = { ...ESTAT_INICIAL, items: [TASCA_1, TASCA_2], enviant: true }
    const tascaModificada = { ...TASCA_1, feta: true }

    const estat = reducer(estatPrevi, {
      type: actualitzaTasca.fulfilled.type,
      payload: tascaModificada,
    })

    expect(estat.enviant).toBe(false)
    expect(estat.items[0]).toEqual(tascaModificada)
    expect(estat.items[1]).toEqual(TASCA_2)
  })

  // 7. eliminaTasca.fulfilled
  it('elimina la tasca per id amb eliminaTasca.fulfilled', () => {
    const estatPrevi = { ...ESTAT_INICIAL, items: [TASCA_1, TASCA_2], enviant: true }
    const estat = reducer(estatPrevi, {
      type: eliminaTasca.fulfilled.type,
      payload: '1',
    })

    expect(estat.enviant).toBe(false)
    expect(estat.items).toEqual([TASCA_2])
  })

  // 8. creaTasca.pending
  it('activa enviant i neteja errorAccio amb creaTasca.pending', () => {
    const estatPrevi = { ...ESTAT_INICIAL, errorAccio: 'Error previ' }
    const estat = reducer(estatPrevi, { type: creaTasca.pending.type })

    expect(estat.enviant).toBe(true)
    expect(estat.errorAccio).toBeNull()
  })

  // 9. creaTasca.rejected
  it('desa errorAccio i desactiva enviant amb creaTasca.rejected', () => {
    const estatPrevi = { ...ESTAT_INICIAL, enviant: true }
    const estat = reducer(estatPrevi, {
      type: creaTasca.rejected.type,
      payload: 'No s’ha pogut crear',
    })

    expect(estat.enviant).toBe(false)
    expect(estat.errorAccio).toBe('No s’ha pogut crear')
  })

  // Repte opcional: no mutació
  it('no muta l’estat original en afegir una tasca', () => {
    const estatOriginal = { ...ESTAT_INICIAL, items: [TASCA_1] }
    const copiaAbans = structuredClone(estatOriginal)

    reducer(estatOriginal, {
      type: creaTasca.fulfilled.type,
      payload: TASCA_2,
    })

    expect(estatOriginal).toEqual(copiaAbans)
  })
})