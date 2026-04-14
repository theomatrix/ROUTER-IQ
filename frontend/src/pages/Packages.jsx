import { useEffect, useState } from 'react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'

function StatusBadge({ status }) {
  const map = { pending: 'badge-pending', 'in-transit': 'badge-transit', delivered: 'badge-delivered' }
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>
}

function PriorityDots({ n }) {
  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} style={{ width: 7, height: 7, borderRadius: 2, background: i < n ? '#f59e0b' : '#1e2d45' }} />
      ))}
    </div>
  )
}

export default function Packages() {
  const [packages, setPackages] = useState([])
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('id')

  useEffect(() => { axios.get('/api/packages').then(r => setPackages(r.data)) }, [])

  const filtered = packages
    .filter(p => filter === 'all' || p.status === filter)
    .sort((a, b) => {
      if (sort === 'deadline') return a.deadline - b.deadline
      if (sort === 'priority') return b.priority - a.priority
      if (sort === 'weight')   return b.weight - a.weight
      if (sort === 'value')    return b.value - a.value
      return a.id.localeCompare(b.id)
    })

  const sel = { background: '#0f1623', border: '1px solid #1e2d45', borderRadius: 6, padding: '5px 10px', color: '#94a3b8', fontSize: 12, cursor: 'pointer' }

  return (
    <div>
      <PageHeader icon="⬡" title="Packages" subtitle={`${packages.length} total packages in system`}>
        <div style={{ display: 'flex', gap: 8 }}>
          <select style={sel} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-transit">In Transit</option>
            <option value="delivered">Delivered</option>
          </select>
          <select style={sel} value={sort} onChange={e => setSort(e.target.value)}>
            <option value="id">Sort: ID</option>
            <option value="deadline">Sort: Deadline</option>
            <option value="priority">Sort: Priority</option>
            <option value="weight">Sort: Weight</option>
            <option value="value">Sort: Value</option>
          </select>
        </div>
      </PageHeader>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #1e2d45' }}>
              {['ID', 'Destination', 'Weight', 'Value', 'Priority', 'Deadline', 'Distance', 'Status'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#475569', fontWeight: 600, fontSize: 11, letterSpacing: '0.05em' }}>{h.toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="table-row">
                <td style={{ padding: '11px 16px', fontFamily: 'monospace', color: '#818cf8', fontSize: 12 }}>{p.id}</td>
                <td style={{ padding: '11px 16px', color: '#cbd5e1' }}>{p.destination}</td>
                <td style={{ padding: '11px 16px', color: '#94a3b8' }}>{p.weight} kg</td>
                <td style={{ padding: '11px 16px', color: '#34d399', fontWeight: 600 }}>${p.value}</td>
                <td style={{ padding: '11px 16px' }}><PriorityDots n={p.priority} /></td>
                <td style={{ padding: '11px 16px', color: '#94a3b8' }}>Day {p.deadline}</td>
                <td style={{ padding: '11px 16px', color: '#94a3b8' }}>{p.distance} km</td>
                <td style={{ padding: '11px 16px' }}><StatusBadge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
