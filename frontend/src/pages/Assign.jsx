import { useEffect, useState } from 'react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'

export default function Assign() {
  const [packages, setPackages] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [pkgId, setPkgId] = useState('')
  const [vehId, setVehId] = useState('')
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  const load = () => {
    axios.get('/api/packages').then(r => setPackages(r.data))
    axios.get('/api/vehicles').then(r => setVehicles(r.data))
  }
  useEffect(load, [])

  const assign = async () => {
    if (!pkgId || !vehId) return
    setLoading(true)
    try {
      const r = await axios.post('/api/assign', { package_id: pkgId, vehicle_id: vehId })
      setMsg({ type: 'success', text: r.data.message })
      load()
    } catch (e) {
      setMsg({ type: 'error', text: e.response?.data?.error || 'Assignment failed' })
    }
    setLoading(false)
  }

  const sel = {
    background: '#0f1623', border: '1px solid #1e2d45', borderRadius: 8,
    padding: '8px 12px', color: '#e2e8f0', fontSize: 13, width: '100%', cursor: 'pointer'
  }

  const pending = packages.filter(p => p.status === 'pending')
  const available = vehicles.filter(v => v.status === 'available')
  const selectedPkg = packages.find(p => p.id === pkgId)
  const selectedVeh = vehicles.find(v => v.id === vehId)
  const canFit = selectedPkg && selectedVeh && (selectedVeh.current_load + selectedPkg.weight <= selectedVeh.capacity)

  return (
    <div>
      <PageHeader icon="⊕" title="Assign Packages" subtitle="Manually assign packages to vehicles" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Assignment form */}
        <div className="card">
          <div style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8', marginBottom: 16 }}>New Assignment</div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: '#475569', display: 'block', marginBottom: 6, fontWeight: 600 }}>SELECT PACKAGE</label>
            <select style={sel} value={pkgId} onChange={e => setPkgId(e.target.value)}>
              <option value="">-- Choose package --</option>
              {pending.map(p => (
                <option key={p.id} value={p.id}>{p.id} · {p.destination} · {p.weight}kg · ${p.value}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 11, color: '#475569', display: 'block', marginBottom: 6, fontWeight: 600 }}>SELECT VEHICLE</label>
            <select style={sel} value={vehId} onChange={e => setVehId(e.target.value)}>
              <option value="">-- Choose vehicle --</option>
              {available.map(v => (
                <option key={v.id} value={v.id}>{v.id} · {v.location} · Free: {v.capacity - v.current_load}kg</option>
              ))}
            </select>
          </div>

          {/* Compatibility check */}
          {selectedPkg && selectedVeh && (
            <div style={{
              padding: '10px 12px', borderRadius: 8, marginBottom: 16,
              background: canFit ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
              border: `1px solid ${canFit ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
              fontSize: 12, color: canFit ? '#34d399' : '#f87171'
            }}>
              {canFit
                ? `✓ Fits — ${selectedPkg.weight}kg package + ${selectedVeh.current_load}kg current = ${selectedPkg.weight + selectedVeh.current_load}kg / ${selectedVeh.capacity}kg`
                : `✗ Over capacity — ${selectedPkg.weight + selectedVeh.current_load}kg > ${selectedVeh.capacity}kg limit`
              }
            </div>
          )}

          <button className="btn btn-primary" onClick={assign} disabled={loading || !pkgId || !vehId || !canFit} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? '⟳ Assigning...' : '⊕ Assign Package'}
          </button>

          {msg && (
            <div style={{
              marginTop: 12, padding: '10px 12px', borderRadius: 8, fontSize: 12,
              background: msg.type === 'success' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
              border: `1px solid ${msg.type === 'success' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
              color: msg.type === 'success' ? '#34d399' : '#f87171'
            }}>
              {msg.type === 'success' ? '✓' : '✗'} {msg.text}
            </div>
          )}
        </div>

        {/* Status tables */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card">
            <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', marginBottom: 10 }}>Pending Packages ({pending.length})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 180, overflowY: 'auto' }}>
              {pending.map(p => (
                <div key={p.id} onClick={() => setPkgId(p.id)}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, cursor: 'pointer', background: pkgId === p.id ? 'rgba(99,102,241,0.1)' : 'transparent', border: pkgId === p.id ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent', fontSize: 12 }}>
                  <span style={{ color: '#818cf8', fontFamily: 'monospace' }}>{p.id}</span>
                  <span style={{ color: '#64748b' }}>{p.weight}kg</span>
                  <span style={{ color: '#34d399' }}>${p.value}</span>
                </div>
              ))}
              {pending.length === 0 && <div style={{ color: '#334155', fontSize: 12 }}>No pending packages</div>}
            </div>
          </div>

          <div className="card">
            <div style={{ fontSize: 12, fontWeight: 700, color: '#34d399', marginBottom: 10 }}>Available Vehicles ({available.length})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 180, overflowY: 'auto' }}>
              {available.map(v => (
                <div key={v.id} onClick={() => setVehId(v.id)}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, cursor: 'pointer', background: vehId === v.id ? 'rgba(99,102,241,0.1)' : 'transparent', border: vehId === v.id ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent', fontSize: 12 }}>
                  <span style={{ color: '#818cf8', fontFamily: 'monospace' }}>{v.id}</span>
                  <span style={{ color: '#64748b' }}>{v.location}</span>
                  <span style={{ color: '#34d399' }}>Free: {v.capacity - v.current_load}kg</span>
                </div>
              ))}
              {available.length === 0 && <div style={{ color: '#334155', fontSize: 12 }}>No available vehicles</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
