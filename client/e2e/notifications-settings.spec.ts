import { expect, test } from '@playwright/test'

import { login, logout } from './helpers'

test('notifications are accessible and settings persist after login', async ({ page }) => {
  await login(page, 'e2e-customer@resolveit.test')

  await page.getByRole('link', { name: 'Notifications' }).first().click()
  await page.waitForURL(/\/notifications/)
  await expect(page.getByRole('heading', { level: 2, name: 'Notifications' })).toBeVisible()

  const markAllButton = page.getByRole('button', { name: 'Mark all read' })
  if (await markAllButton.isEnabled()) {
    await markAllButton.click()
  }

  await page.getByRole('link', { name: 'Settings' }).click()
  await page.waitForURL(/\/settings/)
  const emailToggle = page.getByText('Email notifications').locator('..').locator('..').getByRole('checkbox')
  await emailToggle.uncheck()
  await page.getByRole('button', { name: 'Save preferences' }).click()
  await expect(page.getByText('Preferences saved.')).toBeVisible()

  await logout(page)
  await login(page, 'e2e-customer@resolveit.test')
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.waitForURL(/\/settings/)
  await expect(page.getByText('Email notifications').locator('..').locator('..').getByRole('checkbox')).not.toBeChecked()
})
