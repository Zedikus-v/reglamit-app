import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  trailingSlash: true,
  async rewrites() {
    return [
      { source: '/demo-bfl', destination: '/demo-bfl/index.html' },
      { source: '/demo-bfl/', destination: '/demo-bfl/index.html' },
      { source: '/demo-uk', destination: '/demo-uk/index.html' },
      { source: '/demo-uk/', destination: '/demo-uk/index.html' },
      { source: '/prezentaciya-bfl', destination: '/prezentaciya-bfl/index.html' },
      { source: '/prezentaciya-bfl/', destination: '/prezentaciya-bfl/index.html' },
    ]
  },
  async redirects() {
    const legacyPages = [
      'about',
      'ai-agents',
      'ai-automation',
      'ai-oracle',
      'bitrix24',
      'cases',
      'contacts',
      'cookie',
      'industries',
      'personal-data',
      'privacy',
      'uk',
    ]
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/konstruktor.html', destination: '/konstruktor/', permanent: true },
      ...legacyPages.map((page) => ({
        source: `/${page}.html`,
        destination: `/${page}/`,
        permanent: true,
      })),
    ]
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  webpack: (webpackConfig, { isServer }) => {
    if (isServer) {
      webpackConfig.resolve.extensionAlias = {
        '.cjs': ['.cts', '.cjs'],
        '.js': ['.ts', '.tsx', '.js', '.jsx'],
        '.mjs': ['.mts', '.mjs'],
      }
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
