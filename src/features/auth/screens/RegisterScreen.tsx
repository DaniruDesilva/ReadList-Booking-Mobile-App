import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../../navigation/types';
import { AppButton } from '../../../shared/components/AppButton';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppInput } from '../../../shared/components/AppInput';
import { useTheme } from '../../../theme/ThemeContext';
import { useRegisterMutation } from '../api/authApi';
import { registerSchema, type RegisterFormValues } from '../schemas/authSchemas';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const pagePadding = width < 380 ? theme.spacing.md : theme.spacing.lg;
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerUser({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      }).unwrap();

      navigation.replace('Login', {
        registeredUsername: values.username.trim(),
      });
    } catch {
      setServerError(
        'Could not complete registration. Please check your connection and try again.',
      );
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { padding: pagePadding },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.cardWrapper}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Back to sign in"
              style={[
                styles.backRow,
                { minHeight: theme.minTouchTarget, minWidth: theme.minTouchTarget },
              ]}
            >
              <AppIcon
                name="arrow-left"
                size={20}
                color={theme.colors.textPrimary}
                style={styles.backIcon}
              />
              <Text
                style={[
                  theme.typography.subtitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Back to Sign In
              </Text>
            </Pressable>

            <Text
              style={[
                theme.typography.h1,
                styles.heading,
                { color: theme.colors.textPrimary },
              ]}
            >
              Create Account
            </Text>
            <Text
              style={[
                theme.typography.body,
                styles.subheading,
                { color: theme.colors.textSecondary },
              ]}
            >
              Join ReadList to curate books, attach reading notes, and save memories.
            </Text>

            {serverError ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: theme.colors.errorSoft,
                    borderColor: theme.colors.error,
                    borderRadius: theme.radii.md,
                  },
                ]}
              >
                <AppIcon
                  name="alert-circle"
                  size={18}
                  color={theme.colors.error}
                  style={styles.errorBannerIcon}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    styles.errorBannerText,
                    { color: theme.colors.error },
                  ]}
                >
                  {serverError}
                </Text>
              </View>
            ) : null}

            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.lg,
                  padding: pagePadding,
                },
              ]}
            >
              <Controller
                control={control}
                name="firstName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="First Name"
                    leftIcon="user"
                    placeholder="Emily"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.firstName?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="lastName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Last Name"
                    leftIcon="user"
                    placeholder="Johnson"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.lastName?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Username"
                    leftIcon="at-sign"
                    placeholder="emily_reads"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.username?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Email"
                    leftIcon="mail"
                    placeholder="emily@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Password"
                    leftIcon="lock"
                    placeholder="Minimum 6 characters"
                    isPassword
                    autoCapitalize="none"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.password?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Confirm Password"
                    leftIcon="lock"
                    placeholder="Re-enter password"
                    isPassword
                    autoCapitalize="none"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    onSubmitEditing={() => {
                      handleSubmit(onSubmit)();
                    }}
                    error={errors.confirmPassword?.message}
                  />
                )}
              />

              <AppButton
                label="Register"
                icon="user-plus"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                style={styles.submitButton}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  backIcon: {
    marginRight: 8,
  },
  heading: {
    marginBottom: 6,
  },
  subheading: {
    marginBottom: 18,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  errorBannerIcon: {
    marginRight: 10,
  },
  errorBannerText: {
    flex: 1,
  },
  formCard: {
    borderWidth: 1,
  },
  submitButton: {
    marginTop: 6,
  },
});
