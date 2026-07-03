import { useState, useRef, useCallback } from 'react'
import { Activity, Globe, Play, FileDown, Loader2, CheckCircle2, XCircle, AlertTriangle, Clock, RotateCcw, Zap, Shield, Eye, Search, Smartphone, FileText, Gauge, ChevronDown, ChevronUp, Download, BarChart3, Sparkles, ArrowRight } from 'lucide-react'
import * as XLSX from 'xlsx-js-style'
import CodeLearn from './components/CodeLearn.jsx'

const CATEGORY_ICONS = {
  'Performance': Gauge,
  'Console Errors': AlertTriangle,
  'Broken Links & Resources': Search,
  'Accessibility': Eye,
  'SEO': Search,
  'Security': Shield,
  'Responsive Design': Smartphone,
  'Forms & Inputs': FileText,
  'Content Quality': FileText,
}

const STATUS_STYLES = {
  pass: { bg: 'bg-teal-50/60', border: 'border-teal-200/60', text: 'text-teal-700', icon: CheckCircle2, badge: 'badge-pass', glow: 'shadow-teal-500/15', grad: 'from-teal-400 to-cyan-400' },
  warn: { bg: 'bg-amber-50/60', border: 'border-amber-200/60', text: 'text-amber-700', icon: AlertTriangle, badge: 'badge-pending', glow: 'shadow-amber-500/15', grad: 'from-amber-400 to-orange-400' },
  fail: { bg: 'bg-rose-50/60', border: 'border-rose-200/60', text: 'text-rose-700', icon: XCircle, badge: 'badge-fail', glow: 'shadow-rose-500/15', grad: 'from-rose-400 to-red-400' },
  error: { bg: 'bg-rose-50/60', border: 'border-rose-200/60', text: 'text-rose-700', icon: XCircle, badge: 'badge-fail', glow: 'shadow-rose-500/15', grad: 'from-rose-400 to-red-400' },
}

const CATEGORY_GRADIENTS = {
  'Performance': 'from-sky-400 to-blue-400',
  'Console Errors': 'from-rose-400 to-pink-400',
  'Broken Links & Resources': 'from-cyan-400 to-sky-400',
  'Accessibility': 'from-teal-400 to-emerald-400',
  'SEO': 'from-blue-400 to-indigo-400',
  'Security': 'from-slate-500 to-slate-700',
  'Responsive Design': 'from-fuchsia-400 to-purple-400',
  'Forms & Inputs': 'from-amber-400 to-yellow-400',
  'Content Quality': 'from-lime-400 to-green-400',
}

