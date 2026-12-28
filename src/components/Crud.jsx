import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Crud({ title, table, fields, filterField, filterOptions }) {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState({})
  const [editId, setEditId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [msg, setMsg] = useState('')

  const load = async () => {
    const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false })
    if (!error) setRows(data || [])
  }
  useEffect(() => { load() }, [table])

  const handlePhoto = (e, name) => {
    const file = e.target.files[0]
    if (!file) return
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 800 / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      setForm(f => ({ ...f, [name]: canvas.toDataURL('image/jpeg', 0.7) }))
    }
    img.src = URL.createObjectURL(file)
  }

  const save = async (e) => {
    e.preventDefault()
    setMsg('Saving...')
    const payload = {}
    fields.forEach(f => payload[f.name] = form[f.name] || null)
    const q = editId
      ? supabase.from(table).update(payload).eq('id', editId)
      : supabase.from(table).insert(payload)
    const { error } = await q
    if (error) return setMsg(error.message)
    setMsg('Saved ✓'); setForm({}); setEditId(null); load()
  }

  const remove = async (id) => {
    if (!confirm('Delete this record?')) return
    await supabase.from(table).delete().eq('id', id); load()
  }

  const shown = rows.filter(r =>
    (filter === 'All' || r[filterField] === filter) &&
    JSON.stringify({ ...r, photo: '' }).toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <h2>{title}</h2>
      <form onSubmit={save} className="card">
        {fields.map(f => f.type === 'photo' ? (
          <div key={f.name}>
            <label>📸 {f.label}</label>
            <input type="file" accept="image/*" onChange={e => handlePhoto(e, f.name)} />
            {form[f.name] && <img src={form[f.name]} style={{width:'100%',borderRadius:16,marginBottom:14}} />}
          </div>
        ) : f.options ? (
          <select key={f.name} required={f.required} value={form[f.name] || ''}
            onChange={e => setForm({ ...form, [f.name]: e.target.value })}>
            <option value="">{f.label}</option>
            {f.options.map(o => <option key={o}>{o}</option>)}
          </select>
        ) : (
          <input key={f.name} type={f.type || 'text'} placeholder={f.label} required={f.required}
            value={form[f.name] || ''} onChange={e => setForm({ ...form, [f.name]: e.target.value })} />
        ))}
        <button>{editId ? 'Update' : 'Add New'}</button>
        {editId && <button type="button" style={{background:'#777', marginLeft:8}} onClick={() => {setForm({}); setEditId(null)}}>Cancel</button>}
        {msg && <p>{msg}</p>}
      </form>

      <div className="row">
        <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
        {filterOptions && (
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option>All</option>{filterOptions.map(o => <option key={o}>{o}</option>)}
          </select>
        )}
      </div>

      {shown.map(r => (
        <div key={r.id} className="card" style={{marginBottom:14}}>
          {fields.map(f => !r[f.name] ? null : f.type === 'photo' ? (
            <img key={f.name} src={r[f.name]} style={{width:'100%',borderRadius:16}} />
          ) : (
            <p key={f.name}><b>{f.label}:</b> {r[f.name]}</p>
          ))}
          <button style={{marginRight:8}} onClick={() => { setForm(r); setEditId(r.id); window.scrollTo(0,0) }}>Edit</button>
          <button style={{background:'#c62828'}} onClick={() => remove(r.id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}