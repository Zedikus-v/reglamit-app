import chrome from '@/content/chrome.json'
import type { PageContent } from '@/lib/content'

const navActive: Record<string, string> = {
  bitrix24: 'nav-bitrix24',
  'ai-agents': 'nav-ai-agents',
  'ai-automation': 'nav-ai-automation',
  industries: 'nav-industries',
  uk: 'nav-industries',
  cases: 'nav-cases',
  about: 'nav-about',
  uslugi: 'nav-uslugi',
  'ai-oracle': 'nav-oracle',
}

const serviceNav: Record<string, [string, string, string]> = {
  uslugi: ['nav-svc-all', '/uslugi/', 'm-nav-svc-all'],
  bitrix24: ['nav-svc-turnkey', '/bitrix24/', 'm-nav-svc-turnkey'],
  'vnedrenie-crm-dlya-malogo-biznesa': ['nav-svc-small', '/vnedrenie-crm-dlya-malogo-biznesa/', 'm-nav-svc-small'],
  'tekhnicheskoe-zadanie-bitrix24': ['nav-svc-tz', '/tekhnicheskoe-zadanie-bitrix24/', 'm-nav-svc-tz'],
  'nastroyka-bitrix': ['nav-svc-setup', '/nastroyka-bitrix/', 'm-nav-svc-setup'],
  'audit-bitrix24': ['nav-svc-audit', '/audit-bitrix24/', 'm-nav-svc-audit'],
  'integraciya-s-bitrix': ['nav-svc-integrations', '/integraciya-s-bitrix/', 'm-nav-svc-integrations'],
  'tekhnicheskaya-podderzhka-bitrix24': ['nav-svc-support', '/tekhnicheskaya-podderzhka-bitrix24/', 'm-nav-svc-support'],
  'dorabotka-i-razvitie': ['nav-svc-custom', '/dorabotka-i-razvitie/', 'm-nav-svc-custom'],
  'bi-analitika-i-dashbord-rukovoditelya': ['nav-svc-bi', '/bi-analitika-i-dashbord-rukovoditelya/', 'm-nav-svc-bi'],
  'otdel-kontrolya-kachestva': ['nav-svc-qa', '/otdel-kontrolya-kachestva/', 'm-nav-svc-qa'],
  'obuchenie-bitrix': ['nav-svc-train', '/obuchenie-bitrix/', 'm-nav-svc-train'],
  'kupit-licenzii': ['nav-svc-license', '/kupit-licenzii/', 'm-nav-svc-license'],
}

const integrationNav = new Set([
  'integracii',
  'integraciya-bitrix-s-1c',
  'integraciya-bitrix-s-telefoniey',
  'integraciya-bitrix-s-telegram',
  'integraciya-bitrix-s-wa',
  'integraciya-bitrix-s-vk',
  'integratsiya-bitriks-s-e-mail-rassylkami',
  'integraciya-sayta-s-bitrix',
  'integraciya-bitriks-s-wordpress',
  'integraciya-bitriks-s-tilda',
  'integratsiya-bitriks-s-ozon',
  'integraciya-bitrix-s-yandex-direct',
  'integraciya-bitriks-s-yandex-metrikoy',
  'integraciya-bitriks-s-unisender',
  'integratsiya-bitriks-s-headhunter',
  'integraciya-crm-s-servisami',
])

function markService(header: string, slug: string) {
  const item = serviceNav[slug] || (integrationNav.has(slug) ? serviceNav['integraciya-s-bitrix'] : null)
  if (!item) return header
  return header
    .replace('id="nav-uslugi" href="/uslugi/" class="nav-link "', 'id="nav-uslugi" href="/uslugi/" class="nav-link is-active"')
    .replace(`id="${item[0]}" href="${item[1]}" class="nav-drop__link `, `id="${item[0]}" href="${item[1]}" class="nav-drop__link is-active `)
    .replace(`id="${item[2]}" href="${item[1]}" class="m-link m-sub "`, `id="${item[2]}" href="${item[1]}" class="m-link m-sub is-active"`)
}

