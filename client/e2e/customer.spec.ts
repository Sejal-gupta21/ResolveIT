import { expect, test } from '@playwright/test'


test('customer registration, ticket creation, details and public comment', async ({ page }) => {
  await page.goto('/register')
  await page.getByLabel('Full name').fill('E2E Registered Customer')
  await page.getByLabel('Email').fill(`e2e-new-${Date.now()}@resolveit.test`)
  await page.getByLabel('Password', { exact: true }).fill('E2EPassword123!')
  await page.getByLabel('Confirm password').fill('E2EPassword123!')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.waitForURL(/\/dashboard/)

  await page.getByRole('button', { name: 'Create ticket' }).first().click()
  await page.waitForURL(/\/tickets\/new/)
  await page.getByLabel('Subject').fill('E2E customer ticket')
  await page.getByLabel('Description').fill('Created by the Playwright customer journey.')
  await page.getByLabel('Category').selectOption({ label: 'E2E Category' })
  await page.getByLabel('Priority').selectOption('MEDIUM')
  await page.getByRole('button', { name: 'Create ticket' }).click()
  await page.waitForURL(/\/tickets\/[a-f0-9]+/)

  await expect(page.getByText('E2E customer ticket')).toBeVisible()
  await page.getByPlaceholder('Write a public reply...').fill('E2E public customer comment')
  await page.getByRole('button', { name: 'Send reply' }).click()
  await expect(page.getByText('E2E public customer comment')).toBeVisible()
})
