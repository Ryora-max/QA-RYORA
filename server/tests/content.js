export async function testContent(page) {
  const tests = []
  let score = 100

  const data = await page.evaluate(() => {
    const bodyText = document.body?.innerText || ''
    const wordCount = bodyText.trim().split(/\s+/).filter(Boolean).length
    const charCount = bodyText.length

    // Check for placeholder text
    const placeholders = ['lorem ipsum', 'dolor sit amet', 'placeholder text', 'test text', 'dummy content']
    const foundPlaceholders = placeholders.filter(p => bodyText.toLowerCase().includes(p))

    // Check for empty sections
    const sections = Array.from(document.querySelectorAll('section, div, article, main'))
    const emptySections = sections.filter(s => {
      const text = s.innerText?.trim()
      const hasChildren = s.querySelectorAll('img, video, canvas, svg').length > 0
      return !text && !hasChildren && s.offsetParent !== null && s.offsetHeight > 50
    }).length

    // Check for "TODO" or "FIXME" comments
    const html = document.documentElement.outerHTML
    const todoCount = (html.match(/TODO|FIXME|HACK|XXX/gi) || []).length

    // Heading structure
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
    const headingTexts = headings.map(h => h.textContent.trim()).filter(Boolean)

    // Paragraph count
    const paragraphs = document.querySelectorAll('p').length

    // Image count
    const images = document.querySelectorAll('img').length

    // Check for copyright year
    const currentYear = new Date().getFullYear()
    const hasCurrentYear = bodyText.includes(currentYear.toString())
    const hasOldYear = bodyText.match(/©\s*(19|20)\d{2}/) && !bodyText.includes(currentYear.toString())

    // Check for contact info
    const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(bodyText)
    const hasPhone = /(\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3,4}[\s.-]?\d{4}/.test(bodyText)

    // Readability - average words per sentence
    const sentences = bodyText.split(/[.!?]+/).filter(s => s.trim().length > 0)
    const avgWordsPerSentence = sentences.length > 0 ? Math.round(wordCount / sentences.length) : 0

    return {
      wordCount,
      charCount,
      foundPlaceholders,
      emptySections,
      todoCount,
      headingCount: headings.length,
      headingTexts,
      paragraphs,
      images,
      hasCurrentYear,
      hasOldYear,
      hasEmail,
      hasPhone,
      avgWordsPerSentence,
    }
  })

  // Content volume
  if (data.wordCount < 100) {
    tests.push({ name: 'Content Volume', status: 'warn', value: `${data.wordCount} kata`, message: 'Konten sangat sedikit — tambahkan teks yang bermakna' })
    score -= 10
  } else if (data.wordCount < 300) {
    tests.push({ name: 'Content Volume', status: 'pass', value: `${data.wordCount} kata`, message: 'Jumlah konten sedang' })
  } else {
    tests.push({ name: 'Content Volume', status: 'pass', value: `${data.wordCount} kata`, message: 'Jumlah konten baik' })
  }

  // Placeholder text
  if (data.foundPlaceholders.length === 0) {
    tests.push({ name: 'Placeholder Text', status: 'pass', value: 'Tidak ada', message: 'Tidak ada teks placeholder terdeteksi' })
  } else {
    tests.push({ name: 'Placeholder Text', status: 'fail', value: data.foundPlaceholders.join(', '), message: 'Teks placeholder ditemukan — ganti dengan konten nyata' })
    score -= 25
  }

  // Empty sections
  if (data.emptySections === 0) {
    tests.push({ name: 'Empty Sections', status: 'pass', value: '0 kosong', message: 'Tidak ada section kosong terdeteksi' })
  } else if (data.emptySections <= 3) {
    tests.push({ name: 'Empty Sections', status: 'warn', value: `${data.emptySections} kosong`, message: 'Beberapa section kosong ditemukan' })
    score -= 5
  } else {
    tests.push({ name: 'Empty Sections', status: 'fail', value: `${data.emptySections} kosong`, message: 'Banyak section kosong — isi dengan konten' })
    score -= 15
  }

  // TODO/FIXME
  if (data.todoCount === 0) {
    tests.push({ name: 'TODO/FIXME Comments', status: 'pass', value: '0 ditemukan', message: 'Tidak ada komentar TODO atau FIXME' })
  } else {
    tests.push({ name: 'TODO/FIXME Comments', status: 'warn', value: `${data.todoCount} ditemukan`, message: 'TODO/FIXME ditemukan di source — kode belum selesai' })
    score -= 10
  }

  // Heading structure
  if (data.headingCount >= 3) {
    tests.push({ name: 'Heading Structure', status: 'pass', value: `${data.headingCount} heading`, message: 'Struktur heading baik' })
  } else if (data.headingCount > 0) {
    tests.push({ name: 'Heading Structure', status: 'warn', value: `${data.headingCount} heading`, message: 'Heading sedikit — tambahkan struktur' })
    score -= 5
  } else {
    tests.push({ name: 'Heading Structure', status: 'fail', value: '0 heading', message: 'Tidak ada heading — struktur konten buruk' })
    score -= 15
  }

  // Copyright year
  if (data.hasOldYear) {
    tests.push({ name: 'Copyright Year', status: 'warn', value: 'Kedaluwarsa', message: 'Tahun copyright sudah kedaluwarsa — perbarui' })
    score -= 5
  } else {
    tests.push({ name: 'Copyright Year', status: 'pass', value: 'Terkini', message: 'Tahun copyright terkini' })
  }

  // Contact info
  if (data.hasEmail || data.hasPhone) {
    tests.push({ name: 'Contact Information', status: 'pass', value: 'Ada', message: data.hasEmail && data.hasPhone ? 'Email & telepon ditemukan' : data.hasEmail ? 'Email ditemukan' : 'Telepon ditemukan' })
  } else {
    tests.push({ name: 'Contact Information', status: 'warn', value: 'Tidak ada', message: 'Tidak ada info kontak — tambahkan untuk kredibilitas' })
    score -= 5
  }

  // Readability
  if (data.avgWordsPerSentence > 0 && data.avgWordsPerSentence < 25) {
    tests.push({ name: 'Readability', status: 'pass', value: `${data.avgWordsPerSentence} kata/kalimat`, message: 'Keterbacaan baik' })
  } else if (data.avgWordsPerSentence >= 25) {
    tests.push({ name: 'Readability', status: 'warn', value: `${data.avgWordsPerSentence} kata/kalimat`, message: 'Kalimat terlalu panjang — sederhanakan' })
    score -= 5
  } else {
    tests.push({ name: 'Readability', status: 'pass', value: 'N/A', message: 'Teks tidak cukup untuk dianalisis' })
  }

  return { name: 'Content Quality', status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail', score: Math.max(0, score), tests }
}
