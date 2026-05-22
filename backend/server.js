require('dotenv').config()

const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
const connectDB = require('./config/db')
const messageRoutes = require('./routes/messageRoutes')
const analyticsRoutes = require('./routes/analyticsRoutes')
const setupSocket = require('./sockets/socketHandler')
const errorHandler = require('./middleware/errorHandler')
const { apiLimiter } = require('./middleware/rateLimiter')

const PORT = process.env.PORT || 3001
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173').split(',')

// Connect to MongoDB
connectDB()

const app = express()
const server = http.createServer(app)

// Socket.IO with permissive CORS for dev
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: false,
  },
  allowEIO3: true,
  transports: ['websocket', 'polling'],
})

// Middleware
app.use(cors({
  origin: '*',
  credentials: false,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/api', apiLimiter)

// Routes
app.get('/', (req, res) => {
  res.json({
    name: 'NexusChat API',
    status: 'running',
    endpoints: ['/health', '/api/messages', '/api/analytics'],
  })
})

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
  })
})

app.use('/api/messages', messageRoutes)
app.use('/api/analytics', analyticsRoutes)

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error handler
app.use(errorHandler)

// Setup Socket.IO handlers
setupSocket(io)

server.listen(PORT, () => {
  console.log(`[Server] NexusChat backend running on http://localhost:${PORT}`)
  console.log(`[Server] Allowed origins: ${ALLOWED_ORIGINS.join(', ')}`)
})
