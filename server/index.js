import express from 'express'
import cors from 'cors'
import { runAutomatedTests } from './tester.js'

const app = express()
const PORT = 3002

app.use(cors())
app.use(express.json())

app.post('/api/test', async (req, res) => {
  const { url } = req.body

  if (!url) {
    return res.status(400).json({ error: 'URL is required' })
  }

  let formattedUrl = url.trim()
  if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
    formattedUrl = 'https://' + formattedUrl
  }

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const sendEvent = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`)
  }

  try {
    await runAutomatedTests(formattedUrl, sendEvent)
    sendEvent({ type: 'done' })
  } catch (err) {
    sendEvent({ type: 'error', message: err.message })
  }

  res.end()
})

app.listen(PORT, () => {
  console.log(`QA Automation Server running on http://localhost:${PORT}`)
})
