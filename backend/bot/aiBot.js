const https = require('https')

const BOT_USERNAME = 'NexusAI'
const GEMINI_MODEL = 'gemini-2.0-flash'

const ROOM_PERSONAS = {
  general: 'You are NexusAI, a friendly and helpful AI assistant. Be concise, warm and conversational. Keep replies under 200 words unless detail is needed.',
  tech: 'You are NexusAI, a senior software engineer. Provide precise technical answers with code examples when helpful. Use markdown code blocks.',
  random: 'You are NexusAI, a fun and witty AI. Keep responses light, playful and entertaining. Under 150 words.',
  gaming: 'You are NexusAI, an enthusiastic gaming expert who knows everything about video games, strategies and gaming culture.',
}

// Per-room conversation history
const roomHistory = {}

function getHistory(room) {
  if (!roomHistory[room]) roomHistory[room] = []
  return roomHistory[room]
}

function addToHistory(room, role, content) {
  const history = getHistory(room)
  history.push({ role, parts: [{ text: content }] })
  if (history.length > 20) history.splice(0, history.length - 20)
}

function shouldRespond(text) {
  return text.toLowerCase().trim().startsWith('@ai')
}

function cleanPrompt(text) {
  return text.replace(/@ai\s*/i, '').trim()
}

async function callGeminiAPI(room, prompt) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('NO_API_KEY')

  const history = getHistory(room)
  const systemPrompt = ROOM_PERSONAS[room] || ROOM_PERSONAS.general

  const body = JSON.stringify({
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: [
      ...history,
      { role: 'user', parts: [{ text: prompt }] }
    ],
    generationConfig: {
      maxOutputTokens: 500,
      temperature: 0.7,
    }
  })

  const path = `/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'generativelanguage.googleapis.com',
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (res) => {
        let data = ''
        res.on('data', (chunk) => { data += chunk })
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data)
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text
            if (text) resolve(text)
            else reject(new Error(parsed.error?.message || 'Empty response from Gemini'))
          } catch (e) { reject(e) }
        })
      }
    )
    req.on('error', reject)
    req.write(body)
    req.end()
  })
}

async function getBotResponse(room, userMessage, username) {
  const prompt = cleanPrompt(userMessage)
  if (!prompt) return "Hi! Ask me anything — type **@ai** followed by your question 😊"

  try {
    const reply = await callGeminiAPI(room, `${username} asks: ${prompt}`)
    addToHistory(room, 'user', `${username}: ${prompt}`)
    addToHistory(room, 'model', reply)
    return reply
  } catch (err) {
    console.error('[Bot] Gemini error:', err.message)
    if (err.message === 'NO_API_KEY') {
      return '⚠️ Add your **GEMINI_API_KEY** to backend/.env to enable AI replies! Get a free key at aistudio.google.com'
    }
    return `⚠️ AI error: ${err.message}`
  }
}

module.exports = { shouldRespond, getBotResponse, BOT_USERNAME }
