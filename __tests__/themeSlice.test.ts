import themeReducer, {
  hydrateTheme,
  setThemeMode,
  toggleTheme,
} from '../src/theme/themeSlice';

describe('themeSlice reducer (persisted dark mode bonus)', () => {
  it('toggles cleanly between light and dark mode', () => {
    const initial = { mode: 'light' as const, hydrated: false };
    const dark = themeReducer(initial, toggleTheme());
    expect(dark.mode).toBe('dark');

    const backToLight = themeReducer(dark, toggleTheme());
    expect(backToLight.mode).toBe('light');
  });

  it('hydrates persisted theme mode across restarts and ignores null', () => {
    const hydratedDark = themeReducer(
      { mode: 'light', hydrated: false },
      hydrateTheme('dark'),
    );
    expect(hydratedDark).toEqual({ mode: 'dark', hydrated: true });

    const hydratedNull = themeReducer(
      { mode: 'light', hydrated: false },
      hydrateTheme(null),
    );
    expect(hydratedNull).toEqual({ mode: 'light', hydrated: true });

    const explicit = themeReducer(hydratedNull, setThemeMode('dark'));
    expect(explicit.mode).toBe('dark');
  });
});
