import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const assets = new URL('../src/assets/demo/', import.meta.url)
const capture = JSON.parse(await readFile(new URL('capture.json', assets), 'utf8'))

test('the demo is from a verified Portuguese Android capture', () => {
  assert.equal(capture.status, 'passed')
  assert.equal(capture.renderedFrameVerified, true)
  assert.equal(capture.locale, 'pt-BR')
  assert.match(capture.sourceSha, /^[a-f0-9]{40}$/)
  assert.deepEqual(capture.deviceDimensions, { width: 824, height: 1768 })
  assert.equal(capture.images.length, 4)
})

for (const theme of ['light', 'dark']) {
  for (const screen of ['home', 'prediction']) {
    const file = screen + '-' + theme + '.png'
    test(file + ' matches the original PNG and spotlight geometry', async () => {
      const original = capture.images.find(image => image.filename === theme + '/' + screen + '.png')
      const png = await readFile(new URL(file, assets))
      assert.equal(createHash('sha256').update(png).digest('hex'), original.sha256)
      assert.equal(png.readUInt32BE(16), capture.deviceDimensions.width)
      assert.equal(png.readUInt32BE(20), capture.deviceDimensions.height)
    })
  }
}
