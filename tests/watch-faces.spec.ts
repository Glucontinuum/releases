import { expect, test } from '@playwright/test'

test('serves the same versioned previews to the site and the Bip 6 catalog', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 840 })
  await page.route('https://api.github.com/**', route => route.fulfill({ json: [] }))
  await page.route('https://raw.githubusercontent.com/**', route => route.abort())
  const [result] = await Promise.all([
    page.waitForResponse(response => response.url().endsWith('/watch-faces/catalog.json')),
    page.goto('./#watch-faces'),
  ])
  expect(result.ok()).toBe(true)
  const catalog = await result.json()

  const section = page.getByRole('region', { name: 'Watch Faces para Zepp' })
  await section.getByRole('status').filter({ hasText: 'Carregando mostradores…' }).waitFor({ state: 'hidden' })
  await expect(section.getByRole('heading', { name: 'Glucon Simple' })).toBeVisible()
  await expect(section.getByRole('heading', { name: 'Watch Faces para Zepp', exact: true })).toBeInViewport()
  await expect(section.getByRole('heading', { name: 'Glucontinuum B' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Versões', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  for (const face of catalog.faces) {
    expect(face.assets.qr).toBeNull()
    const image = section.getByRole('img', { name: 'Prévia do mostrador ' + face.name })
    await image.scrollIntoViewIfNeeded()
    await image.evaluate((preview: HTMLImageElement) => preview.decode())
    await expect(image).toHaveJSProperty('naturalWidth', 390)
    const file = await request.get('./' + face.assets.preview.path)
    expect(file.headers()['content-type']).toContain('image/png')
    expect((await file.body()).length).toBe(face.assets.preview.sizeBytes)
  }
})
