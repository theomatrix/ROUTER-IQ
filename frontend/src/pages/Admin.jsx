import { useEffect, useState } from 'react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'

const inp = {
  background: '#080c14', border: '1px solid #1e2d45', borderRadius: 6,
  padding: '7px 10px', color: '#e2e8f0', fontSize: 12, width: '100%', outline: 'none'
}
const label = { fontSize: 11, color: '#475569', marginBottom: 4, display: 'block' }

function Field({ label: lbl, name, value, onChange, type = 'text', options }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <label style={label}>{lbl}</label>
      {options ? (
        <select style={inp} name={name} value={value} onChange={onChange}>
          {options.map(o => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input style={inp} type={type} name={name} value={value} onChange={onChange} />
      )}
    </div>
  )
}

function Section({ title, color, icon, children }) {
  return (
    <div style={{ background: '#0a1020', border: `1px solid ${color}25`, borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ padding: '14px 18px', borderBottom: `1px solid ${color}20`, background: `${color}08`, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color }}>{title}</span>
      </div>
      <div style={{ padding: 18 }}>{children}</div>
    </div>
  )
}

// ── Package Form ───────────────────────────────────────────────────────────────
function PackageForm({ cities, onAdded }) {
  const [form, setForm] = useState({
    weight: '', value: '', priority: '3', deadline: '5',
    destination: cities[0] || '', status: 'pending',
    description: '', sender: '', receiver: ''
  })
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    if (cities.length && !form.destination) setForm(f => ({ ...f, destination: cities[0] }))
  }, [cities])

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async () => {
    if (!form.weight || !form.value) return setMsg({ type: 'error', text: 'Weight and Value are required' })
    try {
      const r = await axios.post('/api/admin/package', form)
      setMsg({ type: 'ok', text: `Added ${r.data.package.id}` })
      onAdded()
      setForm(f => ({ ...f, weight: '', value: '', description: '', sender: '', receiver: '' }))
    } catch (e) {
      setMsg({ type: 'error', text: e.response?.data?.error || 'Error' })
    }
    setTimeout(() => setMsg(null), 3000)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        <Field label="Weight (kg) *" name="weight" value={form.weight} onChange={set} type="number" />
        <Field label="Value (₹) *"   name="value"  value={form.value}  onChange={set} type="number" />
        <Field label="Priority (1-5)" name="priority" value={form.priority} onChange={set} type="number" />
        <Field label="Deadline (days)" name="deadline" value={form.deadline} onChange={set} type="number" />
        <Field label="Destination" name="destination" value={form.destination} onChange={set} options={cities} />
        <Field label="Status" name="status" value={form.status} onChange={set} options={['pending','in-transit','delivered']} />
        <Field label="Sender Name"   name="sender"      value={form.sender}      onChange={set} />
        <Field label="Receiver Name" name="receiver"    value={form.receiver}    onChange={set} />
        <Field label="Description"   name="description" value={form.description} onChange={set} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className="btn btn-primary" onClick={submit}>+ Add Package</button>
        {msg && <span style={{ fontSize: 12, color: msg.type === 'ok' ? '#34d399' : '#ef4444' }}>{msg.text}</span>}
      </div>
    </div>
  )
}

// ── Vehicle Form ───────────────────────────────────────────────────────────────
function VehicleForm({ cities, onAdded }) {
  const [form, setForm] = useState({
    capacity: '50', fuel: '100', location: cities[0] || '',
    status: 'available', driver: '', plate: '', type: 'truck'
  })
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    if (cities.length && !form.location) setForm(f => ({ ...f, location: cities[0] }))
  }, [cities])

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async () => {
    try {
      const r = await axios.post('/api/admin/vehicle', form)
      setMsg({ type: 'ok', text: `Added ${r.data.vehicle.id}` })
      onAdded()
      setForm(f => ({ ...f, driver: '', plate: '' }))
    } catch (e) {
      setMsg({ type: 'error', text: e.response?.data?.error || 'Error' })
    }
    setTimeout(() => setMsg(null), 3000)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        <Field label="Type" name="type" value={form.type} onChange={set} options={['truck','van','bike','cargo']} />
        <Field label="Capacity (kg)" name="capacity" value={form.capacity} onChange={set} type="number" />
        <Field label="Fuel (%)"      name="fuel"     value={form.fuel}     onChange={set} type="number" />
        <Field label="Home Location" name="location" value={form.location} onChange={set} options={cities} />
        <Field label="Status" name="status" value={form.status} onChange={set} options={['available','en-route','loading','maintenance']} />
        <Field label="Driver Name"   name="driver" value={form.driver} onChange={set} />
        <Field label="License Plate" name="plate"  value={form.plate}  onChange={set} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className="btn btn-success" onClick={submit}>+ Add Vehicle</button>
        {msg && <span style={{ fontSize: 12, color: msg.type === 'ok' ? '#34d399' : '#ef4444' }}>{msg.text}</span>}
      </div>
    </div>
  )
}

