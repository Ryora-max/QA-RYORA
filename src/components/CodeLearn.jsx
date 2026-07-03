import { useState } from 'react'
import {
  Lock, X, BookOpen, Code2, Server, Globe, FileText, Shield, Eye,
  Gauge, Smartphone, Search, AlertTriangle, FileCode, Terminal,
  ChevronDown, ChevronUp, Database, Zap, Sparkles, ArrowRight, CheckCircle2
} from 'lucide-react'

const AUTH = { user: 'ryora', pass: '132123Qq' }

const SECTIONS = [
  {
    id: 'overview',
    title: 'Overview Arsitektur',
    icon: BookOpen,
    description: 'Penjelasan keseluruhan arsitektur aplikasi RYORA QA',
    content: [
      {
        title: 'Apa itu RYORA QA?',
        body: `RYORA QA adalah aplikasi full-stack untuk automated testing website.

Arsitektur:
• Frontend: React 18 + Vite + TailwindCSS (port 3000)
• Backend: Express.js + Puppeteer (port 3002)
• Komunikasi: SSE (Server-Sent Events) untuk real-time progress
• Export: XLSX library untuk laporan Excel

Alur kerja:
1. User input URL di frontend
2. Frontend POST ke /api/test
3. Backend buka Chrome Headless via Puppeteer
4. Backend jalankan 9 kategori tes
5. Hasil dikirim real-time via SSE
6. Frontend tampilkan progress live
7. User download report Excel/JSON`
      }
    ]
  },
  {
    id: 'frontend',
    title: 'Frontend (React)',
    icon: Globe,
    description: 'Penjelasan komponen dan logika frontend',
    files: [
      {
        path: 'src/App.jsx',
        icon: Code2,
        functions: [
          {
            name: 'App()',
            desc: 'Komponen utama aplikasi. Mengelola state: url, testing, progress, statusMsg, categories, results, error, expandedCategory.',
            code: `const [url, setUrl] = useState('')
const [testing, setTesting] = useState(false)
const [progress, setProgress] = useState(0)
const [categories, setCategories] = useState([])
const [results, setResults] = useState(null)`
          },
          {
            name: 'handleTest()',
            desc: `Fungsi utama untuk menjalankan tes. Mengirim POST ke /api/test, lalu membaca SSE stream secara real-time.

Alur:
1. POST ke /api/test dengan body { url }
2. Baca response body sebagai stream (reader.read())
3. Parse setiap baris yang dimulai dengan "data: "
4. Update UI berdasarkan type event: status, category, complete, error`,
            code: `const response = await fetch('/api/test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url }),
})

const reader = response.body.getReader()
const decoder = new TextDecoder()

while (true) {
  const { done, value } = await reader.read()
  if (done) break
  buffer += decoder.decode(value, { stream: true })
  // Parse SSE events...
}`
          },
          {
            name: 'handleExportExcel()',
            desc: `Menghasilkan file Excel dengan 2 sheet:
1. "QA Report" — tabel detail test case (No, Modul, Scenario, Pre-Conditions, Test Steps, Expected Result, Actual Result, Test Date, Status, Remark, Development Fixing)
2. "Category Scores" — ringkasan skor per kategori

Menggunakan XLSX.utils.aoa_to_sheet() untuk membuat sheet dari array of arrays.`,
            code: `const wb = XLSX.utils.book_new()
const ws = XLSX.utils.aoa_to_sheet(sheetData)
ws['!cols'] = [{ wch: 5 }, { wch: 20 }, ...]
XLSX.utils.book_append_sheet(wb, ws, 'QA Report')
XLSX.writeFile(wb, fileName)`
          },
          {
            name: 'handleExportJSON()',
            desc: 'Mengunduh hasil tes dalam format JSON. Membuat Blob dari results object dan trigger download via anchor click.',
            code: `const blob = new Blob([JSON.stringify(results, null, 2)], 
  { type: 'application/json' })
const a = document.createElement('a')
a.href = URL.createObjectURL(blob)
a.download = 'QA-Report-' + date + '.json'
a.click()`
          },
          {
            name: 'handleReset()',
            desc: 'Reset semua state ke kondisi awal: url kosong, results null, categories kosong, progress 0.',
            code: `setUrl(''); setResults(null); setCategories([])
setProgress(0); setStatusMsg(''); setError('')`
          },
          {
            name: 'CATEGORY_ICONS',
            desc: 'Object mapping nama kategori tes ke icon Lucide. Digunakan untuk menampilkan icon yang sesuai di UI.',
            code: `const CATEGORY_ICONS = {
  'Performance': Gauge,
  'Console Errors': AlertTriangle,
  'Broken Links & Resources': Search,
  'Accessibility': Eye,
  'SEO': Search,
  'Security': Shield,
  'Responsive Design': Smartphone,
  'Forms & Inputs': FileText,
  'Content Quality': FileText,
}`
          },
          {
            name: 'STATUS_STYLES',
            desc: 'Object mapping status tes (pass/warn/fail/error) ke style Tailwind: bg, border, text, icon, badge class.',
            code: `const STATUS_STYLES = {
  pass: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: CheckCircle2 },
  warn: { bg: 'bg-amber-50', text: 'text-amber-700', icon: AlertTriangle },
  fail: { bg: 'bg-red-50', text: 'text-red-700', icon: XCircle },
}`
          }
        ]
      },
      {
        path: 'src/index.css',
        icon: FileText,
        functions: [
          {
            name: '@tailwind directives',
            desc: 'File CSS utama yang mengkonfigurasi TailwindCSS. @tailwind base, @tailwind components, @tailwind utilities.',
            code: `@tailwind base;
@tailwind components;
@tailwind utilities;`
          },
          {
            name: '.card class',
            desc: 'Class reusable untuk card component: bg-white, rounded-2xl, shadow-sm, border, padding.',
            code: `.card {
  @apply bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6;
}`
          },
          {
            name: '.badge classes',
            desc: 'Class untuk badge status: badge-pass (hijau), badge-fail (merah), badge-pending (kuning), badge-critical (merah tua).',
            code: `.badge-pass {
  @apply bg-emerald-50 text-emerald-700 border border-emerald-200;
}`
          }
        ]
      },
      {
        path: 'vite.config.js',
        icon: Terminal,
        functions: [
          {
            name: 'defineConfig()',
            desc: `Konfigurasi Vite:
• plugin: react() — enable React Fast Refresh
• server.port: 3000 — port frontend
• server.open: true — auto buka browser
• server.proxy: forward /api ke backend port 3002`,
            code: `export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
    },
  },
})`
          }
        ]
      }
    ]
  },
  {
    id: 'backend',
    title: 'Backend (Express)',
    icon: Server,
    description: 'Server Express dan API endpoint',
    files: [
      {
        path: 'server/index.js',
        icon: Server,
        functions: [
          {
            name: 'Express setup',
            desc: `Entry point backend. Setup Express dengan:
• cors() — izinkan cross-origin request
• express.json() — parse JSON body
• POST /api/test — endpoint utama untuk tes`,
            code: `import express from 'express'
import cors from 'cors'
import { runAutomatedTests } from './tester.js'

const app = express()
const PORT = 3002
app.use(cors())
app.use(express.json())`
          },
          {
            name: 'POST /api/test',
            desc: `Endpoint utama. Menerima URL dari frontend, set SSE headers, panggil runAutomatedTests().

SSE (Server-Sent Events):
• Set header Content-Type: text/event-stream
• Set header Cache-Control: no-cache
• Set header Connection: keep-alive
• Kirim data dengan format: "data: {JSON}\\n\\n"`,
            code: `app.post('/api/test', (req, res) => {
  const { url } = req.body
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })
  
  const sendEvent = (data) => {
    res.write('data: ' + JSON.stringify(data) + '\\n\\n')
  }
  
  runAutomatedTests(url, sendEvent)
    .then(results => {
      sendEvent({ type: 'complete', results })
      res.end()
    })
})`
          }
        ]
      },
      {
        path: 'server/tester.js',
        icon: Zap,
        functions: [
          {
            name: 'runAutomatedTests(url, sendEvent)',
            desc: `Fungsi inti yang menjalankan semua tes. Alur:

1. Launch Puppeteer browser (headless: true)
2. Buat new page, set viewport 1920x1080
3. Setup listener: console messages, page errors, failed requests
4. Navigasi ke URL (waitUntil: networkidle2)
5. Tunggu 2 detik untuk loading dinamis
6. Loop 9 kategori tes:
   - Performance, Console Errors, Broken Links
   - Accessibility, SEO, Security
   - Responsive, Forms, Content
7. Setiap hasil tes di-enrich dengan detail via enrichTest()
8. Kirim hasil via SSE
9. Hitung total score berdasarkan weight
10. Close browser`,
            code: `const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
})

const page = await browser.newPage()
await page.setViewport({ width: 1920, height: 1080 })

// Listeners
page.on('console', msg => consoleMessages.push(...))
page.on('pageerror', err => pageErrors.push(...))
page.on('requestfailed', req => failedRequests.push(...))

// Navigate
await page.goto(url, { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 2000))

// Run tests
for (const cat of testCategories) {
  const catResults = await cat.fn()
  catResults.tests = catResults.tests.map(t => enrichTest(cat.name, t))
  sendEvent({ type: 'category', category: catResults })
}`
          },
          {
            name: 'Test Categories Array',
            desc: `Array berisi 9 kategori tes dengan weight (bobot skor):

• Performance (15%) — testPerformance
• Console Errors (10%) — testConsoleErrors
• Broken Links & Resources (15%) — testBrokenLinks
• Accessibility (20%) — testAccessibility
• SEO (10%) — testSEO
• Security (10%) — testSecurity
• Responsive Design (10%) — testResponsive
• Forms & Inputs (5%) — testForms
• Content Quality (5%) — testContent

Total weight = 100. Skor akhir = sum(score * weight) / 100`,
            code: `const testCategories = [
  { name: 'Performance', fn: () => testPerformance(...), weight: 15 },
  { name: 'Console Errors', fn: () => testConsoleErrors(...), weight: 10 },
  { name: 'Broken Links & Resources', fn: () => testBrokenLinks(...), weight: 15 },
  { name: 'Accessibility', fn: () => testAccessibility(...), weight: 20 },
  { name: 'SEO', fn: () => testSEO(...), weight: 10 },
  { name: 'Security', fn: () => testSecurity(...), weight: 10 },
  { name: 'Responsive Design', fn: () => testResponsive(...), weight: 10 },
  { name: 'Forms & Inputs', fn: () => testForms(...), weight: 5 },
  { name: 'Content Quality', fn: () => testContent(...), weight: 5 },
]`
          },
          {
            name: 'enrichTest(categoryName, test)',
            desc: `Fungsi yang menambahkan detail lengkap ke setiap test result:
• scenario — nama deskriptif tes
• preConditions — kondisi sebelum tes
• testSteps — langkah-langkah tes
• expectedResult — hasil yang diharapkan
• actualResult — hasil aktual (value + message)

Diimpor dari testDetails.js.`,
            code: `catResults.tests = catResults.tests.map(t => 
  enrichTest(cat.name, t)
)`
          }
        ]
      },
      {
        path: 'server/testDetails.js',
        icon: Database,
        functions: [
          {
            name: 'testDetails object',
            desc: `Object besar berisi detail lengkap untuk setiap test case di setiap kategori.

Struktur:
testDetails = {
  'Performance': {
    'Page Load Time': {
      scenario: 'Pengukuran Waktu Muat Halaman',
      preConditions: 'Browser Chrome Headless...',
      testSteps: '1. Buka browser...',
      expectedResult: 'Halaman harus dimuat...'
    },
    ...
  },
  ...
}

Total: 9 kategori, ~50+ test cases dengan detail lengkap dalam Bahasa Indonesia.`,
            code: `export const testDetails = {
  'Performance': {
    'Page Load Time': {
      scenario: 'Pengukuran Waktu Muat Halaman',
      preConditions: 'Browser Chrome Headless telah diluncurkan...',
      testSteps: '1. Buka browser Chrome Headless\\n2. Navigasi ke URL...',
      expectedResult: 'Halaman harus dimuat dalam waktu < 3 detik',
    },
  },
}`
          },
          {
            name: 'enrichTest(categoryName, test)',
            desc: `Fungsi yang menggabungkan test result dengan detail dari testDetails.

Jika test tidak ditemukan di testDetails, gunakan fallback:
• scenario: test.name
• preConditions: 'Tidak tersedia'
• testSteps: 'Eksekusi tes otomatis'
• expectedResult: 'Tes harus lulus'`,
            code: `export function enrichTest(categoryName, test) {
  const details = testDetails[categoryName]?.[test.name]
  if (!details) {
    return { ...test, scenario: test.name, ... }
  }
  return { ...test, ...details,
    actualResult: test.value ? test.value + ' — ' + (test.message || '') : (test.message || '')
  }
}`
          }
        ]
      }
    ]
  },
  {
    id: 'tests',
    title: 'Modul Tes (9 Kategori)',
    icon: FileCode,
    description: 'Penjelasan setiap modul tes Puppeteer',
    files: [
      {
        path: 'server/tests/performance.js',
        icon: Gauge,
        functions: [
          {
            name: 'testPerformance(page, loadTime, response)',
            desc: `Tes performa website. Mengukur 7 metrik:

1. Page Load Time — total waktu muat (< 3s = pass)
2. TTFB (Time to First Byte) — respons server (< 800ms)
3. DOM Content Loaded — waktu parsing DOM (< 2s)
4. DOM Size — jumlah elemen DOM (< 1500)
5. Page Weight — ukuran transfer (< 500KB)
6. Image Optimization — gambar ukuran berlebih & lazy load
7. Resource Count — jumlah HTTP request (< 50)

Menggunakan page.evaluate() untuk akses performance API browser.`,
            code: `const metrics = await page.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0]
  return {
    domContentLoaded: nav.domContentLoadedEventEnd - nav.startTime,
    ttfb: nav.responseStart - nav.startTime,
    domSize: document.querySelectorAll('*').length,
    transferSize: nav.transferSize,
  }
})`
          }
        ]
      },
      {
        path: 'server/tests/consoleErrors.js',
        icon: AlertTriangle,
        functions: [
          {
            name: 'testConsoleErrors(page, consoleMessages, pageErrors)',
            desc: `Tes error pada console JavaScript. 3 pemeriksaan:

1. Console Errors — console.error() count (0 = pass)
2. Console Warnings — console.warn() count
3. Uncaught Exceptions — window.onerror & unhandledrejection

Data dikumpulkan via listener di tester.js:
page.on('console', msg => consoleMessages.push({type, text}))
page.on('pageerror', err => pageErrors.push({message, stack}))`,
            code: `const errors = consoleMessages.filter(m => m.type === 'error')
if (errors.length === 0) {
  tests.push({ name: 'Console Errors', status: 'pass', 
    message: 'Tidak ada error pada console' })
}`
          }
        ]
      },
      {
        path: 'server/tests/brokenLinks.js',
        icon: Search,
        functions: [
          {
            name: 'testBrokenLinks(page, baseUrl, failedRequests)',
            desc: `Tes link rusak dan resource gagal. 5 pemeriksaan:

1. Internal Links — kirim HEAD request ke link internal (maks 30)
2. Resource Loading — dari event requestfailed Puppeteer
3. 404 Detection — cek teks body untuk "404" & "not found"
4. Empty Links — href="", href="#", atau tanpa href
5. Contact Links — validasi mailto: dan tel: tidak kosong

Link checking menggunakan page.evaluate dengan fetch HEAD.`,
            code: `const resp = await page.evaluate(async (url) => {
  try {
    const r = await fetch(url, { method: 'HEAD', mode: 'no-cors' })
    return { status: r.status, ok: r.ok || r.type === 'opaque' }
  } catch {
    return { status: 0, ok: false }
  }
}, link.href)`
          }
        ]
      },
      {
        path: 'server/tests/accessibility.js',
        icon: Eye,
        functions: [
          {
            name: 'testAccessibility(page)',
            desc: `Tes aksesibilitas WCAG. 8 pemeriksaan:

1. Image Alt Text — semua img harus punya alt (WCAG 1.1.1)
2. Form Labels — input harus punya label terasosiasi (WCAG 3.3.2)
3. Button Text — button harus punya teks aksesibel (WCAG 4.1.2)
4. H1 Heading — tepat satu H1 per halaman (WCAG 1.3.1)
5. Heading Order — tidak ada lompat level heading
6. Link Text — link harus punya teks deskriptif (WCAG 2.4.4)
7. Color Contrast — rasio kontras min 4.5:1 (WCAG 1.4.3)
8. HTML Lang Attribute — elemen html harus punya lang (WCAG 3.1.1)

Color contrast dihitung dengan rumus luminance WCAG.`,
            code: `function contrastRatio(c1, c2) {
  const l1 = luminance(c1)
  const l2 = luminance(c2)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}`
          }
        ]
      },
      {
        path: 'server/tests/seo.js',
        icon: Search,
        functions: [
          {
            name: 'testSEO(page, url)',
            desc: `Tes optimasi mesin pencari. 10 pemeriksaan:

1. Title Tag — ada & panjang 30-60 karakter
2. Meta Description — ada & panjang 70-160 karakter
3. Canonical URL — link[rel=canonical] ada
4. Open Graph Tags — og:title, og:description, og:image
5. Twitter Card — meta[name=twitter:card]
6. Viewport Meta — meta[name=viewport] untuk mobile
7. Structured Data — script[type=application/ld+json]
8. H1 Heading — minimal satu H1
9. Internal & External Links — campuran link sehat
10. Robots Meta — tidak ada directive noindex

Menggunakan page.evaluate untuk ekstrak meta tags dari DOM.`,
            code: `const data = await page.evaluate(() => {
  const title = document.querySelector('title')?.textContent
  const metaDesc = document.querySelector('meta[name="description"]')?.content
  const canonical = document.querySelector('link[rel="canonical"]')?.href
  // ...
  return { title, metaDesc, canonical, ... }
})`
          }
        ]
      },
      {
        path: 'server/tests/security.js',
        icon: Shield,
        functions: [
          {
            name: 'testSecurity(page, url, response)',
            desc: `Tes keamanan website. 9 pemeriksaan:

1. HTTPS Protocol — URL menggunakan https://
2. HSTS Header — Strict-Transport-Security
3. X-Content-Type-Options — nosniff
4. X-Frame-Options — DENY atau SAMEORIGIN (anti clickjacking)
5. Content-Security-Policy — anti XSS
6. X-XSS-Protection — filter XSS browser lama
7. Referrer-Policy — kontrol referrer leak
8. Permissions-Policy — batasi fitur browser
9. Mixed Content — tidak ada HTTP resource di HTTPS page

Header diambil dari response.headers() Puppeteer.`,
            code: `const headers = response?.headers() || {}
if (headers['strict-transport-security']) {
  tests.push({ name: 'HSTS Header', status: 'pass', 
    message: 'Strict-Transport-Security diaktifkan' })
}`
          }
        ]
      },
      {
        path: 'server/tests/responsive.js',
        icon: Smartphone,
        functions: [
          {
            name: 'testResponsive(page, url)',
            desc: `Tes desain responsif. 5 pemeriksaan:

1. Mobile (375px) — viewport iPhone SE
2. Tablet (768px) — viewport iPad
3. Desktop (1920px) — viewport Full HD

Untuk setiap viewport, cek:
• Horizontal scroll
• Elemen overflow (lebih lebar dari viewport)
• Tap target kecil (< 40x40px)
• Teks kecil (< 12px)

4. Viewport Meta Tag — meta[name=viewport] ada
5. Media Queries — jumlah @media rules di CSS

Menggunakan page.setViewport() untuk ganti ukuran.`,
            code: `for (const vp of viewports) {
  await page.setViewport({ width: vp.width, height: vp.height })
  await new Promise(r => setTimeout(r, 500))
  const data = await page.evaluate(() => {
    return {
      horizontalScroll: document.documentElement.scrollWidth > window.innerWidth,
      // ...
    }
  })
}`
          }
        ]
      },
      {
        path: 'server/tests/forms.js',
        icon: FileText,
        functions: [
          {
            name: 'testForms(page)',
            desc: `Tes form dan input. 7 pemeriksaan:

1. Forms Present — deteksi elemen form & input
2. Form Action — semua form punya atribut action
3. Input Types — semua input punya atribut type
4. Required Field Labels — input wajib punya label
5. Autocomplete Attributes — input sensitif punya autocomplete
6. Password Min Length — minlength >= 8
7. Submit Buttons — setiap form punya tombol submit

Menggunakan page.evaluate untuk scan DOM form elements.`,
            code: `const data = await page.evaluate(() => {
  const forms = Array.from(document.querySelectorAll('form'))
  const inputs = Array.from(document.querySelectorAll('input, select, textarea'))
  return {
    totalForms: forms.length,
    formsWithoutAction: forms.filter(f => !f.hasAttribute('action')).length,
    // ...
  }
})`
          }
        ]
      },
      {
        path: 'server/tests/content.js',
        icon: FileText,
        functions: [
          {
            name: 'testContent(page)',
            desc: `Tes kualitas konten. 8 pemeriksaan:

1. Content Volume — jumlah kata (min 300)
2. Placeholder Text — deteksi "lorem ipsum", "dummy content"
3. Empty Sections — section/div kosong yang terlihat
4. TODO/FIXME Comments — komentar TODO di source HTML
5. Heading Structure — minimal 3 heading
6. Copyright Year — tahun copyright terkini
7. Contact Information — ada email atau telepon
8. Readability — rata-rata kata per kalimat (< 25)

Menggunakan page.evaluate untuk ekstrak body text & analisis.`,
            code: `const data = await page.evaluate(() => {
  const bodyText = document.body?.innerText || ''
  const wordCount = bodyText.trim().split(/\\s+/).length
  const placeholders = ['lorem ipsum', 'dolor sit amet', 'dummy content']
  // ...
  return { wordCount, foundPlaceholders, ... }
})`
          }
        ]
      }
    ]
  },
  {
    id: 'config',
    title: 'Konfigurasi & Package',
    icon: Terminal,
    description: 'File konfigurasi dan dependency',
    files: [
      {
        path: 'package.json',
        icon: FileCode,
        functions: [
          {
            name: 'Scripts',
            desc: `Script npm yang tersedia:

• npm run dev — jalankan Vite dev server (frontend)
• npm run server — jalankan Express backend
• npm start — jalankan keduanya bersamaan (concurrently)
• npm run build — build production
• npm run preview — preview build production`,
            code: `"scripts": {
  "dev": "vite",
  "server": "node server/index.js",
  "start": "concurrently \\"npm run server\\" \\"npm run dev\\"",
  "build": "vite build",
  "preview": "vite preview"
}`
          },
          {
            name: 'Dependencies',
            desc: `Package yang digunakan:

Frontend:
• react, react-dom — framework UI
• xlsx — export/import Excel
• lucide-react — icon set

Backend:
• express — web framework
• cors — cross-origin middleware
• puppeteer — headless Chrome automation

Dev:
• vite — build tool
• @vitejs/plugin-react — React plugin
• concurrently — run multiple commands
• tailwindcss — utility-first CSS`,
            code: `"dependencies": {
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "xlsx": "^0.18.5",
  "lucide-react": "^...",
  "express": "^4.21.2",
  "cors": "^2.8.5",
  "puppeteer": "^23.x"
}`
          }
        ]
      },
      {
        path: 'tailwind.config.js',
        icon: FileText,
        functions: [
          {
            name: 'Tailwind Config',
            desc: `Konfigurasi TailwindCSS:
• content — file yang di-scan untuk class
• theme.extend — custom color 'brand' (indigo-based)
• plugins — typography plugin`,
            code: `export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { /* indigo palette */ },
      },
    },
  },
}`
          }
        ]
      }
    ]
  },
  {
    id: 'concepts',
    title: 'Konsep Penting',
    icon: Sparkles,
    description: 'Konsep-konsep penting yang perlu dipahami',
    content: [
      {
        title: 'SSE (Server-Sent Events)',
        body: `SSE adalah teknologi untuk mengirim data dari server ke client secara real-time satu arah.

Cara kerja di RYORA QA:
1. Frontend buka koneksi HTTP ke /api/test
2. Backend set header: Content-Type: text/event-stream
3. Backend kirim data dengan format: "data: {JSON}\\n\\n"
4. Frontend baca stream dengan reader.read() di loop
5. Parse setiap "data: " line sebagai JSON

Keunggulan SSE vs WebSocket:
• Lebih simpel (HTTP biasa, tidak perlu protocol upgrade)
• Satu arah (server → client), cocok untuk progress update
• Auto-reconnect bawaan browser`
      },
      {
        title: 'Puppeteer',
        body: `Puppeteer adalah library Node.js untuk mengontrol Chrome/Chromium secara programatik (headless).

Yang dilakukan Puppeteer di RYORA QA:
1. puppeteer.launch() — buka browser Chrome headless
2. browser.newPage() — buka tab baru
3. page.goto(url) — navigasi ke URL
4. page.setViewport() — set ukuran layar
5. page.evaluate() — jalankan JavaScript di halaman
6. page.on('console') — dengarkan console.log/error
7. page.on('pageerror') — dengarkan JS exception
8. page.on('requestfailed') — dengarkan request gagal
9. browser.close() — tutup browser

page.evaluate() sangat penting — ini cara kita eksekusi kode
di dalam halaman web yang sedang dites (seperti querySelector,
performance API, getComputedStyle, dll).`
      },
      {
        title: 'page.evaluate()',
        body: `Fungsi paling penting di Puppeteer. Menjalankan fungsi JavaScript di dalam konteks halaman web.

Contoh: ambil semua gambar tanpa alt
const data = await page.evaluate(() => {
  const imgs = Array.from(document.querySelectorAll('img'))
  return imgs.filter(img => !img.hasAttribute('alt')).length
})

Aturan penting:
• Fungsi di evaluate() berjalan di browser, bukan Node.js
• Tidak bisa akses variabel Node.js langsung
• Untuk passing parameter: page.evaluate((param) => {...}, value)
• Return value harus serializable (string, number, array, object)`
      },
      {
        title: 'Scoring System',
        body: `Setiap kategori tes mulai dengan skor 100, lalu dikurangi berdasarkan masalah yang ditemukan.

Contoh Performance:
• Load time > 10s → -50
• TTFB > 2000ms → -20
• DOM > 3000 → -15
• dll

Skor kategori: 70+ = pass, 40+ = warn, <40 = fail

Skor total = sum(categoryScore * weight) / 100
• Performance weight: 15%
• Accessibility weight: 20% (paling besar)
• Forms weight: 5% (paling kecil)`
      },
      {
        title: 'XLSX Library',
        body: `Library untuk membaca dan menulis file Excel (.xlsx).

Fungsi penting:
• XLSX.utils.book_new() — buat workbook baru
• XLSX.utils.aoa_to_sheet(array) — buat sheet dari array of arrays
• XLSX.utils.book_append_sheet(wb, ws, name) — tambah sheet ke workbook
• XLSX.writeFile(wb, filename) — simpan & download file
• ws['!cols'] — set lebar kolom [{ wch: 20 }]

Format data untuk aoa_to_sheet:
[
  ['Header1', 'Header2'],     // baris header
  ['data1', 'data2'],         // baris data
]`
      }
    ]
  }
]