export default function App() {
  const [url, setUrl] = useState('')
  const [testing, setTesting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusMsg, setStatusMsg] = useState('')
  const [categories, setCategories] = useState([])
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const [expandedCategory, setExpandedCategory] = useState(null)
  const [showLearn, setShowLearn] = useState(false)
  const logoClicks = useRef(0)
  const logoTimer = useRef(null)
  const abortRef = useRef(null)

  const handleLogoClick = () => {
    logoClicks.current += 1
    if (logoTimer.current) clearTimeout(logoTimer.current)
    logoTimer.current = setTimeout(() => { logoClicks.current = 0 }, 1500)
    if (logoClicks.current >= 3) {
      logoClicks.current = 0
      setShowLearn(true)
    }
  }

  const handleTest = useCallback(async () => {
    if (!url.trim()) return
    setTesting(true)
    setProgress(0)
    setStatusMsg('Memulai...')
    setCategories([])
    setResults(null)
    setError('')

    try {
      const response = await fetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      if (!response.ok) throw new Error('Gagal memulai tes')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.type === 'status') {
                setStatusMsg(data.message)
                setProgress(data.progress)
              } else if (data.type === 'category') {
                setCategories(prev => [...prev, data.category])
              } else if (data.type === 'complete') {
                setResults(data.results)
                setProgress(100)
                setStatusMsg('Tes selesai!')
              } else if (data.type === 'error') {
                setError(data.message)
              }
            } catch {}
          }
        }
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setTesting(false)
    }
  }, [url])

  const handleReset = () => {
    setUrl('')
    setResults(null)
    setCategories([])
    setProgress(0)
    setStatusMsg('')
    setError('')
  }

  const handleExportExcel = () => {
    if (!results) return

    const wb = XLSX.utils.book_new()
    const testDate = new Date(results.startTime).toLocaleDateString('id-ID')

    const allTests = results.categories.flatMap(c =>
      c.tests.map((t, i) => ({ ...t, category: c.name, no: i + 1, testDate: c.testDate || testDate }))
    )

    const pass = allTests.filter(t => t.status === 'pass').length
    const failed = allTests.filter(t => t.status === 'fail').length
    const pending = allTests.filter(t => t.status === 'warn').length

    // Summary section + detailed table (matching QC Excel format)
    const sheetData = [
      [' ', 'Summary'],
      [null, 'Pass', pass],
      [null, 'Failed', failed],
      [null, 'Pending', pending],
      [null, 'Bugs Fixed', 0],
      [],
      ['No', 'Modul', 'Scenario', 'Pre-Conditions', 'Test Steps', 'Expected Result', 'Actual Result', 'Test Date', 'Status', 'Remark / Attachment', 'Development Fixing'],
      ...allTests.map((t, i) => [
        i + 1,
        t.category,
        t.scenario || t.name,
        t.preConditions || '',
        t.testSteps || '',
        t.expectedResult || '',
        t.actualResult || '',
        t.testDate || testDate,
        t.status === 'pass' ? 'Pass' : t.status === 'fail' ? 'Fail' : 'Pending',
        t.value ? `${t.value} — ${t.message || ''}` : (t.message || ''),
        '',
      ]),
    ]

    const ws = XLSX.utils.aoa_to_sheet(sheetData)
    ws['!cols'] = [
      { wch: 5 }, { wch: 20 }, { wch: 35 }, { wch: 45 }, { wch: 45 },
      { wch: 45 }, { wch: 45 }, { wch: 14 }, { wch: 12 }, { wch: 40 }, { wch: 30 },
    ]

    // Apply styles to all cells
    const range = XLSX.utils.decode_range(ws['!ref'])
    const headerRowIdx = 6 // 0-indexed row of header (row 7 in 1-indexed)
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const cellRef = XLSX.utils.encode_cell({ r, c })
        if (!ws[cellRef]) ws[cellRef] = { v: '' }
        const cell = ws[cellRef]
        const isHeader = r === headerRowIdx
        const isSummary = r < headerRowIdx && cell.v !== '' && cell.v != null
        cell.s = {
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } },
          },
          alignment: {
            vertical: 'center',
            horizontal: 'left',
            wrapText: true,
          },
          font: isHeader
            ? { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 }
            : { sz: 10 },
          fill: isHeader
            ? { fgColor: { rgb: '4F46E5' } }
            : isSummary
              ? { fgColor: { rgb: 'F0F0F0' } }
              : undefined,
        }
        if (isHeader) {
          cell.s.alignment.horizontal = 'center'
        }
      }
    }

    XLSX.utils.book_append_sheet(wb, ws, 'QA Report')

    // Category scores sheet
    const scoreData = [
      ['Laporan Otomatis RYORA QA'],
      ['URL', results.url],
      ['Test Date', new Date(results.startTime).toLocaleString()],
      ['Skor Keseluruhan', `${results.totalScore}/100`],
      [],
      ['Kategori', 'Skor', 'Status', 'Tes Lulus', 'Tes Gagal', 'Tes Peringatan'],
      ...results.categories.map(c => [
        c.name,
        `${c.score}/100`,
        c.status.toUpperCase(),
        c.tests.filter(t => t.status === 'pass').length,
        c.tests.filter(t => t.status === 'fail').length,
        c.tests.filter(t => t.status === 'warn').length,
      ]),
    ]
    const wsScores = XLSX.utils.aoa_to_sheet(scoreData)
    wsScores['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 15 }]

    // Apply styles to scores sheet
    const scoreRange = XLSX.utils.decode_range(wsScores['!ref'])
    const scoreHeaderRow = 5 // 0-indexed row of header
    for (let r = scoreRange.s.r; r <= scoreRange.e.r; r++) {
      for (let c = scoreRange.s.c; c <= scoreRange.e.c; c++) {
        const cellRef = XLSX.utils.encode_cell({ r, c })
        if (!wsScores[cellRef]) wsScores[cellRef] = { v: '' }
        const cell = wsScores[cellRef]
        const isHeader = r === scoreHeaderRow
        const isTitle = r === 0
        cell.s = {
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } },
          },
          alignment: {
            vertical: 'center',
            horizontal: 'left',
            wrapText: true,
          },
          font: isTitle
            ? { bold: true, sz: 14 }
            : isHeader
              ? { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 }
              : { sz: 10 },
          fill: isHeader
            ? { fgColor: { rgb: '4F46E5' } }
            : undefined,
        }
        if (isHeader) {
          cell.s.alignment.horizontal = 'center'
        }
      }
    }

    XLSX.utils.book_append_sheet(wb, wsScores, 'Category Scores')

    const fileName = `QA-Report-${new Date().toISOString().split('T')[0]}.xlsx`
    XLSX.writeFile(wb, fileName, { cellStyles: true })
  }

  const handleExportJSON = () => {
    if (!results) return
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `QA-Report-${new Date().toISOString().split('T')[0]}.json`
    a.click()
  }

  const totalScore = results?.totalScore || 0
  const scoreColor = totalScore >= 80 ? 'text-emerald-600' : totalScore >= 50 ? 'text-amber-600' : 'text-red-600'
  const scoreBg = totalScore >= 80 ? 'from-emerald-500 to-emerald-400' : totalScore >= 50 ? 'from-amber-500 to-amber-400' : 'from-red-500 to-red-400'
  const scoreShadow = totalScore >= 80 ? 'shadow-teal-400/25' : totalScore >= 50 ? 'shadow-amber-400/25' : 'shadow-rose-400/25'

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/50 backdrop-blur-lg border-b border-sky-100/40 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div 
                onClick={handleLogoClick}
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-400 to-teal-400 flex items-center justify-center shadow-md shadow-sky-300/30 cursor-pointer select-none hover:scale-110 hover:rotate-3 transition-all duration-300"
                title="RYORA QA"
              >
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold gradient-text">RYORA QA</h1>
                <p className="text-xs text-slate-500">Mesin Tes Otomatis untuk Website</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {results && (
                <>
                  <button
                    onClick={handleExportJSON}
                    className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 rounded-xl border border-sky-100/60 bg-white/40 hover:bg-sky-50/60 hover:scale-105 transition-all duration-200"
                  >
                    <Download className="w-4 h-4" />
                    JSON
                  </button>
                  <button
                    onClick={handleExportExcel}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl text-sm font-medium hover:scale-105 hover:shadow-md hover:shadow-teal-400/25 transition-all duration-200"
                  >
                    <FileDown className="w-4 h-4" />
                    Export Excel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* URL Input Section */}
        {!results && (
          <div className="text-center mb-8 animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-sky-50/80 text-sky-700 rounded-full text-sm font-medium mb-6 border border-sky-100/60 animate-float">
              <Sparkles className="w-4 h-4" />
              Tes Browser Nyata dengan Chrome Headless
            </div>
            <h2 className="text-5xl font-bold mb-3">
              <span className="gradient-text">Tes QA Otomatis</span>
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-8">
              Masukkan URL website untuk menjalankan 9 kategori automated test secara real-time.
              Dapatkan report profesional dalam format Excel.
            </p>

            {/* URL Input */}
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !testing && handleTest()}
                    placeholder="https://example.com"
                    disabled={testing}
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-sky-100/60 bg-white/60 text-base focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-transparent focus:shadow-md focus:shadow-sky-200/40 disabled:bg-slate-50 transition-all duration-200"
                  />
                </div>
                <button
                  onClick={handleTest}
                  disabled={testing || !url.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 text-white rounded-2xl font-semibold hover:scale-105 hover:shadow-lg hover:shadow-sky-400/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-md shadow-sky-400/20"
                >
                  {testing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Mulai Tes
                    </>
                  )}
                </button>
              </div>
              {error && (
                <p className="mt-3 text-sm text-rose-600 bg-rose-50/80 border border-rose-200/60 rounded-xl px-4 py-2">{error}</p>
              )}
            </div>

            {/* Test categories preview */}
            {!testing && categories.length === 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-12 max-w-3xl mx-auto">
                {Object.keys(CATEGORY_ICONS).map(name => {
                  const Icon = CATEGORY_ICONS[name]
                  const grad = CATEGORY_GRADIENTS[name] || 'from-sky-400 to-cyan-400'
                  return (
                    <div key={name} className="card-ocean py-4 text-left group">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-medium text-slate-700">{name}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Progress Section */}
        {testing && (
          <div className="max-w-2xl mx-auto text-center py-12 animate-scale-in">
            {/* Ocean wave loader */}
            <div className="relative w-32 h-32 mx-auto mb-8">
              <div className="absolute inset-0 rounded-full bg-sky-100/40 animate-breathe" />
              <div className="absolute inset-2 rounded-full bg-cyan-100/40 animate-breathe" style={{ animationDelay: '0.5s' }} />
              <div className="absolute inset-4 rounded-full bg-teal-100/40 animate-breathe" style={{ animationDelay: '1s' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-3xl font-bold gradient-text block">{progress}%</span>
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400 mx-auto mt-1" />
                </div>
              </div>
            </div>
            <p className="text-lg font-medium text-slate-700">{statusMsg}</p>
            <p className="text-sm text-slate-400 mt-1">Menjalankan tes otomatis dengan Chrome Headless...</p>

            {/* Wave progress bar */}
            <div className="mt-6 max-w-md mx-auto">
              <div className="h-2 bg-sky-100/60 rounded-full overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400 rounded-full transition-all duration-500 relative overflow-hidden"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 shimmer" />
                </div>
              </div>
            </div>

            {/* Live categories */}
            {categories.length > 0 && (
              <div className="mt-8 space-y-2 text-left">
                {categories.map((cat, i) => {
                  const Icon = CATEGORY_ICONS[cat.name] || Activity
                  const style = STATUS_STYLES[cat.status] || STATUS_STYLES.warn
                  const StatusIcon = style.icon
                  const grad = CATEGORY_GRADIENTS[cat.name] || 'from-sky-400 to-cyan-400'
                  return (
                    <div key={i} className={`flex items-center justify-between p-3 rounded-2xl ${style.bg} border ${style.border} animate-slide-up backdrop-blur-sm`}>
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${grad} flex items-center justify-center`}>
                          <Icon className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-sm font-medium text-slate-700">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-700">{cat.score}/100</span>
                        <StatusIcon className={`w-4 h-4 ${style.text}`} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Skeleton placeholders for pending categories */}
            {categories.length > 0 && categories.length < 9 && (
              <div className="mt-2 space-y-2 text-left">
                {Array.from({ length: 9 - categories.length }).slice(0, 3).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-2xl border border-sky-100/40 bg-white/30">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg skeleton" />
                      <div className="h-3 w-32 rounded skeleton" />
                    </div>
                    <div className="h-3 w-12 rounded skeleton" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Results Section */}
        {results && !testing && (
          <div className="space-y-6">
            {/* Score banner */}
            <div className="card-ocean flex items-center justify-between animate-slide-up">
              <div className="flex items-center gap-6">
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${scoreBg} flex items-center justify-center shadow-md ${scoreShadow} animate-glow`}>
                  <span className="text-3xl font-bold text-white">{totalScore}</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Hasil Tes</h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {results.url} &middot; {new Date(results.startTime).toLocaleString()}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`text-sm font-semibold ${scoreColor}`}>
                      {totalScore >= 80 ? 'Sangat Baik' : totalScore >= 50 ? 'Perlu Perbaikan' : 'Masalah Kritis'}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="text-sm text-slate-500">{results.categories.length} kategori dites</span>
                  </div>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 rounded-xl border border-sky-100/60 bg-white/40 hover:bg-sky-50/60 hover:scale-105 transition-all duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                Tes Ulang
              </button>
            </div>

            {/* Category cards */}
            <div className="grid gap-4">
              {results.categories.map((cat, i) => {
                const Icon = CATEGORY_ICONS[cat.name] || Activity
                const style = STATUS_STYLES[cat.status] || STATUS_STYLES.warn
                const StatusIcon = style.icon
                const isExpanded = expandedCategory === i
                const passCount = cat.tests.filter(t => t.status === 'pass').length
                const failCount = cat.tests.filter(t => t.status === 'fail').length
                const warnCount = cat.tests.filter(t => t.status === 'warn').length
                const grad = CATEGORY_GRADIENTS[cat.name] || 'from-sky-400 to-cyan-400'
                const borderColor = cat.status === 'pass' ? 'border-l-teal-400' : cat.status === 'warn' ? 'border-l-amber-400' : 'border-l-rose-400'
                const expandShadow = isExpanded ? 'shadow-md shadow-sky-200/40' : ''

                return (
                  <div key={i} className={`card-ocean border-l-4 ${borderColor} ${expandShadow}`}>
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => setExpandedCategory(isExpanded ? null : i)}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center shadow-sm`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800">{cat.name}</h3>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-xs text-slate-400">
                              {passCount} lulus &middot; {warnCount} peringatan &middot; {failCount} gagal
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${style.text}`}>{cat.score}</p>
                          <p className="text-xs text-slate-400">/ 100</p>
                        </div>
                        <StatusIcon className={`w-5 h-5 ${style.text}`} />
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-sky-100/40 space-y-3 animate-slide-up">
                        {cat.tests.map((test, j) => {
                          const testStyle = STATUS_STYLES[test.status] || STATUS_STYLES.warn
                          const TestIcon = testStyle.icon
                          return (
                            <div key={j} className={`rounded-2xl border ${testStyle.border} ${testStyle.bg} overflow-hidden backdrop-blur-sm`}>
                              {/* Header row */}
                              <div className={`flex items-center justify-between gap-2 px-4 py-2.5 ${testStyle.bg} border-b ${testStyle.border}`}>
                                <div className="flex items-center gap-2">
                                  <TestIcon className={`w-4 h-4 ${testStyle.text} flex-shrink-0`} />
                                  <span className="text-sm font-semibold text-slate-800">#{j + 1} {test.scenario || test.name}</span>
                                </div>
                                {test.value && (
                                  <span className={`text-xs font-mono font-bold ${testStyle.text} flex-shrink-0`}>
                                    {test.value}
                                  </span>
                                )}
                              </div>
                              {/* Detail grid */}
                              <div className="p-4 space-y-3 bg-white/50">
                                <div className="grid md:grid-cols-2 gap-x-6 gap-y-3">
                                  <div>
                                    <p className="text-xs font-bold text-sky-400/80 uppercase tracking-wide mb-1">Pre-Conditions</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{test.preConditions || 'Tidak tersedia'}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-sky-400/80 uppercase tracking-wide mb-1">Langkah Tes</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{test.testSteps || 'Tidak tersedia'}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-sky-400/80 uppercase tracking-wide mb-1">Hasil yang Diharapkan</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{test.expectedResult || 'Tidak tersedia'}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-sky-400/80 uppercase tracking-wide mb-1">Hasil Aktual</p>
                                    <p className={`text-sm whitespace-pre-line leading-relaxed font-medium ${test.status === 'fail' ? 'text-rose-600' : test.status === 'warn' ? 'text-amber-600' : 'text-teal-600'}`}>{test.actualResult || 'Tidak tersedia'}</p>
                                  </div>
                                </div>
                                {test.message && (
                                  <div className={`text-xs px-3 py-2 rounded-lg ${testStyle.bg} ${testStyle.text} font-medium`}>
                                    {test.message}
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Export buttons */}
            <div className="flex justify-center gap-3 pt-4">
              <button
                onClick={handleExportExcel}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-2xl font-semibold hover:scale-105 hover:shadow-lg hover:shadow-teal-400/25 transition-all duration-300 shadow-md shadow-teal-400/15"
              >
                <FileDown className="w-5 h-5" />
                Download Laporan Excel
              </button>
              <button
                onClick={handleExportJSON}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/60 text-slate-700 rounded-2xl font-semibold border border-sky-100/60 hover:scale-105 hover:shadow-md hover:shadow-sky-200/40 transition-all duration-300"
              >
                <Download className="w-5 h-5" />
                Download JSON
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-sky-100/40 bg-white/30 backdrop-blur-sm mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-slate-400">
          <p>RYORA QA Automation Engine &middot; Didukung oleh Puppeteer + Chrome Headless</p>
        </div>
      </footer>

      {showLearn && <CodeLearn onClose={() => setShowLearn(false)} />}
    </div>
  )
}
