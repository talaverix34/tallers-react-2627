import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PaginaTasques from './PaginaTasques.jsx'
import { crearStoreTest, renderAmbProviders } from '../test/renderAmbProviders.jsx'
import * as api from '../api/tasques.js'

vi.mock('../api/tasques.js', () => ({
  obteTasques: vi.fn(),
  creaTasca: vi.fn(),
  actualitzaTasca: vi.fn(),
  eliminaTascaApi: vi.fn(),
}))

const TASQUES_EXEMPLE = [
  { id: '1', text: 'Comprar pa', feta: false },
  { id: '2', text: 'Estudiar React', feta: true },
]

describe('PaginaTasques - renderització', () => {
  it('mostra les tasques inicials a la pantalla', () => {
    const store = crearStoreTest({ items: TASQUES_EXEMPLE })
    renderAmbProviders(<PaginaTasques />, { store })

    expect(screen.getByText('Comprar pa')).toBeInTheDocument()
    expect(screen.getByText('Estudiar React')).toBeInTheDocument()
  })

  it('mostra els comptadors correctes', () => {
    const store = crearStoreTest({ items: TASQUES_EXEMPLE })
    renderAmbProviders(<PaginaTasques />, { store })

    expect(screen.getByText('Total: 2')).toBeInTheDocument()
    expect(screen.getByText('Pendents: 1')).toBeInTheDocument()
    expect(screen.getByText('Fetes: 1')).toBeInTheDocument()
  })

  it('mostra el missatge de càrrega quan carregant és true', () => {
    const store = crearStoreTest({ carregant: true })
    renderAmbProviders(<PaginaTasques />, { store })

    expect(screen.getByText('Carregant tasques...')).toBeInTheDocument()
    expect(screen.queryByText('Total: 0')).not.toBeInTheDocument()
  })
})

describe('PaginaTasques - interaccions', () => {
  it('el filtre Fetes amaga les tasques pendents', async () => {
    const user = userEvent.setup()
    const store = crearStoreTest({ items: TASQUES_EXEMPLE })
    renderAmbProviders(<PaginaTasques />, { store })

    await user.click(screen.getByRole('button', { name: 'Fetes' }))

    expect(screen.getByText('Estudiar React')).toBeInTheDocument()
    expect(screen.queryByText('Comprar pa')).not.toBeInTheDocument()
  })

  it('el formulari crea una tasca nova', async () => {
    const user = userEvent.setup()
    api.creaTasca.mockResolvedValue({
      id: '3',
      text: 'Preparar el sopar',
      feta: false,
    })

    const store = crearStoreTest({ items: [] })
    renderAmbProviders(<PaginaTasques />, { store })

    await user.type(screen.getByLabelText('Nova tasca'), 'Preparar el sopar')
    await user.click(screen.getByRole('button', { name: 'Afegeix' }))

    expect(await screen.findByText('Preparar el sopar')).toBeInTheDocument()
    expect(api.creaTasca).toHaveBeenCalledWith('Preparar el sopar')
    expect(screen.getByLabelText('Nova tasca')).toHaveValue('')
  })

  it('el botó d’eliminar treu la tasca de la pantalla', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    api.eliminaTascaApi.mockResolvedValue()

    const store = crearStoreTest({
      items: [{ id: '1', text: 'Comprar pa', feta: false }],
    })
    renderAmbProviders(<PaginaTasques />, { store })

    await user.click(
      screen.getByRole('button', { name: /elimina la tasca comprar pa/i }),
    )

    expect(
      await screen.findByText('No hi ha tasques per mostrar amb aquest filtre.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Comprar pa')).not.toBeInTheDocument()
    expect(api.eliminaTascaApi).toHaveBeenCalledWith('1')
  })

  it('la casella marca la tasca com a feta', async () => {
    const user = userEvent.setup()
    api.actualitzaTasca.mockResolvedValue({
      id: '1',
      text: 'Comprar pa',
      feta: true,
    })

    const store = crearStoreTest({
      items: [{ id: '1', text: 'Comprar pa', feta: false }],
    })
    renderAmbProviders(<PaginaTasques />, { store })

    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).not.toBeChecked()

    await user.click(checkbox)

    expect(await screen.findByText('Fetes: 1')).toBeInTheDocument()
    expect(checkbox).toBeChecked()
    expect(api.actualitzaTasca).toHaveBeenCalledWith('1', { feta: true })
  })

  it('mostra un error a la pantalla si falla la creació de la tasca', async () => {
    const user = userEvent.setup()
    api.creaTasca.mockRejectedValue(new Error('No s’ha pogut desar a la BD'))

    const store = crearStoreTest({ items: [] })
    renderAmbProviders(<PaginaTasques />, { store })

    await user.type(screen.getByLabelText('Nova tasca'), 'Tasca amb error')
    await user.click(screen.getByRole('button', { name: 'Afegeix' }))

    expect(
      await screen.findByText('No s’ha pogut desar a la BD'),
    ).toBeInTheDocument()
  })
})