import React from 'react'

export default function TypingIndicator({ users }) {
  if (!users || users.length === 0) return null

  let label
  if (users.length === 1) {
    label = `${users[0]} is typing`
  } else if (users.length === 2) {
    label = `${users[0]} and ${users[1]} are typing`
  } else {
    label = `${users.length} people are typing`
  }

  return (
    <div className="px-4 py-1 flex items-center gap-2 text-slate-400 text-xs">
      {/* Animated dots */}
      <span className="flex gap-0.5 items-center">
        <span
          className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
          style={{ animationDelay: '0ms' }}
        />
        <span
          className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
          style={{ animationDelay: '150ms' }}
        />
        <span
          className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
          style={{ animationDelay: '300ms' }}
        />
      </span>
      <span>{label}...</span>
    </div>
  )
}
