import React from 'react'

const ROOM_ICONS = {
  general: '💬',
  tech: '💻',
  random: '🎲',
  gaming: '🎮',
}

export default function Sidebar({ rooms, currentRoom, onSelectRoom, onlineCount }) {
  return (
    <div className="w-56 bg-slate-800 border-r border-slate-700 flex flex-col flex-shrink-0">
      {/* Header */}
      <div className="px-4 py-4 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <span className="text-xl">💬</span>
          <span className="font-bold text-white text-lg">NexusChat</span>
        </div>
      </div>

      {/* Rooms */}
      <div className="flex-1 overflow-y-auto py-3 scrollbar-thin">
        <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Rooms
        </p>
        <ul className="space-y-0.5 px-2">
          {rooms.map((room) => {
            const isActive = room === currentRoom
            const count = onlineCount[room] || 0

            return (
              <li key={room}>
                <button
                  onClick={() => onSelectRoom(room)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors text-sm ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{ROOM_ICONS[room] || '#'}</span>
                    <span className="font-medium">{room}</span>
                  </span>
                  {count > 0 && (
                    <span
                      className={`text-xs rounded-full px-1.5 py-0.5 font-medium ${
                        isActive ? 'bg-blue-500 text-blue-100' : 'bg-slate-700 text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-700">
        <p className="text-xs text-slate-500 text-center">NexusChat v1.0</p>
      </div>
    </div>
  )
}
