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
  'ai-oracle': 'nav-oracle',
}

function withActive(header: string, slug: string) {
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
      .replace(`id="${item[0]}" href="${item[1]}" class="nav-drop__link "`, `id="${item[0]}" href="${item[1]}" class="nav-drop__link is-active"`)
      .replace(`id="${item[2]}" href="${item[1]}" class="m-link m-sub "`, `id="${item[2]}" href="${item[1]}" class="m-link m-sub is-active"`)
  }
  if (slug === 'bitrix24') {
    return header
      .replace('id="nav-bitrix24" href="/bitrix24/" class="nav-link "', 'id="nav-bitrix24" href="/bitrix24/" class="nav-link is-active"')
      .replace('id="nav-bitrix-impl" href="/bitrix24/" class="nav-drop__link "', 'id="nav-bitrix-impl" href="/bitrix24/" class="nav-drop__link is-active"')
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
