import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logoutSession } from '../../features/auth/slice/authSlice';
import { useTheme } from '../../theme/ThemeContext';
import { AppIcon } from './AppIcon';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({ title, subtitle }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : '';

  const handleLogoutPress = () => {
    Alert.alert(
      'Sign out of ReadList',
      'Your saved favourites, notes, and photos will remain on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            dispatch(logoutSession());
          },
        },
      ],
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
        },
      ]}
    >
      <View style={styles.titleBlock}>
        <Text
          style={[theme.typography.h2, { color: theme.colors.textPrimary }]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text
          style={[theme.typography.caption, { color: theme.colors.textSecondary }]}
          numberOfLines={1}
        >
          {subtitle ?? (displayName ? `Signed in as ${displayName}` : 'ReadList')}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={toggleTheme}
          accessibilityRole="button"
          accessibilityLabel={
            isDark ? 'Switch to light mode' : 'Switch to dark mode'
          }
          style={({ pressed }) => [
            styles.iconButton,
            {
              minWidth: theme.minTouchTarget,
              minHeight: theme.minTouchTarget,
              borderRadius: theme.radii.md,
              backgroundColor: theme.colors.surfaceSubtle,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <AppIcon
            name={isDark ? 'sun' : 'moon'}
            size={20}
            color={theme.colors.textPrimary}
          />
        </Pressable>

        <Pressable
          onPress={handleLogoutPress}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          style={({ pressed }) => [
            styles.iconButton,
            {
              minWidth: theme.minTouchTarget,
              minHeight: theme.minTouchTarget,
              borderRadius: theme.radii.md,
              backgroundColor: theme.colors.errorSoft,
              marginLeft: theme.spacing.xs,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <AppIcon name="log-out" size={20} color={theme.colors.error} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  titleBlock: {
    flex: 1,
    paddingRight: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
