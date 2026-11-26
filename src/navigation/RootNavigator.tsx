import React, { useMemo } from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { useAppSelector } from '../app/hooks';
import { LoadingView } from '../shared/components/StateView';
import { useTheme } from '../theme/ThemeContext';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

export const RootNavigator: React.FC = () => {
  const { theme, isDark } = useTheme();
  const { isAuthenticated, isRestoring } = useAppSelector(state => state.auth);

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.favourite,
      },
    };
  }, [isDark, theme]);

  if (isRestoring) {
    return (
      <View
        style={[
          styles.splash,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <LoadingView message="Restoring your ReadList session…" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splash: {
    flex: 1,
  },
});
