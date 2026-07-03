export async function testSEO(page, url) {
  const tests = []
  let score = 100

  const data = await page.evaluate(() => {
    const title = document.querySelector('title')?.textContent?.trim() || ''
    const metaDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') || ''
    const metaKeywords = document.querySelector('meta[name="keywords"]')?.getAttribute('content') || ''
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || ''
    const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || ''
    const ogDescription = document.querySelector('meta[property="og:description"]')?.getAttribute('content') || ''
    const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || ''
    const twitterCard = document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') || ''
    const viewport = document.querySelector('meta[name="viewport"]')?.getAttribute('content') || ''
    const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content') || ''
    const structuredData = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).length
    const h1 = document.querySelector('h1')?.textContent?.trim() || ''
    const htmlSize = document.documentElement.outerHTML.length
    const internalLinks = Array.from(document.querySelectorAll('a[href]')).filter(a => {
      const href = a.getAttribute('href')
      return href && !href.startsWith('http') && !href.startsWith('mailto:') && !href.startsWith('tel:')
    }).length
    const externalLinks = Array.from(document.querySelectorAll('a[href]')).filter(a => {
      const href = a.getAttribute('href')
      return href && (href.startsWith('http://') || href.startsWith('https://'))
    }).length

    return {
      title,
      titleLength: title.length,
      metaDescription,
      metaDescLength: metaDescription.length,
      metaKeywords,
      canonical,
      ogTitle,
      ogDescription,
      ogImage,
      twitterCard,
      viewport,
      robots,
      structuredData,
      h1,
      htmlSize,
      internalLinks,
      externalLinks,
    }
  })

  // Title tag
  if (!data.title) {
    tests.push({ name: 'Title Tag', status: 'fail', value: 'Tidak ada', message: 'Tag title tidak ditemukan — krusial untuk SEO' })
    score -= 25
  } else if (data.titleLength < 30) {
    tests.push({ name: 'Title Tag', status: 'warn', value: `${data.titleLength} karakter`, message: 'Title terlalu pendek — target 30-60 karakter' })
    score -= 10
  } else if (data.titleLength > 60) {
    tests.push({ name: 'Title Tag', status: 'warn', value: `${data.titleLength} karakter`, message: 'Title terlalu panjang — batasi 60 karakter' })
    score -= 10
  } else {
    tests.push({ name: 'Title Tag', status: 'pass', value: `${data.titleLength} karakter`, message: `"${data.title.substring(0, 50)}"` })
  }

  // Meta description
  if (!data.metaDescription) {
    tests.push({ name: 'Meta Description', status: 'fail', value: 'Tidak ada', message: 'Tidak ada meta description — penting untuk hasil pencarian' })
    score -= 20
  } else if (data.metaDescLength < 70) {
    tests.push({ name: 'Meta Description', status: 'warn', value: `${data.metaDescLength} karakter`, message: 'Deskripsi terlalu pendek — target 70-160 karakter' })
    score -= 10
  } else if (data.metaDescLength > 160) {
    tests.push({ name: 'Meta Description', status: 'warn', value: `${data.metaDescLength} karakter`, message: 'Deskripsi terlalu panjang — batasi 160 karakter' })
    score -= 10
  } else {
    tests.push({ name: 'Meta Description', status: 'pass', value: `${data.metaDescLength} karakter`, message: 'Panjang deskripsi baik' })
  }

  // Canonical URL
  if (data.canonical) {
    tests.push({ name: 'Canonical URL', status: 'pass', value: 'Ada', message: data.canonical.substring(0, 60) })
  } else {
    tests.push({ name: 'Canonical URL', status: 'warn', value: 'Tidak ada', message: 'Tambahkan canonical link untuk mencegah duplikasi konten' })
    score -= 10
  }

  // Open Graph tags
  const ogCount = [data.ogTitle, data.ogDescription, data.ogImage].filter(Boolean).length
  if (ogCount === 3) {
    tests.push({ name: 'Open Graph Tags', status: 'pass', value: 'Lengkap', message: 'Semua tag OG penting ada' })
  } else if (ogCount > 0) {
    tests.push({ name: 'Open Graph Tags', status: 'warn', value: `${ogCount}/3 tag`, message: 'Tag OG tidak lengkap — tambahkan og:title, og:description, og:image' })
    score -= 10
  } else {
    tests.push({ name: 'Open Graph Tags', status: 'warn', value: 'Tidak ada', message: 'Tidak ada tag Open Graph — penting untuk social sharing' })
    score -= 15
  }

  // Twitter Card
  if (data.twitterCard) {
    tests.push({ name: 'Twitter Card', status: 'pass', value: data.twitterCard, message: 'Meta tag Twitter Card ada' })
  } else {
    tests.push({ name: 'Twitter Card', status: 'warn', value: 'Tidak ada', message: 'Tambahkan twitter:card untuk social sharing' })
    score -= 5
  }

  // Viewport meta
  if (data.viewport) {
    tests.push({ name: 'Viewport Meta', status: 'pass', value: 'Ada', message: 'Viewport mobile terkonfigurasi' })
  } else {
    tests.push({ name: 'Viewport Meta', status: 'fail', value: 'Tidak ada', message: 'Tidak ada viewport meta — halaman tidak mobile-friendly' })
    score -= 15
  }

  // Structured data
  if (data.structuredData > 0) {
    tests.push({ name: 'Structured Data', status: 'pass', value: `${data.structuredData} blok`, message: 'Structured data Schema.org ditemukan' })
  } else {
    tests.push({ name: 'Structured Data', status: 'warn', value: 'Tidak ada', message: 'Tambahkan JSON-LD structured data untuk rich snippet' })
    score -= 10
  }

  // H1 heading
  if (data.h1) {
    tests.push({ name: 'H1 Heading', status: 'pass', value: 'Ada', message: `"${data.h1.substring(0, 50)}"` })
  } else {
    tests.push({ name: 'H1 Heading', status: 'fail', value: 'Tidak ada', message: 'Tidak ada heading H1 — penting untuk SEO' })
    score -= 15
  }

  // Links
  if (data.internalLinks > 0 && data.externalLinks > 0) {
    tests.push({ name: 'Internal & External Links', status: 'pass', value: `${data.internalLinks} internal, ${data.externalLinks} eksternal`, message: 'Struktur link baik' })
  } else if (data.internalLinks > 0) {
    tests.push({ name: 'Internal & External Links', status: 'warn', value: `${data.internalLinks} internal, 0 eksternal`, message: 'Tidak ada link eksternal ditemukan' })
    score -= 5
  } else {
    tests.push({ name: 'Internal & External Links', status: 'warn', value: '0 link', message: 'Tidak ada link di halaman' })
    score -= 10
  }

  // Robots meta
  if (data.robots && data.robots.includes('noindex')) {
    tests.push({ name: 'Robots Meta', status: 'warn', value: data.robots, message: 'Halaman diset noindex — tidak akan muncul di pencarian' })
    score -= 5
  } else {
    tests.push({ name: 'Robots Meta', status: 'pass', value: data.robots || 'default', message: 'Halaman dapat di-index' })
  }

  return { name: 'SEO', status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail', score: Math.max(0, score), tests }
}
