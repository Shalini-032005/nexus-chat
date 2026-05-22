const Message = require('../models/Message')

const VALID_ROOMS = ['general', 'tech', 'random', 'gaming']

async function getMessages(req, res, next) {
  try {
    const { room } = req.params
    const limit = Math.min(parseInt(req.query.limit) || 50, 100)

    if (!VALID_ROOMS.includes(room)) {
      return res.status(400).json({ error: 'Invalid room name' })
    }

    const messages = await Message.find({ room })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean()

    res.json(messages.reverse())
  } catch (err) {
    next(err)
  }
}

async function createMessage(req, res, next) {
  try {
    const { username, room, text } = req.body

    if (!username || !room || !text) {
      return res.status(400).json({ error: 'username, room, and text are required' })
    }

    if (!VALID_ROOMS.includes(room)) {
      return res.status(400).json({ error: 'Invalid room name' })
    }

    if (text.trim().length === 0) {
      return res.status(400).json({ error: 'Message text cannot be empty' })
    }

    const message = new Message({
      username: username.trim().slice(0, 50),
      room: room.trim().toLowerCase(),
      text: text.trim().slice(0, 2000),
    })

    await message.save()
    res.status(201).json(message)
  } catch (err) {
    next(err)
  }
}

async function deleteMessage(req, res, next) {
  try {
    const { id } = req.params
    const deleted = await Message.findByIdAndDelete(id)

    if (!deleted) {
      return res.status(404).json({ error: 'Message not found' })
    }

    res.json({ success: true, id })
  } catch (err) {
    next(err)
  }
}

module.exports = { getMessages, createMessage, deleteMessage }
