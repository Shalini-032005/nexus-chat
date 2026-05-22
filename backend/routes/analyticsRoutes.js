const express = require('express')
const router = express.Router()
const {
  getSummary,
  getUsers,
  getRooms,
  getDaily,
  getPeakTime,
  getSentiment,
  getTopUsers,
  flushCache,
} = require('../controllers/analyticsController')

router.get('/summary', getSummary)
router.get('/users', getUsers)
router.get('/rooms', getRooms)
router.get('/daily', getDaily)
router.get('/peak-time', getPeakTime)
router.get('/sentiment', getSentiment)
router.get('/top-users', getTopUsers)
router.post('/cache/flush', flushCache)

module.exports = router
