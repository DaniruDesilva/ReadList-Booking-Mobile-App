import {
  loginSchema,
  registerSchema,
} from '../src/features/auth/schemas/authSchemas';

describe('authSchemas validation rules', () => {
  describe('loginSchema', () => {
    it('accepts valid login credentials and trims username whitespace', () => {
      const result = loginSchema.safeParse({
        username: '  emilys  ',
        password: 'emilyspass',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.username).toBe('emilys');
      }
    });

    it('rejects empty or short username and password with clear error messages', () => {
      const result = loginSchema.safeParse({
        username: 'ab',
        password: '123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const messages = result.error.issues.map(issue => issue.message);
        expect(messages).toContain('Username must be at least 3 characters');
        expect(messages).toContain('Password must be at least 6 characters');
      }
    });
  });

  describe('registerSchema', () => {
    const validPayload = {
      firstName: 'Emily',
      lastName: 'Johnson',
      username: 'emily.reads',
      email: 'emily@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    };

    it('accepts a valid registration payload', () => {
      const result = registerSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it('rejects invalid email and mismatched password confirmation', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        email: 'not-an-email',
        confirmPassword: 'differentPassword',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const messages = result.error.issues.map(issue => issue.message);
        expect(messages).toContain('Enter a valid email address');
        expect(messages).toContain('Passwords do not match');
      }
    });

    it('rejects usernames with disallowed spaces or symbols', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        username: 'emily reads!',
      });
      expect(result.success).toBe(false);
    });
  });
});
