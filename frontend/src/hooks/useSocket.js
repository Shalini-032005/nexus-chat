import { useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = window.location.origin

export default function useSocket({ username, currentRoom }) {
  const socketRef = useRef(null)
  const [messages, setMessages] = useState({})
  const [pinnedIds, setPinnedIds] = useState({})
  const [typingUsers, setTypingUsers] = useState({})
  const [onlineCount, setOnlineCount] = useState({})
  const [connectionStatus, setConnectionStatus] = useState('connecting')
  const currentRoomRef = useRef(currentRoom)
  currentRoomRef.current = currentRoom

  useEffect(() => {
    if (!username) return

    const socket = io(SOCKET_URL, {
      auth: { username },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1500,
      timeout: 10000,
      path: '/socket.io',
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnectionStatus('connected')
      socket.emit('join_room', { room: currentRoomRef.current })
    })
    socket.on('disconnect', () => setConnectionStatus('disconnected'))
    socket.on('connect_error', () => setConnectionStatus('disconnected'))

    socket.on('message:history', ({ room, messages: history, pinned }) => {
      setMessages((prev) => ({ ...prev, [room]: history }))
      setPinnedIds((prev) => ({ ...prev, [room]: pinned || [] }))
    })

    socket.on('receive_message', (message) => {
      setMessages((prev) => {
        const roomMsgs = prev[message.room] || []
        if (roomMsgs.some((m) => m._id === message._id)) return prev
        return { ...prev, [message.room]: [...roomMsgs, message] }
      })
    })

    socket.on('message_edited', ({ messageId, newText, editedAt }) => {
      setMessages((prev) => {
        const updated = {}
        for (const [room, msgs] of Object.entries(prev)) {
          updated[room] = msgs.map(m =>
            m._id === messageId ? { ...m, text: newText, edited: true, editedAt } : m
          )
        }
        return updated
      })
    })

    socket.on('message_deleted', ({ messageId }) => {
      setMessages((prev) => {
        const updated = {}
        for (const [room, msgs] of Object.entries(prev)) {
          updated[room] = msgs.filter(m => m._id !== messageId)
        }
        return updated
      })
    })

    socket.on('message_pinned', ({ messageId, room }) => {
      setPinnedIds((prev) => ({ ...prev, [room]: [...(prev[room] || []), messageId] }))
    })

    socket.on('message_unpinned', ({ messageId, room }) => {
      setPinnedIds((prev) => ({ ...prev, [room]: (prev[room] || []).filter(id => id !== messageId) }))
    })

    socket.on('typing:update', ({ room, users }) => setTypingUsers((prev) => ({ ...prev, [room]: users })))
    socket.on('room:presence', ({ room, count }) => setOnlineCount((prev) => ({ ...prev, [room]: count })))

    return () => { socket.disconnect(); socketRef.current = null }
  }, [username])

  useEffect(() => {
    if (username && socketRef.current?.connected) {
      socketRef.current.emit('join_room', { room: currentRoom })
    }
  }, [currentRoom, username])

  const joinRoom = useCallback((room) => socketRef.current?.emit('join_room', { room }), [])
  const sendMessage = useCallback((room, text) => { if (text?.trim()) socketRef.current?.emit('send_message', { room, text }) }, [])
  const startTyping = useCallback((room) => socketRef.current?.emit('typing:start', { room }), [])
  const stopTyping = useCallback((room) => socketRef.current?.emit('typing:stop', { room }), [])
  const editMessage = useCallback((room, messageId, newText) => socketRef.current?.emit('edit_message', { room, messageId, newText }), [])
  const deleteMessage = useCallback((room, messageId) => socketRef.current?.emit('delete_message', { room, messageId }), [])
  const pinMessage = useCallback((room, messageId) => socketRef.current?.emit('pin_message', { room, messageId }), [])

  return { messages, pinnedIds, typingUsers, onlineCount, connectionStatus, sendMessage, startTyping, stopTyping, joinRoom, editMessage, deleteMessage, pinMessage }
}
