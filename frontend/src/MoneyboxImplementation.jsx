import { useEffect } from 'react'
import './DevBlog.css'
import './MoneyboxTestPlan.css'
import './MoneyboxImplementation.css'

const REPO = 'https://github.com/jackt24/moneybox-addmoney-demo'
const blob = (path) => `${REPO}/blob/main/${path}`
const tree = (path) => `${REPO}/tree/main/${path}`
const workflow = (file) => `${REPO}/actions/workflows/${file}`

const SECTIONS = [
  { id: 'overview', title: 'Overview' },
  { id: 'what-i-built', num: '1', title: 'What I Built' },
  { id: 'plan-vs-built', num: '2', title: 'The Plan, Implemented' },
  { id: 'risks', num: '3', title: 'Risks Covered' },
  { id: 'layers', num: '4', title: 'Test Layers' },
  { id: 'pipeline', num: '5', title: 'The E1 Pipeline' },
  { id: 'found', num: '6', title: 'What Testing Found' },
  { id: 'reports', num: '7', title: 'Reports and Links' },
  { id: 'next', num: '8', title: 'Gaps and Next Steps' },
]

const QUICK_LINKS = [
  { label: 'Try the app', href: 'https://mbdemo-e1.web.app/download', note: 'Android APK, E1' },
  { label: 'Source code', href: REPO, note: 'GitHub' },
  { label: 'API docs', href: 'https://mbdemo-e1.web.app/docs/', note: 'Swagger UI' },
  { label: 'Pipeline runs', href: workflow('e1-pipeline.yml'), note: 'GitHub Actions' },
  { label: 'Dev blog', href: blob('devblog/README.md'), note: '15 posts' },
]

const STATS = [
  { value: '5', label: 'test layers, plan to pipeline' },
  { value: '139', label: 'automated tests and scenarios' },
  { value: '4 / 4', label: 'BDD scenarios automated' },
  { value: '6', label: 'real bugs found by testing' },
]

// Screenshots of BDD scenario 3 on E1 (Android 17 emulator, the E1 build), in journey order.
const APP_SCREENS = [
  { file: '01-login', caption: 'Sign in as a test customer', alt: 'Login screen with email and password, signing in to E1' },
  { file: '02-home', caption: 'Home: total value, accounts and Add money', alt: 'Home screen showing a total value of £8,072.80, a Lifetime ISA and a Stocks & Shares ISA' },
  { file: '03-choose-account', caption: 'Choose the account', alt: 'Choose account sheet listing the Lifetime ISA and the Stocks & Shares ISA' },
  { file: '04-destination', caption: 'S&S ISA only: cash or investments (default: cash)', alt: 'Depositing to sheet with Investment allocation and Available cash options' },
  { file: '05-amount', caption: 'Enter the amount on the keypad', alt: 'Add money screen with £200 entered for the Stocks & Shares ISA, Investment allocation' },
  { file: '06-method', caption: 'Instant bank transfer or next collection', alt: 'Choose a deposit method sheet: Deposit instantly or Add to my next collection' },
  { file: '07-bank', caption: 'Approve at the bank (the mock stands in for Plaid)', alt: 'Mock Bank page in Chrome asking to approve a £200.00 payment to MB-Demo' },
  { file: '08-processing', caption: 'Back in the app by deep link: £200 processing', alt: 'Home screen with £200.00 processing pills and a confirmation message' },
  { file: '09-cleared', caption: 'Cleared: investments £4,272.80 → £4,472.80', alt: 'Home screen after clearing: investments £4,472.80 and the deposit marked Completed' },
]

const ARCHITECTURE = [
  { name: 'MB-Demo Android app', parts: ['Kotlin', 'Jetpack Compose'] },
  { name: 'Firebase Auth', parts: ['Sign-in', 'ID token'] },
  { name: 'REST API', parts: ['Cloud Functions', 'TypeScript'] },
  { name: 'Mock Plaid + bank page', parts: ['Signed webhooks', 'Fault injection'] },
  { name: 'Firestore', parts: ['Accounts', 'Deposits', 'Ledger'] },
]

