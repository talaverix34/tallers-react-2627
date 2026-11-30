import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
  obteTasques,
  creaTasca as creaTascaApi,
  actualitzaTasca as actualitzaTascaApi,
  eliminaTascaApi,
} from '../../api/tasques.js'

// 1. GET: Cargar todas las tareas
export const carregarTasques = createAsyncThunk(
  'tasques/carregar',
  async (_, { signal, rejectWithValue }) => {
    try {
      return await obteTasques(signal)
    } catch (err) {
      if (err.name === 'TypeError') {
        return rejectWithValue(
          "No s'ha pogut connectar amb l'API. Comprova que `npm run api` estigui en marxa.",
        )
      }
      return rejectWithValue(
        err.message || "No s'han pogut carregar les tasques.",
      )
    }
  },
)

// 2. POST: Crear una tarea nueva
export const creaTasca = createAsyncThunk(
  'tasques/crear',
  async (text, { rejectWithValue }) => {
    try {
      return await creaTascaApi(text)
    } catch (err) {
      if (err.name === 'TypeError') {
        return rejectWithValue(
          "No s'ha pogut connectar amb l'API per crear la tasca.",
        )
      }
      return rejectWithValue(err.message || "No s'ha pogut crear la tasca.")
    }
  },
)

// 3. PATCH: Actualizar una tarea existente (completada o texto)
export const actualitzaTasca = createAsyncThunk(
  'tasques/actualitzar',
  async ({ id, canvis }, { rejectWithValue }) => {
    try {
      return await actualitzaTascaApi(id, canvis)
    } catch (err) {
      if (err.name === 'TypeError') {
        return rejectWithValue(
          "No s'ha pogut connectar amb l'API per actualitzar la tasca.",
        )
      }
      return rejectWithValue(
        err.message || "No s'ha pogut actualitzar la tasca.",
      )
    }
  },
)

// 4. DELETE: Eliminar una tarea
export const eliminaTasca = createAsyncThunk(
  'tasques/eliminar',
  async (id, { rejectWithValue }) => {
    try {
      await eliminaTascaApi(id)
      return id
    } catch (err) {
      if (err.name === 'TypeError') {
        return rejectWithValue(
          "No s'ha pogut connectar amb l'API per eliminar la tasca.",
        )
      }
      return rejectWithValue(err.message || "No s'ha pogut eliminar la tasca.")
    }
  },
)

const initialState = {
  items: [],
  carregant: false,
  error: null,
  enviant: false,
  errorAccio: null,
}

const tasquesSlice = createSlice({
  name: 'tasques',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // CARREGAR (GET)
      .addCase(carregarTasques.pending, (state) => {
        state.carregant = true
        state.error = null
      })
      .addCase(carregarTasques.fulfilled, (state, action) => {
        state.carregant = false
        state.items = action.payload
      })
      .addCase(carregarTasques.rejected, (state, action) => {
        state.carregant = false
        if (action.meta.aborted) return
        state.error = action.payload ?? action.error.message
      })

      // CREAR (POST)
      .addCase(creaTasca.pending, (state) => {
        state.enviant = true
        state.errorAccio = null
      })
      .addCase(creaTasca.fulfilled, (state, action) => {
        state.enviant = false
        state.items.push(action.payload)
      })
      .addCase(creaTasca.rejected, (state, action) => {
        state.enviant = false
        state.errorAccio = action.payload ?? action.error.message
      })

      // ACTUALITZAR (PATCH)
      .addCase(actualitzaTasca.pending, (state) => {
        state.enviant = true
        state.errorAccio = null
      })
      .addCase(actualitzaTasca.fulfilled, (state, action) => {
        state.enviant = false
        const index = state.items.findIndex((t) => t.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(actualitzaTasca.rejected, (state, action) => {
        state.enviant = false
        state.errorAccio = action.payload ?? action.error.message
      })

      // ELIMINAR (DELETE)
      .addCase(eliminaTasca.pending, (state) => {
        state.enviant = true
        state.errorAccio = null
      })
      .addCase(eliminaTasca.fulfilled, (state, action) => {
        state.enviant = false
        state.items = state.items.filter((t) => t.id !== action.payload)
      })
      .addCase(eliminaTasca.rejected, (state, action) => {
        state.enviant = false
        state.errorAccio = action.payload ?? action.error.message
      })
  },
})

export default tasquesSlice.reducer