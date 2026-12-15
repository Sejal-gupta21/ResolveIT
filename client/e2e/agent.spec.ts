import { expect, test } from '@playwright/test'

import { login, logout } from './helpers'

test('agent views assigned ticket, adds public reply and internal note, updates status', async ({ page }) => {
  await login(page, 'e2e-agent@resolveit.test')
  await page.goto('/tickets')
  await expect(page.getByText('Preassigned E2E ticket')).toBeVisible()

  await page.getByRole('link', { name: 'RES-3001' }).click()
  await page.waitForURL(/\/tickets\/[a-f0-9]+/)

  await page.getByPlaceholder('Write a public reply...').fill('E2E public agent response')
  await page.getByRole('button', { name: 'Send reply' }).click()
  await expect(page.getByText('E2E public agent response')).toBeVisible()

  await page.getByText('Mark as internal note').click()
  await page.getByPlaceholder('Write an internal note...').fill('E2E private agent note')
  await page.getByRole('button', { name: 'Send reply' }).click()
  await expect(page.getByText('E2E private agent note')).toBeVisible()

  await page.locator('select').first().selectOption('IN_PROGRESS')
  await expect(page.getByText('IN PROGRESS', { exact: true }).first()).toBeVisible()

  const ticketUrl = page.url()
  await logout(page)
  await login(page, 'e2e-customer@resolveit.test')
  await page.goto(ticketUrl)
  await expect(page.getByText('E2E private agent note')).not.toBeVisible()
})