const ENVIRONMENTS = [
  { code: 'Dev', name: 'Firebase emulators, local', status: 'Live', done: true },
  { code: 'E1', name: 'Main build, mbdemo-e1', status: 'Live', done: true },
  { code: 'E2', name: 'Release candidate', status: 'Wired, not deployed' },
  { code: 'E3', name: 'Production', status: 'Wired, not deployed' },
]

// What the test plan said, and what was built for it.
const PLAN_VS_BUILT = [
  {
    plan: 'Appium for mobile UI and end-to-end',
    built: (
      <>
        Appium + WebdriverIO + Cucumber, page objects, on Android emulators in CI: one per merge, four per release.{' '}
        <a href={tree('tests/e2e')}>tests/e2e</a>
      </>
    ),
    status: 'done',
  },
  {
    plan: 'Real devices through a device cloud (Sauce Labs or BrowserStack)',
    built: 'Not yet: emulators only. It comes once there is an iOS app to test; see Gaps and Next Steps.',
    status: 'todo',
  },
  {
    plan: 'Playwright for API functional testing',
    built: (
      <>
        Playwright + Cucumber, 21 BDD scenarios against the live E1 API. <a href={tree('tests/api')}>tests/api</a>
      </>
    ),
    status: 'done',
  },
  {
    plan: 'k6 performance benchmarks for every release',
    built: (
      <>
        k6 in Grafana Cloud on every merge; the build fails if p95 goes over 800 ms.{' '}
        <a href={tree('tests/perf')}>tests/perf</a>
      </>
    ),
    status: 'done',
  },
  {
    plan: 'Firebase Emulator Suite for local integration testing',
    built: 'The whole backend runs locally on the emulators: the Dev environment.',
    status: 'done',
  },
  {
    plan: 'API and contract layer: Plaid contract tests',
    built: (
      <>
        JSON Schemas for the Plaid boundary, plus Pact between the app and the API for every endpoint the app calls.{' '}
        <a href={blob('pacts/mbdemo-app-mbdemo-api.json')}>The contract</a>
      </>
    ),
    status: 'done',
  },
  {
    plan: 'Unit tests written alongside the code',
    built: '50 backend (Vitest) and 49 app (JUnit + Turbine) unit tests, plus 11 on-device tests.',
    status: 'partial',
    note: 'Not yet in CI',
  },
  {
    plan: '@smoke on every merge, @regression on release',
    built: 'Appium @smoke runs on every merge; @regression runs on every release across four Android emulators, from Android 8 to 17. Any tags, and E2, can also be chosen by hand.',
    status: 'done',
  },
  {
    plan: 'The four BDD scenarios, lifted straight into automation',
    built: (
      <>
        All four, word for word, in <a href={blob('tests/e2e/features/add-money-ibt.feature')}>add-money-ibt.feature</a>{' '}
        and in the app's view model tests.
      </>
    ),
    status: 'done',
  },
  {
    plan: 'Third-party testability (Plaid, bank apps)',
    built: 'A mock Plaid with a real bank page, HMAC-signed webhooks and switchable faults: late, duplicate or lost.',
    status: 'done',
  },
  {
    plan: 'Monitoring: Firebase Performance Monitoring',
    built: 'Performance traces and an analytics funnel in the app.',
    status: 'partial',
    note: 'No alerting yet',
  },
  {
    plan: 'Environments Dev, E1, E2, E3',
    built: 'Dev and E1 live. The app and the UI workflow already accept E2; the project is not created yet.',
    status: 'partial',
    note: 'E2 / E3 to do',
  },
]

