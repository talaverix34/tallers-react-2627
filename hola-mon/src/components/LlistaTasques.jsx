import { useTasques } from '../hooks/useTasques.js'
import Tasca from './Tasca.jsx'
import Missatge from './Missatge.jsx'

function LlistaTasques({ filtre }) {
  const { tasques } = useTasques()

  const tasquesFiltrades = tasques.filter((tasca) => {
    if (filtre === 'pendents') return !tasca.feta
    if (filtre === 'fetes') return tasca.feta
    return true
  })

  if (tasquesFiltrades.length === 0) {
    return (
      <div className="mt-4">
        <Missatge text="No hi ha tasques per mostrar amb aquest filtre." />
      </div>
    )
  }

  return (
    <ul className="mt-4">
      {tasquesFiltrades.map((tasca) => (
        <Tasca key={tasca.id} tasca={tasca} />
      ))}
    </ul>
  )
}

export default LlistaTasques