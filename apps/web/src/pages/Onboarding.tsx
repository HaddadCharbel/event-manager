import React, { useState } from 'react'
import { api } from '../lib/api'

const initial = {
  email: '',
  password: '',
  fullName: '',
  age: 30,
  gender: 'MALE',
  heightCm: 175,
  weightKg: 70,
  goal: 'LOSE_WEIGHT',
  activityLevel: 'LIGHT',
  wakeTime: '07:00',
  sleepTime: '23:00',
  drinksCoffee: true,
  drinksAlcohol: false,
  alcoholGlassesPerDay: 0,
  exercises: true,
  exercisePerWeek: 3,
  dietaryPreferences: ''
}

export default function Onboarding() {
  const [form, setForm] = useState(initial)
  const [mode, setMode] = useState<'register'|'login'>('register')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'register') {
      const { data } = await api.post('/auth/register', form)
      localStorage.setItem('token', data.token)
      window.location.href = '/dashboard'
    } else {
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password })
      localStorage.setItem('token', data.token)
      window.location.href = '/dashboard'
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: '40px auto', padding: 16 }}>
      <h1>AI Dietitian</h1>
      <div>
        <button onClick={() => setMode('register')} disabled={mode==='register'}>Register</button>
        <button onClick={() => setMode('login')} disabled={mode==='login'} style={{ marginLeft: 8 }}>Login</button>
      </div>
      <form onSubmit={submit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
          <input placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
          <input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} />
          {mode==='register' && <>
            <input placeholder="Full Name" value={form.fullName} onChange={e=>setForm({...form, fullName:e.target.value})} />
            <input placeholder="Age" type="number" value={form.age} onChange={e=>setForm({...form, age:Number(e.target.value)})} />
            <select value={form.gender} onChange={e=>setForm({...form, gender:e.target.value})}>
              <option>MALE</option>
              <option>FEMALE</option>
              <option>OTHER</option>
            </select>
            <input placeholder="Height (cm)" type="number" value={form.heightCm} onChange={e=>setForm({...form, heightCm:Number(e.target.value)})} />
            <input placeholder="Weight (kg)" type="number" value={form.weightKg} onChange={e=>setForm({...form, weightKg:Number(e.target.value)})} />
            <select value={form.goal} onChange={e=>setForm({...form, goal:e.target.value})}>
              <option>LOSE_WEIGHT</option>
              <option>GAIN_WEIGHT</option>
              <option>GAIN_MUSCLE</option>
              <option>MAINTAIN</option>
            </select>
            <select value={form.activityLevel} onChange={e=>setForm({...form, activityLevel:e.target.value})}>
              <option>SEDENTARY</option>
              <option>LIGHT</option>
              <option>MODERATE</option>
              <option>ACTIVE</option>
            </select>
            <input placeholder="Wake time (HH:mm)" value={form.wakeTime} onChange={e=>setForm({...form, wakeTime:e.target.value})} />
            <input placeholder="Sleep time (HH:mm)" value={form.sleepTime} onChange={e=>setForm({...form, sleepTime:e.target.value})} />
            <label>
              <input type="checkbox" checked={form.drinksCoffee} onChange={e=>setForm({...form, drinksCoffee:e.target.checked})} /> Drink coffee
            </label>
            <label>
              <input type="checkbox" checked={form.drinksAlcohol} onChange={e=>setForm({...form, drinksAlcohol:e.target.checked})} /> Drink alcohol
            </label>
            {form.drinksAlcohol && <input placeholder="Alcohol glasses per day" type="number" value={form.alcoholGlassesPerDay} onChange={e=>setForm({...form, alcoholGlassesPerDay:Number(e.target.value)})} />}
            <label>
              <input type="checkbox" checked={form.exercises} onChange={e=>setForm({...form, exercises:e.target.checked})} /> Exercise
            </label>
            {form.exercises && <input placeholder="Exercises per week" type="number" value={form.exercisePerWeek} onChange={e=>setForm({...form, exercisePerWeek:Number(e.target.value)})} />}
            <input placeholder="Dietary preferences" value={form.dietaryPreferences} onChange={e=>setForm({...form, dietaryPreferences:e.target.value})} />
          </>}
        </div>
        <button type="submit" style={{ marginTop: 16 }}>{mode==='register' ? 'Create account' : 'Login'}</button>
      </form>
    </div>
  )
}