function markIndustry(header: string, slug: string) {
  const item = {
    industries: ['nav-ind-all', '/industries/', 'm-nav-ind-all'],
    uk: ['nav-ind-uk', '/uk/', 'm-nav-ind-uk'],
  }[slug]
  if (!item) return header
  return header
    .replace(`id="${item[0]}" href="${item[1]}" class="nav-drop__link `, `id="${item[0]}" href="${item[1]}" class="nav-drop__link is-active `)
    .replace(`id="${item[2]}" href="${item[1]}" class="m-link m-sub "`, `id="${item[2]}" href="${item[1]}" class="m-link m-sub is-active"`)
}

function withActive(header: string, slug: string) {
  if (slug === 'poleznoe') {
    return header
      .replace('id="nav-useful" href="/poleznoe/" class="nav-link "', 'id="nav-useful" href="/poleznoe/" class="nav-link is-active"')
      .replace('id="nav-useful-all" href="/poleznoe/" class="nav-drop__link ', 'id="nav-useful-all" href="/poleznoe/" class="nav-drop__link is-active ')
      .replace('id="m-nav-useful" href="/poleznoe/" class="m-link m-sub "', 'id="m-nav-useful" href="/poleznoe/" class="m-link m-sub is-active"')
  }
  header = markIndustry(markService(header, slug), slug)
  const id = navActive[slug]
  if (!id) return header
  if (slug === 'ai-agents' || slug === 'ai-automation' || slug === 'ai-oracle') {
    const item = {
      'ai-agents': ['nav-ai-agents', '/ai-agents/', 'm-nav-ai-agents'],
      'ai-automation': ['nav-ai-automation', '/ai-automation/', 'm-nav-ai-automation'],
      'ai-oracle': ['nav-oracle', '/ai-oracle/', 'm-nav-oracle'],
    }[slug]
    return header
      .replace('id="nav-ai" class="nav-link "', 'id="nav-ai" class="nav-link is-active"')
      .replace(`id="${item[0]}" href="${item[1]}" class="nav-drop__link `, `id="${item[0]}" href="${item[1]}" class="nav-drop__link is-active `)
      .replace(`id="${item[2]}" href="${item[1]}" class="m-link m-sub "`, `id="${item[2]}" href="${item[1]}" class="m-link m-sub is-active"`)
  }
  if (slug === 'bitrix24') {
    return header
      .replace('id="nav-bitrix24" href="/bitrix24/" class="nav-link "', 'id="nav-bitrix24" href="/bitrix24/" class="nav-link is-active"')
      .replace('id="nav-bitrix-impl" href="/bitrix24/" class="nav-drop__link ', 'id="nav-bitrix-impl" href="/bitrix24/" class="nav-drop__link is-active ')
      .replace('id="m-nav-bitrix24" href="/bitrix24/" class="m-link m-sub "', 'id="m-nav-bitrix24" href="/bitrix24/" class="m-link m-sub is-active"')
  }
  return header
    .replace(`id="${id}" href="/${slug === 'uk' ? 'industries' : slug}/" class="nav-link "`, `id="${id}" href="/${slug === 'uk' ? 'industries' : slug}/" class="nav-link is-active"`)
    .replace(`id="m-${id}" href="/${slug === 'uk' ? 'industries' : slug}/" class="m-link "`, `id="m-${id}" href="/${slug === 'uk' ? 'industries' : slug}/" class="m-link is-active"`)
}

export function SitePage({ page }: { page: PageContent }) {
  return (
    <>
      <a id="skip" href="#main" className="skip-link">
        Перейти к содержимому
      </a>
      <div dangerouslySetInnerHTML={{ __html: withActive(chrome.header, page.slug) }} />
      <main id="main" dangerouslySetInnerHTML={{ __html: page.html }} />
      <div dangerouslySetInnerHTML={{ __html: chrome.footer }} />
    </>
  )
}
