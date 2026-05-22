const express = require('express')
const router = express.Router()
const { getMessages, createMessage, deleteMessage } = require('../controllers/messageController')
const { messageLimiter } = require('../middleware/rateLimiter')

router.get('/:room', getMessages)
router.post('/', messageLimiter, createMessage)
router.delete('/:id', deleteMessage)

module.exports = router
