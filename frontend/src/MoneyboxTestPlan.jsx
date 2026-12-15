import { useEffect } from 'react'
import './DevBlog.css'
import './MoneyboxTestPlan.css'

const SECTIONS = [
  { id: 'introduction', title: 'Introduction' },
  { id: 'prospective-testing', num: '1', title: 'Prospective Testing' },
  { id: 'prospective-example', num: '1.1', title: 'Example Implementation', sub: true },
  { id: 'testing', num: '2', title: 'Testing' },
  { id: 'testing-example', num: '2.1', title: 'Example Implementation', sub: true },
  { id: 'retrospective-testing', num: '3', title: 'Retrospective Testing' },
  { id: 'retrospective-example', num: '3.1', title: 'Example Implementation', sub: true },
  { id: 'conclusion', title: 'Conclusion' },
]

function Heading({ id, level = 2 }) {
  const s = SECTIONS.find((x) => x.id === id)
  const Tag = `h${level}`
  return (
    <Tag id={id} className="tp-heading">
      {s.num && <span className="tp-num">{s.num}</span>}
      {s.title}
    </Tag>
  )
}

function Example({ children }) {
  return <div className="tp-example">{children}</div>
}

const SCENARIOS = [
  {
    title: 'Make a deposit to Lifetime ISA via IBT',
    steps: [
      'Given I am logged into an eligible account',
      'And I have entered a deposit amount of £200',
      'When I select Lifetime ISA',
      'And I select Deposit Instantly',
      'Then I am transferred to my bank to complete the deposit',
      'And my Lifetime ISA Cash balance updates once the funds are confirmed',
    ],
  },
  {
    title: 'Make a deposit to Stocks & Shares ISA Cash Balance via IBT',
    steps: [
      'Given I am logged into an eligible account',
      'And I have entered a deposit amount of £200',
      'When I select Stocks & Shares ISA',
      'And I select Available Cash from the Depositing to field',
      'And I select Deposit Instantly',
      'Then I am transferred to my bank to complete the deposit',
      'And my Stocks & Shares Cash balance updates once the funds are confirmed',
    ],
  },
  {
    title: 'Make a deposit to Stocks & Shares ISA Investment Balance via IBT',
    steps: [
      'Given I am logged into an eligible account',
      'And I have entered a deposit amount of £200',
      'When I select Stocks & Shares ISA',
      'And I select Investment Allocation from the Depositing to field',
      'And I select Deposit Instantly',
      'Then I am transferred to my bank to complete the deposit',
      'And my Stocks & Shares Investment balance updates once the funds are confirmed',
    ],
  },
  {
    title: 'Make a deposit to Stocks & Shares ISA via IBT, defaulting selection to Cash Balance',
    steps: [
      'Given I am logged into an eligible account',
      'And I have entered a deposit amount of £200',
      'When I select Stocks & Shares ISA',
      'And I select Deposit Instantly',
      'Then I am transferred to my bank to complete the deposit',
      'And my Stocks & Shares Cash balance updates once the funds are confirmed',
    ],
  },
]

const PCO_FLOW = [
  { name: 'App Front End', parts: ['iOS', 'Android'] },
  { name: 'Login', parts: ['Backend', 'Account Management'] },
  { name: 'Deposit Entry', parts: ['Backend', 'Payment Services'] },
  { name: 'Plaid Payment Orchestration service' },
  { name: 'Customer Bank', parts: ['Native/Web app'] },
  { name: 'Transaction Store', parts: ['Account Management', 'Ledger', 'Payment Services'] },
]

const RISK_FACTORS = [
  { key: 'historic', label: 'Historic Instability' },
  { key: 'reputational', label: 'Reputational Impact' },
  { key: 'technical', label: 'Technical Impact' },
  { key: 'rto', label: 'RTO (Recovery time objective)' },
]

const GRADE_POINTS = { Low: 1, Medium: 2, High: 3 }

const riskScore = (r) => RISK_FACTORS.reduce((sum, f) => sum + GRADE_POINTS[r[f.key]], 0)

const RISKS = [
  {
    risk: 'Funds leave customer bank but balance does not update',
    systems: 'Plaid, Payment Services, Transaction Store (Account Management, Ledger)',
    historic: 'Medium',
    reputational: 'High',
    technical: 'High',
    rto: 'High',
    causes: 'Payment confirmation not received from Plaid, ledger write failure, delayed settlement',
    mitigation:
      'End-to-end reconciliation between payments and ledger, idempotent payment processing, alerting on unmatched payments, ops runbook',
  },
  {
    risk: 'Plaid Authorisation Fails',
    systems: 'Plaid, Front End, Back End',
    historic: 'Low',
    reputational: 'Medium',
    technical: 'High',
    rto: 'High',
    causes: 'Provider outage, timeout, app closed',
    mitigation:
      'Contract tests, Plaid system monitoring, clear failure messaging with a retry journey for the customer',
  },
  {
    risk: 'Deposit allocated to the wrong Stocks & Shares ISA balance',
    systems: 'Front End, Deposit Entry (Payment Services), Transaction Store (Ledger)',
    historic: 'Low',
    reputational: 'High',
    technical: 'Medium',
    rto: 'Medium',
    causes: "Incorrect 'Depositing to' mapping, default to Cash Balance not applied, allocation logic error",
    mitigation:
      "Automated BDD scenarios for each 'Depositing to' option and the default, unit tests on allocation logic, ledger reconciliation checks",
  },
  {
    risk: 'Customer not returned to the app after completing payment at their bank',
    systems: 'Customer Bank (Native/Web app), App Front End (iOS/Android)',
    historic: 'Medium',
    reputational: 'Medium',
    technical: 'Medium',
    rto: 'Low',
    causes: 'Deep link misconfiguration, bank app not installed (web fallback), OS or bank app updates',
    mitigation:
      'Device matrix testing across iOS/Android on real devices (a device cloud such as Sauce Labs or BrowserStack) with native and web bank flows, deep link monitoring, balance refresh on app resume',
  },
]

