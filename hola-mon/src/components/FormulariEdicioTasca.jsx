import { useState, useEffect } from 'react'
import { useTasques } from '../hooks/useTasques.js'
import Boto from './Boto.jsx'
import Missatge from './Missatge.jsx'

function FormulariEdicioTasca({ tasca }) {
  const [text, setText] = useState(tasca.text)
  const [error, setError] = useState('')
  const [desat, setDesat] = useState(false)
  const { editaTasca, enviant } = useTasques()

  useEffect(() => {
    setText(tasca.text)
  }, [tasca.text])

  useEffect(() => {
    if (!desat) return
    const timer = setTimeout(() => setDesat(false), 3000)
    return () => clearTimeout(timer)
  }, [desat])

  const net = text.trim()
  const senseCanvis = net === tasca.text

  async function envia(e) {
    e.preventDefault()
    setDesat(false)

    if (!net) {
      setError('El text de la tasca no pot estar buit.')
      return
    }

    if (senseCanvis) {
      setError("No s'ha fet cap canvi al text.")
      return
    }

    setError('')
    const ok = await editaTasca(tasca.id, net)
    if (ok) {
      setDesat(true)
    }
  }

  function gestionarCanvi(e) {
    setText(e.target.value)
    if (error) setError('')
    if (desat) setDesat(false)
  }

  return (
    <form
      onSubmit={envia}
      className="flex flex-col gap-3 border-t border-slate-200 pt-4 mt-2"
      noValidate
    >
      <label
        htmlFor="edita-tasca"
        className="text-xs text-slate-500 uppercase font-semibold"
      >
        Edita el text de la tasca
      </label>

      <input
        id="edita-tasca"
        type="text"
        value={text}
        onChange={gestionarCanvi}
        disabled={enviant}
        maxLength={80}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? 'error-edita-tasca' : undefined}
        className="border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-600 disabled:bg-slate-100 disabled:text-slate-500"
      />

      {error && <Missatge id="error-edita-tasca" text={error} tipus="error" />}

      {desat && (
        <p role="status" className="text-sm font-medium text-green-700 text-center">
          Canvis desats
        </p>
      )}

      <div className="flex justify-end">
        <Boto type="submit" disabled={enviant || senseCanvis}>
          {enviant ? 'Desant...' : 'Desa els canvis'}
        </Boto>
      </div>
    </form>
  )
}

export default FormulariEdicioTasca