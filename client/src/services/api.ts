import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'
if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  throw new Error('VITE_API_URL is required in production')
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
    credentials: 'include',
  }),
  keepUnusedDataFor: 60,
  tagTypes: ['Auth', 'Tickets', 'Users', 'Categories', 'Notifications', 'Analytics'],
  endpoints: () => ({}),
})
