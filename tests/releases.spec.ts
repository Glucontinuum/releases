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

// The tag and APK both look stable. Only the GitHub prerelease flag distinguishes this build.
const productionPreview = release('glucon-v0.2.005', '2026-12-12T12:00:00Z', true, 'glucon-v0.2.005-production.apk')

test('a newer production APK marked as pre-release stays in history, not the main download', async ({ page }) => {
  const published = release('glucon-v0.2.003', '2026-12-11T12:00:00Z', false, 'glucon-v0.2.003-production.apk')
  await mockReleases(page, [productionPreview, published])
  await page.goto('./')
  await expect(page.getByRole('link', { name: /Baixar APK/ })).toHaveAttribute('href', published.assets[0].browser_download_url)
  const preview = page.locator('#releases').getByRole('article').filter({ hasText: '0.2.005' })
  await expect(preview.getByText('Pré-lançamento', { exact: true })).toBeVisible()
  await expect(preview.locator('a[href$=".apk"]')).toHaveAttribute('href', productionPreview.assets[0].browser_download_url)
})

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

  await expect(page.getByRole('link', { name: `Baixar APK ${stable.tag_name}` })).toHaveAttribute('href', stableDownloadUrl)
  const nightlies = history.getByRole('article').filter({ hasText: nightly.tag_name })
  await expect(nightlies.getByText('Pré-lançamento', { exact: true })).toBeVisible()
  await expect(nightlies.getByRole('link', { name: /\.apk/ })).toBeVisible()
  await expect(history.getByRole('article').filter({ hasText: stable.tag_name })
    .getByText('Pré-lançamento', { exact: true })).toHaveCount(0)
})

test('the direct latest download uses the same normal native APK', async ({ page }) => {
  await mockReleases(page, [productionPreview, nightly, stable])
  await page.route(`${releasesUrl}/download/**`, (route) => route.fulfill({ body: '' }))
  await Promise.all([
    page.waitForURL(stableDownloadUrl),
    page.goto('./?download=latest', { waitUntil: 'domcontentloaded' }),
  ])
})

test('the direct download points to history when no normal native APK is available', async ({ page }) => {
  await mockReleases(page, [productionPreview, nightly, legacy, missingProductionApk])
  await page.route(`${releasesUrl}/download/**`, (route) => route.fulfill({ body: '' }))
  await Promise.all([
    page.waitForURL(/\?download=latest#releases$/),
    page.goto('./?download=latest', { waitUntil: 'domcontentloaded' }),
  ])
  await expect(page.getByRole('link', { name: 'Ver versões' })).toHaveAttribute('href', '#releases')
})
