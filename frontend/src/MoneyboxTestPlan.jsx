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

function Placeholder({ children }) {
  return <div className="tp-placeholder">To include: {children}</div>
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
      'And my Stocks and Shares Cash balance updates once the funds are confirmed',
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
      'And my Stocks and Shares Investment balance updates once the funds are confirmed',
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
      'And my Stocks and Shares Cash balance updates once the funds are confirmed',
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
    technical: 'Medium',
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
      'Device matrix testing across iOS/Android with native and web bank flows, deep link monitoring, balance refresh on app resume',
  },
]

const RCRCRC = [
  ['Recent', 'IBT is the new feature, so most risky'],
  ['Core', 'We must ensure existing functionality, such as adding to collections, remains stable'],
  ['Risk', 'Duplicated or failed transactions pose the biggest impact on the customer'],
  ['Configuration sensitive', 'Our interactions with plaid/the customers bank are ultra sensitive'],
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
            However, as the brief has asked for actual examples, I will also include these in a sub section for each
            stage.
          </p>
          <aside className="blog-callout">
            <strong>AI Disclaimer:</strong> Yes, you got me, this site was constructed with a lot of AI help. However,
            all of the content here has been hand written by myself with zero AI involvement.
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
              After processing our example mapping board, its clear we have 2 main Epics here that we will focus on
              for this exercise;
            </p>
            <div className="tp-stories">
              <div className="tp-story">
                <p className="tp-story-label">Epic 1 · Lifetime ISA</p>
                <p><strong>As a</strong> moneybox customer with an eligible account</p>
                <p><strong>I want</strong> to make a cash deposit via IBT to my Lifetime ISA</p>
                <p><strong>So that</strong> I can instantly increase my cash balance</p>
              </div>
              <div className="tp-story">
                <p className="tp-story-label">Epic 2 · Stocks and Shares</p>
                <p><strong>As a</strong> moneybox customer with an eligible account</p>
                <p><strong>I want</strong> to make a cash deposit via IBT to my Stocks and Shares Balance</p>
                <p><strong>So that</strong> I can instantly increase my investment balance</p>
              </div>
            </div>
            <p>
              From these, we can then create some BDD style Given/When/Then scenarios that we will evaluate our
              delivery on. Agreeing these with the 3 amigos is incredibly important at this stage as it creates the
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
              favorites are the RCRCRC approach, and the Nightmare Headline game.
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
              could identify that we need a production support channel with Plaid, and to agree on a SLA that they will
              respond to issues within a certain timeframe.
            </p>
          </Example>
        </section>

        {/* 2. Testing */}
        <section>
          <Heading id="testing" />
          <p>
            Now that we have an understanding of the project and its biggest risks, we look to establish how we are
            going to carry out the work, with both 3 amigos sessions and internal QE sessions, as appropriate.
          </p>
          <p>This includes, but is not limited to;</p>
          <ul>
            <li><strong>E2E story flow</strong> - how something is picked up, worked on, tested and released.</li>
            <li>What environments do we have and what are they for?</li>
            <li>
              <strong>Testing Scope Checklist</strong> - how do we assess each story for test parameters, such as
              automation and non-functional requirements?
            </li>
            <li><strong>Regression</strong> - how do we test and release?</li>
          </ul>

          <Example>
            <Heading id="testing-example" level={3} />
            <Placeholder>User Story Flow</Placeholder>
            <Placeholder>Testing Scope Checklist</Placeholder>
            <Placeholder>Regression Risks</Placeholder>
          </Example>
        </section>

        {/* 3. Retrospective Testing */}
        <section>
          <Heading id="retrospective-testing" />
          <p>In this stage we look at what we need to do now that code has been released. Primarily;</p>
          <ul>
            <li>
              <strong>Release Retrospectives:</strong> What went well, what didn&rsquo;t go well, how we can improve*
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
            <Placeholder>Retrospective template</Placeholder>
            <Placeholder>Monitoring example</Placeholder>
            <Placeholder>Bug tracking template</Placeholder>
          </Example>
        </section>

        {/* Conclusion */}
        <section>
          <Heading id="conclusion" />
          <p>
            By taking this three stage approach, I believe you create a living test framework that will be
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
