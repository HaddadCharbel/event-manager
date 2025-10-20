import React, { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const [summary, setSummary] = useState<any>(null)

  useEffect(() => {
    api.get('/summary/daily').then(r => setSummary(r.data))
  }, [])

  return (
    <div style={{ maxWidth: 960, margin: '20px auto', padding: 16 }}>
      <h2>Dashboard</h2>
      <div style={{ display: 'flex', gap: 16 }}>
        <div style={{ flex: 1, padding: 12, border: '1px solid #ddd', borderRadius: 8 }}>
          <h3>Calories</h3>
          <p>Target: {summary?.calorieTarget ?? 0}</p>
          <p>Consumed: {summary?.consumed ?? 0}</p>
          <p>Remaining: {summary?.remaining ?? 0}</p>
          <div style={{ background: '#eee', borderRadius: 6, height: 12 }}>
            <div style={{ width: `${summary ? (100 * summary.consumed / Math.max(1, summary.calorieTarget)) : 0}%`, background: '#4caf50', height: '100%', borderRadius: 6 }} />
          </div>
        </div>
        <div style={{ flex: 1, padding: 12, border: '1px solid #ddd', borderRadius: 8 }}>
          <h3>Water</h3>
          <p>{summary?.water?.done ?? 0} / {summary?.water?.total ?? 8} cups</p>
          <div style={{ background: '#eee', borderRadius: 6, height: 12 }}>
            <div style={{ width: `${summary ? (100 * (summary.water?.done ?? 0) / (summary.water?.total ?? 8)) : 0}%`, background: '#2196f3', height: '100%', borderRadius: 6 }} />
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
        <Link to="/plan">Today's Plan</Link>
        <Link to="/camera">Scan Meal</Link>
      </div>
    </div>
  )
}
