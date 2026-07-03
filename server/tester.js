import puppeteer from 'puppeteer'
import { testPerformance } from './tests/performance.js'
import { testConsoleErrors } from './tests/consoleErrors.js'
import { testAccessibility } from './tests/accessibility.js'
import { testSEO } from './tests/seo.js'
import { testSecurity } from './tests/security.js'
import { testBrokenLinks } from './tests/brokenLinks.js'
import { testResponsive } from './tests/responsive.js'
import { testForms } from './tests/forms.js'
import { testContent } from './tests/content.js'
import { enrichTest } from './testDetails.js'

export async function runAutomatedTests(url, sendEvent) {
  sendEvent({
    type: 'status',
    message: 'Meluncurkan browser Chrome...',
    progress: 5,
  })

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1920, height: 1080 })

  const results = {
    url,
    startTime: new Date().toISOString(),
    categories: [],
  }

  const consoleMessages = []
  const pageErrors = []
  const failedRequests = []

  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      consoleMessages.push({ type: msg.type(), text: msg.text(), location: msg.location() })
    }
  })

  page.on('pageerror', (err) => {
    pageErrors.push({ message: err.message, stack: err.stack })
  })

  page.on('requestfailed', (req) => {
    failedRequests.push({ url: req.url(), failure: req.failure()?.errorText })
  })

  try {
    sendEvent({ type: 'status', message: `Navigasi ke ${url}...`, progress: 10 })

    const navigationStart = Date.now()
    const response = await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    })
    const loadTime = Date.now() - navigationStart

    if (!response || !response.ok()) {
      sendEvent({ type: 'status', message: `Halaman mengembalikan status ${response?.status()}`, progress: 15 })
    }

    await new Promise(r => setTimeout(r, 2000))

    // Run each test category
    const testCategories = [
      { name: 'Performance', fn: () => testPerformance(page, loadTime, response), weight: 15 },
      { name: 'Console Errors', fn: () => testConsoleErrors(page, consoleMessages, pageErrors), weight: 10 },
      { name: 'Broken Links & Resources', fn: () => testBrokenLinks(page, url, failedRequests), weight: 15 },
      { name: 'Accessibility', fn: () => testAccessibility(page), weight: 20 },
      { name: 'SEO', fn: () => testSEO(page, url), weight: 15 },
      { name: 'Security', fn: () => testSecurity(page, url, response), weight: 10 },
      { name: 'Responsive Design', fn: () => testResponsive(page, url), weight: 10 },
      { name: 'Forms & Inputs', fn: () => testForms(page), weight: 5 },
      { name: 'Content Quality', fn: () => testContent(page), weight: 5 },
    ]

    let completed = 0
    for (const cat of testCategories) {
      sendEvent({
        type: 'status',
        message: `Menjalankan tes ${cat.name}...`,
        progress: 15 + Math.round((completed / testCategories.length) * 80),
      })

      try {
        const catResults = await cat.fn()
        catResults.tests = catResults.tests.map(t => enrichTest(cat.name, t))
        catResults.testDate = new Date().toISOString().split('T')[0]
        results.categories.push(catResults)
        sendEvent({ type: 'category', category: catResults })
      } catch (err) {
        const errCat = {
          name: cat.name,
          status: 'error',
          score: 0,
          testDate: new Date().toISOString().split('T')[0],
          tests: [enrichTest(cat.name, { name: 'Test execution', status: 'fail', message: err.message })],
        }
        results.categories.push(errCat)
        sendEvent({ type: 'category', category: errCat })
      }

      completed++
    }

    results.endTime = new Date().toISOString()
    results.totalScore = Math.round(
      results.categories.reduce((sum, c) => sum + c.score * (testCategories.find(tc => tc.name === c.name)?.weight || 10) / 100, 0)
    )

    sendEvent({ type: 'complete', results })
  } finally {
    await browser.close()
  }
}
