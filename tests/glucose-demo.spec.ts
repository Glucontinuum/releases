import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('https://api.github.com/**', route => route.fulfill({ json: [] }))
})

test.describe('mobile demo', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 820 } })

  for (const width of [320, 390, 412]) {
    test('the highlighted estimate opens and returns by touch at ' + width + 'px', async ({ page }) => {
      await page.setViewportSize({ width, height: 820 })
      await page.goto('./#demo')
      const demo = page.locator('#demo')
      const image = demo.locator('img:visible')
      await expect(demo.getByRole('button')).toHaveCount(1)
      await expect(image).toHaveAttribute('src', /home-light\.png/)
      const spotlight = demo.locator('span[aria-hidden="true"]')
      await expect(spotlight).not.toHaveCSS('box-shadow', 'none')
      await expect(image).toBeInViewport({ ratio: 0.99 })
      const box = (await image.boundingBox())!
      const focus = (await spotlight.boundingBox())!
      expect((focus.y - box.y) / box.height).toBeCloseTo(340 / 1768, 2)
      expect(focus.height / box.height).toBeCloseTo(96 / 1768, 2)
      expect(box.width).toBeGreaterThan(250)
      expect(box.height / box.width).toBeCloseTo(1768 / 824, 2)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height * 0.22)
      await expect(image).toHaveAttribute('src', /prediction-light\.png/)
      await expect(spotlight).toHaveCount(0)
      await expect(demo.getByRole('button')).toHaveAccessibleDescription(/faixa de incerteza/)
      await page.touchscreen.tap(box.x + box.width * 0.068, box.y + box.height * 0.063)
      await expect(image).toHaveAttribute('src', /home-light\.png/)
    })
  }
})

test('opening the estimate from the top brings the graph into view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('./')
  const image = page.locator('#demo img:visible')
  await expect(image).toBeVisible()
  const box = (await image.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.22)
  await expect(image).toHaveAttribute('src', /prediction-light\.png/)
  await expect(image).toBeInViewport({ ratio: 0.99 })
})

test('keeps the chosen screen on theme and language changes, with keyboard access', async ({ page }) => {
  await page.goto('./')
  const button = page.locator('#demo button')
  await expect(button).toHaveAccessibleName('Toque em “Estimativa +30 min”')
  await button.press('Enter')
  await expect(button).toBeFocused()
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click()
  await page.getByRole('button', { name: 'Mudar idioma para inglês' }).click()
  await expect(button).toHaveAccessibleName('Tap the arrow to go back')
  await expect(button.locator('img:visible')).toHaveAttribute('src', /prediction-dark\.png/)
  await button.press('Space')
  await expect(button.locator('img:visible')).toHaveAttribute('src', /home-dark\.png/)
  await expect(button).toHaveAccessibleDescription(/120 mg\/dL/)
})

test('the demo stays on Home until requested and needs no remote catalogue', async ({ page }) => {
  const remote: string[] = []
  page.on('request', request => {
    if (request.url().includes('/screenshots/')) remote.push(request.url())
  })
  await page.clock.install()
  await page.goto('./')
  const image = page.locator('#demo img:visible')
  await expect(image).toHaveJSProperty('naturalWidth', 824)
  await page.clock.fastForward(60000)
  await expect(image).toHaveAttribute('src', /home-light\.png/)
  expect(remote).toEqual([])
})

test('a failed screenshot leaves the download area usable', async ({ page }) => {
  await page.route('**/prediction-light.png', route => route.abort())
  await page.goto('./')
  await expect(page.getByRole('link', { name: 'Ver versões' })).toBeVisible()
  await expect(page.locator('#demo')).toHaveCount(0)
})
