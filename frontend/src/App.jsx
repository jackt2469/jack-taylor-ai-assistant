import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import './App.css'

function App() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

useEffect(() => {
  messagesEndRef.current?.scrollIntoView({
    behavior: 'smooth'
  })
}, [messages, loading])

  async function sendMessage(event) {
    event.preventDefault()

    if (!question.trim() || loading) return

    const userQuestion = question.trim()

    setMessages(previous => [
      ...previous,
      { role: 'user', content: userQuestion }
    ])

    setQuestion('')
    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          question: userQuestion
        })
      })

      if (!response.ok) {
        throw new Error('Unable to contact the chatbot')
      }

      const data = await response.json()

      setMessages(previous => [
        ...previous,
        { role: 'assistant', content: data.answer }
      ])

    } catch (error) {
      setMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.'
        }
      ])

    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="landing-page">
      <section className="hero">
        <h1>Jack Taylor</h1>
        <p>Senior Quality Engineer | Test Lead</p>

        <div className="messages">
          {messages.map((message, index) => (
           <div key={index} className={`message ${message.role}`}>
              {message.role === 'assistant' ? (
                <ReactMarkdown>
                  {message.content}
                </ReactMarkdown>
              ) : (
                message.content
              )}
            </div>
          ))}

         {loading && (
            <div className="message assistant typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-container" onSubmit={sendMessage}>
          <input
            type="text"
            value={question}
            onChange={event => setQuestion(event.target.value)}
            placeholder="Ask me anything about my experience..."
            disabled={loading}
          />

          <button type="submit" disabled={loading || !question.trim()}>
            ↑
          </button>
        </form>

      <div className="home-links">
      <a className="blog-link qe-link" href="/qe-dashboard" aria-label="View the QE Dashboard">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="qe-link-icon">
          <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        </svg>
        <span>QE Dashboard</span>
      </a>

      <a
        className="blog-link"
        href="https://www.linkedin.com/in/jackt24/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit Jack Taylor on LinkedIn"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="linkedin-icon"
        >
          <path
            d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.95v5.66H9.37V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.36 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.14 20.45H3.58V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"
          />
        </svg>
        {/* <span>LinkedIn</span> */}
      </a>
      </div>

      </section>
    </main>
  )
}

export default App
