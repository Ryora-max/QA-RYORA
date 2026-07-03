export async function testSecurity(page, url, response) {
  const tests = []
  let score = 100
  const details = {}

  // HTTPS check
  if (url.startsWith('https://')) {
    tests.push({ name: 'HTTPS Protocol', status: 'pass', value: 'Aktif', message: 'Situs menggunakan HTTPS' })
  } else {
    tests.push({ name: 'HTTPS Protocol', status: 'fail', value: 'Tidak aktif', message: 'Situs tidak menggunakan HTTPS — risiko keamanan kritis' })
    score -= 30
  }

  // Security headers from response
  const headers = response?.headers() || {}
  details.headers = headers

  // Strict-Transport-Security
  if (headers['strict-transport-security']) {
    tests.push({ name: 'HSTS Header', status: 'pass', value: 'Ada', message: 'Strict-Transport-Security diaktifkan' })
  } else {
    tests.push({ name: 'HSTS Header', status: 'warn', value: 'Tidak ada', message: 'Tambahkan header Strict-Transport-Security' })
    score -= 10
  }

  // X-Content-Type-Options
  if (headers['x-content-type-options']?.includes('nosniff')) {
    tests.push({ name: 'X-Content-Type-Options', status: 'pass', value: 'nosniff', message: 'MIME type sniffing dinonaktifkan' })
  } else {
    tests.push({ name: 'X-Content-Type-Options', status: 'warn', value: 'Tidak ada', message: 'Tambahkan X-Content-Type-Options: nosniff' })
    score -= 10
  }

  // X-Frame-Options
  if (headers['x-frame-options']) {
    tests.push({ name: 'X-Frame-Options', status: 'pass', value: headers['x-frame-options'], message: 'Proteksi clickjacking diaktifkan' })
  } else {
    tests.push({ name: 'X-Frame-Options', status: 'warn', value: 'Tidak ada', message: 'Tambahkan X-Frame-Options untuk mencegah clickjacking' })
    score -= 10
  }

  // Content-Security-Policy
  if (headers['content-security-policy']) {
    tests.push({ name: 'Content-Security-Policy', status: 'pass', value: 'Ada', message: 'Header CSP terkonfigurasi' })
  } else {
    tests.push({ name: 'Content-Security-Policy', status: 'warn', value: 'Tidak ada', message: 'Tambahkan header CSP untuk proteksi XSS' })
    score -= 15
  }

  // X-XSS-Protection
  if (headers['x-xss-protection']) {
    tests.push({ name: 'X-XSS-Protection', status: 'pass', value: headers['x-xss-protection'], message: 'Filter XSS diaktifkan' })
  } else {
    tests.push({ name: 'X-XSS-Protection', status: 'warn', value: 'Tidak ada', message: 'Pertimbangkan menambahkan header X-XSS-Protection' })
    score -= 5
  }

  // Referrer-Policy
  if (headers['referrer-policy']) {
    tests.push({ name: 'Referrer-Policy', status: 'pass', value: headers['referrer-policy'], message: 'Kebijakan referrer diset' })
  } else {
    tests.push({ name: 'Referrer-Policy', status: 'warn', value: 'Tidak ada', message: 'Tambahkan header Referrer-Policy' })
    score -= 5
  }

  // Permissions-Policy
  if (headers['permissions-policy'] || headers['feature-policy']) {
    tests.push({ name: 'Permissions-Policy', status: 'pass', value: 'Ada', message: 'Permission fitur dibatasi' })
  } else {
    tests.push({ name: 'Permissions-Policy', status: 'warn', value: 'Tidak ada', message: 'Tambahkan header Permissions-Policy' })
    score -= 5
  }

  // Check for mixed content
  const mixedContent = await page.evaluate((origin) => {
    const isHttps = origin.startsWith('https://')
    if (!isHttps) return []
    const insecure = []
    document.querySelectorAll('img[src^="http://"], script[src^="http://"], link[href^="http://"], iframe[src^="http://"]').forEach(el => {
      insecure.push({ tag: el.tagName, src: el.src || el.href })
    })
    return insecure
  }, url)

  if (mixedContent.length === 0) {
    tests.push({ name: 'Mixed Content', status: 'pass', value: 'Tidak ada', message: 'Tidak ada mixed content terdeteksi' })
  } else {
    tests.push({ name: 'Mixed Content', status: 'fail', value: `${mixedContent.length} resource`, message: 'Resource HTTP di halaman HTTPS — risiko keamanan' })
    score -= 20
  }

  return { name: 'Security', status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail', score: Math.max(0, score), tests, details }
}