// ── Location Form (pin-drop map) ──────────────────────────────────────────────
function LocationForm({ onAdded }) {
  const [form, setForm]   = useState({ name: '', lat: '', lng: '', label: '' })
  const [msg, setMsg]     = useState(null)
  const [pinned, setPinned] = useState(false)
  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  // listen for pin-drop postMessage from Folium iframe
  useEffect(() => {
    const handler = (e) => {
      if (e.data?.type === 'PIN_DROP') {
        setForm(f => ({ ...f, lat: e.data.lat, lng: e.data.lng }))
        setPinned(true)
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  const submit = async () => {
    if (!form.name) return setMsg({ type: 'error', text: 'City name is required' })
    if (!form.lat || !form.lng) return setMsg({ type: 'error', text: 'Drop a pin on the map first' })
    try {
      const r = await axios.post('/api/admin/location', form)
      setMsg({ type: 'ok', text: r.data.message })
      onAdded()
      setForm({ name: '', lat: '', lng: '', label: '' })
      setPinned(false)
    } catch (e) {
      setMsg({ type: 'error', text: e.response?.data?.error || 'Error' })
    }
    setTimeout(() => setMsg(null), 3000)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Pin-drop Folium map */}
      <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid #a78bfa40' }}>
        <iframe
          src="/api/pin-map"
          width="100%"
          height="380"
          style={{ display: 'block', border: 'none', background: '#050d1a' }}
          title="Pin Drop Map"
        />
      </div>

      {/* Pin status + name fields */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10, alignItems: 'end' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={label}>City Name *</label>
          <input style={inp} name="name" value={form.name} onChange={set} placeholder="e.g. Nagpur" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={label}>Display Label</label>
          <input style={inp} name="label" value={form.label} onChange={set} placeholder="e.g. Nagpur Hub" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={label}>Latitude (auto)</label>
          <input style={{ ...inp, color: pinned ? '#a78bfa' : '#334155' }}
            name="lat" value={form.lat} onChange={set} placeholder="Drop pin on map" readOnly />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={label}>Longitude (auto)</label>
          <input style={{ ...inp, color: pinned ? '#a78bfa' : '#334155' }}
            name="lng" value={form.lng} onChange={set} placeholder="Drop pin on map" readOnly />
        </div>
      </div>

      {/* Pin indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: pinned ? '#a78bfa' : '#334155',
          boxShadow: pinned ? '0 0 6px #a78bfa' : 'none'
        }} />
        <span style={{ fontSize: 11, color: pinned ? '#a78bfa' : '#334155' }}>
          {pinned ? `Pin set at ${form.lat}, ${form.lng} — drag to adjust` : 'Click on the map to drop a pin'}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          style={{ padding: '7px 16px', borderRadius: 6, background: pinned ? '#7c3aed' : '#1e1b4b', color: pinned ? 'white' : '#475569', border: `1px solid ${pinned ? '#8b5cf6' : '#1e2d45'}`, fontSize: 12, fontWeight: 600, cursor: pinned ? 'pointer' : 'not-allowed' }}
          onClick={submit}
          disabled={!pinned}
        >
          + Add Location
        </button>
        {msg && <span style={{ fontSize: 12, color: msg.type === 'ok' ? '#34d399' : '#ef4444' }}>{msg.text}</span>}
      </div>
    </div>
  )
}

// ── Data Tables ────────────────────────────────────────────────────────────────
function DataTable({ title, color, data, columns, onDelete }) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color, marginBottom: 8 }}>
        {title} <span style={{ color: '#334155', fontWeight: 400 }}>({data.length})</span>
      </div>
      <div style={{ overflowX: 'auto', maxHeight: 220, overflowY: 'auto' }}>
        <table style={{ width: '100%', fontSize: 11, borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #1e2d45' }}>
              {columns.map(c => (
                <th key={c.key} style={{ textAlign: 'left', padding: '5px 8px', color: '#334155', fontWeight: 600, whiteSpace: 'nowrap' }}>{c.label}</th>
              ))}
              <th style={{ padding: '5px 8px', color: '#334155' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #0f1e30' }}>
                {columns.map(c => (
                  <td key={c.key} style={{ padding: '5px 8px', color: c.color || '#94a3b8', fontFamily: c.mono ? 'monospace' : 'inherit', whiteSpace: 'nowrap' }}>
                    {c.render ? c.render(row[c.key], row) : row[c.key]}
                  </td>
                ))}
                <td style={{ padding: '5px 8px' }}>
                  <button onClick={() => onDelete(row.id || row.name)}
                    style={{ background: 'transparent', border: '1px solid #ef444440', color: '#ef4444', borderRadius: 4, padding: '2px 8px', fontSize: 10, cursor: 'pointer' }}>
                    ✕ Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Main Admin ─────────────────────────────────────────────────────────────────
export default function Admin() {
  const [packages, setPackages] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [cities,   setCities]   = useState([])
  const [tab, setTab] = useState('packages')

  const reload = () => {
    axios.get('/api/packages').then(r => setPackages(r.data))
    axios.get('/api/vehicles').then(r => setVehicles(r.data))
    axios.get('/api/graph').then(r => setCities(r.data.nodes))
  }

  useEffect(() => { reload() }, [])

  const deletePkg = async (id) => {
    await axios.delete(`/api/admin/package/${id}`)
    reload()
  }
  const deleteVeh = async (id) => {
    await axios.delete(`/api/admin/vehicle/${id}`)
    reload()
  }
  const deleteLoc = async (name) => {
    await axios.delete(`/api/admin/location/${encodeURIComponent(name)}`)
    reload()
  }

  const tabs = [
    { id: 'packages',  label: '📦 Packages',  color: '#818cf8' },
    { id: 'vehicles',  label: '🚛 Vehicles',  color: '#34d399' },
    { id: 'locations', label: '📍 Locations', color: '#a78bfa' },
  ]

  return (
    <div>
      <PageHeader icon="🛠" title="Admin Panel" subtitle="Add packages, vehicles and locations to the logistics network" />

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '8px 18px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
            background: tab === t.id ? `${t.color}18` : '#0f1623',
            color: tab === t.id ? t.color : '#475569',
            border: `1px solid ${tab === t.id ? t.color + '50' : '#1e2d45'}`
          }}>{t.label}</button>
        ))}
      </div>

      {/* Packages tab */}
      {tab === 'packages' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Section title="Add New Package" color="#818cf8" icon="📦">
            <PackageForm cities={cities} onAdded={reload} />
          </Section>
          <Section title="All Packages" color="#818cf8" icon="📋">
            <DataTable
              title="Packages" color="#818cf8"
              data={packages}
              columns={[
                { key: 'id',          label: 'ID',          color: '#818cf8', mono: true },
                { key: 'destination', label: 'Destination', color: '#94a3b8' },
                { key: 'weight',      label: 'Weight',      color: '#94a3b8', render: v => `${v} kg` },
                { key: 'value',       label: 'Value',       color: '#34d399', render: v => `₹${v}` },
                { key: 'priority',    label: 'Priority',    color: '#f59e0b' },
                { key: 'deadline',    label: 'Deadline',    color: '#94a3b8', render: v => `Day ${v}` },
                { key: 'status',      label: 'Status',      render: (v) => (
                  <span style={{
                    padding: '2px 7px', borderRadius: 10, fontSize: 10,
                    background: v === 'delivered' ? '#052e16' : v === 'in-transit' ? '#0c1a3a' : '#2d1a00',
                    color: v === 'delivered' ? '#34d399' : v === 'in-transit' ? '#60a5fa' : '#f59e0b'
                  }}>{v}</span>
                )},
                { key: 'sender',   label: 'Sender',   color: '#64748b' },
                { key: 'receiver', label: 'Receiver', color: '#64748b' },
              ]}
              onDelete={deletePkg}
            />
          </Section>
        </div>
      )}

      {/* Vehicles tab */}
      {tab === 'vehicles' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Section title="Add New Vehicle" color="#34d399" icon="🚛">
            <VehicleForm cities={cities} onAdded={reload} />
          </Section>
          <Section title="All Vehicles" color="#34d399" icon="📋">
            <DataTable
              title="Vehicles" color="#34d399"
              data={vehicles}
              columns={[
                { key: 'id',       label: 'ID',       color: '#34d399', mono: true },
                { key: 'type',     label: 'Type',     color: '#94a3b8' },
                { key: 'capacity', label: 'Capacity', color: '#94a3b8', render: v => `${v} kg` },
                { key: 'current_load', label: 'Load', color: '#f59e0b', render: (v, row) => `${v}/${row.capacity} kg` },
                { key: 'fuel',     label: 'Fuel',     color: '#60a5fa', render: v => `${v}%` },
                { key: 'location', label: 'Location', color: '#94a3b8' },
                { key: 'status',   label: 'Status',   render: (v) => (
                  <span style={{
                    padding: '2px 7px', borderRadius: 10, fontSize: 10,
                    background: v === 'available' ? '#052e16' : v === 'en-route' ? '#0c1a3a' : '#1a0a2e',
                    color: v === 'available' ? '#34d399' : v === 'en-route' ? '#60a5fa' : '#a78bfa'
                  }}>{v}</span>
                )},
                { key: 'driver', label: 'Driver', color: '#64748b' },
                { key: 'plate',  label: 'Plate',  color: '#64748b', mono: true },
              ]}
              onDelete={deleteVeh}
            />
          </Section>
        </div>
      )}

      {/* Locations tab */}
      {tab === 'locations' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Section title="Add New Location" color="#a78bfa" icon="📍">
            <LocationForm onAdded={reload} />
          </Section>
          <Section title="All Locations in Network" color="#a78bfa" icon="🗺">
            <DataTable
              title="Locations" color="#a78bfa"
              data={cities.map(c => ({ name: c, id: c }))}
              columns={[
                { key: 'name', label: 'City Name', color: '#a78bfa' },
              ]}
              onDelete={deleteLoc}
            />
          </Section>
        </div>
      )}
    </div>
  )
}
