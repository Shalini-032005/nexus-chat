// Fallback mock hook — not used in App.jsx but kept for offline development/testing.
import { useState, useCallback } from 'react'

const MOCK_HISTORY = {
  general: [
    { _id: 'm1', username: 'alice', room: 'general', text: 'Hey everyone! 👋', timestamp: new Date(Date.now() - 120000).toISOString() },
    { _id: 'm2', username: 'bob', room: 'general', text: 'Welcome to NexusChat!', timestamp: new Date(Date.now() - 60000).toISOString() },
  ],
  tech: [],
  random: [],
  gaming: [],
}

export default function useMockChat({ username, currentRoom }) {
  const [messages, setMessages] = useState(MOCK_HISTORY)
  const [typingUsers] = useState({})
  const [onlineCount] = useState({ general: 3, tech: 1, random: 2, gaming: 0 })

  const sendMessage = useCallback((room, text) => {
    if (!text?.trim()) return
    const msg = {
      _id: `mock-${Date.now()}`,
      username,
      room,
      text,
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => ({
      ...prev,
      [room]: [...(prev[room] || []), msg],
    }))
  }, [username])

  const startTyping = useCallback(() => {}, [])
  const stopTyping = useCallback(() => {}, [])
  const joinRoom = useCallback(() => {}, [])

  return {
    messages,
    typingUsers,
    onlineCount,
    connectionStatus: 'mock',
    sendMessage,
    startTyping,
    stopTyping,
    joinRoom,
  }
}
