import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { configureStore } from '@reduxjs/toolkit'
import tasquesReducer from '../features/tasques/tasquesSlice.js'

export function crearStoreTest({
  items = [],
  carregant = false,
  error = null,
  enviant = false,
  errorAccio = null,
} = {}) {
  return configureStore({
    reducer: { tasques: tasquesReducer },
    preloadedState: {
      tasques: {
        items,
        carregant,
        error,
        enviant,
        errorAccio,
      },
    },
  })
}

export function renderAmbProviders(
  ui,
  { store = crearStoreTest(), initialEntries = ['/'] } = {},
) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </Provider>,
    ),
  }
}