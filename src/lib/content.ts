import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '@payload-config'
const dirname = path.dirname(fileURLToPath(import.meta.url))
const pagesDir = path.resolve(dirname, '../content/pages')

export type PageContent = {
  slug: string
  title: string
  description: string
  html: string
}

type Settings = {
  phone?: string | null
  phoneTel?: string | null
  email?: string | null
  policyEmail?: string | null
  telegram?: string | null
}

const defaults: Required<Settings> = {
  phone: '8 912 446 76 58',
  phoneTel: '+79124467658',
  email: 'volhin777@yandex.ru',
  policyEmail: 'leadagency@internet.ru',
  telegram: 'https://telegram.me/volhinalex',
}

function readFilePage(slug: string): PageContent | null {
  const file = path.join(pagesDir, `${slug}.json`)
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8')) as PageContent
}

export function listSlugs() {
  return fs.readdirSync(pagesDir).filter((file) => file.endsWith('.json')).map((file) => file.replace(/\.json$/, ''))
}

function applySettings(html: string, settings: Settings) {
  const tel = settings.phoneTel || defaults.phoneTel
  return html
    .replaceAll(defaults.phone, settings.phone || defaults.phone)
    .replaceAll('+79124467658', tel)
    .replaceAll('79124467658', tel.replace(/^\+/, ''))
    .replaceAll(defaults.email, settings.email || defaults.email)
    .replaceAll(defaults.policyEmail, settings.policyEmail || defaults.policyEmail)
    .replaceAll(defaults.telegram, settings.telegram || defaults.telegram)
}

export async function getPage(slug: string): Promise<PageContent | null> {
  const fallback = readFilePage(slug)
  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'pages',
      depth: 0,
      limit: 1,
      where: { slug: { equals: slug } },
    })
    const doc = found.docs[0]
    const settings = (await payload.findGlobal({ slug: 'settings' })) as Settings
    const source = doc?.html ? { slug, title: doc.title, description: doc.description || '', html: doc.html } : fallback
    if (!source) return null
    return { ...source, html: applySettings(source.html, settings) }
  } catch {
    return fallback
  }
}
