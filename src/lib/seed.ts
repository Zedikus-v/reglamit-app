import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import type { Payload } from 'payload'

const pagesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/pages')

export async function seedContent(payload: Payload) {
  if (!fs.existsSync(pagesDir)) return
  const existing = await payload.count({ collection: 'pages' })
  if (existing.totalDocs > 0) return
  for (const file of fs.readdirSync(pagesDir)) {
    if (!file.endsWith('.json')) continue
    const data = JSON.parse(fs.readFileSync(path.join(pagesDir, file), 'utf8'))
    await payload.create({ collection: 'pages', data })
  }
}
