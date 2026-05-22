import React, { useState } from 'react'

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function getAvatarColor(username) {
  if (username === 'NexusAI') return 'bg-gradient-to-br from-violet-500 to-indigo-600'
  const colors = ['bg-purple-600','bg-blue-600','bg-green-600','bg-red-600','bg-yellow-600','bg-pink-600','bg-indigo-600','bg-teal-600']
  let hash = 0
  for (let i = 0; i < username.length; i++) hash = username.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

function renderText(text) {
  // Handle code blocks
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g
  const parts = []
  let lastIndex = 0
  let match

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push({ type: 'text', content: text.slice(lastIndex, match.index) })
    parts.push({ type: 'code', lang: match[1], content: match[2].trim() })
    lastIndex = match.index + match[0].length
  }
  if (lastIndex < text.length) parts.push({ type: 'text', content: text.slice(lastIndex) })

  return parts.map((part, i) => {
    if (part.type === 'code') {
      return (
        <pre key={i} className="bg-slate-900 rounded-lg p-3 mt-2 mb-1 overflow-x-auto text-xs font-mono text-green-300 border border-slate-700">
          <code>{part.content}</code>
        </pre>
      )
    }
    // Inline bold **text**
    const segments = part.content.split(/(\*\*[^*]+\*\*)/g)
    return (
      <span key={i}>
        {segments.map((seg, j) =>
          seg.startsWith('**') && seg.endsWith('**')
            ? <strong key={j}>{seg.slice(2, -2)}</strong>
            : seg
        )}
      </span>
    )
  })
}

export default function Message({ message, isOwn, isPinned, onEdit, onDelete, onPin, onCopy }) {
  const { username, text, timestamp, edited } = message
  const isBot = username === 'NexusAI'
  const [showActions, setShowActions] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(text)
  const [copied, setCopied] = useState(false)

  const initial = isBot ? '✦' : (username?.[0]?.toUpperCase() || '?')
  const avatarColor = getAvatarColor(username || '')

  function handleCopy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
    if (onCopy) onCopy()
  }

  function handleEditSave() {
    if (editText.trim() && editText !== text) onEdit(editText.trim())
    setIsEditing(false)
  }

  return (
    <div
      className={`flex gap-3 px-4 py-2 hover:bg-slate-800/40 group relative ${isOwn ? 'flex-row-reverse' : ''} ${isPinned ? 'bg-yellow-900/10 border-l-2 border-yellow-500/40' : ''}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold text-white mt-0.5 ${avatarColor} ${isBot ? 'shadow-lg shadow-violet-500/30' : ''}`}>
        {initial}
      </div>

      {/* Content */}
      <div className={`flex flex-col max-w-[75%] ${isOwn ? 'items-end' : 'items-start'}`}>
        <div className={`flex items-center gap-2 mb-0.5 ${isOwn ? 'flex-row-reverse' : ''}`}>
          <span className={`text-sm font-semibold ${isBot ? 'text-violet-400' : 'text-slate-200'}`}>
            {isOwn ? 'You' : username}
            {isBot && <span className="ml-1.5 text-xs bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded-full font-normal">AI</span>}
          </span>
          {isPinned && <span className="text-yellow-400 text-xs">📌</span>}
          <span className="text-xs text-slate-500">{formatTime(timestamp)}</span>
          {edited && <span className="text-xs text-slate-600 italic">(edited)</span>}
        </div>

        {isEditing ? (
          <div className="flex flex-col gap-1 w-full">
            <textarea
              className="bg-slate-700 border border-blue-500 text-white text-sm rounded-xl px-3 py-2 resize-none focus:outline-none w-64"
              value={editText}
              onChange={e => setEditText(e.target.value)}
              rows={3}
              autoFocus
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleEditSave() } if (e.key === 'Escape') setIsEditing(false) }}
            />
            <div className="flex gap-2 text-xs">
              <button onClick={handleEditSave} className="text-blue-400 hover:text-blue-300">Save</button>
              <button onClick={() => setIsEditing(false)} className="text-slate-500 hover:text-slate-300">Cancel</button>
            </div>
          </div>
        ) : (
          <div className={`px-3 py-2 rounded-2xl text-sm text-slate-100 whitespace-pre-wrap break-words leading-relaxed ${
            isOwn ? 'bg-blue-600 rounded-tr-sm' : isBot ? 'bg-violet-900/60 border border-violet-700/40 rounded-tl-sm' : 'bg-slate-700 rounded-tl-sm'
          }`}>
            {renderText(text)}
          </div>
        )}
      </div>

      {/* Action buttons */}
      {showActions && !isEditing && (
        <div className={`absolute top-1 ${isOwn ? 'left-12' : 'right-4'} flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg shadow-lg px-1.5 py-1 z-10`}>
          {/* Copy */}
          <button onClick={handleCopy} className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors" title="Copy">
            {copied ? <span className="text-xs text-green-400">✓</span> : <span className="text-xs">📋</span>}
          </button>
          {/* Pin */}
          <button onClick={onPin} className={`p-1 hover:bg-slate-700 rounded transition-colors text-xs ${isPinned ? 'text-yellow-400' : 'text-slate-400 hover:text-white'}`} title={isPinned ? 'Unpin' : 'Pin'}>
            📌
          </button>
          {/* Edit (own messages only) */}
          {isOwn && !isBot && (
            <button onClick={() => { setEditText(text); setIsEditing(true) }} className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors text-xs" title="Edit">
              ✏️
            </button>
          )}
          {/* Delete (own messages only) */}
          {isOwn && !isBot && (
            <button onClick={onDelete} className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-red-400 transition-colors text-xs" title="Delete">
              🗑️
            </button>
          )}
        </div>
      )}
    </div>
  )
}
