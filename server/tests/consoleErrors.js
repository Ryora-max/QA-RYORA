export async function testConsoleErrors(page, consoleMessages, pageErrors) {
  const tests = []
  let score = 100

  // Console errors
  const errors = consoleMessages.filter(m => m.type === 'error')
  if (errors.length === 0) {
    tests.push({ name: 'Console Errors', status: 'pass', value: '0 error', message: 'Tidak ada error pada console' })
  } else if (errors.length <= 3) {
    tests.push({ name: 'Console Errors', status: 'warn', value: `${errors.length} errors`, message: errors.map(e => e.text.substring(0, 100)).join(' | ') })
    score -= 20
  } else {
    tests.push({ name: 'Console Errors', status: 'fail', value: `${errors.length} error`, message: 'Banyak error pada console terdeteksi' })
    score -= 40
  }

  // Console warnings
  const warnings = consoleMessages.filter(m => m.type === 'warning')
  if (warnings.length === 0) {
    tests.push({ name: 'Console Warnings', status: 'pass', value: '0 peringatan', message: 'Tidak ada peringatan pada console' })
  } else if (warnings.length <= 5) {
    tests.push({ name: 'Console Warnings', status: 'warn', value: `${warnings.length} peringatan`, message: 'Beberapa peringatan terdeteksi' })
    score -= 10
  } else {
    tests.push({ name: 'Console Warnings', status: 'fail', value: `${warnings.length} peringatan`, message: 'Banyak peringatan — periksa kode' })
    score -= 20
  }

  // Page errors (uncaught exceptions)
  if (pageErrors.length === 0) {
    tests.push({ name: 'Uncaught Exceptions', status: 'pass', value: '0 error', message: 'Tidak ada exception tidak tertangkap' })
  } else {
    tests.push({ name: 'Uncaught Exceptions', status: 'fail', value: `${pageErrors.length} error`, message: pageErrors[0].message.substring(0, 100) })
    score -= 30
  }

  // Store details for report
  const details = {
    errors: errors.map(e => ({ text: e.text, location: e.location })),
    warnings: warnings.map(w => ({ text: w.text })),
    pageErrors: pageErrors.map(e => ({ message: e.message })),
  }

  return { name: 'Console Errors', status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail', score: Math.max(0, score), tests, details }
}
