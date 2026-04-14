import { useEffect, useState } from 'react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'

function Bar({ value, max, color }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#475569', marginBottom: 4 }}>
        <span>{value}/{max}</span><span>{pct}%</span>
      </div>
      <div style={{ height: 5, background: '#1e2d45', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 0.5s' }} />
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const map = { available: 'badge-available', 'en-route': 'badge-en-route', loading: 'badge-loading' }
  return <span className={`badge ${map[status] || 'badge-available'}`}>{status}</span>
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([])

  useEffect(() => { axios.get('/api/vehicles').then(r => setVehicles(r.data)) }, [])

  return (
    <div>
      <PageHeader icon="⬢" title="Vehicles" subtitle="Fleet status and capacity overview" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
        {vehicles.map(v => {
          const loadColor = v.current_load / v.capacity > 0.8 ? '#ef4444' : v.current_load / v.capacity > 0.5 ? '#f59e0b' : '#10b981'
          const fuelColor = v.fuel < 30 ? '#ef4444' : v.fuel < 60 ? '#f59e0b' : '#3b82f6'
          return (
            <div key={v.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 3 }}>{v.id}</div>
                  <div style={{ fontSize: 12, color: '#475569' }}>📍 {v.location}</div>
                </div>
                <StatusBadge status={v.status} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 11, color: '#475569', marginBottom: 6, fontWeight: 600 }}>CARGO LOAD</div>
                  <Bar value={v.current_load} max={v.capacity} color={loadColor} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#475569', marginBottom: 6, fontWeight: 600 }}>FUEL LEVEL</div>
                  <Bar value={v.fuel} max={100} color={fuelColor} />
                </div>
              </div>

              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #1e2d45', display: 'flex', gap: 16 }}>
                <div style={{ fontSize: 11, color: '#334155' }}>Capacity: <span style={{ color: '#94a3b8' }}>{v.capacity} kg</span></div>
                <div style={{ fontSize: 11, color: '#334155' }}>Free: <span style={{ color: '#34d399' }}>{v.capacity - v.current_load} kg</span></div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
