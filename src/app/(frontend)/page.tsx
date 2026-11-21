import type { Metadata } from 'next'
import React from 'react'
import { SitePage } from '@/components/SitePage'
import { getPage } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('home')
  return { title: page?.title, description: page?.description }
}

export default async function HomePage() {
  const page = await getPage('home')
  if (!page) return null
  return <SitePage page={page} />
}
