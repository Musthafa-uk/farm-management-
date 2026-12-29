import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Crud from './components/Crud'
import Treatment from './components/Treatment'
import PlantLog from './components/PlantLog'
import { defaultDiseases, defaultPests } from './defaultData'

export default function App() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tab, setTab] = useState('Dashboard')
  const [counts, setCounts] = useState({})

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null))
    const { data } = supabase.auth.onAuthStateChange((_, s) => setUser(s?.user || null))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) return
    ;['plants','medicines','fertilizers','disease_treatments','pest_treatments','fertilizer_records']
      .forEach(async t => {
        const { count } = await supabase.from(t).select('*', { count: 'exact', head: true })
        setCounts(c => ({ ...c, [t]: count || 0 }))
      })
    ;[['diseases', defaultDiseases], ['pests', defaultPests]].forEach(async ([t, rows]) => {
      const { count } = await supabase.from(t).select('*', { count: 'exact', head: true })
      if (!count) await supabase.from(t).insert(rows)
    })
  }, [user, tab])

  if (!user) return (
    <div className="login">
      <h1>🌱 Farm Management</h1>
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={async () => {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) alert(error.message)
      }}>Login</button>
      <button onClick={async () => {
        const { error } = await supabase.auth.signUp({ email, password })
        alert(error ? error.message : 'Account created. Now login.')
      }}>Sign Up</button>
    </div>
  )

  const tabs = ['Dashboard','Plants','Plant Log','Medicines','Fertilizers','Diseases','Pests','Fertilizer Use']

  return (
    <div className="app">
      <header>
        <h1>🌱 Farm Management</h1>
        <button onClick={() => supabase.auth.signOut()}>Logout</button>
      </header>
      <nav>
        {tabs.map(t => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>

      {tab === 'Dashboard' && (
        <div className="grid">
          <div className="card">Plants<h2>{counts.plants || 0}</h2></div>
          <div className="card">Medicines<h2>{counts.medicines || 0}</h2></div>
          <div className="card">Fertilizers<h2>{counts.fertilizers || 0}</h2></div>
          <div className="card">Disease Treatments<h2>{counts.disease_treatments || 0}</h2></div>
          <div className="card">Pest Treatments<h2>{counts.pest_treatments || 0}</h2></div>
          <div className="card">Fertilizer Records<h2>{counts.fertilizer_records || 0}</h2></div>
        </div>
      )}

      {tab === 'Plants' && <Crud title="Plant Inventory" table="plants" filterField="category"
        filterOptions={['Fruit','Vegetable','Other']} fields={[
          { name:'name', label:'Plant Name', required:true },
          { name:'category', label:'Category', options:['Fruit','Vegetable','Other'], required:true },
          { name:'planting_date', label:'Planting Date', type:'date' },
          { name:'quantity', label:'Quantity', type:'number' },
          { name:'location', label:'Location' },
          { name:'note', label:'Note' },
          { name:'photo', label:'Photo', type:'photo' }]} />}

      {tab === 'Plant Log' && <PlantLog />}

      {tab === 'Medicines' && <Crud title="Plant Medicine Inventory" table="medicines" filterField="type"
        filterOptions={['Fungicide','Pesticide','Nematicide','Other']} fields={[
          { name:'name', label:'Medicine Name', required:true },
          { name:'type', label:'Type', options:['Fungicide','Pesticide','Nematicide','Other'], required:true },
          { name:'brand', label:'Brand' },
          { name:'quantity', label:'Quantity' },
          { name:'expiry_date', label:'Expiry Date', type:'date' },
          { name:'note', label:'Note' }]} />}

      {tab === 'Fertilizers' && <Crud title="Fertilizer Inventory" table="fertilizers" filterField="category"
        filterOptions={['Organic','Synthetic']} fields={[
          { name:'name', label:'Fertilizer Name', required:true },
          { name:'category', label:'Category', options:['Organic','Synthetic'], required:true },
          { name:'quantity', label:'Quantity' },
          { name:'note', label:'Note' }]} />}

      {tab === 'Diseases' && <>
        <Crud title="Disease Inventory" table="diseases" filterField="category"
          filterOptions={['Fungal','Bacterial','Viral','Abiotic']} fields={[
            { name:'name', label:'Disease Name', required:true },
            { name:'category', label:'Category', options:['Fungal','Bacterial','Viral','Abiotic'], required:true },
            { name:'symptoms', label:'Symptoms' },
            { name:'note', label:'Note' }]} />
        <Treatment kind="disease" />
      </>}

      {tab === 'Pests' && <>
        <Crud title="Pest Inventory" table="pests" filterField="category"
          filterOptions={['Sap-suckers','Chewers & Borers','Soil & Larger Feeders']} fields={[
            { name:'name', label:'Pest Name', required:true },
            { name:'category', label:'Category', options:['Sap-suckers','Chewers & Borers','Soil & Larger Feeders'], required:true },
            { name:'symptoms', label:'Symptoms/Damage' },
            { name:'note', label:'Note' }]} />
        <Treatment kind="pest" />
      </>}

      {tab === 'Fertilizer Use' && <Treatment kind="fertilizer" />}
    </div>
  )
}