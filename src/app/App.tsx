import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { restoreAuthSession } from '../features/auth/slice/authSlice';
import { hydrateFavourites } from '../features/favourites/slice/favouritesSlice';
import { RootNavigator } from '../navigation/RootNavigator';
import { appStorage } from '../services/appStorage';
import { ThemeProvider } from '../theme/ThemeContext';
import { hydrateTheme, toggleTheme } from '../theme/themeSlice';
import { useAppDispatch, useAppSelector } from './hooks';
import { store } from './store';

const AppBootstrap: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.theme.mode);

  useEffect(() => {
    const hydrateApp = async () => {
      const [savedTheme, savedFavourites] = await Promise.all([
        appStorage.loadThemeMode(),
        appStorage.loadFavourites(),
      ]);
      dispatch(hydrateTheme(savedTheme));
      dispatch(hydrateFavourites(savedFavourites));
      dispatch(restoreAuthSession());
    };

    hydrateApp();
  }, [dispatch]);

  return (
    <ThemeProvider
      mode={themeMode}
      onToggleTheme={() => dispatch(toggleTheme())}
    >
      <StatusBar
        barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'}
      />
      <RootNavigator />
    </ThemeProvider>
  );
};

export const App: React.FC = () => (
  <Provider store={store}>
    <SafeAreaProvider>
      <AppBootstrap />
    </SafeAreaProvider>
  </Provider>
);

export default App;
