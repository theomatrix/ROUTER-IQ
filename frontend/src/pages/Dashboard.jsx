import { useEffect, useState } from 'react'
import axios from 'axios'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import StatCard from '../components/StatCard'
import PageHeader from '../components/PageHeader'

const TIP = { contentStyle: { background: '#0c1628', border: '1px solid #162035', borderRadius: 8, fontSize: 12 }, cursor: { fill: 'rgba(45,212,191,0.04)' } }

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [pkgs, setPkgs] = useState([])

  useEffect(() => {
    axios.get('/api/dashboard').then(r => setStats(r.data))
    axios.get('/api/packages').then(r => setPkgs(r.data))
  }, [])

  if (!stats) return <div style={{ color: '#3d5a80', padding: 40, textAlign: 'center' }}>Loading...</div>

  const statusData = [
    { name: 'Pending',    value: stats.pending,    fill: '#fbbf24' },
    { name: 'In Transit', value: stats.in_transit, fill: '#60a5fa' },
    { name: 'Delivered',  value: stats.delivered,  fill: '#2dd4bf' },
  ]

  const weightDist = pkgs.slice(0, 10).map(p => ({ name: p.id.replace('PKG-','#'), weight: p.weight, value: p.value }))

  return (
    <div>
      <PageHeader icon="◈" title="Dashboard" subtitle="Real-time logistics overview" />

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        <StatCard icon="📦" label="Total Packages" value={stats.total_packages} color="#2dd4bf" />
        <StatCard icon="🚛" label="In Transit"     value={stats.in_transit}     color="#60a5fa" sub={`${stats.pending} pending`} />
        <StatCard icon="✅" label="Delivered"      value={stats.delivered}      color="#34d399" />
        <StatCard icon="🚗" label="Fleet Size"     value={stats.vehicles}       color="#a78bfa" sub={`${stats.available_vehicles} available`} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Status bar chart */}
        <div className="card">
          <div style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 16 }}>Package Status Distribution</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={statusData} barSize={32}>
              <XAxis dataKey="name" stroke="#334155" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#334155" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip {...TIP} />
              {statusData.map(d => <Bar key={d.name} dataKey="value" fill={d.fill} radius={[4,4,0,0]} />)}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie */}
        <div className="card">
          <div style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 16 }}>Delivery Breakdown</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
                {statusData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Pie>
              <Tooltip {...TIP} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 8 }}>
            {statusData.map(d => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#64748b' }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: d.fill }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weight vs Value scatter */}
      <div className="card">
        <div style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 16 }}>Package Weight vs Value (first 10)</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={weightDist}>
            <XAxis dataKey="name" stroke="#334155" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke="#334155" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip {...TIP} />
            <Line type="monotone" dataKey="weight" stroke="#818cf8" strokeWidth={2} dot={{ fill: '#818cf8', r: 3 }} name="Weight (kg)" />
            <Line type="monotone" dataKey="value"  stroke="#34d399" strokeWidth={2} dot={{ fill: '#34d399', r: 3 }} name="Value ($)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Info strip */}
      <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(45,212,191,0.06)', border: '1px solid rgba(45,212,191,0.15)', borderRadius: 10, fontSize: 12, color: '#2dd4bf' }}>
        ⚙ This system implements <strong>5 algorithm modules</strong>: Sorting, Graph Algorithms, Greedy, Dynamic Programming, and Divide & Conquer. Visit <strong>Algorithm Lab</strong> to see them running live.
      </div>
    </div>
  )
}
