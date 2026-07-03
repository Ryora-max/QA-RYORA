export async function testBrokenLinks(page, baseUrl, failedRequests) {
  const tests = []
  let score = 100

  // Collect all links and resources
  const linksData = await page.evaluate(() => {
    const anchors = Array.from(document.querySelectorAll('a[href]'))
    return anchors.slice(0, 50).map(a => ({
      href: a.href,
      text: a.textContent.trim().substring(0, 50),
    })).filter(l => l.href && !l.href.startsWith('mailto:') && !l.href.startsWith('tel:') && !l.href.startsWith('javascript:'))
  })

  // Check anchor links
  let brokenLinks = 0
  const linkResults = []

  for (const link of linksData.slice(0, 30)) {
    try {
      const parsedUrl = new URL(link.href)
      if (parsedUrl.origin === new URL(baseUrl).origin) {
        // Internal link - check with fetch
        const resp = await page.evaluate(async (url) => {
          try {
            const r = await fetch(url, { method: 'HEAD', mode: 'no-cors' })
            return { status: r.status, ok: r.ok || r.type === 'opaque' }
          } catch {
            return { status: 0, ok: false }
          }
        }, link.href)

        if (!resp.ok && resp.status >= 400) {
          brokenLinks++
          linkResults.push({ url: link.href, status: resp.status, text: link.text })
        }
      }
    } catch {
      // Invalid URL
    }
  }

  if (linksData.length === 0) {
    tests.push({ name: 'Internal Links', status: 'pass', value: '0 link', message: 'Tidak ada link untuk diperiksa' })
  } else if (brokenLinks === 0) {
    tests.push({ name: 'Internal Links', status: 'pass', value: `${linksData.length} link`, message: 'Semua link valid' })
  } else if (brokenLinks <= 2) {
    tests.push({ name: 'Internal Links', status: 'warn', value: `${brokenLinks} rusak`, message: 'Beberapa link rusak ditemukan' })
    score -= 15
  } else {
    tests.push({ name: 'Internal Links', status: 'fail', value: `${brokenLinks} rusak`, message: 'Banyak link rusak terdeteksi' })
    score -= 30
  }

  // Failed resource requests (from Puppeteer event)
  if (failedRequests.length === 0) {
    tests.push({ name: 'Resource Loading', status: 'pass', value: '0 gagal', message: 'Semua resource berhasil dimuat' })
  } else if (failedRequests.length <= 3) {
    tests.push({ name: 'Resource Loading', status: 'warn', value: `${failedRequests.length} gagal`, message: failedRequests.map(r => r.url.substring(0, 60)).join(', ') })
    score -= 15
  } else {
    tests.push({ name: 'Resource Loading', status: 'fail', value: `${failedRequests.length} gagal`, message: 'Banyak resource gagal dimuat' })
    score -= 30
  }

  // Check for 404 page
  const has404Page = await page.evaluate(() => {
    const text = document.body?.textContent?.toLowerCase() || ''
    return text.includes('404') && text.includes('not found')
  })

  if (has404Page && brokenLinks === 0) {
    tests.push({ name: '404 Detection', status: 'warn', value: 'Kemungkinan 404', message: 'Konten halaman mengindikasikan 404 — verifikasi URL' })
    score -= 20
  } else {
    tests.push({ name: '404 Detection', status: 'pass', value: 'OK', message: 'Halaman berhasil dimuat' })
  }

  // Empty links
  const emptyLinks = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a[href=""], a[href="#"], a:not([href])')).filter(a => a.textContent.trim()).length
  })

  if (emptyLinks === 0) {
    tests.push({ name: 'Empty Links', status: 'pass', value: '0 kosong', message: 'Tidak ada link kosong atau placeholder' })
  } else if (emptyLinks <= 3) {
    tests.push({ name: 'Empty Links', status: 'warn', value: `${emptyLinks} kosong`, message: 'Beberapa link memiliki href kosong' })
    score -= 5
  } else {
    tests.push({ name: 'Empty Links', status: 'fail', value: `${emptyLinks} kosong`, message: 'Banyak link memiliki href kosong atau tidak ada' })
    score -= 10
  }

  // Mailto/tel links validation
  const contactLinks = await page.evaluate(() => {
    const mailto = Array.from(document.querySelectorAll('a[href^="mailto:"]'))
    const tel = Array.from(document.querySelectorAll('a[href^="tel:"]'))
    const invalidMailto = mailto.filter(a => a.href === 'mailto:' || a.href === 'mailto: ').length
    return { total: mailto.length + tel.length, invalid: invalidMailto }
  })

  if (contactLinks.invalid === 0) {
    tests.push({ name: 'Contact Links', status: 'pass', value: `${contactLinks.total} link`, message: 'Link kontak valid' })
  } else {
    tests.push({ name: 'Contact Links', status: 'warn', value: `${contactLinks.invalid} tidak valid`, message: 'Beberapa link mailto/tel kosong' })
    score -= 5
  }

  return {
    name: 'Broken Links & Resources',
    status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail',
    score: Math.max(0, score),
    tests,
    details: { brokenLinks: linkResults, failedRequests },
  }
}
