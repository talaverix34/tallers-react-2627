import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Routes, Route } from 'react-router'
import PaginaDetallTasca from './PaginaDetallTasca.jsx'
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
  { id: '2', text: 'Estudiar React', feta: false },
]

function renderDetall(ruta = '/tasques/2', items = TASQUES_EXEMPLE) {
  const store = crearStoreTest({ items })
  return renderAmbProviders(
    <Routes>
      <Route path="/tasques/:id" element={<PaginaDetallTasca />} />
    </Routes>,
    { store, initialEntries: [ruta] },
  )
}

describe('PaginaDetallTasca', () => {
  it('mostra el detall de la tasca corresponent a la ruta /tasques/2', () => {
    renderDetall('/tasques/2')

    expect(screen.getByText('Estudiar React')).toBeInTheDocument()
    expect(screen.getByText('Pendent')).toBeInTheDocument()
    expect(screen.getByText('ID: 2')).toBeInTheDocument()
  })

  it('mostra un avís si la tasca no existeix', () => {
    renderDetall('/tasques/999')

    expect(screen.getByText('Tasca no trobada')).toBeInTheDocument()
    expect(screen.getByText('999')).toBeInTheDocument()
  })

  it('permet editar el text de la tasca', async () => {
    const user = userEvent.setup()
    api.actualitzaTasca.mockResolvedValue({
      id: '2',
      text: 'Dominar React Testing Library',
      feta: false,
    })

    renderDetall('/tasques/2')

    const input = screen.getByLabelText('Edita el text de la tasca')
    await user.clear(input)
    await user.type(input, 'Dominar React Testing Library')
    await user.click(screen.getByRole('button', { name: 'Desa els canvis' }))

    expect(await screen.findByText('Canvis desats')).toBeInTheDocument()
    expect(
      screen.getByText('Dominar React Testing Library'),
    ).toBeInTheDocument()
    expect(api.actualitzaTasca).toHaveBeenCalledWith('2', {
      text: 'Dominar React Testing Library',
    })
  })

  it('permet marcar la tasca com a feta des del detall', async () => {
    const user = userEvent.setup()
    api.actualitzaTasca.mockResolvedValue({
      id: '2',
      text: 'Estudiar React',
      feta: true,
    })

    renderDetall('/tasques/2')

    await user.click(screen.getByRole('button', { name: 'Marca com a feta' }))

    expect(await screen.findByText('Feta')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Marca com a pendent' }),
    ).toBeInTheDocument()
    expect(api.actualitzaTasca).toHaveBeenCalledWith('2', { feta: true })
  })
})