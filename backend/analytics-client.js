// Quick CLI tool to query analytics endpoints
// Usage: node analytics-client.js [endpoint]
// e.g.:  node analytics-client.js summary

const http = require('http')

const BASE = 'http://localhost:3001/api/analytics'
const endpoint = process.argv[2] || 'summary'

const url = `${BASE}/${endpoint}`
console.log(`Fetching: ${url}\n`)

http.get(url, (res) => {
  let data = ''
  res.on('data', (chunk) => { data += chunk })
  res.on('end', () => {
    try {
      console.log(JSON.stringify(JSON.parse(data), null, 2))
    } catch {
      console.log(data)
    }
  })
}).on('error', (err) => {
  console.error('Error:', err.message)
})
