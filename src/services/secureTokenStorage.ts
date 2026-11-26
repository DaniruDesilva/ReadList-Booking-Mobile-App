import * as Keychain from 'react-native-keychain';

const AUTH_SERVICE_NAME = 'com.readlist.auth.tokens';
const AUTH_ACCOUNT_NAME = 'readlist-session';

export interface StoredAuthTokens {
  accessToken: string;
  refreshToken?: string;
}

/**
 * Stores authentication tokens exclusively inside the OS Keychain (iOS)
 * or Android Keystore via react-native-keychain.
 * Tokens are NEVER persisted to AsyncStorage or MMKV.
 */
export const secureTokenStorage = {
  async saveTokens(tokens: StoredAuthTokens): Promise<void> {
    const serialized = JSON.stringify(tokens);
    await Keychain.setGenericPassword(AUTH_ACCOUNT_NAME, serialized, {
      service: AUTH_SERVICE_NAME,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  },

  async getTokens(): Promise<StoredAuthTokens | null> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: AUTH_SERVICE_NAME,
      });
      if (!credentials || !credentials.password) {
        return null;
      }
      const parsed = JSON.parse(credentials.password) as Partial<StoredAuthTokens>;
      if (typeof parsed.accessToken !== 'string' || parsed.accessToken.length === 0) {
        return null;
      }
      return {
        accessToken: parsed.accessToken,
        refreshToken:
          typeof parsed.refreshToken === 'string' ? parsed.refreshToken : undefined,
      };
    } catch {
      return null;
    }
  },

  async clearTokens(): Promise<void> {
    try {
      await Keychain.resetGenericPassword({ service: AUTH_SERVICE_NAME });
    } catch {
      // Ignore if credentials were already absent
    }
  },
};
