import Boto from './Boto.jsx'
import Missatge from './Missatge.jsx'
import { useState } from 'react'
import { useTasques } from '../hooks/useTasques.js'

function FormulariTasca() {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const { afegeixTasca, enviant } = useTasques()

  async function envia(e) {
    e.preventDefault()

    const net = text.trim()
    if (!net) {
      setError('La tasca no pot estar buida!!')
      return
    }

    setError('')
    const ok = await afegeixTasca(net)

    if (ok) {
      setText('')
    }
  }

  function gestionarCanvi(e) {
    setText(e.target.value)
    if (error) setError('')
  }

  return (
    <form onSubmit={envia} noValidate>
      <label htmlFor="tasca">Nova tasca</label>
      <input
        id="tasca"
        type="text"
        value={text}
        onChange={gestionarCanvi}
        disabled={enviant}
        maxLength={80}
        placeholder="Escriu una tasca..."
        autoComplete="off"
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? 'error-tasca' : undefined}
        className="border border-slate-300 rounded-lg px-4 py-2 my-4 mx-2 focus:outline-none focus:ring-2 focus:ring-cyan-600 disabled:bg-slate-100 disabled:text-slate-500"
      />
      <p className="text-right text-sm text-slate-600 mb-2">
        {text.length}/80
      </p>

      {error && (
        <div className="mb-4">
          <Missatge id="error-tasca" text={error} tipus="error" />
        </div>
      )}

      <div className="flex justify-center mt-2">
        <Boto type="submit" disabled={enviant}>
          {enviant ? 'Afegint...' : 'Afegeix'}
        </Boto>
      </div>
    </form>
  )
}

export default FormulariTasca