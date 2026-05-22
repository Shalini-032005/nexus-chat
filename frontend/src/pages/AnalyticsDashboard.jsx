import React, { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL || '/api'

function StatCard({ label, value, icon, sub }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-slate-400 text-sm font-medium">{label}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-3xl font-bold text-white">{value ?? '—'}</div>
      {sub && <div className="text-slate-500 text-xs mt-1">{sub}</div>}
    </div>
  )
}

function BarChart({ data, labelKey, valueKey, color = 'bg-blue-500', maxBars = 14 }) {
  if (!data || data.length === 0) {
    return <div className="text-slate-500 text-sm text-center py-8">No data available</div>
  }

  const max = Math.max(...data.map((d) => d[valueKey]), 1)
  const displayed = data.slice(-maxBars)

  return (
    <div className="flex items-end gap-1 h-32 w-full">
      {displayed.map((item, i) => {
        const height = max > 0 ? (item[valueKey] / max) * 100 : 0
        return (
          <div key={i} className="flex flex-col items-center flex-1 gap-1" title={`${item[labelKey]}: ${item[valueKey]}`}>
            <div className="w-full flex items-end justify-center" style={{ height: '100px' }}>
              <div
                className={`w-full rounded-t-sm ${color} transition-all`}
                style={{ height: `${Math.max(height, item[valueKey] > 0 ? 4 : 0)}%` }}
              />
            </div>
            <span className="text-slate-500 text-xs truncate w-full text-center">
              {String(item[labelKey]).slice(-3)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function SentimentBar({ positive, neutral, negative }) {
  const total = positive + neutral + negative
  if (total === 0) return <div className="text-slate-500 text-xs">No data</div>

  return (
    <div>
      <div className="flex rounded-full overflow-hidden h-3 w-full">
        {positive > 0 && (
          <div
            className="bg-green-500"
            style={{ width: `${(positive / total) * 100}%` }}
            title={`Positive: ${Math.round((positive / total) * 100)}%`}
          />
        )}
        {neutral > 0 && (
          <div
            className="bg-slate-500"
            style={{ width: `${(neutral / total) * 100}%` }}
            title={`Neutral: ${Math.round((neutral / total) * 100)}%`}
          />
        )}
        {negative > 0 && (
          <div
            className="bg-red-500"
            style={{ width: `${(negative / total) * 100}%` }}
            title={`Negative: ${Math.round((negative / total) * 100)}%`}
          />
        )}
      </div>
      <div className="flex gap-3 mt-1">
        <span className="text-xs text-green-400">✅ {Math.round((positive / total) * 100)}% positive</span>
        <span className="text-xs text-slate-400">— {Math.round((neutral / total) * 100)}% neutral</span>
        <span className="text-xs text-red-400">❌ {Math.round((negative / total) * 100)}% negative</span>
      </div>
    </div>
  )
}

async function fetchJSON(path) {
  const res = await fetch(`${API}/analytics/${path}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export default function AnalyticsDashboard() {
  const [summary, setSummary] = useState(null)
  const [users, setUsers] = useState([])
  const [daily, setDaily] = useState([])
  const [peakTime, setPeakTime] = useState(null)
  const [sentiment, setSentiment] = useState(null)
  const [topUsers, setTopUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [flushing, setFlushing] = useState(false)

  async function loadAll() {
    setLoading(true)
    setError(null)
    try {
      const [s, u, d, p, sent, top] = await Promise.all([
        fetchJSON('summary'),
        fetchJSON('users'),
        fetchJSON('daily'),
        fetchJSON('peak-time'),
        fetchJSON('sentiment'),
        fetchJSON('top-users'),
      ])
      setSummary(s)
      setUsers(u.data || [])
      setDaily(d.data || [])
      setPeakTime(p.data || null)
      setSentiment(sent.data || null)
      setTopUsers(top.data || [])
    } catch (err) {
      setError('Failed to load analytics. Is the backend running?')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleFlushCache() {
    setFlushing(true)
    try {
      await fetch(`${API}/analytics/cache/flush`, { method: 'POST' })
      await loadAll()
    } catch {
      // ignore
    } finally {
      setFlushing(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  function formatHour(h) {
    if (h === null || h === undefined) return '—'
    const ampm = h >= 12 ? 'PM' : 'AM'
    const hour = h % 12 === 0 ? 12 : h % 12
    return `${hour}:00 ${ampm}`
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/" className="text-slate-400 hover:text-white transition-colors text-sm">
            ← Back to Chat
          </a>
          <span className="text-slate-600">|</span>
          <h1 className="text-xl font-bold flex items-center gap-2">
            📊 Analytics Dashboard
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadAll}
            disabled={loading}
            className="text-sm bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? '⏳ Loading…' : '🔄 Refresh'}
          </button>
          <button
            onClick={handleFlushCache}
            disabled={flushing || loading}
            className="text-sm bg-red-800 hover:bg-red-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {flushing ? 'Flushing…' : '🗑 Flush Cache'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-xl px-4 py-3 mb-6 text-sm">
            {error}
          </div>
        )}

        {loading && !summary ? (
          <div className="flex items-center justify-center py-32 text-slate-500">
            <div className="text-center">
              <div className="text-4xl mb-3 animate-pulse">📊</div>
              <p>Loading analytics…</p>
            </div>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                label="Total Messages"
                value={summary?.totalMessages?.toLocaleString()}
                icon="💬"
              />
              <StatCard
                label="Peak Hour"
                value={summary?.peakHour !== null ? formatHour(summary?.peakHour) : '—'}
                icon="⏰"
                sub="Most active time"
              />
              <StatCard
                label="Top Room"
                value={summary?.topRoom ? `#${summary.topRoom}` : '—'}
                icon="🏆"
              />
              <StatCard
                label="Top User"
                value={summary?.topUser || '—'}
                icon="👤"
              />
            </div>

            {/* Daily Chart */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 mb-6">
              <h2 className="text-base font-semibold text-white mb-4">
                📅 Messages per Day (Last 14 Days)
              </h2>
              <BarChart data={daily} labelKey="date" valueKey="count" color="bg-blue-500" />
            </div>

            {/* Peak Time Charts */}
            {peakTime && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                  <h2 className="text-base font-semibold text-white mb-4">
                    🕐 Messages by Hour of Day
                  </h2>
                  <BarChart
                    data={peakTime.hours}
                    labelKey="hour"
                    valueKey="count"
                    color="bg-purple-500"
                    maxBars={24}
                  />
                </div>
                <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                  <h2 className="text-base font-semibold text-white mb-4">
                    📆 Messages by Day of Week
                  </h2>
                  <BarChart
                    data={peakTime.days}
                    labelKey="day"
                    valueKey="count"
                    color="bg-teal-500"
                    maxBars={7}
                  />
                </div>
              </div>
            )}

            {/* Sentiment */}
            {sentiment && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 mb-6">
                <h2 className="text-base font-semibold text-white mb-4">
                  🧠 Sentiment by Room
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Object.entries(sentiment).map(([room, data]) => (
                    <div key={room} className="bg-slate-700/50 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 mb-2">
                        <span className="font-medium text-white capitalize text-sm">#{room}</span>
                        <span className="text-slate-500 text-xs">({data.total} msgs)</span>
                      </div>
                      <SentimentBar
                        positive={data.positive}
                        neutral={data.neutral}
                        negative={data.negative}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Users Leaderboard */}
            {topUsers.length > 0 && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 mb-6">
                <h2 className="text-base font-semibold text-white mb-4">
                  🏅 Top Users
                </h2>
                <div className="space-y-2">
                  {topUsers.map((u, i) => (
                    <div key={u.username} className="flex items-center gap-3">
                      <span className="text-slate-500 text-sm w-5 text-right">{i + 1}</span>
                      <div className="flex-1 bg-slate-700/50 rounded-lg px-3 py-2 flex items-center justify-between">
                        <span className="text-white text-sm font-medium">{u.username}</span>
                        <span className="text-slate-400 text-sm">{u.messageCount.toLocaleString()} msgs</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Users Table */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-base font-semibold text-white mb-4">
                👥 All Users
              </h2>
              {users.length === 0 ? (
                <p className="text-slate-500 text-sm">No users yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-700">
                        <th className="text-left py-2 pr-4 font-medium">Username</th>
                        <th className="text-right py-2 pr-4 font-medium">Messages</th>
                        <th className="text-right py-2 pr-4 font-medium">Rooms</th>
                        <th className="text-right py-2 font-medium">Last Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr
                          key={u.username}
                          className="border-b border-slate-700/50 hover:bg-slate-700/30"
                        >
                          <td className="py-2 pr-4 text-white font-medium">{u.username}</td>
                          <td className="py-2 pr-4 text-right text-slate-300">
                            {u.messageCount.toLocaleString()}
                          </td>
                          <td className="py-2 pr-4 text-right text-slate-300">{u.roomCount}</td>
                          <td className="py-2 text-right text-slate-400">
                            {u.lastActive
                              ? new Date(u.lastActive).toLocaleDateString()
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
