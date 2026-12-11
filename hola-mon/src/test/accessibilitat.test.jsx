import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Routes, Route } from 'react-router'
import Layout from '../components/Layout.jsx'
import PaginaTasques from '../pages/PaginaTasques.jsx'
import PaginaDetallTasca from '../pages/PaginaDetallTasca.jsx'
import { crearStoreTest, renderAmbProviders } from './renderAmbProviders.jsx'

vi.mock('../api/tasques.js', () => ({
  obteTasques: vi.fn(),
  creaTasca: vi.fn(),
  actualitzaTasca: vi.fn(),
  eliminaTascaApi: vi.fn(),
}))

function renderLayoutAmbRutes(initialEntries = ['/']) {
  return renderAmbProviders(
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<p>Contingut inici</p>} />
        <Route path="/tasques" element={<p>Contingut tasques</p>} />
        <Route path="/tasques/:id" element={<p>Contingut detall</p>} />
        <Route path="/descobreix" element={<p>Contingut descobreix</p>} />
        <Route path="*" element={<p>No trobada</p>} />
      </Route>
    </Routes>,
    { initialEntries },
  )
}

describe('Accessibilitat — Estructura, focus i títol (Layout)', () => {
  it('el skip link apunta a #contingut-principal i mou el focus al main en activar-lo', async () => {
    const user = userEvent.setup()
    renderLayoutAmbRutes(['/'])

    const skipLink = screen.getByRole('link', {
      name: /salta al contingut principal/i,
    })
    expect(skipLink).toHaveAttribute('href', '#contingut-principal')

    await user.tab()
    expect(skipLink).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('actualitza document.title segons la ruta activa', () => {
    const { unmount } = renderLayoutAmbRutes(['/'])
    expect(document.title).toBe('Inici · Hola món')
    unmount()

    const tasquesView = renderLayoutAmbRutes(['/tasques'])
    expect(document.title).toBe('Tasques · Hola món')
    tasquesView.unmount()

    const detallView = renderLayoutAmbRutes(['/tasques/1'])
    expect(document.title).toBe('Detall de la tasca · Hola món')
    detallView.unmount()

    const desconegudaView = renderLayoutAmbRutes(['/ruta-inventada'])
    expect(document.title).toBe('Pàgina no trobada · Hola món')
    desconegudaView.unmount()
  })

  it('marca l’enllaç de la ruta activa amb aria-current="page"', () => {
    renderLayoutAmbRutes(['/tasques'])

    expect(screen.getByRole('link', { name: 'Tasques' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Inici' })).not.toHaveAttribute(
      'aria-current',
    )
  })
})

describe('Accessibilitat — Filtres, noms accessibles, errors i anuncis', () => {
  it('els botons de filtre tenen aria-pressed i s’activen amb la barra d’espai', async () => {
    const user = userEvent.setup()
    const store = crearStoreTest({
      items: [{ id: '1', text: 'Practicar useContext', feta: false }],
    })
    renderAmbProviders(<PaginaTasques />, { store })

    const botoTotes = screen.getByRole('button', { name: 'Totes' })
    const botoPendents = screen.getByRole('button', { name: 'Pendents' })

    expect(botoTotes).toHaveAttribute('aria-pressed', 'true')
    expect(botoPendents).toHaveAttribute('aria-pressed', 'false')

    botoPendents.focus()
    expect(botoPendents).toHaveFocus()
    await user.keyboard(' ')

    expect(botoPendents).toHaveAttribute('aria-pressed', 'true')
    expect(botoTotes).toHaveAttribute('aria-pressed', 'false')
  })

  it('la casella, l’enllaç de detall i el botó d’eliminar tenen noms accessibles descriptius', () => {
    const store = crearStoreTest({
      items: [{ id: '42', text: 'Practicar useContext', feta: false }],
    })
    renderAmbProviders(<PaginaTasques />, { store })

    expect(
      screen.getByRole('checkbox', { name: 'Practicar useContext' }),
    ).toBeInTheDocument()

    const enllacDetall = screen.getByRole('link', {
      name: 'Veure detall de la tasca Practicar useContext',
    })
    expect(enllacDetall).toHaveAttribute('href', '/tasques/42')

    expect(
      screen.getByRole('button', {
        name: 'Elimina la tasca Practicar useContext',
      }),
    ).toBeInTheDocument()
  })

  it('l’error de validació del formulari té role="alert" i associa aria-invalid i aria-describedby', async () => {
    const user = userEvent.setup()
    const store = crearStoreTest({ items: [] })
    renderAmbProviders(<PaginaTasques />, { store })

    const input = screen.getByLabelText('Nova tasca')
    expect(input).toHaveAttribute('aria-invalid', 'false')

    await user.click(screen.getByRole('button', { name: 'Afegeix' }))

    const alerta = screen.getByRole('alert')
    expect(alerta).toHaveTextContent('La tasca no pot estar buida!!')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'error-tasca')
  })

  it('un error d’acció del store s’anuncia amb role="alert"', () => {
    const store = crearStoreTest({
      items: [],
      errorAccio: 'Error de connexió amb el servidor',
    })
    renderAmbProviders(<PaginaTasques />, { store })

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Error de connexió amb el servidor',
    )
  })

  it('el bloc dels comptadors té aria-live="polite"', () => {
    const store = crearStoreTest({
      items: [{ id: '1', text: 'Tasca 1', feta: false }],
    })
    renderAmbProviders(<PaginaTasques />, { store })

    const comptadorTotal = screen.getByText('Total: 1')
    expect(comptadorTotal.parentElement).toHaveAttribute('aria-live', 'polite')
  })

  it('el formulari d’edició al detall també associa etiqueta, error i aria-invalid', async () => {
    const user = userEvent.setup()
    const store = crearStoreTest({
      items: [{ id: '1', text: 'Tasca original', feta: false }],
    })

    renderAmbProviders(
      <Routes>
        <Route path="/tasques/:id" element={<PaginaDetallTasca />} />
      </Routes>,
      { store, initialEntries: ['/tasques/1'] },
    )

    const inputEdicio = screen.getByLabelText('Edita el text de la tasca')
    expect(inputEdicio).toHaveAttribute('aria-invalid', 'false')

    await user.clear(inputEdicio)
    await user.click(screen.getByRole('button', { name: 'Desa els canvis' }))

    const alerta = screen.getByRole('alert')
    expect(alerta).toHaveTextContent('El text de la tasca no pot estar buit.')
    expect(inputEdicio).toHaveAttribute('aria-invalid', 'true')
    expect(inputEdicio).toHaveAttribute('aria-describedby', 'error-edita-tasca')
  })
})