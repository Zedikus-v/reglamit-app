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
  if (id === 'nav-oracle') {
    return header.replace(
      'id="nav-oracle" href="/ai-oracle/" class="oracle-pill hidden md:inline-flex"',
      'id="nav-oracle" href="/ai-oracle/" class="oracle-pill hidden md:inline-flex is-active"',
    )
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
