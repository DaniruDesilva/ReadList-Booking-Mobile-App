import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FavouriteItem } from '../features/favourites/types/favourite.types';
import type { ThemeMode } from '../theme/tokens';

const STORAGE_KEYS = {
  FAVOURITES: '@readlist/favourites_v1',
  THEME_MODE: '@readlist/theme_mode_v1',
} as const;

/**
 * Persists non-sensitive user preferences and favourites across app restarts.
 * Authentication tokens are strictly excluded and stored in secureTokenStorage.
 */
export const appStorage = {
  async loadFavourites(): Promise<FavouriteItem[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.FAVOURITES);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(
        (item): item is FavouriteItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as FavouriteItem).workId === 'string' &&
          typeof (item as FavouriteItem).title === 'string',
      );
    } catch {
      return [];
    }
  },

  async saveFavourites(items: FavouriteItem[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(items));
    } catch {
      // Storage failure should not crash the UI
    }
  },

  async loadThemeMode(): Promise<ThemeMode | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
      return raw === 'dark' || raw === 'light' ? raw : null;
    } catch {
      return null;
    }
  },

  async saveThemeMode(mode: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
    } catch {
      // Ignore storage write errors
    }
  },
};
