import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AuthUser,
  LoginRequestDto,
  LoginResponseDto,
  RegisterRequestDto,
  RegisterResponseDto,
} from '../types/auth.types';

export const DUMMY_JSON_BASE_URL = 'https://dummyjson.com';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: DUMMY_JSON_BASE_URL,
  }),
  endpoints: builder => ({
    login: builder.mutation<LoginResponseDto, LoginRequestDto>({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: {
          ...credentials,
          expiresInMins: credentials.expiresInMins ?? 60,
        },
      }),
    }),
    register: builder.mutation<RegisterResponseDto, RegisterRequestDto>({
      query: payload => ({
        url: '/users/add',
        method: 'POST',
        body: payload,
      }),
    }),
    getCurrentUser: builder.query<AuthUser, string>({
      query: accessToken => ({
        url: '/auth/me',
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useLazyGetCurrentUserQuery } =
  authApi;
