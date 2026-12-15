import { useState } from 'react'
import { useEffect } from 'react'

import { Button } from '../../components/common/Button'
import { Loader } from '../../components/common/Loader'
import {
  useGetPreferencesQuery,
  useUpdatePreferencesMutation,
} from '../../features/auth/authApi'
import {
  useGetPushPublicKeyQuery,
  useSubscribePushMutation,
  useUnsubscribePushMutation,
} from '../../features/notifications/pushApi'

export function SettingsPage() {
  const preferencesQuery = useGetPreferencesQuery()
  const [updatePreferences, { isLoading }] = useUpdatePreferencesMutation()
  const { data: pushConfig } = useGetPushPublicKeyQuery()
  const [subscribePush] = useSubscribePushMutation()
  const [unsubscribePush] = useUnsubscribePushMutation()

  useEffect(() => {
    const emailValue = localStorage.getItem('resolveit_email_notifications')
    const desktopValue = localStorage.getItem('resolveit_desktop_notifications')
    if (emailValue === null && desktopValue === null) return

    const migrated = {
      emailNotifications: emailValue !== 'false',
      desktopNotifications: desktopValue === 'true',
    }
    updatePreferences(migrated)
      .unwrap()
      .finally(() => {
        localStorage.removeItem('resolveit_email_notifications')
        localStorage.removeItem('resolveit_desktop_notifications')
      })
  }, [updatePreferences])

  if (preferencesQuery.isLoading) {
    return <Loader label="Loading preferences..." />
  }

  if (preferencesQuery.isError) {
    return <p className="text-sm text-red-600">Unable to load preferences.</p>
  }

  return (
    <SettingsForm
      initialPreferences={preferencesQuery.data?.data.preferences ?? {
        emailNotifications: true,
        desktopNotifications: false,
      }}
      isLoading={isLoading}
      onSave={(preferences) => updatePreferences(preferences).unwrap()}
      publicKey={pushConfig?.data.publicKey ?? null}
      subscribePush={subscribePush}
      unsubscribePush={unsubscribePush}
    />
  )
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const output = new Uint8Array(new ArrayBuffer(rawData.length))
  for (let index = 0; index < rawData.length; index += 1) {
    output[index] = rawData.charCodeAt(index)
  }
  return output
}

function SettingsForm({
  initialPreferences,
  isLoading,
  onSave,
  publicKey,
  subscribePush,
  unsubscribePush,
}: {
  initialPreferences: {
    emailNotifications: boolean
    desktopNotifications: boolean
  }
  isLoading: boolean
  onSave: (preferences: {
    emailNotifications: boolean
    desktopNotifications: boolean
  }) => Promise<unknown>
  publicKey: string | null
  subscribePush: (subscription: PushSubscriptionJSON) => Promise<unknown>
  unsubscribePush: (body: { endpoint: string }) => Promise<unknown>
}) {
  const [emailNotifications, setEmailNotifications] = useState(
    initialPreferences.emailNotifications,
  )
  const [desktopNotifications, setDesktopNotifications] = useState(
    initialPreferences.desktopNotifications,
  )
  const [saved, setSaved] = useState(false)

  const savePreferences = async () => {
    await onSave({ emailNotifications, desktopNotifications })
    try {
      if (desktopNotifications && publicKey) {
        if (!('serviceWorker' in navigator) || !('Notification' in window)) {
          throw new Error('Browser push notifications are not supported')
        }
        const permission =
          Notification.permission === 'granted'
            ? 'granted'
            : await Notification.requestPermission()
        if (permission !== 'granted') throw new Error('Notification permission was denied')

        const registration = await navigator.serviceWorker.ready
        const existing = await registration.pushManager.getSubscription()
        const subscription =
          existing ??
          (await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey),
          }))
        await subscribePush(subscription.toJSON())
      } else if (!desktopNotifications) {
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.ready
          const existing = await registration.pushManager.getSubscription()
          if (existing) {
            await unsubscribePush({ endpoint: existing.endpoint })
            await existing.unsubscribe()
          }
        }
      }
    } catch (error) {
      setSaved(false)
      throw error
    }
    setSaved(true)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-slate-500">Preferences</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Settings</h2>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-semibold text-slate-900">Notification preferences</h3>
        <div className="mt-5 space-y-4">
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block text-sm font-medium text-slate-700">Email notifications</span>
              <span className="text-xs text-slate-500">Receive important ticket updates</span>
            </span>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(event) => setEmailNotifications(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block text-sm font-medium text-slate-700">Desktop notifications</span>
              <span className="text-xs text-slate-500">Show browser notifications while ResolveIT is open</span>
            </span>
            <input
              type="checkbox"
              checked={desktopNotifications}
              onChange={(event) => setDesktopNotifications(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
          </label>
        </div>
        {saved && (
          <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            Preferences saved.
          </p>
        )}
        <div className="mt-6 flex justify-end">
          <Button type="button" onClick={savePreferences} disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save preferences'}
          </Button>
        </div>
      </section>
    </div>
  )
}
