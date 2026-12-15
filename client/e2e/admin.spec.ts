import { expect, test } from '@playwright/test'

import { login } from './helpers'

test('admin logs in, manages category and views analytics', async ({ page }) => {
  await login(page, 'e2e-admin@resolveit.test')

  await page.getByRole('link', { name: 'Categories' }).click()
  await page.waitForURL(/\/categories/)
  await page.getByLabel('Category name').fill('E2E New Category')
  await page.getByLabel('Category description').fill('Created in a browser test')
  await page.getByRole('button', { name: 'Add category' }).click()
  await expect(page.getByText('E2E New Category')).toBeVisible()

  await page.getByRole('link', { name: 'Users' }).click()
  await page.waitForURL(/\/users/)
  await expect(page.getByText('E2E Customer')).toBeVisible()

  await expect(page.getByText('E2E Agent')).toBeVisible()

  await page.getByRole('link', { name: 'Analytics' }).click()
  await page.waitForURL(/\/analytics/)
  await expect(page.getByRole('heading', { level: 2, name: 'Analytics' })).toBeVisible()
  await expect(page.getByText('Total tickets')).toBeVisible()
})
