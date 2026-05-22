let Message
try { Message = require('../models/Message') } catch (e) { Message = null }

const { shouldRespond, getBotResponse, BOT_USERNAME } = require('../bot/aiBot')

const VALID_ROOMS = ['general', 'tech', 'random', 'gaming']

const inMemoryMessages = {}
VALID_ROOMS.forEach((r) => { inMemoryMessages[r] = [] })
let msgIdCounter = 1

const roomPresence = new Map()
VALID_ROOMS.forEach((r) => roomPresence.set(r, new Map()))

const typingUsers = new Map()
VALID_ROOMS.forEach((r) => typingUsers.set(r, new Set()))

// Track pinned messages per room
const pinnedMessages = {}
VALID_ROOMS.forEach((r) => { pinnedMessages[r] = [] })

function getUsersInRoom(room) {
  const presence = roomPresence.get(room)
  if (!presence) return []
  return [...new Set(presence.values())]
}

function emitPresence(io, room) {
  io.to(room).emit('room:presence', { room, users: getUsersInRoom(room), count: getUsersInRoom(room).length })
}

function emitTyping(io, room) {
  const typing = typingUsers.get(room)
  io.to(room).emit('typing:update', { room, users: typing ? [...typing] : [] })
}

async function getHistory(room) {
  try {
    const mongoose = require('mongoose')
    if (Message && mongoose.connection.readyState === 1) {
      const history = await Message.find({ room }).sort({ timestamp: -1 }).limit(100).lean()
      return history.reverse()
    }
  } catch (err) {}
  return (inMemoryMessages[room] || []).slice(-100)
}

async function saveMessage(username, room, text) {
  try {
    const mongoose = require('mongoose')
    if (Message && mongoose.connection.readyState === 1) {
      const message = new Message({ username, room, text: text.trim().slice(0, 4000) })
      await message.save()
      return message.toObject()
    }
  } catch (err) {}

  const message = {
    _id: `mem_${msgIdCounter++}`,
    username,
    room,
    text: text.trim().slice(0, 4000),
    timestamp: new Date(),
    edited: false,
    pinned: false,
  }
  if (!inMemoryMessages[room]) inMemoryMessages[room] = []
  inMemoryMessages[room].push(message)
  if (inMemoryMessages[room].length > 500) inMemoryMessages[room] = inMemoryMessages[room].slice(-500)
  return message
}

async function sendBotMessage(io, room, text) {
  const message = await saveMessage(BOT_USERNAME, room, text)
  io.to(room).emit('receive_message', message)
  return message
}

function setupSocket(io) {
  io.on('connection', (socket) => {
    const username = socket.handshake.auth?.username || 'Anonymous'
    let currentRoom = null

    console.log(`[Socket] ${username} connected (${socket.id})`)
    socket.emit('connected', { socketId: socket.id, username })

    // Join room
    socket.on('join_room', async ({ room }) => {
      if (!VALID_ROOMS.includes(room)) { socket.emit('error', { message: 'Invalid room' }); return }

      if (currentRoom && currentRoom !== room) {
        socket.leave(currentRoom)
        roomPresence.get(currentRoom)?.delete(socket.id)
        typingUsers.get(currentRoom)?.delete(username)
        emitTyping(io, currentRoom)
        socket.to(currentRoom).emit('user:left', { username, room: currentRoom })
        emitPresence(io, currentRoom)
      }

      currentRoom = room
      socket.join(room)
      roomPresence.get(room)?.set(socket.id, username)

      const history = await getHistory(room)
      socket.emit('message:history', { room, messages: history, pinned: pinnedMessages[room] || [] })
      socket.to(room).emit('user:joined', { username, room })
      emitPresence(io, room)
    })

    // Send message
    socket.on('send_message', async ({ room, text }) => {
      if (!VALID_ROOMS.includes(room)) return
      if (!text?.trim()) return

      const message = await saveMessage(username, room, text)
      typingUsers.get(room)?.delete(username)
      emitTyping(io, room)
      io.to(room).emit('receive_message', message)

      if (shouldRespond(text)) {
        typingUsers.get(room)?.add(BOT_USERNAME)
        emitTyping(io, room)
        try {
          const reply = await getBotResponse(room, text, username)
          typingUsers.get(room)?.delete(BOT_USERNAME)
          emitTyping(io, room)
          await sendBotMessage(io, room, reply)
        } catch (err) {
          typingUsers.get(room)?.delete(BOT_USERNAME)
          emitTyping(io, room)
          await sendBotMessage(io, room, '⚠️ Something went wrong. Try again!')
        }
      }
    })

    // Edit message
    socket.on('edit_message', ({ room, messageId, newText }) => {
      if (!VALID_ROOMS.includes(room)) return
      const msgs = inMemoryMessages[room] || []
      const msg = msgs.find(m => m._id === messageId)
      if (!msg || msg.username !== username) return
      msg.text = newText.trim().slice(0, 4000)
      msg.edited = true
      msg.editedAt = new Date()
      io.to(room).emit('message_edited', { messageId, newText: msg.text, editedAt: msg.editedAt })
    })

    // Delete message
    socket.on('delete_message', ({ room, messageId }) => {
      if (!VALID_ROOMS.includes(room)) return
      const msgs = inMemoryMessages[room] || []
      const idx = msgs.findIndex(m => m._id === messageId && m.username === username)
      if (idx === -1) return
      msgs.splice(idx, 1)
      // Remove from pinned too
      pinnedMessages[room] = (pinnedMessages[room] || []).filter(id => id !== messageId)
      io.to(room).emit('message_deleted', { messageId, room })
    })

    // Pin message
    socket.on('pin_message', ({ room, messageId }) => {
      if (!VALID_ROOMS.includes(room)) return
      if (!pinnedMessages[room]) pinnedMessages[room] = []
      const alreadyPinned = pinnedMessages[room].includes(messageId)
      if (alreadyPinned) {
        pinnedMessages[room] = pinnedMessages[room].filter(id => id !== messageId)
        io.to(room).emit('message_unpinned', { messageId, room })
      } else {
        pinnedMessages[room].push(messageId)
        io.to(room).emit('message_pinned', { messageId, room })
      }
    })

    // Typing
    socket.on('typing:start', ({ room }) => {
      if (!VALID_ROOMS.includes(room)) return
      typingUsers.get(room)?.add(username)
      emitTyping(io, room)
    })

    socket.on('typing:stop', ({ room }) => {
      if (!VALID_ROOMS.includes(room)) return
      typingUsers.get(room)?.delete(username)
      emitTyping(io, room)
    })

    socket.on('disconnect', () => {
      console.log(`[Socket] ${username} disconnected (${socket.id})`)
      for (const [room, presence] of roomPresence) {
        if (presence.has(socket.id)) {
          presence.delete(socket.id)
          typingUsers.get(room)?.delete(username)
          socket.to(room).emit('user:left', { username, room })
          emitPresence(io, room)
          emitTyping(io, room)
        }
      }
    })
  })
}

module.exports = setupSocket