const RISKS = [
  {
    risk: 'Funds leave customer bank but balance does not update',
    covered: [
      'Unit: duplicate and late webhooks, settlement, a lost ledger write (fault flag)',
      'API: approve at the bank → PROCESSING → settled → CLEARED',
      'API: a webhook with a bad signature is refused',
      'k6: the approval and its webhook stay under 800 ms',
    ],
  },
  {
    risk: 'Plaid authorisation fails',
    covered: [
      'API and UI: rejected and cancelled at the bank, no money moves',
      'Pact: the bank connection is down → 502 PROVIDER_UNAVAILABLE, which the app handles',
      'Exploratory: "Try again" after a decline (bug 5 below)',
    ],
  },
  {
    risk: 'Deposit allocated to the wrong Stocks & Shares ISA balance',
    covered: [
      'Unit: allocation rules, including the default to Cash',
      'UI: BDD scenarios 2–4, one per "Depositing to" option',
      'API: a destination the account doesn’t allow is refused',
    ],
  },
  {
    risk: 'Customer not returned to the app after paying at their bank',
    covered: [
      'Device tests: return deep link parsing',
      'Unit: lost deep links and returning to the app',
      'UI: the full journey, app → Chrome → bank → back to the app',
      'UI at each release: @regression on four emulators, Android 8 to 17, small to large screens',
    ],
    gap: 'Android emulators only: no iOS, real hardware or real bank apps',
  },
]

const LAYERS = [
  {
    name: 'Unit',
    tool: 'Vitest · JUnit + Turbine',
    count: '99',
    proves: 'The rules: limits, state machine, allocation, view models',
    when: 'Locally',
    link: tree('backend/functions/test'),
  },
  {
    name: 'Contract',
    tool: 'Pact',
    count: '9 interactions',
    proves: 'The app and the API agree on every request and response the app uses',
    when: 'Every PR, and pipeline step 1',
    link: workflow('contract-tests.yml'),
  },
  {
    name: 'API',
    tool: 'Playwright + Cucumber',
    count: '21 scenarios',
    proves: 'Every endpoint and business rule, on a real deployment',
    when: 'Pipeline step 3',
    link: workflow('api-tests.yml'),
  },
  {
    name: 'UI',
    tool: 'Appium + WebdriverIO + Cucumber',
    count: '8 scenarios',
    proves: 'The customer’s journey on Android emulators: one device per merge, four at each release',
    when: 'PRs that touch the app, pipeline step 4, and every release (@regression, device matrix)',
    link: workflow('e2e.yml'),
  },
  {
    name: 'Performance',
    tool: 'k6 + Grafana Cloud',
    count: '8 endpoints',
    proves: 'Fast enough under load: p95 under 800 ms, under 1% errors',
    when: 'Pipeline step 5',
    link: workflow('perf-tests.yml'),
  },
]

const PIPELINE = [
  { name: 'Contract', detail: 'Pact' },
  { name: 'Deploy to E1', detail: 'when switched on', off: true },
  { name: 'API', detail: 'Playwright' },
  { name: 'UI @smoke', detail: 'Appium' },
  { name: 'Performance', detail: 'k6, p95 < 800 ms' },
]

const BUGS = [
  { bug: 'Every logged-in API call hung for 60 seconds', by: 'API smoke test' },
  { bug: 'The bank page couldn’t reach the API', by: 'Exploratory, on device' },
  { bug: 'Sign-in hung on Android 17 (new local-network protection)', by: 'Exploratory, on device' },
  { bug: 'Text on a hint pill was invisible to automation', by: 'Compose UI test' },
  {
    bug: '“Try again” after a declined payment could never succeed',
    by: 'Exploratory, on device',
    star: true,
  },
  { bug: 'Re-seeding test data logged every customer out', by: 'Exploratory, on device' },
]

