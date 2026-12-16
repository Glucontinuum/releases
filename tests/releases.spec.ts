import { expect, test, type Page } from '@playwright/test'
import type { GitHubRelease } from '../src/services/github'

const releasesUrl = 'https://github.com/Glucontinuum/releases/releases'
const releasesApiUrl = 'https://api.github.com/repos/Glucontinuum/releases/releases'

function release(tag: string, publishedAt: string, prerelease: boolean, apk: string): GitHubRelease {
  return {
    id: Date.parse(publishedAt),
    tag_name: tag,
    name: tag,
    body: '',
    published_at: publishedAt,
    prerelease,
    html_url: `${releasesUrl}/tag/${tag}`,
    assets: [{
      id: 1,
      name: apk,
      browser_download_url: `${releasesUrl}/download/${tag}/${apk}`,
      size: 1024,
      download_count: 0,
    }],
  }
}

const stable = release('glucon-v0.1.234', '2026-12-09T12:37:00Z', false, 'glucon-v0.1.234-production.apk')
const nightly = release('glucon-pre-v0.1.235', '2026-12-10T03:00:00Z', true, 'glucon-pre-v0.1.235.apk')
const legacy = release('v1.4.0', '2026-12-10T09:00:00Z', false, 'Glucontinuum.apk')
const missingProductionApk = release('glucon-v0.1.236', '2026-12-10T12:00:00Z', false, 'glucon-v0.1.236.apk')
const stableDownloadUrl = stable.assets[0].browser_download_url

async function mockReleases(page: Page, releases: GitHubRelease[]) {
  await page.route(releasesApiUrl, (route) =>
    route.fulfill({ json: releases }))
  await page.route('https://raw.githubusercontent.com/Glucontinuum/releases/screenshots/**', (route) =>
    route.fulfill({ status: 404 }))
}

test('the main download selects a normal native APK and keeps the Nightly in history', async ({ page }) => {
  await mockReleases(page, [nightly, legacy, missingProductionApk, stable])
  const [response] = await Promise.all([
    page.waitForResponse(releasesApiUrl),
    page.goto('./'),
  ])
  expect(response.ok()).toBe(true)
  const history = page.locator('#releases')
  await history.getByText('Buscando as últimas versões...', { exact: true }).waitFor({ state: 'hidden' })

  await expect(page.getByRole('link', { name: 'Baixar APK para Android' })).toHaveAttribute('href', stableDownloadUrl)
  const nightlies = history.getByRole('article').filter({ hasText: nightly.tag_name })
  await expect(nightlies.getByText('Pré-lançamento', { exact: true })).toBeVisible()
  await nightlies.locator('summary').click()
  await expect(nightlies.getByRole('link', { name: /\.apk/ })).toBeVisible()
  await expect(history.getByRole('article')).toHaveCount(3)
  await history.getByRole('button', { name: 'Ver mais versões' }).click()
  const production = history.getByRole('article').filter({ hasText: '0.1.234' })
  await expect(production.getByText('Estável')).toBeVisible()
  await expect(production.getByText('Pré-lançamento')).toHaveCount(0)
  await production.locator('summary').click()
  await expect(production.getByRole('link', { name: /production.apk/ })).toHaveAttribute('href', stableDownloadUrl)
  await history.getByRole('button', { name: 'Ver menos versões' }).click()
  await expect(history.getByRole('article')).toHaveCount(3)
})

test('the direct latest download uses the same normal native APK', async ({ page }) => {
  await mockReleases(page, [nightly, stable])
  await page.route(`${releasesUrl}/download/**`, (route) => route.fulfill({ body: '' }))
  await Promise.all([
    page.waitForURL(stableDownloadUrl),
    page.goto('./?download=latest', { waitUntil: 'domcontentloaded' }),
  ])
})

test('the direct download points to history when no normal native APK is available', async ({ page }) => {
  await mockReleases(page, [nightly, legacy, missingProductionApk])
  await page.route(`${releasesUrl}/download/**`, (route) => route.fulfill({ body: '' }))
  await Promise.all([
    page.waitForURL(/\?download=latest#releases$/),
    page.goto('./?download=latest', { waitUntil: 'domcontentloaded' }),
  ])
  await expect(page.getByRole('link', { name: 'Ver versões' })).toHaveAttribute('href', '#releases')
})

test('small screens show the production size, watch shortcut and localized download', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await mockReleases(page, [{ ...stable, assets: [{ ...stable.assets[0], size: 14371694 }] }])
  await page.goto('./')
  await expect(page.getByText('Estável · 0.1.234 · 13,7 MB')).toBeInViewport()
  await expect(page.getByRole('link', { name: 'Baixar APK para Android' })).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Mudar idioma para inglês' }).click()
  await expect(page.getByText('Stable · 0.1.234 · 13.7 MB')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Download Android APK' })).toHaveAttribute('href', stableDownloadUrl)
  await page.getByRole('link', { name: 'Glucon Watch for Zepp' }).click()
  await expect(page.getByRole('heading', { name: 'Glucon Watch' })).toBeInViewport()
})

test('release lookup failure keeps the archive available without inventing a version', async ({ page }) => {
  await page.route(releasesApiUrl, route => route.fulfill({ status: 503 }))
  await page.route('https://raw.githubusercontent.com/**', route => route.abort())
  await page.goto('./')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver versões' })).toHaveAttribute('href', '#releases')
  await expect(page.getByRole('link', { name: 'Todas no GitHub' })).toHaveAttribute('href', releasesUrl)
  await expect(page.locator('#apk-info')).toHaveCount(0)
})
