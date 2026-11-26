import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { MediaPermissionResult } from '../../../services/mediaPermissions';
import { AppButton } from '../../../shared/components/AppButton';
import { AppIcon } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../theme/ThemeContext';

interface PermissionBannerProps {
  result: MediaPermissionResult;
  onRetry: () => void;
  onOpenSettings: () => void;
  onDismiss: () => void;
}

export const PermissionBanner: React.FC<PermissionBannerProps> = ({
  result,
  onRetry,
  onOpenSettings,
  onDismiss,
}) => {
  const { theme } = useTheme();
  const isBlocked = result.decision === 'blocked';
  const isUnavailable = result.decision === 'unavailable';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.warningSoft,
          borderColor: theme.colors.warning,
          borderRadius: theme.radii.md,
          padding: theme.spacing.sm,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <AppIcon
          name={result.source === 'camera' ? 'camera-off' : 'alert-triangle'}
          size={18}
          color={theme.colors.warning}
          style={styles.icon}
        />
        <Text
          style={[
            theme.typography.captionMedium,
            styles.title,
            { color: theme.colors.warning },
          ]}
        >
          {isBlocked
            ? 'Permission Disabled in Settings'
            : isUnavailable
              ? 'Feature Unavailable'
              : 'Permission Required'}
        </Text>
      </View>

      <Text
        style={[
          theme.typography.caption,
          styles.message,
          { color: theme.colors.textPrimary },
        ]}
      >
        {result.message}
      </Text>

      <View style={styles.actions}>
        {isBlocked ? (
          <AppButton
            label="Open Settings"
            icon="settings"
            variant="primary"
            onPress={onOpenSettings}
            style={styles.actionButton}
          />
        ) : !isUnavailable ? (
          <AppButton
            label="Try Again"
            icon="refresh-cw"
            variant="secondary"
            onPress={onRetry}
            style={styles.actionButton}
          />
        ) : null}

        <AppButton
          label="Dismiss"
          variant="outline"
          onPress={onDismiss}
          style={styles.actionButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  icon: {
    marginRight: 8,
  },
  title: {
    flex: 1,
  },
  message: {
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    flexGrow: 1,
  },
});
