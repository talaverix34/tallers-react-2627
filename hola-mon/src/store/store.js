import { configureStore } from "@reduxjs/toolkit";
import tasquesReducer from '../features/tasques/tasquesSlice.js'

const store = configureStore({
    reducer: {
        tasques: tasquesReducer,
    },
})

export default store