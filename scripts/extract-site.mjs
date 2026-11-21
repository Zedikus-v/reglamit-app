import fs from 'fs'
import path from 'path'

const backup = 'C:\\cursor\\reglamit-static-backup'
const root = 'C:\\cursor\\reglamit-app'
const pagesDir = path.join(root, 'src', 'content', 'pages')
const publicDir = path.join(root, 'public')

const skipDirs = new Set(['demo-bfl', 'demo-uk', 'assets', 'src', 'public', 'node_modules'])

function rewriteUrl(url) {
  if (!url || /^(https?:|mailto:|tel:|#|\/\/)/i.test(url)) return url
  let value = url.replace(/^(?:\.\/|(?:\.\.\/)+)/, '')
  if (value === '') return '/'
  if (!value.startsWith('/')) value = `/${value}`
  return value
}

function rewriteHtml(html) {
  return html
    .replace(/\s(href|src)="([^"]*)"/g, (_, attr, url) => ` ${attr}="${rewriteUrl(url)}"`)
    .replace(/\s(href|src)='([^']*)'/g, (_, attr, url) => ` ${attr}='${rewriteUrl(url)}'`)
}

function extract(html, start, end) {
  const from = html.indexOf(start)
  const to = html.indexOf(end, from)
  if (from < 0 || to < 0) throw new Error(`Missing ${start}`)
  return html.slice(from, to + end.length)
}

function meta(html, name) {
  const match = html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))
  return match ? match[1] : ''
}

function titleOf(html) {
  const match = html.match(/<title>([^<]*)<\/title>/)
  return match ? match[1] : 'ReglamIT'
}

fs.mkdirSync(pagesDir, { recursive: true })
fs.cpSync(path.join(backup, 'assets'), path.join(publicDir, 'assets'), { recursive: true })
fs.cpSync(path.join(backup, 'demo-bfl'), path.join(publicDir, 'demo-bfl'), { recursive: true })
fs.cpSync(path.join(backup, 'demo-uk'), path.join(publicDir, 'demo-uk'), { recursive: true })
fs.copyFileSync(
  path.join(backup, 'yandex_90dff8666f1d4437.html'),
  path.join(publicDir, 'yandex_90dff8666f1d4437.html'),
)

const home = fs.readFileSync(path.join(backup, 'index.html'), 'utf8')
const header = rewriteHtml(extract(home, '<header', '</header>')).replace(/\sclass="nav-link is-active"/g, ' class="nav-link"').replace(/\sclass="m-link is-active"/g, ' class="m-link"').replace(/\sclass="oracle-pill hidden md:inline-flex is-active"/g, ' class="oracle-pill hidden md:inline-flex"')
const footer = rewriteHtml(extract(home, '<footer', '</footer>'))
fs.mkdirSync(path.join(root, 'src', 'content'), { recursive: true })
fs.writeFileSync(path.join(root, 'src', 'content', 'chrome.json'), JSON.stringify({ header, footer }))

const files = [{ slug: 'home', file: path.join(backup, 'index.html') }]
for (const entry of fs.readdirSync(backup, { withFileTypes: true })) {
  if (!entry.isDirectory() || skipDirs.has(entry.name) || entry.name.startsWith('.')) continue
  const page = path.join(backup, entry.name, 'index.html')
  if (fs.existsSync(page)) files.push({ slug: entry.name, file: page })
}

for (const item of files) {
  const html = fs.readFileSync(item.file, 'utf8')
  const main = rewriteHtml(extract(html, '<main', '</main>'))
  const inner = main.replace(/^<main[^>]*>/, '').replace(/<\/main>$/, '')
  fs.writeFileSync(
    path.join(pagesDir, `${item.slug}.json`),
    JSON.stringify({
      slug: item.slug,
      title: titleOf(html),
      description: meta(html, 'description'),
      html: inner.trim(),
    }),
  )
  console.log('page', item.slug)
}

console.log('extracted', files.length)
