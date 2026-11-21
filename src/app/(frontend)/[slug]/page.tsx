import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { SitePage } from '@/components/SitePage'
import { getPage, listSlugs } from '@/lib/content'

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return listSlugs()
    .filter((slug) => slug !== 'home')
    .map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const page = await getPage(slug)
  return { title: page?.title, description: page?.description }
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = await getPage(slug)
  if (!page) notFound()
  return <SitePage page={page} />
}
