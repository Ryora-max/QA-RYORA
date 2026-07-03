export async function testAccessibility(page) {
  const tests = []
  let score = 100

  const data = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'))
    const imgsNoAlt = imgs.filter(img => !img.hasAttribute('alt')).length
    const imgsEmptyAlt = imgs.filter(img => img.hasAttribute('alt') && img.alt === '').length

    const inputs = Array.from(document.querySelectorAll('input, select, textarea'))
    const inputsNoLabel = inputs.filter(input => {
      if (input.type === 'hidden' || input.type === 'submit' || input.type === 'button') return false
      const hasLabel = input.id && document.querySelector(`label[for="${input.id}"]`)
      const hasAriaLabel = input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby')
      const hasTitle = input.hasAttribute('title')
      const parentLabel = input.closest('label')
      return !hasLabel && !hasAriaLabel && !hasTitle && !parentLabel
    }).length

    const buttons = Array.from(document.querySelectorAll('button'))
    const buttonsNoText = buttons.filter(btn => !btn.textContent.trim() && !btn.getAttribute('aria-label') && !btn.getAttribute('title')).length

    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
    const h1Count = document.querySelectorAll('h1').length
    const headingOrder = []
    let prevLevel = 0
    headings.forEach(h => {
      const level = parseInt(h.tagName[1])
      if (prevLevel > 0 && level > prevLevel + 1) {
        headingOrder.push(`H${prevLevel} → H${level}`)
      }
      prevLevel = level
    })

    const links = Array.from(document.querySelectorAll('a'))
    const linksNoText = links.filter(a => !a.textContent.trim() && !a.getAttribute('aria-label') && !a.getAttribute('title') && !a.querySelector('img[alt]')).length

    const colorElements = Array.from(document.querySelectorAll('p, span, a, button, label, h1, h2, h3, h4, h5, h6, li, td, th')).slice(0, 100)
    let lowContrastCount = 0
    colorElements.forEach(el => {
      const style = window.getComputedStyle(el)
      const color = style.color
      const bg = style.backgroundColor
      if (color && bg && color !== 'rgba(0, 0, 0, 0)' && bg !== 'rgba(0, 0, 0, 0)') {
        const c1 = parseColor(color)
        const c2 = parseColor(bg)
        if (c1 && c2) {
          const ratio = contrastRatio(c1, c2)
          if (ratio < 4.5) lowContrastCount++
        }
      }
    })

    function parseColor(str) {
      const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
      if (!m) return null
      return { r: +m[1], g: +m[2], b: +m[3] }
    }
    function contrastRatio(c1, c2) {
      const l1 = luminance(c1)
      const l2 = luminance(c2)
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
    }
    function luminance(c) {
      const a = [c.r, c.g, c.b].map(v => {
        v /= 255
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
      })
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]
    }

    const langAttr = document.documentElement.hasAttribute('lang')
    const skipLink = !!document.querySelector('a[href^="#"]:first-child, a.skip-link, [role="skip"]')
    const ariaHiddenMisuse = document.querySelectorAll('[aria-hidden="true"]').length
    const tabbableElements = Array.from(document.querySelectorAll('a, button, input, select, textarea, [tabindex]')).filter(el => {
      const style = window.getComputedStyle(el)
      return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null
    }).length

    return {
      totalImages: imgs.length,
      imgsNoAlt,
      imgsEmptyAlt,
      totalInputs: inputs.length,
      inputsNoLabel,
      totalButtons: buttons.length,
      buttonsNoText,
      totalHeadings: headings.length,
      h1Count,
      headingOrderIssues: headingOrder.length,
      totalLinks: links.length,
      linksNoText,
      lowContrastCount,
      langAttr,
      skipLink,
      tabbableElements,
    }
  })

  // Images alt text
  if (data.totalImages === 0) {
    tests.push({ name: 'Image Alt Text', status: 'pass', value: '0 gambar', message: 'Tidak ada gambar di halaman' })
  } else if (data.imgsNoAlt === 0) {
    tests.push({ name: 'Image Alt Text', status: 'pass', value: `${data.totalImages} gambar`, message: 'Semua gambar memiliki atribut alt' })
  } else if (data.imgsNoAlt <= 3) {
    tests.push({ name: 'Image Alt Text', status: 'warn', value: `${data.imgsNoAlt}/${data.totalImages} tanpa alt`, message: 'Beberapa gambar tidak memiliki alt text' })
    score -= 10
  } else {
    tests.push({ name: 'Image Alt Text', status: 'fail', value: `${data.imgsNoAlt}/${data.totalImages} tanpa alt`, message: 'Banyak gambar tidak memiliki alt text' })
    score -= 25
  }

  // Form labels
  if (data.totalInputs === 0) {
    tests.push({ name: 'Form Labels', status: 'pass', value: '0 input', message: 'Tidak ada input form di halaman' })
  } else if (data.inputsNoLabel === 0) {
    tests.push({ name: 'Form Labels', status: 'pass', value: `${data.totalInputs} input`, message: 'Semua input memiliki label' })
  } else if (data.inputsNoLabel <= 2) {
    tests.push({ name: 'Form Labels', status: 'warn', value: `${data.inputsNoLabel}/${data.totalInputs} tanpa label`, message: 'Beberapa input tidak memiliki label' })
    score -= 10
  } else {
    tests.push({ name: 'Form Labels', status: 'fail', value: `${data.inputsNoLabel}/${data.totalInputs} tanpa label`, message: 'Banyak input tidak memiliki label' })
    score -= 20
  }

  // Button text
  if (data.totalButtons === 0) {
    tests.push({ name: 'Button Text', status: 'pass', value: '0 button', message: 'Tidak ada button di halaman' })
  } else if (data.buttonsNoText === 0) {
    tests.push({ name: 'Button Text', status: 'pass', value: `${data.totalButtons} button`, message: 'Semua button memiliki teks aksesibel' })
  } else {
    tests.push({ name: 'Button Text', status: 'warn', value: `${data.buttonsNoText}/${data.totalButtons} tanpa teks`, message: 'Beberapa button tidak memiliki teks aksesibel' })
    score -= 10
  }

  // Heading structure
  if (data.h1Count === 1) {
    tests.push({ name: 'H1 Heading', status: 'pass', value: '1 H1', message: 'Tepat satu heading H1' })
  } else if (data.h1Count === 0) {
    tests.push({ name: 'H1 Heading', status: 'fail', value: '0 H1', message: 'Heading H1 tidak ada' })
    score -= 15
  } else {
    tests.push({ name: 'H1 Heading', status: 'warn', value: `${data.h1Count} H1`, message: 'Lebih dari satu H1 — gunakan hanya satu' })
    score -= 10
  }

  if (data.headingOrderIssues === 0) {
    tests.push({ name: 'Heading Order', status: 'pass', value: `${data.totalHeadings} heading`, message: 'Hierarki heading tepat' })
  } else {
    tests.push({ name: 'Heading Order', status: 'warn', value: `${data.headingOrderIssues} masalah`, message: 'Level heading melompat' })
    score -= 10
  }

  // Link text
  if (data.totalLinks === 0) {
    tests.push({ name: 'Link Text', status: 'pass', value: '0 link', message: 'Tidak ada link di halaman' })
  } else if (data.linksNoText === 0) {
    tests.push({ name: 'Link Text', status: 'pass', value: `${data.totalLinks} link`, message: 'Semua link memiliki teks aksesibel' })
  } else if (data.linksNoText <= 3) {
    tests.push({ name: 'Link Text', status: 'warn', value: `${data.linksNoText}/${data.totalLinks} tanpa teks`, message: 'Beberapa link tidak memiliki teks' })
    score -= 5
  } else {
    tests.push({ name: 'Link Text', status: 'fail', value: `${data.linksNoText}/${data.totalLinks} tanpa teks`, message: 'Banyak link tidak memiliki teks aksesibel' })
    score -= 15
  }

  // Color contrast
  if (data.lowContrastCount === 0) {
    tests.push({ name: 'Color Contrast', status: 'pass', value: 'Baik', message: 'Kontras warna mencukupi' })
  } else if (data.lowContrastCount <= 5) {
    tests.push({ name: 'Color Contrast', status: 'warn', value: `${data.lowContrastCount} elemen`, message: 'Beberapa elemen kontras rendah' })
    score -= 10
  } else {
    tests.push({ name: 'Color Contrast', status: 'fail', value: `${data.lowContrastCount} elemen`, message: 'Kontras warna buruk — masalah aksesibilitas' })
    score -= 20
  }

  // HTML lang attribute
  if (data.langAttr) {
    tests.push({ name: 'HTML Lang Attribute', status: 'pass', value: 'Ada', message: 'Atribut bahasa diset' })
  } else {
    tests.push({ name: 'HTML Lang Attribute', status: 'warn', value: 'Tidak ada', message: 'Tambahkan atribut lang untuk aksesibilitas' })
    score -= 5
  }

  return { name: 'Accessibility', status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail', score: Math.max(0, score), tests }
}