const STORY_FLOW = [
  {
    name: 'Refinement Session',
    desc: 'The QE should come prepared to these sessions and ensure that each story, by the end of refinement, is defined as follows:',
    qualities: ['Clear', 'Testable', 'Complete', 'Bounded', 'Measurable', 'Independent', 'Output led', 'Risk-aware'],
    note: 'In our case, we will also expect a clear Given > When > Then scenario that can be directly lifted into our automation where appropriate.',
  },
  {
    name: 'Review Testing Scope Checklist and add Test Cases (manually or AI)',
    desc: 'Based on our refinement outputs, and alongside our checklist, we can add test cases to the story so that we can prepare any data/infrastructure required in advance of work being complete',
  },
]

const BOARD_COLUMNS = [
  { name: 'To Do', sub: 'Ready for Dev' },
  { name: 'In Progress' },
  { name: 'Code Review / Demo' },
  { name: 'Test', sub: 'Demo when complete' },
  { name: 'UAT', sub: 'Investment Operations', uat: true },
  { name: 'Done', sub: 'Ready for Release' },
]

// PI plan: 6 two-week sprints, positions in weeks from the start of the PI
const PI_SPRINTS = ['Sprint 1', 'Sprint 2', 'Sprint 3', 'Sprint 4', 'Sprint 5', 'Innovation']

const PI_ROWS = [
  // One row per BDD scenario, each spanning two sprints so delivery runs across all five
  ...SCENARIOS.map((s, i) => ({
    label: s.title,
    group: `Scenario ${i + 1} · ${i === 0 ? 'Epic 1' : 'Epic 2'}`,
    start: i * 2,
    end: i * 2 + 4,
    kind: 'dev',
  })),
  { label: 'Innovation Sprint', group: 'Innovation', start: 10, end: 12, kind: 'innovation' },
]

