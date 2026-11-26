import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { AppIcon, type FeatherIconName } from './AppIcon';

interface AppInputProps extends TextInputProps {
  label: string;
  leftIcon?: FeatherIconName;
  error?: string;
  isPassword?: boolean;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  leftIcon,
  error,
  isPassword = false,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const borderColor = error
    ? theme.colors.error
    : focused
      ? theme.colors.borderFocused
      : theme.colors.border;

  return (
    <View style={styles.wrapper}>
      <Text
        style={[
          theme.typography.captionMedium,
          styles.label,
          { color: theme.colors.textSecondary },
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          {
            minHeight: theme.minTouchTarget,
            borderRadius: theme.radii.md,
            borderColor,
            backgroundColor: theme.colors.surface,
            paddingHorizontal: theme.spacing.sm,
          },
        ]}
      >
        {leftIcon ? (
          <AppIcon
            name={leftIcon}
            size={18}
            color={focused ? theme.colors.primary : theme.colors.textMuted}
            style={styles.leftIcon}
          />
        ) : null}

        <TextInput
          {...rest}
          secureTextEntry={isPassword && !passwordVisible}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={event => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            theme.typography.body,
            styles.input,
            { color: theme.colors.textPrimary },
            style,
          ]}
        />

        {isPassword ? (
          <Pressable
            onPress={() => setPasswordVisible(prev => !prev)}
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
            style={[
              styles.eyeButton,
              {
                minWidth: theme.minTouchTarget,
                minHeight: theme.minTouchTarget,
              },
            ]}
          >
            <AppIcon
              name={passwordVisible ? 'eye-off' : 'eye'}
              size={18}
              color={theme.colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View style={styles.errorRow}>
          <AppIcon
            name="alert-circle"
            size={14}
            color={theme.colors.error}
            style={styles.errorIcon}
          />
          <Text
            style={[
              theme.typography.caption,
              styles.errorText,
              { color: theme.colors.error },
            ]}
          >
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  eyeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  errorIcon: {
    marginRight: 6,
  },
  errorText: {
    flex: 1,
  },
});
