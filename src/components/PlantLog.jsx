import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function PlantLog() {
  const [plants,setPlants]=useState([]), [ferts,setFerts]=useState([]),
        [meds,setMeds]=useState([]), [diseases,setDiseases]=useState([]),
        [pests,setPests]=useState([]), [plantId,setPlantId]=useState(''),
        [fertRows,setFertRows]=useState([]), [medRows,setMedRows]=useState([]),
        [fForm,setFForm]=useState({}), [mForm,setMForm]=useState({}),
        [forType,setForType]=useState('Disease'), [msg,setMsg]=useState('')

  const load = async () => {
    const get = async t => (await supabase.from(t).select('*')).data || []
    setPlants(await get('plants')); setFerts(await get('fertilizers'))
    setMeds(await get('medicines')); setDiseases(await get('diseases'))
    setPests(await get('pests'))
    if (!plantId) { setFertRows([]); setMedRows([]); return }
    const fr = await supabase.from('fertilizer_records').select('*')
      .eq('plant_id',plantId).order('application_date',{ascending:false})
    setFertRows(fr.data || [])
    const d = await supabase.from('disease_treatments').select('*').eq('plant_id',plantId)
    const p = await supabase.from('pest_treatments').select('*').eq('plant_id',plantId)
    const rows = [
      ...(d.data||[]).map(r=>({...r,_table:'disease_treatments',_for:diseases.find(x=>x.id==r.disease_id)?.name||'Disease'})),
      ...(p.data||[]).map(r=>({...r,_table:'pest_treatments',_for:pests.find(x=>x.id==r.pest_id)?.name||'Pest'}))
    ].sort((a,b)=>(b.treatment_date||'').localeCompare(a.treatment_date||''))
    setMedRows(rows)
  }
  useEffect(()=>{ load() },[plantId])

  const nameOf=(list,id)=>list.find(x=>x.id==id)?.name||'-'
  const due=d=>d && new Date(d)<=new Date(Date.now()+7*864e5)

  const saveFert=async e=>{
    e.preventDefault(); setMsg('Saving...')
    const {error}=await supabase.from('fertilizer_records')
      .insert({...fForm,plant_id:plantId})
    if(error) return setMsg(error.message)
    setMsg('Saved ✓'); setFForm({}); load()
  }

  const saveMed=async e=>{
    e.preventDefault(); setMsg('Saving...')
    const table=forType==='Disease'?'disease_treatments':'pest_treatments'
    const key=forType==='Disease'?'disease_id':'pest_id'
    const {error}=await supabase.from(table)
      .insert({plant_id:plantId,medicine_id:mForm.medicine_id,
        [key]:mForm.for_id,treatment_date:mForm.treatment_date,
        next_treatment_date:mForm.next_treatment_date||null})
    if(error) return setMsg(error.message)
    setMsg('Saved ✓'); setMForm({}); load()
  }

  const del=async(table,id)=>{
    if(confirm('Delete?')){ await supabase.from(table).delete().eq('id',id); load() }
  }

  return <div>
    <h2>Plant Log</h2>
    <select required value={plantId} onChange={e=>setPlantId(e.target.value)}>
      <option value="">Select Plant</option>
      {plants.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
    {msg && <p>{msg}</p>}
    {!plantId && <p>Select a plant to see its log.</p>}

    {plantId && <>
      <h3>1. Fertiliser Schedule</h3>
      <form onSubmit={saveFert} className="card">
        <select required value={fForm.fertilizer_id||''}
          onChange={e=>setFForm({...fForm,fertilizer_id:e.target.value})}>
          <option value="">Type: Select Fertiliser</option>
          {ferts.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <label>Date Given</label>
        <input type="date" required value={fForm.application_date||''}
          onChange={e=>setFForm({...fForm,application_date:e.target.value})} />
        <label>Next Date</label>
        <input type="date" value={fForm.next_application_date||''}
          onChange={e=>setFForm({...fForm,next_application_date:e.target.value})} />
        <button>Add Fertiliser</button>
      </form>
      {fertRows.map(r=><div key={r.id} className="card">
        <p><b>{nameOf(ferts,r.fertilizer_id)}</b></p>
        <p>Date given: {r.application_date} | Next: {r.next_application_date||'-'} {due(r.next_application_date)?'🔔':''}</p>
        <button onClick={()=>del('fertilizer_records',r.id)}>Delete</button>
      </div>)}

      <h3>2. Medicine Schedule</h3>
      <form onSubmit={saveMed} className="card">
        <select required value={mForm.medicine_id||''}
          onChange={e=>setMForm({...mForm,medicine_id:e.target.value})}>
          <option value="">Type: Select Medicine</option>
          {meds.map(m=><option key={m.id} value={m.id}>{m.name} ({m.type})</option>)}
        </select>
        <select value={forType} onChange={e=>{setForType(e.target.value);setMForm({...mForm,for_id:''})}}>
          <option>Disease</option><option>Pest</option>
        </select>
        <select required value={mForm.for_id||''}
          onChange={e=>setMForm({...mForm,for_id:e.target.value})}>
          <option value="">Select {forType}</option>
          {(forType==='Disease'?diseases:pests).map(x=>
            <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <label>Date Given</label>
        <input type="date" required value={mForm.treatment_date||''}
          onChange={e=>setMForm({...mForm,treatment_date:e.target.value})} />
        <label>Next Date</label>
        <input type="date" value={mForm.next_treatment_date||''}
          onChange={e=>setMForm({...mForm,next_treatment_date:e.target.value})} />
        <button>Add Medicine</button>
      </form>
      {medRows.map(r=><div key={r._table+r.id} className="card">
        <p><b>{nameOf(meds,r.medicine_id)}</b> for {r._for}</p>
        <p>Date given: {r.treatment_date} | Next: {r.next_treatment_date||'-'} {due(r.next_treatment_date)?'🔔':''}</p>
        <button onClick={()=>del(r._table,r.id)}>Delete</button>
      </div>)}
    </>}
  </div>
}