function PIPlan() {
  const half = (w) => Math.round(w * 2) + 2 // grid line: column 1 is labels, 2 half-week units per week
  return (
    <figure className="tp-pi">
      <div className="tp-table-wrap" tabIndex={0} role="region" aria-label="PI plan chart">
        <div className="tp-pi-grid">
          <div className="tp-pi-corner" style={{ gridRow: 1, gridColumn: 1 }}>
            Program Increment (12 weeks)
          </div>
          {PI_SPRINTS.map((s, i) => (
            <div
              key={s}
              className={i === 5 ? 'tp-pi-sprint tp-pi-sprint-innov' : 'tp-pi-sprint'}
              style={{ gridRow: 1, gridColumn: `${i * 4 + 2} / span 4` }}
            >
              {s}
            </div>
          ))}
          {PI_ROWS.map((r, i) => (
            <div key={r.label} className="tp-pi-row">
              <div className="tp-pi-label" style={{ gridRow: i + 2 }}>
                <span className="tp-pi-group">{r.group}</span>
                {r.label}
              </div>
              <div
                className={`tp-pi-bar tp-pi-${r.kind}`}
                style={{ gridRow: i + 2, gridColumn: `${half(r.start)} / ${half(r.end)}` }}
                title={`Week ${r.start} to week ${r.end}`}
              />
            </div>
          ))}
          {PI_SPRINTS.map((s, i) => (
            <div
              key={`line-${s}`}
              className="tp-pi-gridline"
              style={{ gridColumn: `${i * 4 + 2} / span 4`, gridRow: `2 / ${PI_ROWS.length + 2}` }}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
      <figcaption>PI plan: 5 delivery sprints and 1 innovation sprint</figcaption>
    </figure>
  )
}

const SCOPE_QUESTIONS = [
  {
    q: 'Functional testing required?',
    a: 'If yes, create test coverage for:',
    list: [
      '1 positive end-to-end deposit scenario',
      '1 negative scenario (e.g. payment rejected or abandoned)',
      '1 edge case (e.g. minimum/maximum amount or invalid amount)',
      '1 regression scenario for existing Add Money / Weekly Collection behaviour',
    ],
  },
  {
    q: 'Is new test data required?',
    a: 'Eligible and ineligible customer profiles, Lifetime ISA and Stocks & Shares products, and suitable IBT amounts.',
  },
  {
    q: 'Does the story involve the Plaid IBT journey?',
    a: 'Cover authorisation, return to Moneybox, and failure, rejection or abandonment paths where applicable.',
  },
  {
    q: 'Are payment status and confirmation covered?',
    a: 'Check Processing and Cleared states; confirm funds are not allocated before backend confirmation.',
  },
  {
    q: 'Is the deposit allocated to the correct destination?',
    a: 'Check Cash vs Investment selection, default-to-Cash behaviour, and the resulting balance.',
  },
  {
    q: 'Could duplicate processing occur?',
    a: 'Check repeated callbacks or retries do not create duplicate deposits or allocations.',
  },
  {
    q: 'Are upstream or downstream systems affected?',
    a: 'Identify Plaid, payment processing, balance updates, notifications, or other dependencies; add a point of contact if needed.',
  },
  {
    q: 'Is regression coordination required?',
    a: 'Confirm whether the existing Add Money and Weekly Collection journeys need regression coverage or support from another team.',
  },
  {
    q: 'Does the story change customer-facing messaging or status?',
    a: 'Check confirmation, Processing status, errors and any relevant notifications.',
  },
  {
    q: 'Has the meaning of ‘instant’ been agreed?',
    a: 'Confirm when the customer should see the deposit and balance update, and what happens while the payment is Processing.',
  },
]

const SCOPE_CHECKS = [
  {
    title: 'Mobile-specific',
    note: 'iOS & Android app',
    icon: 'phone',
    items: [
      'End-to-end flow on iOS and Android (latest supported versions)',
      'App states: foreground, background and app resume',
      'Network changes (Wi-Fi ⇄ mobile data), poor / no connectivity',
      'Deep links / return from Plaid to the correct screen',
      'Error handling and user messaging on mobile',
      'UI and layout on common device sizes, on real devices through a device cloud',
      'App permissions (if applicable, e.g. notifications)',
      'Session handling (e.g. app timeout and re-authentication)',
      'Accessibility on mobile (e.g. screen reader, dynamic text size)',
    ],
  },
  {
    title: 'Non-functional',
    note: 'Add or remove based on scope',
    icon: 'gauge',
    items: [
      'Performance: deposit flow response times and key APIs',
      'Reliability: handling timeouts, retries and provider failures',
      'Resilience: upstream (Plaid/payment) error and recovery scenarios',
      'Accessibility: WCAG 2.2 AA (app accessibility checks)',
      'Compatibility: supported iOS/Android versions',
      'Monitoring / logging: key events and errors captured',
    ],
  },
  {
    title: 'Sanity',
    note: 'Quick regression before release',
    icon: 'check',
    items: [
      'Eligible customer and account tested',
      'Lifetime ISA destination tested',
      'Stocks & Shares Cash and Investment destinations tested',
      'Default-to-Cash behaviour tested',
      'Plaid approval, rejection and abandonment paths considered',
      'Processing and Cleared states verified',
      'Duplicate callback / retry behaviour checked',
      'Existing Weekly Collection regression considered',
    ],
  },
]

function ScopeChecklist() {
  return (
    <section className="tp-scope" aria-labelledby="scope-title">
      <header className="tp-scope-head">
        <div>
          <p id="scope-title" className="tp-scope-title">Testing Scope Checklist</p>
          <p className="tp-scope-sub">Review during refinement for each story</p>
        </div>      </header>

      <div className="tp-scope-fields" aria-hidden="true">
        <span className="tp-scope-field">
          <strong>Story / Jira</strong>
          <span className="tp-scope-input" />
        </span>
        <span className="tp-scope-field">
          <strong>Automation required?</strong>
          <span className="tp-box" /> Yes <span className="tp-box" /> No
        </span>
        <span className="tp-scope-field">
          <strong>Testing type</strong>
          <span className="tp-box" /> Functional <span className="tp-box" /> Non-functional <span className="tp-box" /> Both
        </span>
      </div>

      <p className="tp-scope-label">Questions to discuss</p>
      <ol className="tp-scope-questions">
        {SCOPE_QUESTIONS.map((x) => (
          <li key={x.q}>
            <strong>{x.q}</strong>
            <span>{x.a}</span>
            {x.list && (
              <ul>
                {x.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>

      <div className="tp-scope-checks">
        {SCOPE_CHECKS.map((group) => (
          <div key={group.title} className="tp-scope-group">
            <p className="tp-scope-group-title">
              <span className="tp-scope-group-icon" aria-hidden="true">{ICONS[group.icon]}</span>
              <span>
                {group.title} checks
                <small>{group.note}</small>
              </span>
            </p>
            <ul>
              {group.items.map((item) => (
                <li key={item}>
                  <span className="tp-box" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

const TRIAGE_CRITERIA = [
  'Discovered in (environment)',
  'Areas affected',
  'Severity',
  'Root Cause',
  'Technical Impact',
  'Brand Impact',
  'Estimated time to fix',
  'Future mitigation steps',
  'Assigned to',
]

const MONITOR_STEPS = [
  { name: 'Production', icon: 'phone', parts: ['Real customers', 'iOS / Android'] },
  { name: 'Monitoring', icon: 'gauge', parts: ['Cloud monitoring', 'Firebase Performance Monitoring'] },
  { name: 'Alerts', icon: 'bell', parts: ['Spikes in failures'], alert: true },
  { name: 'Response', icon: 'people', parts: ['Dev team', 'Production support rota'] },
]

const RETRO_COLUMNS = [
  { name: 'What went well', icon: '✓', tone: 'good' },
  { name: 'What didn’t go well', icon: '✕', tone: 'bad' },
  { name: 'How can we improve', icon: '↑', tone: 'improve' },
  { name: 'Special thanks', icon: '♥', tone: 'thanks' },
]

const ENVIRONMENTS = [
  ['Local', 'Dev'],
  ['Main build', 'E1'],
  ['RC', 'E2'],
  ['Production', 'E3'],
]

const TOOL_QUESTIONS = [
  'What am I testing?',
  'Who is going to use it?',
  'Who is going to maintain it?',
  'What is the testability of my application?',
  'What seams and layers do I need to test at?',
  'What’s my time frame?',
  'What other testing is already in place?',
  'Do we have time to experiment?',
  'Do we need real world devices?',
]

// Generic line icons (not product logos)
const svg = (children) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
)

const ICONS = {
  cloud: svg(
    <>
      <path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.6 4.5 4.5 0 0 0 7 18.5z" />
    </>,
  ),
  phone: svg(
    <>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </>,
  ),
  api: svg(
    <>
      <path d="M8 6l-5 6 5 6" />
      <path d="M16 6l5 6-5 6" />
      <path d="M13.5 4l-3 16" />
    </>,
  ),
  gauge: svg(
    <>
      <path d="M3.5 16a8.5 8.5 0 1 1 17 0" />
      <path d="M12 16l4.5-5" />
      <circle cx="12" cy="16" r="1.2" fill="currentColor" />
    </>,
  ),
  bug: svg(
    <>
      <rect x="7.5" y="8" width="9" height="12" rx="4.5" />
      <path d="M9.5 8a2.5 2.5 0 0 1 5 0" />
      <path d="M12 12v8" />
      <path d="M7.5 12H4M7.5 16H4M16.5 12H20M16.5 16H20M9 5L7.5 3.5M15 5l1.5-1.5" />
    </>,
  ),
  bell: svg(
    <>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>,
  ),
  people: svg(
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5" />
    </>,
  ),
  check: svg(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.7 2.7L16 9.8" />
    </>,
  ),
  recover: svg(
    <>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4.5h4.5" />
      <path d="M12 8v4l2.8 2" />
    </>,
  ),
  shield: svg(
    <>
      <path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z" />
      <path d="M12 8v4.5" />
      <circle cx="12" cy="15.6" r="0.9" fill="currentColor" />
    </>,
  ),
  info: svg(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <circle cx="12" cy="7.8" r="1" fill="currentColor" />
    </>,
  ),
  stack: svg(
    <>
      <path d="M12 3l9 4.5-9 4.5-9-4.5z" />
      <path d="M3 12l9 4.5 9-4.5" />
      <path d="M3 16.5l9 4.5 9-4.5" />
    </>,
  ),
}

const TOOLS = [
  { name: 'Appium', use: 'Mobile UI and end-to-end.', icon: ICONS.phone },
  { name: 'Sauce Labs or BrowserStack', use: 'Real iOS and Android devices in the cloud.', icon: ICONS.cloud },
  { name: 'Playwright API', use: 'Endpoint functional testing.', icon: ICONS.api },
  { name: 'k6', use: 'Performance and load testing.', icon: ICONS.gauge },
  { name: 'Firebase Emulator Suite', use: 'Local integration testing.', icon: ICONS.stack },
]

// Top of the pyramid first
const PYRAMID = [
  { name: 'UAT and Exploratory', detail: 'IO team E2E, exploratory sessions' },
  { name: 'Mobile UI E2E', detail: 'Appium · @smoke on emulators, @regression on real devices (device cloud)' },
  { name: 'API and contract', detail: 'Playwright API · Plaid contract tests' },
  { name: 'Integration', detail: 'Firebase Emulator Suite, run locally' },
  { name: 'Unit', detail: 'Written by engineers alongside the code' },
]

const RCRCRC = [
  ['Recent', 'IBT is the new feature, so most risky'],
  ['Core', 'We must ensure existing functionality, such as Weekly Collection, remains stable'],
  ['Risk', 'Duplicated or failed transactions pose the biggest impact on the customer'],
  ['Configuration sensitive', 'Our interactions with Plaid/the customer’s bank are ultra sensitive'],
  ['Repaired', 'What have we recently updated, are we including this in our regression checks?'],
  ['Chronic', 'Look at our existing defect log and diagnose problem areas'],
]

function NightmareHeadline() {
  return (
    <figure className="tp-news" aria-label="Nightmare headline: Markets collapse as Aliens invade">
      <div className="tp-news-masthead">
        <span className="tp-news-meta">Vol. 404</span>
        <span className="tp-news-title">The Daily Nightmare</span>
        <span className="tp-news-meta">Extra! Extra!</span>
      </div>
      <div className="tp-news-dateline">
        <span>Late Edition</span>
        <span>Price: Your Entire Savings</span>
      </div>
      <h5 className="tp-news-headline">Markets Collapse as Aliens Invade</h5>
      <p className="tp-news-standfirst">
        Millions rush to empty their bank accounts and savings as panic spreads
      </p>
      <div className="tp-news-body">
        <svg className="tp-news-art" viewBox="0 0 200 140" role="img" aria-label="A flying saucer beaming up a crashing stock chart">
          <rect width="200" height="140" fill="#e8e1cf" />
          <polygon points="80,52 120,52 150,140 50,140" fill="#d6cdb4" />
          <polyline points="20,70 50,82 70,76 95,104 120,98 150,128 180,134" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="180,134 166,134 176,124" fill="#1a1a1a" />
          <ellipse cx="100" cy="40" rx="20" ry="13" fill="#bfb6a0" stroke="#1a1a1a" strokeWidth="2.5" />
          <ellipse cx="100" cy="48" rx="46" ry="11" fill="#5b5547" stroke="#1a1a1a" strokeWidth="2.5" />
          <circle cx="76" cy="48" r="3" fill="#e8e1cf" />
          <circle cx="100" cy="51" r="3" fill="#e8e1cf" />
          <circle cx="124" cy="48" r="3" fill="#e8e1cf" />
        </svg>
        <div className="tp-news-cols" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="tp-news-line" style={{ width: `${[100, 92, 97, 85, 100, 60][i % 6]}%` }} />
          ))}
        </div>
      </div>
    </figure>
  )
}

function Scenario({ title, steps }) {
  return (
    <div className="tp-scenario">
      <p className="tp-scenario-title">
        <span className="tp-kw">Scenario:</span> {title}
      </p>
      <ul>
        {steps.map((step) => {
          const [kw, ...rest] = step.split(' ')
          return (
            <li key={step} className={kw === 'And' ? 'tp-step-and' : undefined}>
              <span className="tp-kw">{kw}</span> {rest.join(' ')}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Contents() {
  return (
    <nav className="tp-toc" aria-label="Contents">
      <p className="tp-toc-title">Contents</p>
      <ol>
        {SECTIONS.map((s) => (
          <li key={s.id} className={s.sub ? 'tp-toc-sub' : undefined}>
            <a href={`#${s.id}`}>
              <span className="tp-num">{s.num}</span>
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function MoneyboxTestPlan() {
  useEffect(() => {
    document.title = 'Moneybox Test Strategy - Jack Taylor'
    // Direct-link only: ask search engines not to index this page
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.appendChild(robots)
    // Figtree stands in for Moneybox's licensed Orla Sprig typeface
    const font = document.createElement('link')
    font.rel = 'stylesheet'
    font.href = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap'
    document.head.appendChild(font)
    return () => {
      robots.remove()
      font.remove()
    }
  }, [])

  return (
    <main className="blog-page mb-page">
      <nav className="blog-nav">
        <a href="/">← Chat</a>
        <a className="mb-nav-cta" href="/moneybox-implementation">
          Implementation →
        </a>
      </nav>

      <article className="blog-article tp-article">
        <header>
          <h1>Moneybox: Test Strategy and Plan</h1>
          <p className="blog-byline">Jack Taylor · Senior Quality Engineer | Test Lead</p>
        </header>

        <Contents />

        {/* Introduction */}
        <section>
          <Heading id="introduction" />
          <blockquote className="tp-quote">
            <p>&ldquo;We define a test plan as the set of ideas that guide a specific test project&rdquo;</p>
            <cite>James Bach / Michael Bolton, <em>Taking Testing Seriously</em></cite>
          </blockquote>
          <p>
            Traditionally, a test plan or strategy document has been a detailed, rigid plan, created by one person
            that usually gets disregarded not long after its introduction.
          </p>
          <p>
            In my view, this is because this approach represents an individual trying to actually solve a problem up
            front, rather than creating a framework in which a team can collectively solve it.
          </p>
          <p>
            In other words, it prioritises process over people, assigns tools before establishing suitability, and
            fails to construct a realistic working environment.
          </p>
          <p>This test plan has three sections -</p>
          <ol>
            <li><strong>Prospective Testing:</strong> What we do with a blank canvas</li>
            <li><strong>Testing:</strong> Figuring out how we work</li>
            <li><strong>Retrospective Testing:</strong> How we will monitor, reflect and improve</li>
          </ol>
          <p>
            In these sections I will describe the processes that I would employ in a real workplace scenario to carry
            out the project task, rather than dictating exactly how things would go.
          </p>
          <p>
            However, as the brief has asked for actual examples, I will also include these in a subsection for each
            stage.
          </p>
          <aside className="blog-callout">
            <strong>AI Disclaimer:</strong> Yes, you got me, this site was constructed with a lot of AI help. However,
            all of the content has been handwritten by myself (with the exception of the risks table/test scope
            checklist - I created the parameters and added some data, but asked AI to fill it in due to time
            constraints).
          </aside>
        </section>

        {/* 1. Prospective Testing */}
        <section>
          <Heading id="prospective-testing" />
          <p>In this phase we explore the project, understand the journeys, and establish our risks.</p>
          <p>We do this with the following approach:</p>
          <ol>
            <li>
              <strong>Example Mapping:</strong> A Three Amigos ceremony in which we break down the core expectations
              of the system.
            </li>
            <li>
              We then add a <strong>Product Coverage Outline (PCO)</strong> to this which joins our examples into
              physical architecture.
            </li>
            <li>
              We carry out a <strong>Risk Assessment</strong> based on the data created in steps one and two.
            </li>
          </ol>

          <Example>
            <Heading id="prospective-example" level={3} />
            <figure className="tp-media tp-video">
              <video controls playsInline preload="metadata" poster="/example-mapping-poster.jpg">
                <source src="/example-mapping.mp4" type="video/mp4" />
              </video>
              <figcaption>Example Mapping video</figcaption>
            </figure>
            <figure className="tp-media">
              <a href="/example-mapping-session.jpg" target="_blank" rel="noreferrer">
                <img
                  src="/example-mapping-session.jpg"
                  alt="Example Mapping wall for the story 'As a customer, I want to add money to my Moneybox account': a row of orange rule cards, green example cards beneath each rule, and pink question cards."
                  loading="lazy"
                  width="1600"
                  height="1200"
                />
              </a>
              <figcaption>Example Mapping session</figcaption>
            </figure>
            <h4 className="tp-subheading">User Stories</h4>
            <p>
              After processing our example mapping board, it&rsquo;s clear we have two main Epics here that we will focus on
              for this exercise:
            </p>
            <div className="tp-stories">
              <div className="tp-story">
                <p className="tp-story-label">Epic 1 · Lifetime ISA</p>
                <p><strong>As a</strong> Moneybox customer with an eligible account</p>
                <p><strong>I want</strong> to make a cash deposit via IBT to my Lifetime ISA</p>
                <p><strong>So that</strong> I can instantly increase my Lifetime ISA Cash balance</p>
              </div>
              <div className="tp-story">
                <p className="tp-story-label">Epic 2 · Stocks & Shares</p>
                <p><strong>As a</strong> Moneybox customer with an eligible account</p>
                <p><strong>I want</strong> to make a cash deposit via IBT to my Stocks &amp; Shares ISA</p>
                <p><strong>So that</strong> I can instantly increase my Stocks &amp; Shares ISA balance</p>
              </div>
            </div>
            <p>
              From these, we can then create some BDD style Given/When/Then scenarios that we will evaluate our
              delivery on. Agreeing these with the Three Amigos is incredibly important at this stage as it creates the
              happy path scenarios that will constitute our Acceptance Criteria.
            </p>
            <p>
              Of course, we will have many negative, boundary and edge cases alongside these, but the important factor
              here is that we define and align on expected behaviour.
            </p>
            <h4 className="tp-subheading">Acceptance Criteria (BDD Scenarios)</h4>
            {SCENARIOS.map((s) => (
              <Scenario key={s.title} {...s} />
            ))}
            <p className="tp-footnote">
              <strong>Note:</strong> The above scenarios feel a little broad and too close to the epic (too many
              Ands!). I imagine in a real refinement session we would probably break this out further into smaller,
              more manageable scenarios (if working to traditional user story values, we aim for 1, 2, 3 or 5 points).
              However, for the purposes of this exercise, we will work with these.
            </p>
            <h4 className="tp-subheading">Product Coverage Outline (PCO)</h4>
            <ol className="tp-flow" aria-label="Deposit via IBT: system flow">
              {PCO_FLOW.map((node, i) => (
                <li key={i} className="tp-flow-node">
                  <span className="tp-flow-step">{i + 1}</span>
                  <span className="tp-flow-name">{node.name}</span>
                  {node.parts && (
                    <span className="tp-flow-parts">
                      {node.parts.map((p) => (
                        <span key={p} className="tp-chip">{p}</span>
                      ))}
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <p>
              Here we have a very high level overview of the systems involved in the process. As with the previous
              section, further investigation would certainly make this more complex, but we will focus on these key
              areas when deciding where our greatest risks lie.
            </p>

            <h4 className="tp-subheading">Risk Assessment</h4>
            <p>
              To help us complete this risk assessment, we will use the following table. In the workplace, the team
              would collectively decide the factors to grade against and would fill this in gradually across multiple
              time-boxed sessions.
            </p>
            <div className="tp-table-wrap" tabIndex={0} role="region" aria-label="Risk assessment table">
              <table className="tp-risk-table">
                <thead>
                  <tr>
                    <th scope="col">Risk</th>
                    <th scope="col">Affected Systems</th>
                    {RISK_FACTORS.map((f) => (
                      <th key={f.key} scope="col">{f.label}</th>
                    ))}
                    <th scope="col">Potential Cause(s)</th>
                    <th scope="col">Risk Score</th>
                    <th scope="col">Mitigation</th>
                  </tr>
                </thead>
                <tbody>
                  {RISKS.map((r) => (
                    <tr key={r.risk}>
                      <th scope="row">{r.risk}</th>
                      <td>{r.systems}</td>
                      {RISK_FACTORS.map((f) => (
                        <td key={f.key}>
                          <span className={`tp-grade tp-grade-${r[f.key].toLowerCase()}`}>{r[f.key]}</span>
                        </td>
                      ))}
                      <td>{r.causes}</td>
                      <td>
                        <span className="tp-score">{riskScore(r)}</span>
                      </td>
                      <td>{r.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="tp-footnote">
              Risk score: Low = 1, Medium = 2, High = 3 for each of Historic Instability, Reputational Impact,
              Technical Impact and RTO, giving a score out of 12.
            </p>
            <p>
              There are additional exercises that we can complete here when assessing risk. In particular, my two
              favourites are the RCRCRC approach, and the Nightmare Headline game.
            </p>

            <h4 className="tp-subheading">RCRCRC</h4>
            <dl className="tp-rcrcrc">
              {RCRCRC.map(([term, desc]) => (
                <div key={term} className="tp-rcrcrc-item">
                  <dt>
                    <span className="tp-rcrcrc-letter">{term[0]}</span>
                    {term}
                  </dt>
                  <dd>{desc}</dd>
                </div>
              ))}
            </dl>

            <h4 className="tp-subheading">Nightmare Headline</h4>
            <NightmareHeadline />
            <p>
              Markets collapse as Aliens invade - millions rush to empty their bank accounts and savings as panic
              spreads - how would our systems cope? What stress testing measures do we have in place?
            </p>
            <p>
              Once we have completed our risk assessment, we can create new stories to mitigate risks, add them to our
              regression checks, or take a variety of measures with no limit on the options available. For example, we
              could identify that we need a production support channel with Plaid, and to agree on an SLA that they will
              respond to issues within a certain timeframe.
            </p>
            <figure className="tp-drill" aria-label="Note: Disaster Recovery and tabletop exercises">
              <p className="tp-drill-text">
                <strong>Note:</strong> Regular Disaster Recovery exercises are also a good idea, and tabletop
                activities simulating attacks or infrastructure failure are recommended if not already handled by a
                security team.
              </p>
              <div className="tp-drill-tiles" aria-hidden="true">
                <div className="tp-drill-tile">
                  <span className="tp-drill-icon">{ICONS.recover}</span>
                  <span className="tp-drill-name">Disaster Recovery</span>
                  <span className="tp-drill-sub">Regular exercises</span>
                </div>
                <div className="tp-drill-tile">
                  <span className="tp-drill-icon">{ICONS.shield}</span>
                  <span className="tp-drill-name">Tabletop activities</span>
                  <span className="tp-flow-parts">
                    <span className="tp-chip">Attacks</span>
                    <span className="tp-chip">Infrastructure failure</span>
                  </span>
                </div>
              </div>
            </figure>
          </Example>
        </section>

        {/* 2. Testing */}
        <section>
          <Heading id="testing" />
          <p>
            Now that we have an understanding of the project and its biggest risks, we look to establish how we are
            going to carry out the work, with both Three Amigos sessions and internal QE sessions, as appropriate.
          </p>
          <p>This includes, but is not limited to;</p>
          <ul>
            <li><strong>E2E story flow</strong> - how something is refined, worked on, tested and released.</li>
            <li>
              <strong>Testing Scope Checklist</strong> - how do we assess each story for test parameters, such as
              automation and non-functional requirements?
            </li>
            <li><strong>Environments</strong> - what environments do we have and what are they for?</li>
            <li><strong>Tech Stack</strong> - what&rsquo;s an appropriate tech stack to suit our needs?</li>
            <li><strong>Regression</strong> - how do we test and release?</li>
          </ul>

          <Example>
            <Heading id="testing-example" level={3} />
            <h4 className="tp-subheading">Refinement</h4>
            <p>At the start of a PI and of each sprint, we will have a Refinement Session</p>
            <ol className="tp-flow tp-flow-wide" aria-label="Refinement steps">
              {STORY_FLOW.map((node, i) => (
                <li key={node.name} className="tp-flow-node">
                  <span className="tp-flow-step">{i + 1}</span>
                  <span className="tp-flow-name">{node.name}</span>
                  {node.desc && <p className="tp-flow-desc">{node.desc}</p>}
                  {node.qualities && (
                    <ul className="tp-qualities" aria-label="Story definition">
                      {node.qualities.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  )}
                  {node.note && (
                    <p className="tp-flow-desc tp-flow-note">
                      <span className="tp-gwt" aria-hidden="true">
                        Given <span>›</span> When <span>›</span> Then
                      </span>
                      {node.note}
                    </p>
                  )}
                </li>
              ))}
            </ol>
            <ScopeChecklist />
            <p>Once the above is complete, the story can be moved into the <strong>To Do</strong> section of the following:</p>

            <h4 className="tp-subheading">Story Flow</h4>
            <ul className="tp-stats" aria-label="Sprint cadence">
              <li><strong>2 Week</strong> Sprints</li>
              <li><strong>5 Sprints</strong> per PI (Program Increment)</li>
              <li><strong>1 Sprint</strong> for Innovation at end of PI</li>
              <li><strong>Daily</strong> 15-30 minute standup</li>
            </ul>
            <ol className="tp-board" aria-label="JIRA board columns">
              {BOARD_COLUMNS.map((c) => (
                <li key={c.name} className={c.uat ? 'tp-board-col tp-board-uat' : 'tp-board-col'}>
                  <span className="tp-board-name">{c.name}</span>
                  {c.sub && <span className="tp-board-sub">{c.sub}</span>}
                  <span className="tp-board-card" aria-hidden="true" />
                  <span className="tp-board-card tp-board-card-short" aria-hidden="true" />
                </li>
              ))}
            </ol>
            <PIPlan />
            <p>
              The Investment Operations (IO) team, who will act as UAT for this project, have asked for 1.5 weeks
              of testing. As our work is broken down into smaller user stories, we would ideally involve UAT
              throughout development, allowing testing and feedback to happen incrementally rather than in one large
              phase at the end.
            </p>
            <p>
              However, if this is a constraint for the IO team, we could allocate a dedicated sprint at the end of
              development for UAT, with the Innovation sprint acting as contingency.
            </p>
            <p>
              We also need clarification on the IO team&rsquo;s test environment and integrations. Are they able to
              carry out testing outside of production, or is production the only available environment? If testing is
              only possible in production, this would mean either allocating a sprint after release to complete UAT or,
              preferably, adopting an incremental release approach to allow testing to take place progressively.
            </p>
            <p>Additional items to consider:</p>
            <ul className="tp-qualities tp-considerations">
              {[
                'Holiday/Leave Planner',
                'Production Support Rota',
                'Defect Managers',
                'Release Managers',
                'Ceremony leaders/hosts',
                'Capacity Planning',
              ].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>

            <h4 className="tp-subheading">Environments</h4>
            <p>
              Dev should be completed locally, then we have a main build for new features, and then a Release
              Candidate build for regression/integration.
            </p>
            <ol className="tp-envs" aria-label="Environments">
              {ENVIRONMENTS.map(([name, code]) => (
                <li key={name}>
                  <span className="tp-env-code">{code}</span>
                  <span className="tp-env-name">{name}</span>
                </li>
              ))}
            </ol>
            <p className="tp-footnote">
              <strong>Note:</strong> A UAT environment for the IO team is still to be confirmed (see the UAT
              environment question above).
            </p>

            <h4 className="tp-subheading">Tech Stack</h4>
            <p>
              Now that we have established the work to be done, the risks associated with it, and how we are going to
              work, we need to choose our tech stack and decide what to automate.
            </p>
            <p>When choosing tools, it&rsquo;s good to remember the key questions however -</p>
            <div className="tp-thought">
              <ul className="tp-thought-bubble" aria-label="Key questions when choosing tools">
                {TOOL_QUESTIONS.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <span className="tp-thought-dot tp-thought-dot-1" aria-hidden="true" />
              <span className="tp-thought-dot tp-thought-dot-2" aria-hidden="true" />
              <span className="tp-thought-dot tp-thought-dot-3" aria-hidden="true" />
            </div>
            <p>
              The below is a realistic tech stack based on our needs. However, we need to be flexible and make sure we
              are choosing tools based on both the need for them and the team&rsquo;s ability to use them.
            </p>
            <ul className="tp-tools">
              {TOOLS.map((t) => (
                <li key={t.name} className="tp-tool">
                  <span className="tp-tool-icon" aria-hidden="true">{t.icon}</span>
                  <span className="tp-tool-name">{t.name}</span>
                  <span className="tp-tool-use">{t.use}</span>
                </li>
              ))}
            </ul>
            <p>
              <strong>Do we need real world devices?</strong> Probably, yes. Emulators and simulators are fast and cheap
              enough to run on every merge, but they can&rsquo;t show real performance, manufacturer differences or the
              jump out to a bank app and back. Rather than buy and maintain a device lab, we would most likely use a
              cloud service such as <strong>Sauce Labs</strong> or <strong>BrowserStack</strong>, which run the same
              Appium tests on real iOS and Android devices. We would pick the device matrix from our analytics: the most
              used devices, OS versions and screen sizes, plus our oldest supported OS. A few in-house phones with real
              banking apps installed would still help with the return-to-app risk, since cloud devices won&rsquo;t have
              customers&rsquo; bank apps signed in.
            </p>

            <h4 className="tp-subheading">Regression</h4>
            <p>
              Our key scenarios should be automated, and run on each merge to the main branch using tags (
              <code className="tp-tag">@smoke</code>, for example). We can then run our full suite when we release (
              <code className="tp-tag">@regression</code>). We can also break tests down into their components (
              <code className="tp-tag">@login</code>, <code className="tp-tag">@balance</code> etc). We can be flexible
              here, and if our suite is lightweight enough, we can run full tests more often.{' '}
              <code className="tp-tag">@smoke</code> runs on emulators and simulators in the pipeline, for fast
              feedback; <code className="tp-tag">@regression</code> runs on real devices in the device cloud, across
              our device matrix. Performance benchmarks should also be recorded and reported for each release.
            </p>
            <aside className="tp-info" aria-label="Information: third-party testability">
              <span className="tp-info-icon" aria-hidden="true">{ICONS.info}</span>
              <p>
                With our automation, and as mentioned above, we need to understand how our systems will interact with
                Plaid and other third-party platforms (e.g. customer bank apps) before committing to exact scenarios.
                There could be issues around testability here.
              </p>
            </aside>

            <h4 className="tp-subheading">UAT</h4>
            <p>
              We will rely heavily on the IO team for full E2E testing, and they should be as integrated into the team
              as possible.
            </p>
            <figure className="tp-pyramid-fig">
              <ol className="tp-pyramid" aria-label="Test pyramid, top to bottom">
                {PYRAMID.map((tier, i) => (
                  <li key={tier.name} style={{ width: `${40 + i * 15}%` }}>
                    <span className="tp-pyramid-name">{tier.name}</span>
                    <span className="tp-pyramid-detail">{tier.detail}</span>
                  </li>
                ))}
              </ol>
              <p className="tp-pyramid-side">
                <span aria-hidden="true">{ICONS.gauge}</span> Performance (k6) benchmarks run alongside every release
              </p>
              <figcaption>Test pyramid for the IBT deposit project</figcaption>
            </figure>

            <h4 className="tp-subheading">Exploratory Sessions</h4>
            <p>
              Each release should have at least one Exploratory session associated with it, with representation from
              the entire team ideally.
            </p>
            <p>Test charters should be used, following a format such as:</p>
            <figure className="tp-charter" aria-label="Example test charter">
              <p className="tp-charter-title">Test Charter</p>
              <dl>
                <div>
                  <dt>Explore</dt>
                  <dd>the Add Money input</dd>
                </div>
                <div>
                  <dt>With</dt>
                  <dd>a variety of inputs</dd>
                </div>
                <div>
                  <dt>To discover</dt>
                  <dd>if it can accept valid numbers</dd>
                </div>
              </dl>
              <figcaption>
                &ldquo;Explore the Add Money input with a variety of inputs to discover if it can accept valid
                numbers&rdquo;
              </figcaption>
            </figure>
            <p>
              We should pay particular attention to the risks identified earlier, as well as real world checks like
              low battery, poor signal etc.
            </p>
          </Example>
        </section>

        {/* 3. Retrospective Testing */}
        <section>
          <Heading id="retrospective-testing" />
          <p>In this stage we look at what we need to do now that code has been released. Primarily;</p>
          <ul>
            <li>
              <strong>Release Retrospectives</strong> - what went well, what didn&rsquo;t go well, how we can improve*
            </li>
            <li><strong>Monitoring</strong> - how do we track real performance</li>
            <li><strong>Bugs</strong> - how do we process, track, fix and learn from defects.</li>
          </ul>
          <p className="tp-footnote">
            *It&rsquo;s important here to call out that we do not promote a culture of blame. We win and lose as a
            team, and we assume that every single person is acting with the best intentions. Mistakes will happen,
            and it&rsquo;s about how we recover and learn as a group.
          </p>

          <Example>
            <Heading id="retrospective-example" level={3} />
            <h4 className="tp-subheading">Retrospective</h4>
            <ol className="tp-retro" aria-label="Retrospective board">
              {RETRO_COLUMNS.map((c) => (
                <li key={c.name} className={`tp-retro-col tp-retro-${c.tone}`}>
                  <span className="tp-retro-head">
                    <span className="tp-retro-icon" aria-hidden="true">{c.icon}</span>
                    {c.name}
                  </span>
                  <span className="tp-retro-note" aria-hidden="true" />
                  <span className="tp-retro-note tp-retro-note-tilt" aria-hidden="true" />
                  <span className="tp-retro-note tp-retro-note-short" aria-hidden="true" />
                </li>
              ))}
            </ol>
            <div className="tp-mvp">
              <span className="tp-mvp-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
                  <path d="M8 6H5a3 3 0 0 0 3 4" />
                  <path d="M16 6h3a3 3 0 0 1-3 4" />
                  <path d="M12 13v4" />
                  <path d="M8.5 20h7" />
                  <path d="M10 17h4v3h-4z" />
                </svg>
              </span>
              <p>
                A <strong>sprint MVP</strong> can also be voted for, with an appropriate internal reward system acting
                as incentive for people to go above and beyond.
              </p>
            </div>
            <h4 className="tp-subheading">Monitoring</h4>
            <p>
              We would need constant cloud monitoring alongside Firebase tools such as Performance Monitoring so that
              we can feed back real-world data into our future testing and development.
            </p>
            <p>
              Alerts should be set up so that spikes in failures are brought to the attention of our dev team, or the
              production support team currently on rota.
            </p>
            <figure className="tp-monitor">
              <ol className="tp-monitor-steps" aria-label="Monitoring and alerting loop">
                {MONITOR_STEPS.map((s) => (
                  <li key={s.name} className={s.alert ? 'tp-monitor-alert' : undefined}>
                    <span className="tp-monitor-icon" aria-hidden="true">{ICONS[s.icon]}</span>
                    <span className="tp-monitor-name">{s.name}</span>
                    <span className="tp-flow-parts">
                      {s.parts.map((p) => (
                        <span key={p} className="tp-chip">{p}</span>
                      ))}
                    </span>
                  </li>
                ))}
              </ol>
              <div className="tp-monitor-loop">
                <span aria-hidden="true">↺</span> Real world data fed back into future testing and development
              </div>
            </figure>
            <h4 className="tp-subheading">Bug Triage</h4>
            <p>
              Defects should be documented and discussed in a Bug Triage ceremony in which we assess each issue found
              and decide whether to convert it to a user story or not. We will also identify steps to mitigate similar
              issues arising.
            </p>
            <p>
              We will have a number of criteria by which we assess a bug, and if it&rsquo;s not deemed worthwhile
              enough to turn into a user story, then it is discarded. This is because all too often backlogs get
              cluttered with hundreds of old and small issues that will never get worked on.
            </p>
            <figure className="tp-triage" aria-label="Bug triage flow">
              <div className="tp-triage-start">
                <span className="tp-triage-icon" aria-hidden="true">{ICONS.bug}</span>
                Defect found and documented
              </div>
              <div className="tp-triage-card">
                <p className="tp-triage-title">Bug Triage: criteria</p>
                <dl className="tp-triage-fields">
                  {TRIAGE_CRITERIA.map((c) => (
                    <div key={c}>
                      <dt>{c}</dt>
                      <dd aria-hidden="true" />
                    </div>
                  ))}
                </dl>
              </div>
              <div className="tp-triage-decision">
                <span>Worthwhile enough to become a user story?</span>
              </div>
              <div className="tp-triage-outcomes">
                <div className="tp-triage-yes">
                  <span className="tp-triage-answer">Yes</span>
                  <strong>Convert to user story</strong>
                  <span>Added to the backlog and refined like any other story</span>
                </div>
                <div className="tp-triage-no">
                  <span className="tp-triage-answer">No</span>
                  <strong>Discard</strong>
                  <span>Keeps the backlog free of old and small issues</span>
                </div>
              </div>
              <div className="tp-triage-mitigate">
                Either way: identify steps to mitigate similar issues arising
              </div>
            </figure>
          </Example>
        </section>

        {/* Conclusion */}
        <section>
          <Heading id="conclusion" />
          <p>
            By taking this three-stage approach, I believe you create a living test framework that will be
            successfully adhered to not by forced reference to documentation, but by the natural actions of those
            who created it.
          </p>
          <p>
            Its goal is to find a way of working that suits the team, and the retrospective nature of it also allows
            us to change and adapt. We can throw away what&rsquo;s not working, and try something new that might.
          </p>
          <p>Thank you for your time and I look forward to your feedback.</p>
          <p className="tp-signoff">Jack Taylor</p>
        </section>
      </article>
    </main>
  )
}

export default MoneyboxTestPlan
