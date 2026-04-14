import { useEffect, useState, useCallback } from 'react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'
import LogBox from '../components/LogBox'

function FoliumMap({ src, dst, onMessage }) {
  const mapUrl = `/api/map?source=${encodeURIComponent(src)}&destination=${encodeURIComponent(dst)}`

  useEffect(() => {
    const handler = (e) => {
      if (e.data?.type === 'SET_SOURCE' || e.data?.type === 'SET_DEST') onMessage(e.data)
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [onMessage])

  return (
    <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid #1e2d45' }}>
      <iframe
        src={mapUrl}
        width="100%"
        height="500"
        style={{ display: 'block', border: 'none', background: '#050d1a' }}
        title="Logistics Route Map"
      />
      <div style={{
        position: 'absolute', bottom: 10, right: 10,
        background: 'rgba(5,13,26,0.85)', border: '1px solid #1e2d45',
        borderRadius: 6, padding: '5px 10px', fontSize: 11, color: '#475569'
      }}>
        Click any city marker to set Source / Destination
      </div>
    </div>
  )
}

export default function Routes() {
  const [nodes, setNodes]             = useState([])
  const [source, setSource]           = useState('')
  const [destination, setDestination] = useState('')
  const [routeResult, setRouteResult] = useState(null)
  const [algoResult, setAlgoResult]   = useState(null)
  const [loading, setLoading]         = useState(false)
  const [tab, setTab]                 = useState('map')
  const [mapKey, setMapKey]           = useState(0)

  useEffect(() => {
    axios.get('/api/graph').then(r => {
      setNodes(r.data.nodes)
      setSource(r.data.nodes[0])
      setDestination(r.data.nodes[4])
    })
  }, [])

  const runRoute = useCallback((s, d) => {
    if (!s || !d || s === d) return
    setLoading(true)
    axios.get(`/api/route?source=${encodeURIComponent(s)}&destination=${encodeURIComponent(d)}`)
      .then(r => { setRouteResult(r.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (source && destination && source !== destination) {
      runRoute(source, destination)
      setMapKey(k => k + 1)
    }
  }, [source, destination])

  const runAlgo = () => {
    setLoading(true)
    axios.get(`/api/algo/graph?source=${encodeURIComponent(source)}`)
      .then(r => { setAlgoResult(r.data); setLoading(false) })
  }

  const handleMapMessage = useCallback((data) => {
    if (data.type === 'SET_SOURCE') setSource(data.city)
    if (data.type === 'SET_DEST')   setDestination(data.city)
  }, [])

  const sel = {
    background: '#0f1623', border: '1px solid #1e2d45',
    borderRadius: 6, padding: '5px 10px', color: '#94a3b8', fontSize: 12
  }

  const tabBtn = (id, label) => (
    <button key={id} onClick={() => setTab(id)} style={{
      padding: '6px 16px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer',
      background: tab === id ? '#4f46e5' : 'transparent',
      color: tab === id ? 'white' : '#475569',
      border: tab === id ? '1px solid #6366f1' : '1px solid #1e2d45'
    }}>{label}</button>
  )

  return (
    <div>
      <PageHeader icon="circle" title="Route Optimization" subtitle="Folium map · Real distances · Dijkstra · Bellman-Ford · Prim MST">
        <div style={{ display: 'flex', gap: 8 }}>
          {tabBtn('map',  'Map View')}
          {tabBtn('algo', 'Algorithm View')}
        </div>
      </PageHeader>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
          <label style={{ fontSize: 12, color: '#475569' }}>Source:</label>
          <select style={sel} value={source} onChange={e => setSource(e.target.value)}>
            {nodes.map(n => <option key={n}>{n}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
          <label style={{ fontSize: 12, color: '#475569' }}>Destination:</label>
          <select style={sel} value={destination} onChange={e => setDestination(e.target.value)}>
            {nodes.filter(n => n !== source).map(n => <option key={n}>{n}</option>)}
          </select>
        </div>
        <button className="btn btn-primary"
          onClick={() => runRoute(source, destination)}
          disabled={loading || source === destination}>
          {loading ? 'Calculating...' : 'Find Route'}
        </button>
        {tab === 'algo' && (
          <button className="btn btn-success" onClick={runAlgo} disabled={loading}>
            Run All Algorithms
          </button>
        )}
      </div>

      {/* MAP TAB */}
      {tab === 'map' && source && destination && (
        <>
          <FoliumMap key={mapKey} src={source} dst={destination} onMessage={handleMapMessage} />

          {routeResult && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 12 }}>

              {/* Summary banner */}
              <div className="card" style={{
                gridColumn: '1 / -1',
                background: 'linear-gradient(135deg,#1a1060,#0f1e40)',
                border: '1px solid #4f46e5'
              }}>
                <div style={{ display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 11, color: '#6366f1', marginBottom: 4 }}>OPTIMAL ROUTE (Dijkstra)</div>
                    <div style={{ fontSize: 13, color: 'white', fontWeight: 700, lineHeight: 1.6 }}>
                      {routeResult.path.join(' \u2192 ')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#34d399' }}>{routeResult.total_distance_km} km</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>Distance</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#f59e0b' }}>Rs.{routeResult.total_fuel_cost}</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>Fuel Cost</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#60a5fa' }}>{routeResult.estimated_hours}h</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>Travel Time</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#a78bfa' }}>{routeResult.path.length - 1}</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>Stops</div>
                  </div>
                </div>
              </div>

              {/* Segment table */}
              <div className="card" style={{ gridColumn: '1 / 3' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#818cf8', marginBottom: 10 }}>Segment Breakdown</div>
                <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ color: '#334155', borderBottom: '1px solid #1e2d45' }}>
                      <th style={{ textAlign: 'left', padding: '4px 6px' }}>#</th>
                      <th style={{ textAlign: 'left', padding: '4px 6px' }}>From</th>
                      <th style={{ textAlign: 'left', padding: '4px 6px' }}>To</th>
                      <th style={{ textAlign: 'right', padding: '4px 6px' }}>Distance</th>
                      <th style={{ textAlign: 'right', padding: '4px 6px' }}>Fuel Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routeResult.segments.map((s, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #0f1e30' }}>
                        <td style={{ padding: '5px 6px', color: '#334155' }}>{i + 1}</td>
                        <td style={{ padding: '5px 6px', color: '#94a3b8' }}>{s.from}</td>
                        <td style={{ padding: '5px 6px', color: '#94a3b8' }}>{s.to}</td>
                        <td style={{ padding: '5px 6px', color: '#34d399', textAlign: 'right', fontFamily: 'monospace' }}>{s.distance_km} km</td>
                        <td style={{ padding: '5px 6px', color: '#f59e0b', textAlign: 'right', fontFamily: 'monospace' }}>Rs.{s.fuel_cost}</td>
                      </tr>
                    ))}
                    <tr style={{ borderTop: '2px solid #1e2d45', fontWeight: 700 }}>
                      <td colSpan={3} style={{ padding: '6px', color: '#475569', fontSize: 11 }}>TOTAL</td>
                      <td style={{ padding: '6px', color: '#34d399', textAlign: 'right', fontFamily: 'monospace' }}>{routeResult.total_distance_km} km</td>
                      <td style={{ padding: '6px', color: '#f59e0b', textAlign: 'right', fontFamily: 'monospace' }}>Rs.{routeResult.total_fuel_cost}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Dijkstra log */}
              <div className="card">
                <LogBox lines={routeResult.log} title="Dijkstra Process Log" />
              </div>
            </div>
          )}
        </>
      )}

      {/* ALGO TAB */}
      {tab === 'algo' && (
        <div>
          {!algoResult ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#334155' }}>
              Click <strong style={{ color: '#6366f1' }}>Run All Algorithms</strong> to see live output
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

              <div className="card">
                <div style={{ fontSize: 12, fontWeight: 700, color: '#818cf8', marginBottom: 12 }}>
                  Dijkstra from {source}
                  <span style={{ marginLeft: 8, fontSize: 10, color: '#334155', fontWeight: 400 }}>O(E log V) &middot; {algoResult.dijkstra.time_ms}ms</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 220, overflowY: 'auto' }}>
                  {Object.entries(algoResult.dijkstra.distances)
                    .sort((a, b) => (a[1] === -1 ? 1 : b[1] === -1 ? -1 : a[1] - b[1]))
                    .map(([city, dist]) => (
                      <div key={city} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 0', borderBottom: '1px solid #0f1e30' }}>
                        <span style={{ color: '#94a3b8' }}>{city}</span>
                        <div style={{ display: 'flex', gap: 12 }}>
                          <span style={{ color: dist === -1 ? '#ef4444' : '#34d399', fontFamily: 'monospace' }}>
                            {dist === -1 ? 'INF' : `${dist} km`}
                          </span>
                          <span style={{ color: '#f59e0b', fontFamily: 'monospace', fontSize: 11 }}>
                            {dist > 0 ? `Rs.${Math.round(dist * 8.5)}` : ''}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="card">
                <div style={{ fontSize: 12, fontWeight: 700, color: '#a78bfa', marginBottom: 12 }}>
                  Bellman-Ford
                  <span style={{ marginLeft: 8, fontSize: 10, color: '#334155', fontWeight: 400 }}>O(VE) &middot; {algoResult.bellman_ford.time_ms}ms</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 220, overflowY: 'auto' }}>
                  {Object.entries(algoResult.bellman_ford.distances)
                    .sort((a, b) => (a[1] === -1 ? 1 : b[1] === -1 ? -1 : a[1] - b[1]))
                    .map(([city, dist]) => (
                      <div key={city} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 0', borderBottom: '1px solid #0f1e30' }}>
                        <span style={{ color: '#94a3b8' }}>{city}</span>
                        <span style={{ color: dist === -1 ? '#ef4444' : '#a78bfa', fontFamily: 'monospace' }}>
                          {dist === -1 ? 'INF' : `${dist} km`}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="card">
                <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', marginBottom: 12 }}>
                  Prim MST &mdash; Total: {algoResult.mst.total_cost} km
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 200, overflowY: 'auto' }}>
                  {algoResult.mst.edges.map((e, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '4px 0', borderBottom: '1px solid #0f1e30' }}>
                      <span style={{ color: '#94a3b8' }}>{e.from} &rarr; {e.to}</span>
                      <span style={{ color: '#f59e0b', fontFamily: 'monospace' }}>{e.weight} km</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div style={{ fontSize: 12, fontWeight: 700, color: '#60a5fa', marginBottom: 10 }}>BFS from {source}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {algoResult.bfs_order.map((n, i) => (
                    <div key={i} style={{ background: '#0a1525', border: '1px solid #1e2d45', borderRadius: 6, padding: '3px 8px', fontSize: 11, color: '#60a5fa' }}>
                      <span style={{ color: '#334155', marginRight: 4 }}>{i + 1}.</span>{n}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ gridColumn: '1 / -1' }}>
                <LogBox lines={algoResult.log} title="Full Algorithm Process Log" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
