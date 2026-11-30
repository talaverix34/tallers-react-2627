import { useDispatch, useSelector } from 'react-redux'
import {
  carregarTasques,
  creaTasca,
  actualitzaTasca,
  eliminaTasca as eliminaTascaThunk,
} from '../features/tasques/tasquesSlice.js'
import {
  selectTasques,
  selectCarregant,
  selectError,
  selectEnviant,
  selectErrorAccio,
} from '../features/tasques/tasquesSelectors.js'

export function useTasques() {
  const dispatch = useDispatch()

  const tasques = useSelector(selectTasques)
  const carregant = useSelector(selectCarregant)
  const error = useSelector(selectError)
  const enviant = useSelector(selectEnviant)
  const errorAccio = useSelector(selectErrorAccio)

  function recarregaTasques() {
    dispatch(carregarTasques())
  }

  async function afegeixTasca(text) {
    try {
      await dispatch(creaTasca(text)).unwrap()
      return true
    } catch {
      return false
    }
  }

  async function toggleTasca(id) {
    const tascaActual = tasques.find((t) => t.id === id)
    if (!tascaActual) return false
    try {
      await dispatch(
        actualitzaTasca({ id, canvis: { feta: !tascaActual.feta } }),
      ).unwrap()
      return true
    } catch {
      return false
    }
  }

  async function editaTasca(id, text) {
    try {
      await dispatch(actualitzaTasca({ id, canvis: { text } })).unwrap()
      return true
    } catch {
      return false
    }
  }

  async function eliminaTasca(id) {
    try {
      await dispatch(eliminaTascaThunk(id)).unwrap()
      return true
    } catch {
      return false
    }
  }

  return {
    tasques,
    carregant,
    error,
    enviant,
    errorAccio,
    recarregaTasques,
    afegeixTasca,
    toggleTasca,
    editaTasca,
    eliminaTasca,
  }
}