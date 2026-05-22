// Lightweight keyword-based sentiment analysis

const POSITIVE_WORDS = new Set([
  'great', 'awesome', 'good', 'love', 'excellent', 'fantastic', 'amazing',
  'wonderful', 'happy', 'glad', 'nice', 'cool', 'thanks', 'thank', 'yay',
  'yes', 'perfect', 'brilliant', 'helpful', 'fun', 'enjoy', 'enjoyed',
  'beautiful', 'best', 'superb', 'impressive', 'congrats', 'well', 'win',
  'won', 'success', 'successful', 'worked', 'works', 'fixed', 'solved',
  '👍', '😊', '🎉', '❤️', '😄', '🙌', '✅',
])

const NEGATIVE_WORDS = new Set([
  'bad', 'terrible', 'awful', 'hate', 'horrible', 'worst', 'fail', 'failed',
  'error', 'bug', 'broken', 'crash', 'crashed', 'ugly', 'slow', 'stuck',
  'problem', 'issue', 'wrong', 'no', 'not', 'never', 'nothing', 'nobody',
  'useless', 'annoying', 'frustrated', 'frustrating', 'sad', 'unfortunately',
  'disappointed', 'disappointing', 'difficult', 'hard', 'impossible', 'ugh',
  '👎', '😡', '💔', '😞', '❌',
])

/**
 * Analyze sentiment of a message text.
 * Returns 'positive', 'negative', or 'neutral'.
 */
function analyzeSentiment(text) {
  if (!text || typeof text !== 'string') return 'neutral'

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s👍👎😊😡🎉❤️😄🙌✅💔😞❌]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

  let score = 0

  for (const word of words) {
    if (POSITIVE_WORDS.has(word)) score++
    if (NEGATIVE_WORDS.has(word)) score--
  }

  if (score > 0) return 'positive'
  if (score < 0) return 'negative'
  return 'neutral'
}

/**
 * Analyze an array of message documents and return sentiment counts.
 */
function analyzeMessages(messages) {
  const counts = { positive: 0, neutral: 0, negative: 0 }
  for (const msg of messages) {
    const sentiment = analyzeSentiment(msg.text)
    counts[sentiment]++
  }
  return counts
}

module.exports = { analyzeSentiment, analyzeMessages }
