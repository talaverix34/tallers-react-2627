import { useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function classeEnllac({ isActive }) {
  return isActive
    ? 'text-blue-700 font-bold underline underline-offset-4'
    : 'text-slate-700 hover:text-blue-600'
}

function titolPerRuta(pathname) {
  if (pathname === '/') return 'Inici'
  if (pathname === '/tasques') return 'Tasques'
  if (pathname.startsWith('/tasques/')) return 'Detall de la tasca'
  if (pathname === '/descobreix') return 'Descobreix'
  return 'Pàgina no trobada'
}

function Layout() {
  const mainRef = useRef(null)
  const { pathname } = useLocation()

  useDocumentTitle(titolPerRuta(pathname))

  function saltaAlContingut(e) {
    e.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <a
        href="#contingut-principal"
        onClick={saltaAlContingut}
        className="skip-link"
      >
        Salta al contingut principal
      </a>

      <header className="p-4 bg-white shadow-md border-b">
        <h1 className="text-2xl font-bold mb-2 text-center text-blue-700">
          El meu projecte
        </h1>
        <nav
          aria-label="Navegació principal"
          className="flex justify-center gap-6"
        >
          <NavLink to="/" end className={classeEnllac}>
            Inici
          </NavLink>
          <NavLink to="/tasques" className={classeEnllac}>
            Tasques
          </NavLink>
          <NavLink to="/descobreix" className={classeEnllac}>
            Descobreix
          </NavLink>
        </nav>
      </header>

      <main
        id="contingut-principal"
        tabIndex={-1}
        ref={mainRef}
        className="grow p-4 focus:outline-none"
      >
        <Outlet />
      </main>
    </div>
  )
}

export default Layout