import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { secureTokenStorage } from '../../../services/secureTokenStorage';
import { DUMMY_JSON_BASE_URL } from '../api/authApi';
import type { AuthUser } from '../types/auth.types';

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isRestoring: true,
};

/**
 * Restores a previous session on app launch by reading the secure token
 * from Keychain/Keystore and validating it with DummyJSON /auth/me.
 */
export const restoreAuthSession = createAsyncThunk<AuthUser | null>(
  'auth/restoreSession',
  async () => {
    const tokens = await secureTokenStorage.getTokens();
    if (!tokens?.accessToken) {
      return null;
    }

    try {
      const response = await fetch(`${DUMMY_JSON_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          await secureTokenStorage.clearTokens();
        }
        return null;
      }

      const data = (await response.json()) as AuthUser;
      if (typeof data.id !== 'number' || typeof data.username !== 'string') {
        await secureTokenStorage.clearTokens();
        return null;
      }
      return data;
    } catch {
      // Network error while verifying token — require fresh login safely
      return null;
    }
  },
);

export const completeLoginSession = createAsyncThunk<
  AuthUser,
  { user: AuthUser; accessToken: string; refreshToken?: string }
>('auth/completeLoginSession', async ({ user, accessToken, refreshToken }) => {
  await secureTokenStorage.saveTokens({ accessToken, refreshToken });
  return user;
});

export const logoutSession = createAsyncThunk<void>('auth/logoutSession', async () => {
  await secureTokenStorage.clearTokens();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticatedUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isRestoring = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreAuthSession.pending, state => {
        state.isRestoring = true;
      })
      .addCase(restoreAuthSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        state.isRestoring = false;
      })
      .addCase(restoreAuthSession.rejected, state => {
        state.user = null;
        state.isAuthenticated = false;
        state.isRestoring = false;
      })
      .addCase(completeLoginSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isRestoring = false;
      })
      .addCase(logoutSession.fulfilled, state => {
        state.user = null;
        state.isAuthenticated = false;
        state.isRestoring = false;
      });
  },
});

export const { setAuthenticatedUser } = authSlice.actions;
export default authSlice.reducer;
