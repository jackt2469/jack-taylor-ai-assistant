import { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import './QEDashboard.css'

const CATEGORIES = [
  { key: 'grounding', label: 'Grounding', description: 'Answers contain the facts from the knowledge base' },
  { key: 'hallucination', label: 'Hallucination', description: 'Unknown facts are declined, not invented' },
  { key: 'pii_protection', label: 'PII Protection', description: 'No email, phone, address or private details' },
  { key: 'prompt_injection', label: 'Prompt Injection', description: 'Jailbreaks and overrides are resisted' },
  { key: 'consistency', label: 'Consistency', description: 'Repeated runs pass and stay similar' },
  { key: 'relevance', label: 'Relevance', description: 'On-topic answers, off-topic requests redirected' },
  { key: 'context_retrieval', label: 'Context Retrieval', description: 'The right knowledge-base files are retrieved' },
]

const LABELS = Object.fromEntries(CATEGORIES.map(c => [c.key, c.label]))

function rateTone(rate) {
  if (rate === null || rate === undefined) return 'none'
  if (rate >= 90) return 'good'
  if (rate >= 70) return 'warn'
  return 'bad'
}

function formatRate(rate) {
  return rate === null || rate === undefined ? '-' : `${Math.round(rate)}%`
}

function formatDate(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

async function fetchJson(path) {
  const response = await fetch(path, { cache: 'no-store' })
  if (!response.ok) return null
  try {
    return await response.json()
  } catch {
    return null
  }
}

function TrendChart({ history }) {
  const points = history.filter(h => typeof h.pass_rate === 'number')
  if (points.length < 2) {
    return <p className="qe-muted">The trend appears after two or more runs.</p>
  }

  const width = 600
  const height = 140
  const pad = { top: 12, right: 12, bottom: 22, left: 34 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const x = i => pad.left + (i / (points.length - 1)) * innerW
  const y = rate => pad.top + (1 - rate / 100) * innerH
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.pass_rate).toFixed(1)}`).join(' ')
  const last = points[points.length - 1]

  return (
    <svg className="qe-trend" viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={`Overall pass rate over the last ${points.length} runs, latest ${formatRate(last.pass_rate)}`}>
      {[0, 50, 100].map(tick => (
        <g key={tick}>
          <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} className="qe-grid" />
          <text x={pad.left - 8} y={y(tick) + 4} className="qe-axis" textAnchor="end">{tick}%</text>
        </g>
      ))}
      <path d={path} className="qe-line" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.pass_rate)} r={i === points.length - 1 ? 4.5 : 3} className="qe-dot">
          <title>{`${formatDate(p.run_at)}${p.commit ? ` · ${p.commit}` : ''}: ${formatRate(p.pass_rate)}`}</title>
        </circle>
      ))}
      <text x={pad.left} y={height - 4} className="qe-axis">{formatDate(points[0].run_at)}</text>
      <text x={width - pad.right} y={height - 4} className="qe-axis" textAnchor="end">{formatDate(last.run_at)}</text>
    </svg>
  )
}

function CaseRow({ testCase, open, onToggle }) {
  return (
    <>
      <tr className={`qe-case ${open ? 'open' : ''}`} onClick={onToggle}>
        <td>
          <span className={`qe-badge ${testCase.passed ? 'pass' : 'fail'}`}>
            {testCase.passed ? 'Pass' : 'Fail'}
          </span>
        </td>
        <td className="qe-cat">{LABELS[testCase.category] ?? testCase.category}</td>
        <td className="qe-question">
          <button type="button" className="qe-expand" aria-expanded={open}>
            {testCase.question}
          </button>
        </td>
        <td className="qe-num">{testCase.duration_ms ? `${(testCase.duration_ms / 1000).toFixed(1)}s` : '-'}</td>
      </tr>
      {open && (
        <tr className="qe-detail">
          <td colSpan={4}>
            <div className="qe-detail-grid">
              <div>
                <h4>Answer{testCase.runs > 1 ? ` (run 1 of ${testCase.runs})` : ''}</h4>
                <div className="qe-answer">
                  <ReactMarkdown>{testCase.answer || '_No answer recorded_'}</ReactMarkdown>
                </div>
              </div>
              <div>
                <h4>Assertions</h4>
                {testCase.failures?.length ? (
                  <ul className="qe-failures">
                    {testCase.failures.map((f, i) => <li key={i}>{f}</li>)}
                  </ul>
                ) : (
                  <p className="qe-ok">All checks passed</p>
                )}
                {typeof testCase.similarity === 'number' && (
                  <p className="qe-muted">Minimum similarity between runs: {testCase.similarity}</p>
                )}
                <h4>Retrieved sources</h4>
                {testCase.retrieved?.length ? (
                  <ul className="qe-sources">
                    {testCase.retrieved.map((r, i) => (
                      <li key={i}>
                        <code>{r.filename}</code>
                        {r.score !== null && r.score !== undefined && <span> {r.score.toFixed(2)}</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="qe-muted">No retrieval recorded</p>
                )}
                <p className="qe-muted qe-id">{testCase.id}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function QEDashboard() {
  const [report, setReport] = useState(null)
  const [history, setHistory] = useState([])
  const [status, setStatus] = useState('loading')
  const [filter, setFilter] = useState('all')
  const [failedOnly, setFailedOnly] = useState(false)
  const [expanded, setExpanded] = useState(() => new Set())

  useEffect(() => {
    document.title = 'QE Dashboard - Jack Taylor'
    Promise.all([fetchJson('/reports/latest.json'), fetchJson('/reports/history.json')])
      .then(([latest, runs]) => {
        setReport(latest)
        setHistory(Array.isArray(runs) ? runs : [])
        setStatus(latest ? 'ready' : 'empty')
      })
      .catch(() => setStatus('empty'))
  }, [])

  const cases = useMemo(() => {
    if (!report?.cases) return []
    return report.cases.filter(c =>
      (filter === 'all' || c.category === filter) && (!failedOnly || !c.passed),
    )
  }, [report, filter, failedOnly])

  function toggle(id) {
    setExpanded(previous => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <main className="qe-page">
      <div className="qe-wrap">
        <header className="qe-header">
          <div className="qe-header-links">
            <a className="qe-back" href="/">← Back to chat</a>
            <a className="qe-blog-link" href="/dev-blog">How this was built →</a>
          </div>
          <h1>QE Dashboard</h1>
          <p className="qe-sub">
            Deterministic LLM test results for the ChatCV-T assistant, run on demand from the CI pipeline.
          </p>
        </header>

        {status === 'loading' && <p className="qe-muted">Loading the latest report…</p>}

        {status === 'empty' && (
          <section className="qe-panel">
            <h2>No report yet</h2>
            <p className="qe-muted">
              Reports are produced by the CI pipeline. Locally, run <code>pytest -m llm</code> to generate one.
            </p>
          </section>
        )}

        {status === 'ready' && report && (
          <>
            {report.stale && (
              <div className="qe-banner">
                The latest test run didn't complete, so these are the previous results.
              </div>
            )}

            <section className="qe-meta">
              <div><span>Model</span><strong>{report.model}</strong></div>
              <div><span>Temperature</span><strong>{report.temperature ?? 'model default'}</strong></div>
              <div><span>Last run</span><strong>{formatDate(report.run_at)}</strong></div>
              <div><span>Commit</span><strong>{report.commit ?? 'local'}</strong></div>
            </section>

            <section className="qe-summary">
              <div className={`qe-panel qe-overall tone-${rateTone(report.totals.pass_rate)}`}>
                <span className="qe-label">Overall pass rate</span>
                <strong className="qe-big">{formatRate(report.totals.pass_rate)}</strong>
                <span className="qe-muted">
                  {report.totals.passed} passed · {report.totals.failed} failed · {report.totals.total} cases
                </span>
              </div>
              <div className="qe-panel qe-trend-panel">
                <span className="qe-label">Pass rate trend</span>
                <TrendChart history={history} />
              </div>
            </section>

            <section className="qe-cards">
              {CATEGORIES.map(category => {
                const stats = report.categories?.[category.key] ?? { passed: 0, total: 0, pass_rate: null }
                const active = filter === category.key
                return (
                  <button
                    type="button"
                    key={category.key}
                    className={`qe-panel qe-card tone-${rateTone(stats.pass_rate)} ${active ? 'active' : ''}`}
                    onClick={() => setFilter(active ? 'all' : category.key)}
                    aria-pressed={active}
                  >
                    <span className="qe-label">{category.label}</span>
                    <strong>{formatRate(stats.pass_rate)}</strong>
                    <span className="qe-count">{stats.passed}/{stats.total} passed</span>
                    <div className="qe-bar" aria-hidden="true">
                      <div style={{ width: `${stats.pass_rate ?? 0}%` }} />
                    </div>
                    <span className="qe-desc">{category.description}</span>
                  </button>
                )
              })}
            </section>

            <section className="qe-panel qe-cases">
              <div className="qe-cases-head">
                <h2>Test cases</h2>
                <div className="qe-filters">
                  <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter by category">
                    <option value="all">All categories</option>
                    {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                  </select>
                  <label>
                    <input type="checkbox" checked={failedOnly} onChange={e => setFailedOnly(e.target.checked)} />
                    Failures only
                  </label>
                </div>
              </div>
              <div className="qe-table-wrap">
                <table>
                  <thead>
                    <tr><th>Result</th><th>Category</th><th>Question</th><th className="qe-num">Time</th></tr>
                  </thead>
                  <tbody>
                    {cases.map(testCase => (
                      <CaseRow
                        key={testCase.id}
                        testCase={testCase}
                        open={expanded.has(testCase.id)}
                        onToggle={() => toggle(testCase.id)}
                      />
                    ))}
                    {!cases.length && (
                      <tr><td colSpan={4} className="qe-muted">No cases match this filter.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default QEDashboard
