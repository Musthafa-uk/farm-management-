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

  const save = async (e) => {
    e.preventDefault()
    setMsg('Saving...')
    const payload = { ...form }
    delete payload.id
    delete payload.created_at
    fields.forEach(f => { if (payload[f.name] === '') payload[f.name] = null })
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
    JSON.stringify(r).toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <h2>{title}</h2>
      <form onSubmit={save} className="card">
        {fields.map(f => f.options ? (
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
        <div key={r.id} className="card">
          {fields.map(f => r[f.name] && <p key={f.name}><b>{f.label}:</b> {r[f.name]}</p>)}
          <button style={{marginRight:8}} onClick={() => { setForm(r); setEditId(r.id); window.scrollTo(0,0) }}>Edit</button>
          <button style={{background:'#c62828'}} onClick={() => remove(r.id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}