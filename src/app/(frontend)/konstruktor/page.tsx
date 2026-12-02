import fs from 'fs'
import path from 'path'
import type { Metadata } from 'next'
import Script from 'next/script'
import chrome from '@/content/chrome.json'

export const metadata: Metadata = {
  title: 'Конструктор решения в Битрикс24 за 3 шага — ReglamIT',
  description:
    'Выберите ситуацию, отрасль и процесс и увидите решение-шаблон для Битрикс24: стадии, роботы, скрипты, отчёты, ориентир по цене. Разбор 60 минут бесплатно.',
  alternates: { canonical: 'https://reglamit.ru/konstruktor/' },
}

function withActive(header: string) {
  return header
    .replace('id="nav-bitrix24" href="/bitrix24/" class="nav-link "', 'id="nav-bitrix24" href="/bitrix24/" class="nav-link is-active"')
    .replace('id="nav-konstruktor" href="/konstruktor/" class="nav-drop__link ', 'id="nav-konstruktor" href="/konstruktor/" class="nav-drop__link is-active ')
    .replace('id="m-nav-konstruktor" href="/konstruktor/" class="m-link m-sub "', 'id="m-nav-konstruktor" href="/konstruktor/" class="m-link m-sub is-active"')
    .replace('id="nav-useful-konstruktor" href="/konstruktor/" class="nav-drop__link ', 'id="nav-useful-konstruktor" href="/konstruktor/" class="nav-drop__link is-active ')
    .replace('id="m-nav-useful-konstruktor" href="/konstruktor/" class="m-link m-sub "', 'id="m-nav-useful-konstruktor" href="/konstruktor/" class="m-link m-sub is-active"')
}

export default function KonstruktorPage() {
  const html = fs.readFileSync(path.join(process.cwd(), 'public/konstruktor/main.html'), 'utf8')
  return (
    <>
      <a id="skip" href="#main" className="skip-link">
        Перейти к содержимому
      </a>
      <link rel="stylesheet" href="/assets/konstruktor/konstruktor.css?v=20261122" />
      <div dangerouslySetInnerHTML={{ __html: withActive(chrome.header) }} />
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <div
        dangerouslySetInnerHTML={{
          __html: chrome.footer.replace('Партнёр Битрикс24 · ИИ-автоматизация бизнеса', 'Автоматизируем бизнес с 2010 года'),
        }}
      />
      <Script src="/assets/konstruktor/resolve.js" strategy="afterInteractive" />
      <Script src="/assets/konstruktor/konstruktor.js?v=20261202d" strategy="afterInteractive" />
    </>
  )
}
