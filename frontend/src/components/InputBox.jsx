import React, { useState, useRef, useCallback } from 'react'

const TYPING_DEBOUNCE_MS = 1500

export default function InputBox({ onSendMessage, onStartTyping, onStopTyping, disabled }) {
  const [text, setText] = useState('')
  const isTypingRef = useRef(false)
  const typingTimerRef = useRef(null)

  const handleStopTyping = useCallback(() => {
    if (isTypingRef.current) {
      isTypingRef.current = false
      onStopTyping()
    }
    clearTimeout(typingTimerRef.current)
  }, [onStopTyping])

  function handleChange(e) {
    const value = e.target.value
    setText(value)

    if (value.trim()) {
      if (!isTypingRef.current) {
        isTypingRef.current = true
        onStartTyping()
      }
      clearTimeout(typingTimerRef.current)
      typingTimerRef.current = setTimeout(handleStopTyping, TYPING_DEBOUNCE_MS)
    } else {
      handleStopTyping()
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleSend() {
    const trimmed = text.trim()
    if (!trimmed) return
    onSendMessage(trimmed)
    setText('')
    handleStopTyping()
  }

  return (
    <div className="px-4 py-3 bg-slate-800 border-t border-slate-700">
      <div className="flex gap-2 items-end">
        <textarea
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Send a message… (Shift+Enter for new line)"
          disabled={disabled}
          rows={1}
          className="flex-1 bg-slate-700 border border-slate-600 text-white placeholder-slate-400 rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 overflow-hidden leading-5"
          style={{ maxHeight: '120px', overflowY: text.split('\n').length > 4 ? 'auto' : 'hidden' }}
          onInput={(e) => {
            e.target.style.height = 'auto'
            e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
          }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl px-4 py-2.5 transition-colors flex-shrink-0 text-sm font-medium"
        >
          Send
        </button>
      </div>
      <p className="text-slate-600 text-xs mt-1.5">Enter to send · Shift+Enter for new line</p>
    </div>
  )
}
