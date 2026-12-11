import { Link } from 'react-router'
import { useTasques } from '../hooks/useTasques.js'

function Tasca({ tasca }) {
  const { toggleTasca, eliminaTasca, enviant } = useTasques()

  function handleElimina() {
    if (!window.confirm(`Vols eliminar la tasca "${tasca.text}"?`)) return
    eliminaTasca(tasca.id)
  }

  return (
    <li className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm mb-2">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id={`tasca-${tasca.id}`}
          aria-label={tasca.text}
          checked={tasca.feta}
          disabled={enviant}
          onChange={() => toggleTasca(tasca.id)}
          className="w-5 h-5 accent-cyan-600 cursor-pointer disabled:opacity-50"
        />
        <Link
          to={`/tasques/${tasca.id}`}
          aria-label={`Veure detall de la tasca ${tasca.text}`}
          className={`hover:underline hover:text-blue-700 transition-colors ${
            tasca.feta ? 'line-through text-slate-500' : 'text-slate-800 font-medium'
          }`}
        >
          {tasca.text}
        </Link>
      </div>

      <button
        type="button"
        onClick={handleElimina}
        disabled={enviant}
        aria-label={`Elimina la tasca ${tasca.text}`}
        className="px-3 py-1 text-sm text-red-700 bg-red-100 hover:bg-red-200 rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Elimina
      </button>
    </li>
  )
}

export default Tasca