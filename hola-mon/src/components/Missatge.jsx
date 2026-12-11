const TIPUS_ESTIL = {
  info: 'text-slate-700',
  exit: 'text-green-700',
  error: 'text-rose-700 font-bold',
}

function Missatge({ id, text, tipus = 'info' }) {
  const estil = TIPUS_ESTIL[tipus] ?? TIPUS_ESTIL.info
  const esError = tipus === 'error'

  return (
    <p
      id={id}
      role={esError ? 'alert' : 'status'}
      aria-atomic="true"
      className={`text-lg mb-4 ${estil}`}
    >
      {text}
    </p>
  )
}

export default Missatge