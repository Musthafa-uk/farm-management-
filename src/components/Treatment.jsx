import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

const config = {
  disease: { table:'disease_treatments', itemTable:'diseases', itemKey:'disease_id', itemLabel:'Disease',
    categories:['Fungal','Bacterial','Viral','Abiotic'], date:'treatment_date', next:'next_treatment_date' },
  pest: { table:'pest_treatments', itemTable:'pests', itemKey:'pest_id', itemLabel:'Pest',
    categories:['Sap-suckers','Chewers & Borers','Soil & Larger Feeders'], date:'treatment_date', next:'next_treatment_date' },
  fertilizer: { table:'fertilizer_records', itemTable:'fertilizers', itemKey:'fertilizer_id', itemLabel:'Fertilizer',
    categories:['Organic','Synthetic'], date:'application_date', next:'next_application_date' },
}

export default function Treatment({ kind }) {
  const c = config[kind]
  const [plants,setPlants]=useState([]), [items,setItems]=useState([]),
        [meds,setMeds]=useState([]), [rows,setRows]=useState([]),
        [cat,setCat]=useState(''), [form,setForm]=useState({}), [msg,setMsg]=useState('')

  const load = async () => {
    const get = async t => (await supabase.from(t).select('*')).data || []
    setPlants(await get('plants')); setItems(await get(c.itemTable))
    if (kind !== 'fertilizer') setMeds(await get('medicines'))
    setRows(await get(c.table))
  }
  useEffect(()=>{ load() },[kind])

  const nameOf = (list,id) => list.find(x=>x.id===id)?.name || '-'
  const due = d => d && new Date(d) <= new Date(Date.now()+7*864e5)

  const save = async e => {
    e.preventDefault(); setMsg('Saving...')
    const { error } = await supabase.from(c.table).insert(form)
    if (error) return setMsg(error.message)
    setMsg('Saved ✓'); setForm({}); setCat(''); load()
  }

  return <div>
    <h3>New {c.itemLabel} Record</h3>
    <form onSubmit={save} className="card">
      <select required value={form.plant_id||''} onChange={e=>setForm({...form,plant_id:e.target.value})}>
        <option value="">Select Plant</option>
        {plants.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <select required value={cat} onChange={e=>{setCat(e.target.value); setForm({...form,[c.itemKey]:''})}}>
        <option value="">Select Category</option>
        {c.categories.map(x=><option key={x}>{x}</option>)}
      </select>
      <select required value={form[c.itemKey]||''} onChange={e=>setForm({...form,[c.itemKey]:e.target.value})}>
        <option value="">Select {c.itemLabel}</option>
        {items.filter(i=>i.category===cat).map(i=><option key={i.id} value={i.id}>{i.name}</option>)}
      </select>
      {kind !== 'fertilizer' && <select required value={form.medicine_id||''}
        onChange={e=>setForm({...form,medicine_id:e.target.value})}>
        <option value="">Select Medicine</option>
        {meds.map(m=><option key={m.id} value={m.id}>{m.name} ({m.type})</option>)}
      </select>}
      {kind === 'fertilizer' && <input placeholder="Quantity Used" value={form.quantity_used||''}
        onChange={e=>setForm({...form,quantity_used:e.target.value})} />}
      <label>Date</label>
      <input type="date" required value={form[c.date]||''} onChange={e=>setForm({...form,[c.date]:e.target.value})} />
      <label>Next Date</label>
      <input type="date" value={form[c.next]||''} onChange={e=>setForm({...form,[c.next]:e.target.value})} />
      <input placeholder="Note" value={form.note||''} onChange={e=>setForm({...form,note:e.target.value})} />
      <button>Save Record</button>{msg && <p>{msg}</p>}
    </form>

    <h3>History {rows.some(r=>due(r[c.next])) && '🔔 Due soon!'}</h3>
    {rows.map(r=><div key={r.id} className="card">
      <p><b>{nameOf(plants,r.plant_id)}</b> - {nameOf(items,r[c.itemKey])}</p>
      {kind!=='fertilizer' && <p>Medicine: {nameOf(meds,r.medicine_id)}</p>}
      <p>Date: {r[c.date]} | Next: {r[c.next]||'-'} {due(r[c.next])?'🔔':''}</p>
      <p>{r.note}</p>
      <button onClick={async()=>{ if(confirm('Delete?')){ await supabase.from(c.table).delete().eq('id',r.id); load() }}}>Delete</button>
    </div>)}
  </div>
}