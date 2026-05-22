const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  room: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
})

messageSchema.index({ room: 1, timestamp: -1 })
messageSchema.index({ username: 1 })
messageSchema.index({ timestamp: -1 })

module.exports = mongoose.model('Message', messageSchema)
