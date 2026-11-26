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

const fetchCurrentUser = async (
  accessToken: string,
): Promise<{ status: number; user: AuthUser | null }> => {
  const response = await fetch(`${DUMMY_JSON_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    return { status: response.status, user: null };
  }

  const data = (await response.json()) as AuthUser;
  if (typeof data.id !== 'number' || typeof data.username !== 'string') {
    return { status: 422, user: null };
  }

  return { status: response.status, user: data };
};

const refreshAccessToken = async (
  refreshToken: string,
): Promise<{ accessToken: string; refreshToken: string } | null> => {
  const response = await fetch(`${DUMMY_JSON_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken, expiresInMins: 60 }),
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as {
    accessToken?: string;
    refreshToken?: string;
  };
  if (typeof data.accessToken !== 'string' || data.accessToken.length === 0) {
    return null;
  }

  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken ?? refreshToken,
  };
};

/**
 * Restores a previous session on app launch by reading secure tokens from
 * Keychain/Keystore, validating via /auth/me, and refreshing via /auth/refresh
 * if the short-lived access token expired.
 */
export const restoreAuthSession = createAsyncThunk<AuthUser | null>(
  'auth/restoreSession',
  async () => {
    const tokens = await secureTokenStorage.getTokens();
    if (!tokens?.accessToken) {
      return null;
    }

    try {
      const result = await fetchCurrentUser(tokens.accessToken);
      if (result.user) {
        return result.user;
      }

      if ((result.status === 401 || result.status === 403) && tokens.refreshToken) {
        const refreshed = await refreshAccessToken(tokens.refreshToken);
        if (refreshed) {
          await secureTokenStorage.saveTokens(refreshed);
          const retried = await fetchCurrentUser(refreshed.accessToken);
          if (retried.user) {
            return retried.user;
          }
        }
        await secureTokenStorage.clearTokens();
      } else if (result.status === 401 || result.status === 403 || result.status === 422) {
        await secureTokenStorage.clearTokens();
      }

      return null;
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
