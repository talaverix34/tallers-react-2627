import { useEffect } from 'react'

export function useDocumentTitle(titol) {
  useEffect(() => {
    document.title = titol ? `${titol} · Hola món` : 'Hola món'
  }, [titol])
}