const REPORTS = [
  {
    name: 'Every merge: the E1 pipeline',
    where: 'Each run’s page shows a summary per suite and has the HTML reports to download',
    href: workflow('e1-pipeline.yml'),
  },
  {
    name: 'UI test report',
    where: 'Artifacts ui-test-report-e1-<device>, one per device: HTML report, failure screenshots, Appium log',
    href: workflow('e1-pipeline.yml'),
  },
  {
    name: 'API test report',
    where: 'Artifact api-test-report: Cucumber HTML report and JUnit XML',
    href: workflow('e1-pipeline.yml'),
  },
  {
    name: 'Contract reports',
    where: 'Artifacts contract-consumer-report and contract-provider-report: every interaction checked',
    href: workflow('contract-tests.yml'),
  },
  {
    name: 'Performance results',
    where: 'Grafana Cloud: graphs per endpoint and thresholds (shown live in the interview); k6 output as an artifact',
    href: workflow('perf-tests.yml'),
  },
  { name: 'The Pact contract', where: 'The JSON file both sides test against', href: blob('pacts/mbdemo-app-mbdemo-api.json') },
  { name: 'API documentation', where: 'Swagger UI on E1, every endpoint callable', href: 'https://mbdemo-e1.web.app/docs/' },
  { name: 'Pact guide', where: 'The step-by-step PDF I followed to write the first contract by hand', href: blob('docs/guides/pact-get-accounts.pdf') },
]

const NEXT = [
  { item: 'Switch on the deploy step', why: 'so every green pipeline has tested exactly the merged code' },
  { item: 'Unit tests in CI', why: 'as step 0, the bottom of the pyramid' },
  { item: 'E2 and promotion from a green E1', why: 'then @regression against the release candidate' },
  { item: 'k6 spike test on POST /deposits', why: 'the plan’s Nightmare Headline: a sudden rush of deposits' },
  {
    item: 'An iOS app and its test layer',
    why: 'multi-platform testing needs an iOS build and iOS page objects first; no device cloud can test an app that doesn’t exist',
  },
  {
    item: 'A device cloud such as Sauce Labs or BrowserStack',
    why: '@regression on real iOS and Android hardware, answering the plan’s “Do we need real world devices?”',
  },
  {
    item: 'Real bank apps on a few in-house phones',
    why: 'the return-to-app risk, which neither emulators nor a device cloud fully cover; or Plaid’s sandbox and the IO team’s UAT',
  },
  { item: 'Alerting on the monitoring', why: 'closing the plan’s monitoring loop' },
]

const STATUS_LABEL = { done: 'Done', partial: 'Partly', todo: 'Not yet' }

function Heading({ id }) {
  const s = SECTIONS.find((x) => x.id === id)
  return (
    <h2 id={id} className="tp-heading">
      {s.num && <span className="tp-num">{s.num}</span>}
      {s.title}
    </h2>
  )
}

