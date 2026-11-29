<<<<<<< HEAD
import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import './App.css'

function getConversationName(conversation, currentUserId) {
  if (conversation.type === 'group') {
    return conversation.name
  }

  const otherParticipant = conversation.participants.find(
    (participant) => participant._id !== currentUserId
  )

  return otherParticipant ? otherParticipant.username : 'Unknown User'
}

function sortMessages(messages) {
  return [...messages].sort((a, b) => {
    const timeDifference =
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime()

    if (timeDifference !== 0) {
      return timeDifference
    }

    return String(a._id).localeCompare(String(b._id))
  })
}

function App() {
  const [auth, setAuth] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [conversations, setConversations] = useState([])
  const [activeConversationId, setActiveConversationId] = useState('')
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [socket, setSocket] = useState(null)
  const [socketConnected, setSocketConnected] = useState(false)
  
  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Login Failed')
      }

      const conversationsResponse = await fetch('/api/conversations', {
        headers: {
          Authorization: `Bearer ${data.token}`
        }
      })

      const conversationsData = await conversationsResponse.json()

      if (!conversationsResponse.ok) {
        throw new Error(conversationsData.error || 'Unable to Load Conversations')
      }

      setAuth({
        token: data.token,
        user: data.user
      })

      setConversations(conversationsData.conversations)
      setPassword('')
    } catch (err) {
      setError(err.message || 'Unable to Connect to the Server')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!auth) {
      return
    }

    const newSocket = io('/', {
      auth: {
        token: auth.token
      }
    })

    newSocket.on('connect', () => {
      console.log('Socket Connected')
      setSocketConnected(true)
    })

    newSocket.on('disconnect', (reason) => {
      console.log('Socket Disconnected:', reason)
      setSocketConnected(false)
    })

    newSocket.on('connect_error', (err) => {
      console.error('Socket Connection Error:', err.message)
      setSocketConnected(false)
      setError(err.message || 'Socket Connection Failed')
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
      setSocket(null)
      setSocketConnected(false)
    }
  }, [auth])

  useEffect(() => {
    if (!socket || !activeConversationId) {
      return
    }

    function joinConversation() {
      console.log('Joining Conversation:', activeConversationId)

      socket.emit('conversation:join', activeConversationId, (response) => {
        if (response?.error) {
          console.error('Conversation Join Failed:', response.error)
          setError(response.error)
        } else {
          console.log('Successfully Joined Conversation:', response.conversationId)
        }
      })
    }

    function handleNewMessage(data) {
      const incomingMessage = data.message

      const incomingConversationId =
        incomingMessage.conversation?._id || incomingMessage.conversation

      if (String(incomingConversationId) !== activeConversationId) {
        return
      } 

      setMessages((previousMessages) => {
        const alreadyExists = previousMessages.some(
          (item) => item._id === incomingMessage._id
        )

        if (alreadyExists) {
          return previousMessages
        }

        return sortMessages([...previousMessages, incomingMessage])
      })
    }

    socket.on('connect', joinConversation)
    socket.on('message:new', handleNewMessage)

    if (socket.connected) {
      joinConversation()
    }

  return () => {
    socket.off('connect', joinConversation)
    socket.off('message:new', handleNewMessage)
  }
}, [socket, activeConversationId])
  
  useEffect(() => {
    if (!auth || !activeConversationId) {
      setMessages([])
      return
    }

    let cancelled = false

    async function loadMessages(merge = false) {
      setMessagesLoading(true)
      setError('')

      try {
        const response = await fetch(
          `/api/conversations/${activeConversationId}/messages`,
          { headers: { Authorization: `Bearer ${auth.token}` } }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Unable to Load Messages')
        }

        if (cancelled) return

        if (merge) {
          setMessages((previousMessages) => {
            const merged = [...data.messages]

            for (const item of previousMessages) {
              const alreadyExists = merged.some(
                (loaded) => loaded._id === item._id
              )

              if (!alreadyExists) {
                merged.push(item)
              }
            }

            return sortMessages(merged)
          })
        } else {
          setMessages(sortMessages(data.messages))
        }
      } catch (err) {
        if (!cancelled) {
          setMessages([])
          setError(err.message || 'Unable to Load Messages')
        }
      } finally {
        if (!cancelled) {
          setMessagesLoading(false)
        }
      }
    }

    function handleReconnect() {
      loadMessages(true)
    }

    loadMessages()

    if (socket) {
      socket.on('connect', handleReconnect)
    }

    return () => {
      cancelled = true

      if (socket) {
        socket.off('connect', handleReconnect)
      }
    }
  }, [auth, activeConversationId, socket])

  function handleLogout() {
    setAuth(null)
    setConversations([])
    setActiveConversationId('')
    setMessages([])
    setMessage('')
    setError('')
    setSocketConnected(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!message.trim() || !activeConversationId || sending) {
      return
    }

    setSending(true)
    setError('')

    try {
      const response = await fetch(
        `/api/conversations/${activeConversationId}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${auth.token}`
          },
          body: JSON.stringify({ content: message })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to Send Message')
      }

      setMessages((previousMessages) => {
        const alreadyExists = previousMessages.some(
          (item) => item._id === data.message._id
        )

        if (alreadyExists) {
          return previousMessages
        }

        return sortMessages([...previousMessages, data.message])
      })

      setMessage('')
    } catch (err) {
      setError(err.message || 'Unable to Send Message')
    } finally {
      setSending(false)
    }
  }

  if (!auth) {
    return (
      <div className="login-page">
        <form className="login-form" onSubmit={handleLogin}>
          <h1>Messenger</h1>
          <h2>Sign In</h2>

          {error && <p className="error-message">{error}</p>}

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Messenger</h1>
        <div className="user-controls">
          <span
            className={
              socketConnected
                ? 'connection-status connected'
                : 'connection-status disconnected'
            }
          >
            {socketConnected ? 'Connected' : 'Disconnected'}
          </span>
          <span>{auth.user.username}</span>
          <button onClick={handleLogout}>Log Out</button>
        </div>
      </header>

      <main className="messenger">
        <aside className="sidebar">
          <h2>Conversations</h2>

          <ul className="conversation-list">
            {conversations.map((conversation) => (
              <li
                key={conversation._id}
                className={
                  activeConversationId === conversation._id
                    ? 'conversation-item active'
                    : 'conversation-item'
                }
                onClick={() => setActiveConversationId(conversation._id)}
              >
                {getConversationName(conversation, auth.user.id)}
              </li>
            ))}
          </ul>
        </aside>

        <section className="chat-panel">
          <header className="chat-header">
            {conversations.find(
              (conversation) => conversation._id === activeConversationId
            )
              ? getConversationName(
                  conversations.find(
                    (conversation) => conversation._id === activeConversationId
                  ),
                  auth.user.id
                )
              : 'Select a Conversation'}
          </header>

          {error && <p className="error-message">{error}</p>}

          <div className="messages">
            {messagesLoading ? (
              <p className="empty-message">Loading Messages...</p>
            ) : !activeConversationId ? (
              <p className="empty-message">
                Select a Conversation to Start Messaging.
              </p>
            ) : messages.length === 0 ? (
              <p className="empty-message">No Messages Yet.</p>
            ) : (
              messages.map((item) => (
                <div className="message-item" key={item._id}>
                  <strong>{item.sender.username}</strong>
                  <p>{item.content}</p>
                </div>
              ))
            )}
          </div>

          <form className="message-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Write a Message..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />

            <button type="submit" disabled={sending || !message.trim()}>
              {sending ? 'Sending...' : 'Send'}
            </button>
          </form>
        </section>
      </main>
    </div>
=======
import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
>>>>>>> origin/R_Frontend_Proposal
  )
}

export default App
