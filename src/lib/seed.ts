import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import type { Payload } from 'payload'

const pagesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/pages')

export async function seedContent(payload: Payload) {
  if (!fs.existsSync(pagesDir)) return
  for (const file of fs.readdirSync(pagesDir)) {
    if (!file.endsWith('.json')) continue
    const data = JSON.parse(fs.readFileSync(path.join(pagesDir, file), 'utf8'))
    const existing = await payload.find({
      collection: 'pages',
      depth: 0,
      limit: 1,
      where: { slug: { equals: data.slug } },
    })
    if (existing.totalDocs > 0) continue
    await payload.create({ collection: 'pages', data })
  }
}
