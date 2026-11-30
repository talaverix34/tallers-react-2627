// Selectors básicos: extraen directamente propiedades del slice 'tasques'
export const selectTasques = (state) => state.tasques.items
export const selectCarregant = (state) => state.tasques.carregant
export const selectError = (state) => state.tasques.error
export const selectEnviant = (state) => state.tasques.enviant
export const selectErrorAccio = (state) => state.tasques.errorAccio

// Selectors derivados: calculan información a partir de las tareas del store
export const selectTotalTasques = (state) => state.tasques.items.length

export const selectTasquesPendents = (state) =>
  state.tasques.items.filter((t) => !t.feta).length

export const selectTasquesFetes = (state) =>
  state.tasques.items.filter((t) => t.feta).length

export const selectTascaPerId = (id) => (state) =>
  state.tasques.items.find((t) => t.id === id)