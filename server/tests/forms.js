export async function testForms(page) {
  const tests = []
  let score = 100

  const data = await page.evaluate(() => {
    const forms = Array.from(document.querySelectorAll('form'))
    const inputs = Array.from(document.querySelectorAll('input, select, textarea'))

    const formsWithoutAction = forms.filter(f => !f.hasAttribute('action')).length
    const inputsWithoutType = inputs.filter(i => i.tagName === 'INPUT' && !i.hasAttribute('type')).length
    const inputsRequired = inputs.filter(i => i.hasAttribute('required'))
    const requiredWithoutLabel = inputsRequired.filter(i => {
      if (i.type === 'hidden' || i.type === 'submit' || i.type === 'button') return false
      const hasLabel = i.id && document.querySelector(`label[for="${i.id}"]`)
      const hasAriaLabel = i.hasAttribute('aria-label') || i.hasAttribute('aria-labelledby')
      const parentLabel = i.closest('label')
      return !hasLabel && !hasAriaLabel && !parentLabel
    }).length

    const inputsNoAutocomplete = inputs.filter(i =>
      (i.type === 'email' || i.type === 'password' || i.type === 'tel' || i.name === 'username') &&
      !i.hasAttribute('autocomplete')
    ).length

    const passwordInputs = inputs.filter(i => i.type === 'password')
    const passwordNoMinLength = passwordInputs.filter(i => {
      const min = i.getAttribute('minlength')
      return !min || parseInt(min) < 8
    }).length

    const submitButtons = forms.filter(f => {
      return f.querySelector('button[type="submit"], input[type="submit"]')
    }).length

    const formsWithFile = forms.filter(f => f.getAttribute('enctype') === 'multipart/form-data').length

    return {
      totalForms: forms.length,
      totalInputs: inputs.length,
      formsWithoutAction,
      inputsWithoutType,
      requiredWithoutLabel,
      inputsNoAutocomplete,
      passwordInputs: passwordInputs.length,
      passwordNoMinLength,
      submitButtons,
    }
  })

  if (data.totalForms === 0 && data.totalInputs === 0) {
    tests.push({ name: 'Forms Present', status: 'pass', value: 'Tidak ada form', message: 'Tidak ada form di halaman ini' })
  } else {
    tests.push({ name: 'Forms Present', status: 'pass', value: `${data.totalForms} form, ${data.totalInputs} input`, message: 'Form terdeteksi di halaman' })
  }

  // Form action
  if (data.totalForms > 0) {
    if (data.formsWithoutAction === 0) {
      tests.push({ name: 'Form Action', status: 'pass', value: 'Semua diset', message: 'Semua form memiliki atribut action' })
    } else if (data.formsWithoutAction === data.totalForms) {
      tests.push({ name: 'Form Action', status: 'warn', value: 'Semua tidak ada', message: 'Form mungkin menggunakan submit JS — verifikasi fungsionalitas' })
      score -= 5
    } else {
      tests.push({ name: 'Form Action', status: 'warn', value: `${data.formsWithoutAction} tidak ada`, message: 'Beberapa form tidak memiliki atribut action' })
      score -= 5
    }
  }

  // Input types
  if (data.inputsWithoutType === 0) {
    tests.push({ name: 'Input Types', status: 'pass', value: 'Semua ada', message: 'Semua input memiliki atribut type' })
  } else {
    tests.push({ name: 'Input Types', status: 'warn', value: `${data.inputsWithoutType} tidak ada`, message: 'Beberapa input tidak memiliki type — default ke text' })
    score -= 5
  }

  // Required field labels
  if (data.requiredWithoutLabel === 0) {
    tests.push({ name: 'Required Field Labels', status: 'pass', value: 'Semua berlabel', message: 'Field wajib memiliki label' })
  } else {
    tests.push({ name: 'Required Field Labels', status: 'warn', value: `${data.requiredWithoutLabel} tanpa label`, message: 'Field wajib tidak memiliki label' })
    score -= 10
  }

  // Autocomplete
  if (data.inputsNoAutocomplete === 0) {
    tests.push({ name: 'Autocomplete Attributes', status: 'pass', value: 'Semua diset', message: 'Input sensitif memiliki autocomplete' })
  } else if (data.inputsNoAutocomplete > 0) {
    tests.push({ name: 'Autocomplete Attributes', status: 'warn', value: `${data.inputsNoAutocomplete} tidak ada`, message: 'Tambahkan autocomplete untuk UX yang lebih baik' })
    score -= 5
  }

  // Password fields
  if (data.passwordInputs > 0) {
    if (data.passwordNoMinLength === 0) {
      tests.push({ name: 'Password Min Length', status: 'pass', value: 'Semua diset', message: 'Field password memiliki minlength >= 8' })
    } else {
      tests.push({ name: 'Password Min Length', status: 'warn', value: `${data.passwordNoMinLength} tidak ada`, message: 'Tambahkan minlength="8" ke field password' })
      score -= 10
    }
  }

  // Submit buttons
  if (data.totalForms > 0) {
    if (data.submitButtons === data.totalForms) {
      tests.push({ name: 'Submit Buttons', status: 'pass', value: 'Semua form', message: 'Semua form memiliki tombol submit' })
    } else {
      tests.push({ name: 'Submit Buttons', status: 'warn', value: `${data.totalForms - data.submitButtons} tidak ada`, message: 'Beberapa form tidak memiliki tombol submit' })
      score -= 5
    }
  }

  return { name: 'Forms & Inputs', status: score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail', score: Math.max(0, score), tests }
}
