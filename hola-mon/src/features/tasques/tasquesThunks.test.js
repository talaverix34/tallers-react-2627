import { describe, expect, it, vi } from 'vitest'
import { configureStore } from '@reduxjs/toolkit'
import reducer, {
  carregarTasques,
  creaTasca,
  actualitzaTasca,
  eliminaTasca,
} from './tasquesSlice.js'
import * as api from '../../api/tasques.js'

vi.mock('../../api/tasques.js', () => ({
  obteTasques: vi.fn(),
  creaTasca: vi.fn(),
  actualitzaTasca: vi.fn(),
  eliminaTascaApi: vi.fn(),
}))

function crearStore(items = []) {
  return configureStore({
    reducer: {
      tasques: reducer,
    },
    preloadedState: {
      tasques: {
        items,
        carregant: false,
        error: null,
        enviant: false,
        errorAccio: null,
      },
    },
  })
}

describe('tasques thunks', () => {
  it('carregarTasques desa les tasques retornades per l’API', async () => {
    const tasquesMock = [
      { id: '1', text: 'Comprar pa', feta: false },
      { id: '2', text: 'Llegir documentació', feta: true },
    ]
    api.obteTasques.mockResolvedValue(tasquesMock)

    const store = crearStore()
    await store.dispatch(carregarTasques()).unwrap()

    expect(api.obteTasques).toHaveBeenCalledTimes(1)
    expect(store.getState().tasques.items).toEqual(tasquesMock)
    expect(store.getState().tasques.carregant).toBe(false)
  })

  it('creaTasca afegeix la tasca retornada al store', async () => {
    const novaTasca = { id: '3', text: 'Comprar pa', feta: false }
    api.creaTasca.mockResolvedValue(novaTasca)

    const store = crearStore()
    await store.dispatch(creaTasca('Comprar pa')).unwrap()

    expect(api.creaTasca).toHaveBeenCalledWith('Comprar pa')
    expect(store.getState().tasques.items).toEqual([novaTasca])
    expect(store.getState().tasques.enviant).toBe(false)
  })

  it('actualitzaTasca substitueix la tasca modificada al store', async () => {
    const inicial = { id: '1', text: 'Comprar pa', feta: false }
    const actualitzada = { id: '1', text: 'Comprar pa', feta: true }
    api.actualitzaTasca.mockResolvedValue(actualitzada)

    const store = crearStore([inicial])
    await store
      .dispatch(actualitzaTasca({ id: '1', canvis: { feta: true } }))
      .unwrap()

    expect(api.actualitzaTasca).toHaveBeenCalledWith('1', { feta: true })
    expect(store.getState().tasques.items).toEqual([actualitzada])
  })

  it('eliminaTasca treu la tasca del store', async () => {
    const inicial = { id: '1', text: 'Comprar pa', feta: false }
    api.eliminaTascaApi.mockResolvedValue()

    const store = crearStore([inicial])
    await store.dispatch(eliminaTasca('1')).unwrap()

    expect(api.eliminaTascaApi).toHaveBeenCalledWith('1')
    expect(store.getState().tasques.items).toEqual([])
  })

  it('gestiona un TypeError en carregarTasques i deixa carregant a false', async () => {
    api.obteTasques.mockRejectedValue(new TypeError('Failed to fetch'))

    const store = crearStore()
    await store.dispatch(carregarTasques())

    const estat = store.getState().tasques
    expect(estat.carregant).toBe(false)
    expect(estat.error).toBe(
      "No s'ha pogut connectar amb l'API. Comprova que `npm run api` estigui en marxa.",
    )
  })

  it('gestiona un Error en creaTasca i deixa enviant a false', async () => {
    api.creaTasca.mockRejectedValue(new Error('Error del servidor'))

    const store = crearStore()
    await store.dispatch(creaTasca('Tasca fallida'))

    const estat = store.getState().tasques
    expect(estat.enviant).toBe(false)
    expect(estat.errorAccio).toBe('Error del servidor')
  })

  // Repte opcional
  it('manté enviant a true mentre creaTasca està pendent', async () => {
    const { promise, resolve } = Promise.withResolvers()
    api.creaTasca.mockReturnValue(promise)

    const store = crearStore()
    const accioEnCurs = store.dispatch(creaTasca('Tasca lenta'))

    // Mentre no es resolgui, enviant ha de ser true
    expect(store.getState().tasques.enviant).toBe(true)

    // Resolem la promesa i esperem que acabi
    resolve({ id: '99', text: 'Tasca lenta', feta: false })
    await accioEnCurs

    expect(store.getState().tasques.enviant).toBe(false)
    expect(store.getState().tasques.items).toHaveLength(1)
  })
})