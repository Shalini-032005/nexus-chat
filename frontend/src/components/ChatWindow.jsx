import React, { useEffect, useRef, useState } from 'react'
import Message from './Message.jsx'
import TypingIndicator from './TypingIndicator.jsx'
import InputBox from './InputBox.jsx'

const ROOM_ICONS = { general: '💬', tech: '💻', random: '🎲', gaming: '🎮' }

export default function ChatWindow({ room, messages, pinnedIds, typingUsers, username, onSendMessage, onStartTyping, onStopTyping, onEdit, onDelete, onPin }) {
  const bottomRef = useRef(null)
  const [showPinned, setShowPinned] = useState(false)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typingUsers])

  const pinned = messages.filter(m => (pinnedIds || []).includes(m._id))
  const others = typingUsers.filter(u => u !== username)

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-800 border-b border-slate-700 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xl">{ROOM_ICONS[room] || '#'}</span>
          <h2 className="font-bold text-white text-base capitalize">{room}</h2>
          <span className="text-slate-500 text-sm">— {messages.length} messages</span>
        </div>
        {pinned.length > 0 && (
          <button
            onClick={() => setShowPinned(v => !v)}
            className="flex items-center gap-1 text-xs text-yellow-400 hover:text-yellow-300 bg-yellow-900/20 px-2 py-1 rounded-lg border border-yellow-700/30 transition-colors"
          >
            📌 {pinned.length} pinned
          </button>
        )}
      </div>

      {/* Pinned panel */}
      {showPinned && pinned.length > 0 && (
        <div className="bg-yellow-900/20 border-b border-yellow-700/30 px-4 py-2 flex-shrink-0">
          <p className="text-xs text-yellow-400 font-semibold mb-1">📌 Pinned Messages</p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {pinned.map(m => (
              <div key={m._id} className="text-xs text-slate-300 bg-slate-800/60 rounded px-2 py-1">
                <span className="text-yellow-500 font-medium mr-1">{m.username}:</span>
                {m.text.slice(0, 100)}{m.text.length > 100 ? '…' : ''}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-2 scrollbar-thin">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3">
            <span className="text-5xl">{ROOM_ICONS[room] || '💬'}</span>
            <p className="text-sm">No messages yet in #{room}. Say hi!</p>
            <p className="text-xs text-slate-600">💡 Type <span className="text-violet-400 font-mono">@ai</span> to ask the AI bot anything</p>
          </div>
        ) : (
          messages.map((msg) => (
            <Message
              key={msg._id}
              message={msg}
              isOwn={msg.username === username}
              isPinned={(pinnedIds || []).includes(msg._id)}
              onEdit={(newText) => onEdit(msg._id, newText)}
              onDelete={() => onDelete(msg._id)}
              onPin={() => onPin(msg._id)}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <TypingIndicator users={others} />

      <InputBox onSendMessage={onSendMessage} onStartTyping={onStartTyping} onStopTyping={onStopTyping} />
    </div>
  )
}
