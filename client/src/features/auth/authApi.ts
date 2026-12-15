import { api } from '../../services/api'
import type { AuthResponse, AuthUser } from '../../types'

interface LoginRequest {
  email: string
  password: string
}

interface RegisterRequest {
  name: string
  email: string
  password: string
}

interface MeResponse {
  success: boolean
  message: string
  data: {
    user: AuthUser
  }
}

interface LogoutResponse {
  success: boolean
  message: string
  data: null
}

export interface PreferencesResult {
  success: boolean
  message: string
  data: {
    preferences: {
      emailNotifications: boolean
      desktopNotifications: boolean
    }
  }
}

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Auth'],
    }),
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Auth'],
    }),
    logout: builder.mutation<LogoutResponse, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['Auth'],
    }),
    getMe: builder.query<MeResponse, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
    getPreferences: builder.query<PreferencesResult, void>({
      query: () => '/auth/preferences',
      providesTags: ['Auth'],
    }),
    updatePreferences: builder.mutation<PreferencesResult, {
      emailNotifications: boolean
      desktopNotifications: boolean
    }>({
      query: (body) => ({
        url: '/auth/preferences',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Auth'],
    }),
  }),
})

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useGetMeQuery,
  useGetPreferencesQuery,
  useUpdatePreferencesMutation,
} = authApi
