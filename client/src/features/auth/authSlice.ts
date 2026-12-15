import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { AuthUser } from '../../types'

interface AuthState {
  user: AuthUser | null
  sessionChecked: boolean
}

const initialState: AuthState = {
  user: null,
  sessionChecked: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload
      state.sessionChecked = true
    },
    clearSession(state) {
      state.user = null
      state.sessionChecked = true
    },
  },
})

export const { setSession, clearSession } = authSlice.actions
export default authSlice.reducer
