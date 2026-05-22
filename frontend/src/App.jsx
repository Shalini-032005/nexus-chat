import React, { useState } from 'react'
import UsernameModal from './components/UsernameModal.jsx'
import Sidebar from './components/Sidebar.jsx'
import ChatWindow from './components/ChatWindow.jsx'
import useSocket from './hooks/useSocket.js'

const ROOMS = ['general', 'tech', 'random', 'gaming']

export default function App() {
  const [username, setUsername] = useState(() => localStorage.getItem('nexus_username') || '')
  const [currentRoom, setCurrentRoom] = useState('general')

  const {
    messages, pinnedIds, typingUsers, onlineCount, connectionStatus,
    sendMessage, startTyping, stopTyping, joinRoom,
    editMessage, deleteMessage, pinMessage,
  } = useSocket({ username, currentRoom })

  function handleConfirmUsername(name) {
    localStorage.setItem('nexus_username', name)
    setUsername(name)
  }

  function handleSwitchRoom(room) {
    setCurrentRoom(room)
    joinRoom(room)
  }

  if (!username) return <UsernameModal onConfirm={handleConfirmUsername} />

  return (
    <div className="flex h-screen bg-slate-900 overflow-hidden">
      <Sidebar rooms={ROOMS} currentRoom={currentRoom} onSelectRoom={handleSwitchRoom} onlineCount={onlineCount} username={username} />

      <div className="flex flex-col flex-1 min-w-0">
        {connectionStatus !== 'connected' && (
          <div className={`px-4 py-1.5 text-xs text-center font-medium ${connectionStatus === 'connecting' ? 'bg-yellow-600 text-yellow-100' : 'bg-red-700 text-red-100'}`}>
            {connectionStatus === 'connecting' ? '⏳ Connecting...' : '❌ Disconnected — retrying...'}
          </div>
        )}

        <ChatWindow
          room={currentRoom}
          messages={messages[currentRoom] || []}
          pinnedIds={pinnedIds[currentRoom] || []}
          typingUsers={typingUsers[currentRoom] || []}
          username={username}
          onSendMessage={(text) => sendMessage(currentRoom, text)}
          onStartTyping={() => startTyping(currentRoom)}
          onStopTyping={() => stopTyping(currentRoom)}
          onEdit={(messageId, newText) => editMessage(currentRoom, messageId, newText)}
          onDelete={(messageId) => deleteMessage(currentRoom, messageId)}
          onPin={(messageId) => pinMessage(currentRoom, messageId)}
        />
      </div>
    </div>
  )
}
