import React, { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function Plan() {
  const [plan, setPlan] = useState<any[]>([])
  const load = async () => {
    const { data } = await api.get('/events')
    setPlan(data)
  }
  useEffect(() => { load() }, [])

  const confirm = async (id: string) => { await api.post(`/events/${id}/confirm`); load() }
  const skip = async (id: string) => { await api.post(`/events/${id}/skip`); load() }

  return (
    <div style={{ maxWidth: 800, margin: '20px auto', padding: 16 }}>
      <h2>Today's Plan</h2>
      <button onClick={async()=>{ await api.post('/plan/generate'); load() }}>Generate/Refresh 2-month plan</button>
      <ul>
        {plan.map(item => (
          <li key={item.id} style={{ padding: 8, margin: '8px 0', border: '1px solid #ddd', borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>{item.title}</strong> <span>({item.type})</span>
                <div>{item.time} — {item.calories} kcal</div>
                <div>Status: {item.status}</div>
              </div>
              <div>
                <button onClick={() => confirm(item.id)} disabled={item.status==='DONE'}>✅ Yes</button>
                <button onClick={() => skip(item.id)} disabled={item.status==='SKIPPED'} style={{ marginLeft: 8 }}>❌ Skip</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
