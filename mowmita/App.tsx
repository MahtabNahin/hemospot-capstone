import { useEffect, useState } from 'react'

import { makeCaseNumber, validateResult } from './contract'
import { sha256Hex, shortHash } from './integrity'
import { ReportCard } from './ReportCard'
import type { EngineResult } from './types'

const ENGINE_URL = 'http://127.0.0.1:8000'

export default function App() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [digest, setDigest] = useState('')
  const [caseNumber, setCaseNumber] = useState(() => makeCaseNumber())
  const [createdAt, setCreatedAt] = useState('')
  const [result, setResult] = useState<EngineResult | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  async function chooseFile(next: File | null) {
    setResult(null)
    setError('')
    if (!next) {
      setFile(null)
      setPreview(null)
      setDigest('')
      return
    }
    if (!next.type.startsWith('image/')) {
      setError('Choose an image file.')
      return
    }
    setFile(next)
    setPreview(URL.createObjectURL(next))
    setCaseNumber(makeCaseNumber())
    setCreatedAt(new Date().toLocaleString())
    try {
      setDigest(await sha256Hex(next))
    } catch {
      setError('This browser cannot compute a hash on this page. Use localhost.')
    }
  }

  async function analyze() {
    if (!file) return
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const body = new FormData()
      body.append('image', file, file.name)
      const response = await fetch(`${ENGINE_URL}/analyze`, { method: 'POST', body })
      if (!response.ok) throw new Error(`Engine returned ${response.status}. Is it running?`)
      const checked = validateResult(await response.json())
      if (!checked.ok) throw new Error(checked.error)
      setResult(checked.result)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Analysis failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Hemospot Lite</p>
          <h1>Bloodstain pattern analysis</h1>
        </div>
        <button className="ghost" onClick={() => window.print()} disabled={!result}>Print report</button>
      </header>

      <p className="lede">Upload a scene photograph. The engine detects the stains, measures thirty features and returns a pattern class with its reasons.</p>

      <section className="workspace">
        <div className="panel">
          <p className="eyebrow">1 · Evidence</p>
          <label className="drop">
            <input type="file" accept="image/*" onChange={(event) => chooseFile(event.target.files?.[0] ?? null)} />
            <span>{file ? file.name : 'Choose an image'}</span>
          </label>
          {preview ? <img className="preview" src={preview} alt="Selected evidence" /> : <div className="empty">No image selected</div>}
          {digest ? <p className="mono small">SHA-256 {shortHash(digest)}</p> : null}
          <button className="primary" onClick={analyze} disabled={!file || busy}>
            {busy ? 'Analyzing…' : 'Analyze'}
          </button>
          {error ? <p className="error" role="alert">{error}</p> : null}
        </div>

        <div className="panel">
          <p className="eyebrow">2 · Result</p>
          {result ? (
            <div className="result">
              <p className="verdict">{result.verdict}</p>
              <p className="confidence">Confidence {result.confidence.toFixed(2)}</p>
              <p className="muted">{result.explanation.summary}</p>
              <p className="small mono">{result.stain_count} stains · {result.timing_ms} ms · {result.model_sha256.slice(0, 12)}</p>
              <p className="small">Full report below, printable to PDF.</p>
            </div>
          ) : (
            <div className="empty">Run the engine to see a verdict.</div>
          )}
        </div>
      </section>

      {result ? <ReportCard caseNumber={caseNumber} fileName={file?.name ?? ''} digest={digest} createdAt={createdAt} result={result} /> : null}
    </main>
  )
}