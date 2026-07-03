export async function testPerformance(page, loadTime, response) {
  const tests = []
  let score = 100

  // Page load time
  const loadTimeSec = (loadTime / 1000).toFixed(2)
  if (loadTime < 3000) {
    tests.push({ name: 'Page Load Time', status: 'pass', value: `${loadTimeSec}s`, message: 'Waktu muat sangat cepat' })
  } else if (loadTime < 5000) {
    tests.push({ name: 'Page Load Time', status: 'pass', value: `${loadTimeSec}s`, message: 'Waktu muat dapat diterima' })
    score -= 10
  } else if (loadTime < 10000) {
    tests.push({ name: 'Page Load Time', status: 'warn', value: `${loadTimeSec}s`, message: 'Waktu muat lambat — optimalkan aset' })
    score -= 25
  } else {
    tests.push({ name: 'Page Load Time', status: 'fail', value: `${loadTimeSec}s`, message: 'Sangat lambat — perlu optimasi' })
    score -= 50
  }

  // Performance metrics from browser
  const metrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0]
    return {
      domContentLoaded: nav ? (nav.domContentLoadedEventEnd - nav.startTime).toFixed(0) : null,
      loadComplete: nav ? (nav.loadEventEnd - nav.startTime).toFixed(0) : null,
      ttfb: nav ? (nav.responseStart - nav.startTime).toFixed(0) : null,
      domSize: document.querySelectorAll('*').length,
      transferSize: nav ? nav.transferSize : null,
    }
  })

  // TTFB
  if (metrics.ttfb) {
    const ttfbMs = parseInt(metrics.ttfb)
    if (ttfbMs < 800) {
      tests.push({ name: 'Time to First Byte (TTFB)', status: 'pass', value: `${ttfbMs}ms`, message: 'Respons server cepat' })
    } else if (ttfbMs < 2000) {
      tests.push({ name: 'Time to First Byte (TTFB)', status: 'warn', value: `${ttfbMs}ms`, message: 'Respons server sedang' })
      score -= 10
    } else {
      tests.push({ name: 'Time to First Byte (TTFB)', status: 'fail', value: `${ttfbMs}ms`, message: 'Respons server lambat' })
      score -= 20
    }
  }

  // DOM Content Loaded
  if (metrics.domContentLoaded) {
    const dclMs = parseInt(metrics.domContentLoaded)
    if (dclMs < 2000) {
      tests.push({ name: 'DOM Content Loaded', status: 'pass', value: `${(dclMs / 1000).toFixed(2)}s`, message: 'Parsing DOM cepat' })
    } else if (dclMs < 5000) {
      tests.push({ name: 'DOM Content Loaded', status: 'warn', value: `${(dclMs / 1000).toFixed(2)}s`, message: 'Parsing DOM sedang' })
      score -= 10
    } else {
      tests.push({ name: 'DOM Content Loaded', status: 'fail', value: `${(dclMs / 1000).toFixed(2)}s`, message: 'Parsing DOM lambat' })
      score -= 20
    }
  }

  // DOM Size
  if (metrics.domSize > 0) {
    if (metrics.domSize < 1500) {
      tests.push({ name: 'DOM Size', status: 'pass', value: `${metrics.domSize} elemen`, message: 'Ukuran DOM sehat' })
    } else if (metrics.domSize < 3000) {
      tests.push({ name: 'DOM Size', status: 'warn', value: `${metrics.domSize} elemen`, message: 'DOM besar — dapat memengaruhi performa' })
      score -= 5
    } else {
      tests.push({ name: 'DOM Size', status: 'fail', value: `${metrics.domSize} elemen`, message: 'DOM sangat besar — optimalkan struktur' })
      score -= 15
    }
  }

  // Page weight (transfer size)
  if (metrics.transferSize) {
    const sizeKB = Math.round(metrics.transferSize / 1024)
    if (sizeKB < 500) {
      tests.push({ name: 'Page Weight', status: 'pass', value: `${sizeKB} KB`, message: 'Halaman ringan' })
    } else if (sizeKB < 2000) {
      tests.push({ name: 'Page Weight', status: 'warn', value: `${sizeKB} KB`, message: 'Ukuran halaman sedang' })
      score -= 10
    } else {
      tests.push({ name: 'Page Weight', status: 'fail', value: `${(sizeKB / 1024).toFixed(1)} MB`, message: 'Halaman berat — optimalkan aset' })
      score -= 20
    }
  }

  // Image optimization check
  const images = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'))
    return imgs.slice(0, 50).map(img => ({
      src: img.src,
      width: img.naturalWidth,
      height: img.naturalHeight,
      displayWidth: img.offsetWidth,
      displayHeight: img.offsetHeight,
      hasLoading: img.hasAttribute('loading'),
    }))
  })

  const unoptimizedImages = images.filter(img =>
    img.width > 0 && img.displayWidth > 0 &&
    (img.width > img.displayWidth * 2)
  )
  const missingLazyLoad = images.filter(img => !img.hasLoading && img.src)

  if (images.length === 0) {
    tests.push({ name: 'Image Optimization', status: 'pass', value: '0 gambar', message: 'Tidak ada gambar untuk dioptimasi' })
  } else if (unoptimizedImages.length === 0 && missingLazyLoad.length === 0) {
    tests.push({ name: 'Image Optimization', status: 'pass', value: `${images.length} gambar`, message: 'Gambar teroptimasi dengan baik' })
  } else {
    const issues = []
    if (unoptimizedImages.length > 0) issues.push(`${unoptimizedImages.length} ukuran berlebih`)
    if (missingLazyLoad.length > 0) issues.push(`${missingLazyLoad.length} tanpa lazy load`)
    tests.push({ name: 'Image Optimization', status: 'warn', value: `${images.length} gambar (${issues.join(', ')})`, message: 'Beberapa gambar perlu optimasi' })
    score -= 10
  }

  // Resource count
  const resources = await page.evaluate(() => performance.getEntriesByType('resource').length)
  if (resources < 50) {
    tests.push({ name: 'Resource Count', status: 'pass', value: `${resources} permintaan`, message: 'Manajemen resource baik' })
  } else if (resources < 100) {
    tests.push({ name: 'Resource Count', status: 'warn', value: `${resources} permintaan`, message: 'Banyak permintaan — pertimbangkan bundling' })
    score -= 5
  } else {
    tests.push({ name: 'Resource Count', status: 'fail', value: `${resources} permintaan`, message: 'Terlalu banyak permintaan — bundle aset' })
    score -= 15
  }

  return { name: 'Performance', status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail', score: Math.max(0, score), tests }
}