function Contents() {
  return (
    <nav className="tp-toc" aria-label="Contents">
      <p className="tp-toc-title">Contents</p>
      <ol>
        {SECTIONS.map((s) => (
          <li key={s.id}>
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

function MoneyboxImplementation() {
  useEffect(() => {
    document.title = 'Moneybox Implementation - Jack Taylor'
    // Direct-link only, like the test plan
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.appendChild(robots)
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
        <a href="/moneybox-test-plan">← Test plan</a>
        <a href={REPO}>GitHub</a>
      </nav>

      <article className="blog-article tp-article">
        <header>
          <h1>Moneybox: Implementation</h1>
          <p className="blog-byline">Jack Taylor · Senior Quality Engineer | Test Lead</p>
        </header>

        <Contents />

        <section>
          <Heading id="overview" />
          <p>
            The <a href="/moneybox-test-plan">test plan</a> describes how I would approach the Add Money via Instant
            Bank Transfer project. To show the technical side working rather than on slides, I built a small but real
            version of the feature, and put every layer of the plan&rsquo;s test pyramid around it.
          </p>
          <ul className="im-links">
            {QUICK_LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href}>
                  <span className="im-link-label">{l.label} →</span>
                  <span className="im-link-note">{l.note}</span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="im-stats">
            {STATS.map((s) => (
              <li key={s.label}>
                <span className="im-stat-value">{s.value}</span>
                <span className="im-stat-label">{s.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <Heading id="what-i-built" />
          <p>
            <strong>MB-Demo</strong> follows the flow in the brief&rsquo;s mock-ups with its own look: an Android app,
            a Firebase backend, and a stand-in for Plaid with a bank page the customer approves or rejects on. No real
            money or banks are involved. Three test customers cover the eligible, not-eligible and nearly-at-allowance
            cases.
          </p>
          <h4 className="tp-subheading">The app, step by step</h4>
          <p>
            BDD scenario 3 on E1: £200 by instant bank transfer into the Stocks &amp; Shares ISA&rsquo;s investment
            allocation. Scroll sideways; select a screen to open it full size.
          </p>
          <ol className="im-screens" aria-label="The Add Money journey, screen by screen">
            {APP_SCREENS.map((s, i) => (
              <li key={s.file}>
                <figure>
                  <a href={`/moneybox/app/${s.file}.jpg`} target="_blank" rel="noreferrer">
                    <img src={`/moneybox/app/${s.file}.jpg`} alt={s.alt} width="540" height="1200" loading="lazy" />
                  </a>
                  <figcaption>
                    <span className="im-screen-step">{i + 1}</span>
                    {s.caption}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
          <h4 className="tp-subheading">How a deposit flows through the system</h4>
          <ol className="tp-flow im-arch" aria-label="How a deposit flows through the system">
            {ARCHITECTURE.map((n, i) => (
              <li key={n.name} className="tp-flow-node">
                <span className="tp-flow-step">{i + 1}</span>
                <span className="tp-flow-name">{n.name}</span>
                <span className="tp-flow-parts">
                  {n.parts.map((p) => (
                    <span key={p} className="tp-chip">
                      {p}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ol>
          <h4 className="tp-subheading">Environments, as in the plan</h4>
          <ul className="im-envs">
            {ENVIRONMENTS.map((e) => (
              <li key={e.code} className={e.done ? 'im-env-live' : undefined}>
                <span className="tp-env-code">{e.code}</span>
                <span className="im-env-name">{e.name}</span>
                <span className="im-env-status">{e.status}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <Heading id="plan-vs-built" />
          <p>Each commitment from the test plan, and what was built for it.</p>
          <div className="tp-table-wrap" tabIndex={0} role="region" aria-label="Test plan against implementation">
            <table className="im-table">
              <thead>
                <tr>
                  <th scope="col">The plan said</th>
                  <th scope="col">What I built</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {PLAN_VS_BUILT.map((r) => (
                  <tr key={r.plan}>
                    <th scope="row">{r.plan}</th>
                    <td>{r.built}</td>
                    <td>
                      <span className={`im-status im-status-${r.status}`}>{STATUS_LABEL[r.status]}</span>
                      {r.note && <span className="im-status-note">{r.note}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <Heading id="risks" />
          <p>The four risks from the plan&rsquo;s risk table, and the tests that now cover each one.</p>
          <div className="im-risks">
            {RISKS.map((r) => (
              <div key={r.risk} className="im-risk">
                <h3>{r.risk}</h3>
                <ul>
                  {r.covered.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                {r.gap && <p className="im-risk-gap">Gap: {r.gap}</p>}
              </div>
            ))}
          </div>
        </section>

        <section>
          <Heading id="layers" />
          <p>The plan&rsquo;s test pyramid, from the bottom up, as it runs today.</p>
          <div className="tp-table-wrap" tabIndex={0} role="region" aria-label="Test layers">
            <table className="im-table">
              <thead>
                <tr>
                  <th scope="col">Layer</th>
                  <th scope="col">Tool</th>
                  <th scope="col">Size</th>
                  <th scope="col">What it proves</th>
                  <th scope="col">When it runs</th>
                </tr>
              </thead>
              <tbody>
                {LAYERS.map((l) => (
                  <tr key={l.name}>
                    <th scope="row">
                      <a href={l.link}>{l.name}</a>
                    </th>
                    <td>{l.tool}</td>
                    <td className="im-nowrap">{l.count}</td>
                    <td>{l.proves}</td>
                    <td>{l.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <aside className="blog-callout">
            <strong>Exploratory testing</strong> sits on top: sessions on a real device found four of the six bugs below,
            each one something the scripted tests hadn&rsquo;t thought to ask.
          </aside>
        </section>

        <section>
          <Heading id="pipeline" />
          <p>
            Every merge to <code className="tp-tag">main</code> runs one pipeline, from the bottom of the pyramid up. Each step runs only if
            the one before passed, so a red step stops the build there and it isn&rsquo;t promoted past E1. Pull
            requests get the fast checks first: Pact always, Appium when the app changes.
          </p>
          <ol className="im-pipeline" aria-label="E1 pipeline steps">
            {PIPELINE.map((p) => (
              <li key={p.name} className={p.off ? 'im-pipe-off' : undefined}>
                <span className="im-pipe-name">{p.name}</span>
                <span className="im-pipe-detail">{p.detail}</span>
              </li>
            ))}
          </ol>
          <p className="im-pipe-result">
            <span aria-hidden="true">✓</span> All green: ready to promote to E2
          </p>
          <p>
            <a href={workflow('e1-pipeline.yml')}>See the pipeline runs on GitHub →</a>
          </p>
        </section>

        <section>
          <Heading id="found" />
          <p>
            Real defects, each caught by a different layer. That is the strongest argument for the pyramid I have.
          </p>
          <div className="tp-table-wrap" tabIndex={0} role="region" aria-label="Bugs found by testing">
            <table className="im-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Bug</th>
                  <th scope="col">Found by</th>
                </tr>
              </thead>
              <tbody>
                {BUGS.map((b, i) => (
                  <tr key={b.bug} className={b.star ? 'im-star' : undefined}>
                    <td>{i + 1}</td>
                    <th scope="row">{b.bug}</th>
                    <td>{b.by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <aside className="blog-callout">
            <strong>Bug 5</strong> is the plan&rsquo;s idempotency risk seen from the other side. The protection
            against duplicate deposits reused the old request key, so the server faithfully replayed the old declined
            payment, and &ldquo;Try again&rdquo; could never work. The unit tests checked retries after errors, not
            after a decline. Exploratory testing found it; a regression test now guards it.{' '}
            <a href={blob('devblog/06-testing-and-what-we-found.md')}>The full write-up</a>
          </aside>
        </section>

        <section>
          <Heading id="reports" />
          <p>
            Every CI run keeps its reports, including failed runs: open the run, then <strong>Artifacts</strong>.
          </p>
          <div className="tp-table-wrap" tabIndex={0} role="region" aria-label="Reports and links">
            <table className="im-table">
              <tbody>
                {REPORTS.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">
                      <a href={r.href}>{r.name}</a>
                    </th>
                    <td>{r.where}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            How each stage was built, and why: the <a href={blob('devblog/README.md')}>development blog</a>, one post
            per stage.
          </p>
        </section>

        <section>
          <Heading id="next" />
          <p>What I would do next, in order. Each one comes straight from the plan.</p>
          <aside className="blog-callout">
            <strong>Done since: the device matrix.</strong> Every release now runs{' '}
            <code className="tp-tag">@regression</code> on four Android emulators, from the app&rsquo;s minimum
            version (Android 8, small screen) to its target (Android 17, large screen), one after another so they
            don&rsquo;t share E1&rsquo;s test data. Merges still run <code className="tp-tag">@smoke</code> on one
            Pixel 6 to stay fast. A device cloud would be the next step, but it isn&rsquo;t the whole answer to
            multi-platform testing: there is no iOS app yet, and cloud devices don&rsquo;t have real customer bank
            apps signed in.{' '}
            <a href={workflow('e2e.yml')}>The e2e workflow</a>
          </aside>
          <ol className="im-next">
            {NEXT.map((n) => (
              <li key={n.item}>
                <strong>{n.item}</strong>, {n.why}.
              </li>
            ))}
          </ol>
          <p className="tp-signoff">Jack Taylor</p>
        </section>
      </article>
    </main>
  )
}

export default MoneyboxImplementation
