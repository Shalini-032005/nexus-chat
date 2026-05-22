import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AnalyticsDashboard from './pages/AnalyticsDashboard.jsx'

function Root() {
  const path = window.location.pathname
  if (path === '/analytics') return <AnalyticsDashboard />
  return <App />
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
)