export default function CodeLearn({ onClose }) {
  const [authed, setAuthed] = useState(false)
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [authError, setAuthError] = useState('')
  const [activeSection, setActiveSection] = useState(null)
  const [expandedFile, setExpandedFile] = useState(null)
  const [expandedFunc, setExpandedFunc] = useState(null)

  const handleLogin = (e) => {
    e.preventDefault()
    if (user === AUTH.user && pass === AUTH.pass) {
      setAuthed(true)
      setAuthError('')
    } else {
      setAuthError('Username atau password salah')
    }
  }

  if (!authed) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="bg-gradient-to-br from-brand-600 to-brand-400 p-8 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-white/20 flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Panel Pembelajaran</h2>
            <p className="text-brand-100 text-sm mt-1">Masuk untuk mengakses penjelasan kode</p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">Username</label>
              <input
                type="text"
                value={user}
                onChange={e => setUser(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="Masukkan username"
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">Password</label>
              <input
                type="password"
                value={pass}
                onChange={e => setPass(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="Masukkan password"
              />
            </div>
            {authError && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">{authError}</p>
            )}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Panel Pembelajaran Kode</h2>
              <p className="text-xs text-slate-400">Penjelasan lengkap setiap fungsi & file</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-slate-200 overflow-y-auto flex-shrink-0">
            {SECTIONS.map(section => {
              const Icon = section.icon
              const isActive = activeSection === section.id
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition-colors border-l-3 ${
                    isActive
                      ? 'bg-brand-50 border-l-brand-600 text-brand-700'
                      : 'border-l-transparent text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{section.title}</p>
                    <p className="text-xs text-slate-400 truncate">{section.description}</p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {!activeSection && (
              <div className="text-center py-20">
                <BookOpen className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-700">Pilih topik di sidebar</h3>
                <p className="text-slate-400 mt-2">Pelajari setiap bagian kode RYORA QA secara detail</p>
              </div>
            )}

            {activeSection && SECTIONS.map(section => {
              if (section.id !== activeSection) return null

              return (
                <div key={section.id} className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{section.title}</h2>
                    <p className="text-slate-500 mt-1">{section.description}</p>
                  </div>

                  {/* Content blocks (no files) */}
                  {section.content && section.content.map((item, i) => (
                    <div key={i} className="card">
                      <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-brand-600" />
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{item.body}</p>
                    </div>
                  ))}

                  {/* File blocks */}
                  {section.files && section.files.map((file, fi) => {
                    const isExpanded = expandedFile === fi
                    const FileIcon = file.icon || FileCode
                    return (
                      <div key={fi} className="border border-slate-200 rounded-2xl overflow-hidden">
                        <button
                          onClick={() => setExpandedFile(isExpanded ? null : fi)}
                          className="w-full text-left px-5 py-4 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <FileIcon className="w-5 h-5 text-brand-600" />
                            <code className="text-sm font-mono font-semibold text-slate-800">{file.path}</code>
                          </div>
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </button>
                        {isExpanded && (
                          <div className="p-5 space-y-3">
                            {file.functions.map((fn, fni) => {
                              const fnExpanded = expandedFunc === `${fi}-${fni}`
                              return (
                                <div key={fni} className="border border-slate-100 rounded-xl overflow-hidden">
                                  <button
                                    onClick={() => setExpandedFunc(fnExpanded ? null : `${fi}-${fni}`)}
                                    className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-center justify-between"
                                  >
                                    <div className="flex items-center gap-2">
                                      <Code2 className="w-4 h-4 text-brand-500 flex-shrink-0" />
                                      <code className="text-sm font-mono font-semibold text-brand-700">{fn.name}</code>
                                    </div>
                                    {fnExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                                  </button>
                                  {fnExpanded && (
                                    <div className="px-4 pb-4 space-y-3">
                                      <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{fn.desc}</p>
                                      {fn.code && (
                                        <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto">
                                          <pre className="text-xs text-slate-300 font-mono whitespace-pre"><code>{fn.code}</code></pre>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
