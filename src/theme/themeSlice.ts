import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from './tokens';

export interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'light',
  hydrated: false,
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
    },
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
    hydrateTheme(state, action: PayloadAction<ThemeMode | null>) {
      if (action.payload === 'light' || action.payload === 'dark') {
        state.mode = action.payload;
      }
      state.hydrated = true;
    },
  },
});

export const { toggleTheme, setThemeMode, hydrateTheme } = themeSlice.actions;
export default themeSlice.reducer;
