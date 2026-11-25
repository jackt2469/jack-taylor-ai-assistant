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

        <a href="#" className="blog-link">
          Read the development blog
        </a>
      </section>
    </main>
  )
}

export default App
