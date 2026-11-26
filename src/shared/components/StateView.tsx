import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { AppButton } from './AppButton';
import { AppIcon, type FeatherIconName } from './AppIcon';

interface LoadingViewProps {
  message?: string;
}

export const LoadingView: React.FC<LoadingViewProps> = ({
  message = 'Loading…',
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text
        style={[
          theme.typography.body,
          styles.message,
          { color: theme.colors.textSecondary },
        ]}
      >
        {message}
      </Text>
    </View>
  );
};

interface ErrorViewProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  title = 'Something went wrong',
  message = 'Unable to load data right now. Please check your connection and try again.',
  onRetry,
  retryLabel = 'Try Again',
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: theme.colors.errorSoft },
        ]}
      >
        <AppIcon name="alert-circle" size={28} color={theme.colors.error} />
      </View>
      <Text
        style={[
          theme.typography.h3,
          styles.title,
          { color: theme.colors.textPrimary },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          theme.typography.body,
          styles.message,
          { color: theme.colors.textSecondary },
        ]}
      >
        {message}
      </Text>
      {onRetry ? (
        <AppButton
          label={retryLabel}
          icon="refresh-cw"
          onPress={onRetry}
          style={styles.button}
        />
      ) : null}
    </View>
  );
};

interface EmptyViewProps {
  icon?: FeatherIconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyView: React.FC<EmptyViewProps> = ({
  icon = 'book',
  title,
  message,
  actionLabel,
  onAction,
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: theme.colors.primarySoft },
        ]}
      >
        <AppIcon name={icon} size={28} color={theme.colors.primary} />
      </View>
      <Text
        style={[
          theme.typography.h3,
          styles.title,
          { color: theme.colors.textPrimary },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          theme.typography.body,
          styles.message,
          { color: theme.colors.textSecondary },
        ]}
      >
        {message}
      </Text>
      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          style={styles.button}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    textAlign: 'center',
    maxWidth: 320,
  },
  button: {
    marginTop: 20,
    minWidth: 160,
  },
});
