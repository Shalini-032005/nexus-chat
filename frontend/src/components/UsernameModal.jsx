import React, { useState } from 'react'

export default function UsernameModal({ onConfirm }) {
  const [input, setInput] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const name = input.trim()
    if (!name) {
      setError('Please enter a username.')
      return
    }
    if (name.length < 2) {
      setError('Username must be at least 2 characters.')
      return
    }
    if (name.length > 30) {
      setError('Username must be 30 characters or fewer.')
      return
    }
    if (!/^[a-zA-Z0-9_\-. ]+$/.test(name)) {
      setError('Only letters, numbers, spaces, _ - and . are allowed.')
      return
    }
    onConfirm(name)
  }

  return (
    <div className="fixed inset-0 bg-slate-950/90 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-sm p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">💬</div>
          <h1 className="text-2xl font-bold text-white">Welcome to NexusChat</h1>
          <p className="text-slate-400 mt-1 text-sm">Choose a username to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              autoFocus
              placeholder="Your username..."
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                setError('')
              }}
              className="w-full bg-slate-700 border border-slate-600 text-white placeholder-slate-400 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              maxLength={30}
            />
            {error && (
              <p className="text-red-400 text-xs mt-1.5">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
          >
            Enter Chat →
          </button>
        </form>
      </div>
    </div>
  )
}
