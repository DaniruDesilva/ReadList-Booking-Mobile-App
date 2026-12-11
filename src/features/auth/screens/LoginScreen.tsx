import React, { useEffect, useState } from 'react';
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
import { useAppDispatch } from '../../../app/hooks';
import type { AuthStackParamList } from '../../../navigation/types';
import { AppButton } from '../../../shared/components/AppButton';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppInput } from '../../../shared/components/AppInput';
import { useTheme } from '../../../theme/ThemeContext';
import { useLoginMutation } from '../api/authApi';
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas';
import { completeLoginSession } from '../slice/authSlice';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const DEMO_USERNAME = 'emilys';
const DEMO_PASSWORD = 'emilyspass';

const extractErrorMessage = (err: unknown): string => {
  if (err && typeof err === 'object') {
    const maybeData = (err as { data?: { message?: string } }).data;
    if (maybeData && typeof maybeData.message === 'string') {
      return maybeData.message;
    }
    const maybeStatus = (err as { status?: string | number }).status;
    if (maybeStatus === 'FETCH_ERROR') {
      return 'Network error. Please check your internet connection and try again.';
    }
  }
  return 'Sign in failed. Please check your credentials and try again.';
};

export const LoginScreen: React.FC<Props> = ({ navigation, route }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 380;
  const pagePadding = isCompact ? theme.spacing.md : theme.spacing.lg;
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const registeredUsername = route.params?.registeredUsername;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: registeredUsername ?? '',
      password: '',
    },
  });

  useEffect(() => {
    if (registeredUsername) {
      setValue('username', registeredUsername);
    }
  }, [registeredUsername, setValue]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await login({
        username: values.username.trim(),
        password: values.password,
      }).unwrap();

      await dispatch(
        completeLoginSession({
          user: {
            id: response.id,
            username: response.username,
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            image: response.image,
          },
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        }),
      ).unwrap();
    } catch (err) {
      setServerError(extractErrorMessage(err));
    }
  };

  const handleFillDemo = () => {
    setServerError(null);
    setValue('username', DEMO_USERNAME, { shouldValidate: true });
    setValue('password', DEMO_PASSWORD, { shouldValidate: true });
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
          <View style={styles.topRow}>
            <View />
            <Pressable
              onPress={toggleTheme}
              accessibilityRole="button"
              accessibilityLabel={
                isDark ? 'Switch to light mode' : 'Switch to dark mode'
              }
              style={[
                styles.themeButton,
                {
                  minWidth: theme.minTouchTarget,
                  minHeight: theme.minTouchTarget,
                  borderRadius: theme.radii.md,
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppIcon
                name={isDark ? 'sun' : 'moon'}
                size={20}
                color={theme.colors.textPrimary}
              />
            </Pressable>
          </View>

          <View style={styles.cardWrapper}>
            <View style={styles.brandBlock}>
              <View
                style={[
                  styles.brandBadge,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radii.lg,
                  },
                ]}
              >
                <AppIcon name="book-open" size={30} color={theme.colors.primary} />
              </View>
              <Text
                style={[
                  theme.typography.h1,
                  styles.brandTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                ReadList
              </Text>
              <Text
                style={[
                  theme.typography.body,
                  styles.brandSubtitle,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Discover books, save favourites, and keep personal reading notes & photos.
              </Text>
            </View>

            {registeredUsername ? (
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor: theme.colors.successSoft,
                    borderColor: theme.colors.success,
                    borderRadius: theme.radii.md,
                  },
                ]}
              >
                <AppIcon
                  name="check-circle"
                  size={18}
                  color={theme.colors.success}
                  style={styles.bannerIcon}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    styles.bannerText,
                    { color: theme.colors.success },
                  ]}
                >
                  Account created via DummyJSON! Note: DummyJSON mocks sign-up without
                  storing new users server-side, so use the demo account below to log in.
                </Text>
              </View>
            ) : null}

            {serverError ? (
              <View
                style={[
                  styles.banner,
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
                  style={styles.bannerIcon}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    styles.bannerText,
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
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Username"
                    leftIcon="user"
                    placeholder="Enter your username"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.username?.message}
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
                    placeholder="Enter your password"
                    isPassword
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    onSubmitEditing={() => {
                      handleSubmit(onSubmit)();
                    }}
                    error={errors.password?.message}
                  />
                )}
              />

              <AppButton
                label="Sign In"
                icon="log-in"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                style={styles.submitButton}
              />

              <View
                style={[
                  styles.demoBox,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderRadius: theme.radii.md,
                    padding: theme.spacing.sm,
                  },
                ]}
              >
                <View style={styles.demoTextBlock}>
                  <Text
                    style={[
                      theme.typography.captionMedium,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    DummyJSON Demo Account
                  </Text>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {DEMO_USERNAME} / {DEMO_PASSWORD}
                  </Text>
                </View>
                <AppButton
                  label="Use Demo"
                  variant="secondary"
                  onPress={handleFillDemo}
                />
              </View>
            </View>

            <View style={styles.footerRow}>
              <Text
                style={[theme.typography.body, { color: theme.colors.textSecondary }]}
              >
                New to ReadList?
              </Text>
              <Pressable
                onPress={() => navigation.navigate('Register')}
                accessibilityRole="button"
                accessibilityLabel="Create an account"
                style={[
                  styles.linkButton,
                  { minHeight: theme.minTouchTarget, minWidth: theme.minTouchTarget },
                ]}
              >
                <Text
                  style={[
                    theme.typography.subtitle,
                    { color: theme.colors.primary },
                  ]}
                >
                  Create Account
                </Text>
              </Pressable>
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
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  themeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: 22,
  },
  brandBadge: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    marginBottom: 6,
  },
  brandSubtitle: {
    textAlign: 'center',
    maxWidth: 320,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  bannerIcon: {
    marginRight: 10,
    marginTop: 1,
  },
  bannerText: {
    flex: 1,
  },
  formCard: {
    borderWidth: 1,
  },
  submitButton: {
    marginTop: 6,
  },
  demoBox: {
    marginTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  demoTextBlock: {
    flexGrow: 1,
    minWidth: 160,
  },
  footerRow: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  linkButton: {
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
});
