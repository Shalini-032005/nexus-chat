const mongoose = require('mongoose')

let isConnected = false

async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.warn('[DB] No MONGO_URI set — running in memory-only mode')
    return
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // fail fast instead of hanging
    })
    isConnected = true
    console.log('[DB] MongoDB connected')
  } catch (err) {
    console.warn('[DB] MongoDB unavailable — running in memory-only mode')
    console.warn('[DB] Error:', err.message)
    // DO NOT call process.exit — let the server keep running without DB
  }
}

function getIsConnected() {
  return isConnected
}

module.exports = connectDB
module.exports.getIsConnected = getIsConnected
