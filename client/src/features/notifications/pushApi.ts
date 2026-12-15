import { api } from '../../services/api'

interface PublicKeyResult {
  success: boolean
  data: {
    publicKey: string | null
  }
}

export const pushApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPushPublicKey: builder.query<PublicKeyResult, void>({
      query: () => '/notifications/push/public-key',
    }),
    subscribePush: builder.mutation<{ success: boolean }, PushSubscriptionJSON>({
      query: (body) => ({
        url: '/notifications/push/subscribe',
        method: 'POST',
        body,
      }),
    }),
    unsubscribePush: builder.mutation<{ success: boolean }, { endpoint: string }>({
      query: (body) => ({
        url: '/notifications/push/unsubscribe',
        method: 'POST',
        body,
      }),
    }),
  }),
})

export const {
  useGetPushPublicKeyQuery,
  useSubscribePushMutation,
  useUnsubscribePushMutation,
} = pushApi
