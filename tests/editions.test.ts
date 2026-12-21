// SPDX-License-Identifier: MPL-2.0
import { expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { galleryOrder } from '../src/book'
import { teaShopViews } from '../src/content/memoryArt'
import { verticals } from '../src/content/frames'

test('gallery, thumbnails and phone editions target the correct aspect ratio', async () => {
  expect(new Set(galleryOrder).size).toBe(galleryOrder.length)
  for (const [folder, keys] of [
    ['art', galleryOrder],
    ['thumb', galleryOrder],
    ['portrait', [...verticals, ...teaShopViews]],
  ] as const) {
    const root = 'public/' + folder + '/'
    const paths = readdirSync(root)
      .filter((n) => n.endsWith('.webp'))
      .sort()
    expect(paths).toEqual([...keys].map((k) => k + '.webp').sort())
    while (paths.length)
      await Promise.all(
        paths.splice(0, 12).map(async (name) => {
          const path = root + name
          const { width, height } = await new Bun.Image(Bun.file(path)).metadata()
          if (folder === 'portrait') expect(height, path).toBeGreaterThan(width)
          else expect(width, path).toBeGreaterThan(height)
          if (folder === 'thumb') expect(width, path).toBe(512)
        }),
      )
  }
})
