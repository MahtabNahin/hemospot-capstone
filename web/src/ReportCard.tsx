import { shortHash } from './integrity'
import type { EngineResult } from './types'

type Props = {
  caseNumber: string
  fileName: string
  digest: string
  createdAt: string
  result: EngineResult
}

export function ReportCard({ caseNumber, fileName, digest, createdAt, result }: Props) {
  const sorted = Object.entries(result.probabilities).sort((a, b) => b[1] - a[1])

  return (
    <section className="report printable" aria-label="Analysis report card">
      <header className="report-head">
        <div>
          <p className="eyebrow">Hemospot · analysis report</p>
          <h2>{caseNumber}</h2>
        </div>
        <p className="stamp">{createdAt}</p>
      </header>

      <dl className="facts">
        <div><dt>File</dt><dd>{fileName}</dd></div>
        <div><dt>SHA-256</dt><dd className="mono">{shortHash(digest)}</dd></div>
        <div><dt>Stains measured</dt><dd>{result.stain_count}</dd></div>
        <div><dt>Inference</dt><dd>{result.timing_ms} ms</dd></div>
        <div><dt>Model</dt><dd className="mono">{result.model_version}</dd></div>
        <div><dt>Model hash</dt><dd className="mono">{shortHash(result.model_sha256)}</dd></div>
      </dl>

      <div className="verdict-block">
        <p className="eyebrow">Verdict</p>
        <p className="verdict">{result.verdict}</p>
        <p className="confidence">Confidence {result.confidence.toFixed(2)}</p>
        {result.reason ? <p className="muted">{result.reason}</p> : null}
      </div>

      <div className="bars">
        {sorted.map(([name, value]) => (
          <div className="bar-row" key={name}>
            <span>{name}</span>
            <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.min(100, value * 100)}%` }} /></div>
            <span className="mono">{(value * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>

      <div className="explain">
        <p className="eyebrow">What decided it</p>
        <p>{result.explanation.summary}</p>
        <ol>
          {result.explanation.top_features.map((feature) => (
            <li key={feature.feature}>
              <strong>{feature.plain_name}</strong>
              <span className="mono">importance {feature.importance.toFixed(3)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}