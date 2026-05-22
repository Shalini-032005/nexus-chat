const Message = require('../models/Message')
const cache = require('../utils/cache')
const { analyzeMessages } = require('../utils/sentiment')

const VALID_ROOMS = ['general', 'tech', 'random', 'gaming']

function withCache(key, fn) {
  return async (req, res, next) => {
    try {
      const cached = cache.get(key)
      if (cached !== null) {
        return res.json({ ...cached, _cached: true })
      }
      const result = await fn(req, res, next)
      if (result !== undefined) {
        cache.set(key, result)
        res.json(result)
      }
    } catch (err) {
      next(err)
    }
  }
}

// GET /api/analytics/summary
async function getSummary(req, res, next) {
  try {
    const cacheKey = 'summary'
    const cached = cache.get(cacheKey)
    if (cached) return res.json({ ...cached, _cached: true })

    const totalMessages = await Message.countDocuments()

    // Peak hour
    const hourAgg = await Message.aggregate([
      { $group: { _id: { $hour: '$timestamp' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ])
    const peakHour = hourAgg.length > 0 ? hourAgg[0]._id : null

    // Top room
    const roomAgg = await Message.aggregate([
      { $group: { _id: '$room', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ])
    const topRoom = roomAgg.length > 0 ? roomAgg[0]._id : null

    // Top user
    const userAgg = await Message.aggregate([
      { $group: { _id: '$username', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ])
    const topUser = userAgg.length > 0 ? userAgg[0]._id : null

    const result = { totalMessages, peakHour, topRoom, topUser }
    cache.set(cacheKey, result)
    res.json(result)
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/users
async function getUsers(req, res, next) {
  try {
    const cacheKey = 'users'
    const cached = cache.get(cacheKey)
    if (cached) return res.json({ data: cached, _cached: true })

    const agg = await Message.aggregate([
      {
        $group: {
          _id: '$username',
          messageCount: { $sum: 1 },
          rooms: { $addToSet: '$room' },
          lastActive: { $max: '$timestamp' },
        },
      },
      { $sort: { messageCount: -1 } },
    ])

    const users = agg.map((u) => ({
      username: u._id,
      messageCount: u.messageCount,
      roomCount: u.rooms.length,
      rooms: u.rooms,
      lastActive: u.lastActive,
    }))

    cache.set(cacheKey, users)
    res.json({ data: users })
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/rooms
async function getRooms(req, res, next) {
  try {
    const cacheKey = 'rooms'
    const cached = cache.get(cacheKey)
    if (cached) return res.json({ data: cached, _cached: true })

    const agg = await Message.aggregate([
      {
        $group: {
          _id: '$room',
          messageCount: { $sum: 1 },
          uniqueUsers: { $addToSet: '$username' },
          lastActive: { $max: '$timestamp' },
        },
      },
      { $sort: { messageCount: -1 } },
    ])

    const rooms = agg.map((r) => ({
      room: r._id,
      messageCount: r.messageCount,
      uniqueUsers: r.uniqueUsers.length,
      lastActive: r.lastActive,
    }))

    cache.set(cacheKey, rooms)
    res.json({ data: rooms })
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/daily
async function getDaily(req, res, next) {
  try {
    const cacheKey = 'daily'
    const cached = cache.get(cacheKey)
    if (cached) return res.json({ data: cached, _cached: true })

    const since = new Date()
    since.setDate(since.getDate() - 14)

    const agg = await Message.aggregate([
      { $match: { timestamp: { $gte: since } } },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' },
            day: { $dayOfMonth: '$timestamp' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ])

    // Fill in all 14 days, including zeros
    const result = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const year = d.getFullYear()
      const month = d.getMonth() + 1
      const day = d.getDate()

      const found = agg.find(
        (a) => a._id.year === year && a._id.month === month && a._id.day === day
      )

      result.push({
        date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        count: found ? found.count : 0,
      })
    }

    cache.set(cacheKey, result)
    res.json({ data: result })
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/peak-time
async function getPeakTime(req, res, next) {
  try {
    const cacheKey = 'peak-time'
    const cached = cache.get(cacheKey)
    if (cached) return res.json({ data: cached, _cached: true })

    const byHour = await Message.aggregate([
      { $group: { _id: { $hour: '$timestamp' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])

    const byDow = await Message.aggregate([
      { $group: { _id: { $dayOfWeek: '$timestamp' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])

    // Fill 0-23 hours
    const hours = Array.from({ length: 24 }, (_, h) => {
      const found = byHour.find((x) => x._id === h)
      return { hour: h, count: found ? found.count : 0 }
    })

    // Fill days 1-7 (1=Sunday in MongoDB)
    const DOW_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const days = Array.from({ length: 7 }, (_, i) => {
      const found = byDow.find((x) => x._id === i + 1)
      return { day: DOW_LABELS[i], count: found ? found.count : 0 }
    })

    const result = { hours, days }
    cache.set(cacheKey, result)
    res.json({ data: result })
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/sentiment
async function getSentiment(req, res, next) {
  try {
    const cacheKey = 'sentiment'
    const cached = cache.get(cacheKey)
    if (cached) return res.json({ data: cached, _cached: true })

    const result = {}

    for (const room of VALID_ROOMS) {
      const messages = await Message.find({ room }).lean()
      const counts = analyzeMessages(messages)
      const total = messages.length

      result[room] = {
        total,
        positive: counts.positive,
        neutral: counts.neutral,
        negative: counts.negative,
        positivePercent: total ? Math.round((counts.positive / total) * 100) : 0,
        neutralPercent: total ? Math.round((counts.neutral / total) * 100) : 0,
        negativePercent: total ? Math.round((counts.negative / total) * 100) : 0,
      }
    }

    cache.set(cacheKey, result)
    res.json({ data: result })
  } catch (err) {
    next(err)
  }
}

// GET /api/analytics/top-users
async function getTopUsers(req, res, next) {
  try {
    const cacheKey = 'top-users'
    const cached = cache.get(cacheKey)
    if (cached) return res.json({ data: cached, _cached: true })

    const agg = await Message.aggregate([
      { $group: { _id: '$username', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ])

    const data = agg.map((u) => ({ username: u._id, messageCount: u.count }))
    cache.set(cacheKey, data)
    res.json({ data })
  } catch (err) {
    next(err)
  }
}

// POST /api/analytics/cache/flush
async function flushCache(req, res, next) {
  try {
    const count = cache.flush()
    res.json({ success: true, flushed: count })
  } catch (err) {
    next(err)
  }
}

module.exports = {
  getSummary,
  getUsers,
  getRooms,
  getDaily,
  getPeakTime,
  getSentiment,
  getTopUsers,
  flushCache,
}
