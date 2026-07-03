export async function testResponsive(page, url) {
  const tests = []
  let score = 100

  const viewports = [
    { name: 'Mobile (375px)', width: 375, height: 667 },
    { name: 'Tablet (768px)', width: 768, height: 1024 },
    { name: 'Desktop (1920px)', width: 1920, height: 1080 },
  ]

  const results = []

  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height })
    await new Promise(r => setTimeout(r, 500))

    const data = await page.evaluate(() => {
      const body = document.body
      const html = document.documentElement
      const horizontalScroll = html.scrollWidth > window.innerWidth
      const overflowX = window.getComputedStyle(body).overflowX

      // Check if content fits viewport
      const contentWidth = Math.max(body.scrollWidth, html.scrollWidth)
      const viewportWidth = window.innerWidth

      // Check for fixed-width elements
      const fixedElements = Array.from(document.querySelectorAll('*')).slice(0, 200).filter(el => {
        const style = window.getComputedStyle(el)
        const width = parseInt(style.width)
        return width > viewportWidth && style.position !== 'fixed' && el.offsetParent !== null
      }).length

      // Check tap target sizes (buttons, links)
      const tapTargets = Array.from(document.querySelectorAll('a, button, input[type="submit"], input[type="button"]')).slice(0, 50)
      const smallTargets = tapTargets.filter(el => {
        const rect = el.getBoundingClientRect()
        return rect.width < 40 || rect.height < 40
      }).length

      // Check if text is readable
      const textElements = Array.from(document.querySelectorAll('p, span, a, li, td')).slice(0, 50)
      const smallText = textElements.filter(el => {
        const fontSize = parseInt(window.getComputedStyle(el).fontSize)
        return fontSize < 12
      }).length

      return {
        horizontalScroll,
        contentWidth,
        viewportWidth,
        fixedElements,
        smallTargets,
        smallText,
      }
    })

    const issues = []
    if (data.horizontalScroll) issues.push('scroll horizontal')
    if (data.fixedElements > 0) issues.push(`${data.fixedElements} elemen overflow`)
    if (data.smallTargets > 0) issues.push(`${data.smallTargets} tap target kecil`)
    if (data.smallText > 0) issues.push(`${data.smallText} teks kecil`)

    if (issues.length === 0) {
      tests.push({ name: vp.name, status: 'pass', value: `${vp.width}px`, message: 'Layout responsif OK' })
    } else if (issues.length <= 1) {
      tests.push({ name: vp.name, status: 'warn', value: `${vp.width}px`, message: issues.join(', ') })
      score -= 10
    } else {
      tests.push({ name: vp.name, status: 'fail', value: `${vp.width}px`, message: issues.join(', ') })
      score -= 20
    }

    results.push({ viewport: vp.name, ...data, issues })
  }

  // Check for responsive meta tag
  const hasViewport = await page.evaluate(() => {
    return !!document.querySelector('meta[name="viewport"]')
  })

  if (hasViewport) {
    tests.push({ name: 'Viewport Meta Tag', status: 'pass', value: 'Ada', message: 'Viewport responsif terkonfigurasi' })
  } else {
    tests.push({ name: 'Viewport Meta Tag', status: 'fail', value: 'Tidak ada', message: 'Tidak ada viewport meta — halaman tidak mobile-friendly' })
    score -= 25
  }

  // Check for media queries usage
  const mediaQueries = await page.evaluate(() => {
    const sheets = Array.from(document.styleSheets)
    let count = 0
    sheets.forEach(sheet => {
      try {
        const rules = sheet.cssRules
        for (let rule of rules) {
          if (rule instanceof CSSMediaRule) count++
        }
      } catch {}
    })
    return count
  })

  if (mediaQueries > 0) {
    tests.push({ name: 'Media Queries', status: 'pass', value: `${mediaQueries} query`, message: 'CSS media queries terdeteksi' })
  } else {
    tests.push({ name: 'Media Queries', status: 'warn', value: 'Tidak ada', message: 'Tidak ada media queries — mungkin tidak responsif' })
    score -= 10
  }

  // Reset viewport
  await page.setViewport({ width: 1920, height: 1080 })

  return { name: 'Responsive Design', status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail', score: Math.max(0, score), tests, details: results }
}
