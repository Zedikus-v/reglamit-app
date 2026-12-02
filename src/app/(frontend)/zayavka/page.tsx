import type { Metadata } from 'next'
import React from 'react'
import chrome from '@/content/chrome.json'

export const metadata: Metadata = {
  title: 'Ваша заявка принята — ReglamIT',
  robots: { index: false, follow: false },
}

export default function ZayavkaPage() {
  return (
    <>
      <a id="skip" href="#main" className="skip-link">
        Перейти к содержимому
      </a>
      <div dangerouslySetInnerHTML={{ __html: chrome.header }} />
      <main id="main" className="thanks">
        <div className="thanks-box">
          <h1 className="h1">Ваша заявка принята</h1>
          <p className="mt-6 text-lg md:text-xl text-muted">
            Сейчас с вами свяжется живой человек, а пока переходите в Max или Телеграм.
          </p>
          <div className="thanks-actions">
            <a className="thanks-btn" href="https://max.ru/se14257069_bot">
              Max
            </a>
            <a className="thanks-btn thanks-btn-tg" href="https://telegram.me/reglamitai_bot">
              Телеграм
            </a>
          </div>
        </div>
      </main>
      <div dangerouslySetInnerHTML={{ __html: chrome.footer }} />
      <style>{`
        .thanks{min-height:calc(100vh - 72px);display:flex;align-items:center;padding:128px 20px 88px}
        .thanks-box{width:min(760px,100%);margin:0 auto;text-align:center}
        .thanks-box p{max-width:640px;margin-left:auto;margin-right:auto}
        .thanks-actions{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;margin-top:36px}
        .thanks-btn{display:inline-flex;align-items:center;justify-content:center;min-width:260px;min-height:76px;padding:0 36px;border-radius:18px;background:#2f6bff;color:#fff;font-size:24px;font-weight:700;letter-spacing:-0.02em;box-shadow:0 12px 30px rgba(47,107,255,.28)}
        .thanks-btn-tg{background:#0b1b4d;box-shadow:0 12px 30px rgba(11,27,77,.18)}
        .thanks-btn:hover{filter:brightness(1.08)}
      `}</style>
    </>
  )
}
