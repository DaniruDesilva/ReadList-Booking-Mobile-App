import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import authReducer from '../features/auth/slice/authSlice';
import { authApi } from '../features/auth/api/authApi';
import { openLibraryApi } from '../features/books/api/openLibraryApi';
import favouritesReducer, {
  addFavourite,
  removeBookNote,
  removeBookPhoto,
  removeFavourite,
  setBookNote,
  setBookPhoto,
  toggleFavourite,
} from '../features/favourites/slice/favouritesSlice';
import themeReducer, { setThemeMode, toggleTheme } from '../theme/themeSlice';
import { appStorage } from '../services/appStorage';

const persistenceMiddleware = createListenerMiddleware();

persistenceMiddleware.startListening({
  matcher: isAnyOf(
    addFavourite,
    removeFavourite,
    toggleFavourite,
    setBookNote,
    removeBookNote,
    setBookPhoto,
    removeBookPhoto,
  ),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    await appStorage.saveFavourites(state.favourites.items);
  },
});

persistenceMiddleware.startListening({
  matcher: isAnyOf(toggleTheme, setThemeMode),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    await appStorage.saveThemeMode(state.theme.mode);
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
    [authApi.reducerPath]: authApi.reducer,
    [openLibraryApi.reducerPath]: openLibraryApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware()
      .prepend(persistenceMiddleware.middleware)
      .concat(authApi.middleware, openLibraryApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
