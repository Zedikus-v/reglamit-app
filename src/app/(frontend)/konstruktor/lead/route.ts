import { getPayload } from 'payload'
import config from '@payload-config'
import { NextResponse } from 'next/server'

const hits = new Map<string, number[]>()

function clean(value: unknown, max: number) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, max)
}

export async function POST(request: Request) {
  const data = await request.json().catch(() => null)
  if (!data || typeof data !== 'object') return NextResponse.json({ ok: false, error: 'json' }, { status: 400 })
  if (data.website) return NextResponse.json({ ok: true })

  const name = clean(data.name, 80)
  const phone = clean(data.phone, 40)
  if (!name || phone.replace(/\D/g, '').length < 10 || !data.consent_at) {
    return NextResponse.json({ ok: false, error: 'fields' }, { status: 422 })
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((ts) => ts > now - 10 * 60 * 1000)
  if (recent.length >= 5) return NextResponse.json({ ok: false, error: 'rate' }, { status: 429 })
  recent.push(now)
  hits.set(ip, recent)

  const title = clean(data.title, 300)
  const comment = [
    title && `Решение: ${title}`,
    `Ситуация: ${clean(data.situation, 40)}`,
    `Отрасль: ${clean(data.industry, 40)}`,
    clean(data.industry_other, 80) && `Своя отрасль: ${clean(data.industry_other, 80)}`,
    `Процесс: ${clean(data.process, 40)}`,
    `Ссылка: ${clean(data.share_url, 500)}`,
    `Как связаться: ${clean(data.contact, 40)}`,
    clean(data.email, 120) && `E-mail: ${clean(data.email, 120)}`,
    clean(data.comment, 1000) && `Комментарий: ${clean(data.comment, 1000)}`,
    `Точка входа: ${clean(data.from, 80)}`,
    `UTM: ${clean(data.utm_source, 80)} / ${clean(data.utm_medium, 80)} / ${clean(data.utm_campaign, 80)}`,
    `Согласие ПД: ${clean(data.consent_at, 80)}, редакция ${clean(data.consent_version, 40)}`,
  ]
    .filter(Boolean)
    .join('\n')

  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'leads',
      data: {
        name,
        phone,
        company: clean(data.company, 120),
        topic: title ? `Конструктор: ${title}` : 'Конструктор: выбор не сделан',
        comment,
        page: clean(data.page_url, 500) || '/konstruktor/',
      },
    })
  } catch {
    return NextResponse.json({ ok: false, error: 'delivery' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
