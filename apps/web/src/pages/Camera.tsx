import React, { useState } from 'react'
import { api } from '../lib/api'

export default function Camera() {
  const [file, setFile] = useState<File | null>(null)
  const [results, setResults] = useState<any[]>([])
  const [scanId, setScanId] = useState<string | null>(null)

  const upload = async () => {
    const imageUrl = file ? URL.createObjectURL(file) : undefined
    const { data } = await api.post('/scan', { imageUrl })
    setScanId(data.scanId)
    setResults(data.items)
  }

  const confirm = async () => {
    if (!scanId) return
    const { data } = await api.post(`/scan/${scanId}/confirm`, { accept: true })
    alert(`Logged ${data.totalCalories} kcal from scanned meal`)
  }

  return (
    <div style={{ maxWidth: 720, margin: '20px auto', padding: 16 }}>
      <h2>Scan Meal (Stub)</h2>
      <input type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0] ?? null)} />
      <button onClick={upload} disabled={!file} style={{ marginLeft: 8 }}>Upload & Detect</button>
      <ul>
        {results.map((r,i) => (
          <li key={i}>{r.label} — {r.calories} kcal (conf {Math.round(r.confidence*100)}%)</li>
        ))}
      </ul>
      {scanId && <button onClick={confirm}>Yes, I will eat this</button>}
    </div>
  )
}
