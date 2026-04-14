import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'
import LogBox from '../components/LogBox'

const MODULES = [
  { id: 'sorting',  label: 'Module 1',  name: 'Sorting',          icon: '⇅', color: '#818cf8', desc: 'Merge Sort · Quick Sort · Heap Sort' },
  { id: 'graph',    label: 'Module 2',  name: 'Graph Algorithms', icon: '◎', color: '#60a5fa', desc: 'Dijkstra · Bellman-Ford · Prim MST · BFS' },
  { id: 'greedy',   label: 'Module 3',  name: 'Greedy',           icon: '⚡', color: '#f59e0b', desc: 'Activity Selection · Fractional Knapsack · Job Scheduling' },
  { id: 'dp',       label: 'Module 4',  name: 'Dynamic Programming', icon: '⊞', color: '#34d399', desc: '0/1 Knapsack · Floyd-Warshall · Multi-Stage DP' },
  { id: 'dc',       label: 'Module 5',  name: 'Divide & Conquer', icon: '⊗', color: '#f472b6', desc: 'Parallel Merge Sort · Closest Pair · Master Theorem' },
  { id: 'optimal',  label: 'Module 6',  name: 'Optimal Path Finder', icon: '🎯', color: '#fb923c', desc: 'Live Dijkstra animation · Distance + Cost + Time scoring' },
]

// ── Sorting result renderer ──────────────────────────────────────────────────
function SortingResult({ data }) {
  if (!data) return null
  const sections = [
    { key: 'merge_sort', label: 'Merge Sort (by Deadline)', color: '#818cf8', note: 'O(n log n) · Stable' },
    { key: 'quick_sort', label: 'Quick Sort (by Priority)', color: '#60a5fa', note: 'O(n log n) avg · Unstable' },
    { key: 'heap_sort',  label: 'Heap Sort (by Weight)',    color: '#f59e0b', note: 'O(n log n) · In-place' },
  ]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {sections.map(s => (
        <div key={s.key} className="card-sm">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{s.label}</span>
            <span style={{ fontSize: 11, color: '#334155' }}>{s.note} · {data[s.key].time_ms}ms</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {data[s.key].result.map((p, i) => (
              <div key={i} style={{ background: '#080c14', border: `1px solid ${s.color}30`, borderRadius: 5, padding: '3px 7px', fontSize: 10, color: s.color, fontFamily: 'monospace' }}>
                {p.id}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Greedy result renderer ───────────────────────────────────────────────────
function GreedyResult({ data }) {
  if (!data) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card-sm">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', marginBottom: 8 }}>Activity Selection — Max Deliveries/Vehicle</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {data.activity_selection.selected.map(j => (
            <div key={j.id} style={{ background: '#080c14', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 5, padding: '3px 8px', fontSize: 11, color: '#fbbf24', fontFamily: 'monospace' }}>
              {j.id} [{j.start}–{j.deadline}]
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>{data.activity_selection.count} jobs selected</div>
      </div>

      <div className="card-sm">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', marginBottom: 8 }}>Fractional Knapsack — Max Value/Trip</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {data.fractional_knapsack.taken.map(t => (
            <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
              <span style={{ color: '#94a3b8', fontFamily: 'monospace' }}>{t.id}</span>
              <span style={{ color: '#64748b' }}>{(t.fraction * 100).toFixed(0)}% taken</span>
              <span style={{ color: '#34d399' }}>${t.value}</span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11, color: '#34d399', marginTop: 6, fontWeight: 600 }}>Total value: ${data.fractional_knapsack.total_value}</div>
      </div>

      <div className="card-sm">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', marginBottom: 8 }}>Job Scheduling with Deadlines</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {data.job_scheduling.scheduled.map(id => (
            <div key={id} style={{ background: '#080c14', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 5, padding: '3px 8px', fontSize: 11, color: '#fbbf24', fontFamily: 'monospace' }}>{id}</div>
          ))}
        </div>
        <div style={{ fontSize: 11, color: '#34d399', marginTop: 6, fontWeight: 600 }}>Total profit: ${data.job_scheduling.total_profit}</div>
      </div>
    </div>
  )
}

// ── DP result renderer ───────────────────────────────────────────────────────
function DPResult({ data }) {
  if (!data) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card-sm">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#34d399', marginBottom: 8 }}>0/1 Knapsack — Optimal Package Selection</div>
        <div style={{ fontSize: 13, color: '#34d399', fontWeight: 700, marginBottom: 6 }}>Max Value: ${data.knapsack_01.max_value}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
          {data.knapsack_01.selected.map(id => (
            <div key={id} style={{ background: '#080c14', border: '1px solid rgba(52,211,153,0.3)', borderRadius: 5, padding: '3px 8px', fontSize: 11, color: '#34d399', fontFamily: 'monospace' }}>{id}</div>
          ))}
        </div>
        <div style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>DP Table Preview (rows=items, cols=capacity):</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: 10, fontFamily: 'monospace' }}>
            <tbody>
              {data.knapsack_01.dp_table_preview.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} style={{ padding: '2px 6px', border: '1px solid #1e2d45', color: cell > 0 ? '#34d399' : '#334155', background: cell > 0 ? 'rgba(52,211,153,0.05)' : 'transparent' }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card-sm">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#34d399', marginBottom: 8 }}>Multi-Stage DP — Min Cost Route</div>
        <div style={{ fontSize: 13, color: '#34d399', fontWeight: 700, marginBottom: 6 }}>Min Cost: {data.multistage.min_cost}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
          {data.multistage.route.map((node, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ background: '#080c14', border: '1px solid rgba(52,211,153,0.3)', borderRadius: 5, padding: '3px 8px', fontSize: 11, color: '#34d399', fontFamily: 'monospace' }}>Stage {node}</span>
              {i < data.multistage.route.length - 1 && <span style={{ color: '#334155' }}>→</span>}
            </span>
          ))}
        </div>
      </div>

      <div className="card-sm">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#34d399', marginBottom: 8 }}>Floyd-Warshall — All-Pairs Shortest Path (sample)</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: 10, fontFamily: 'monospace' }}>
            <thead>
              <tr>
                <th style={{ padding: '3px 6px', color: '#334155' }}></th>
                {Object.keys(data.floyd_warshall).slice(0, 5).map(k => (
                  <th key={k} style={{ padding: '3px 6px', color: '#475569', fontWeight: 600 }}>{k.split(' ')[0]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.floyd_warshall).slice(0, 5).map(([from, dists]) => (
                <tr key={from}>
                  <td style={{ padding: '3px 6px', color: '#475569', fontWeight: 600 }}>{from.split(' ')[0]}</td>
                  {Object.entries(dists).slice(0, 5).map(([to, d]) => (
                    <td key={to} style={{ padding: '3px 6px', border: '1px solid #1e2d45', color: d === 0 ? '#334155' : d === -1 ? '#ef4444' : '#34d399', textAlign: 'center' }}>
                      {d === -1 ? '∞' : d}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── D&C result renderer ──────────────────────────────────────────────────────
function DCResult({ data }) {
  if (!data) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card-sm">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#f472b6', marginBottom: 8 }}>Parallel Merge Sort — {data.parallel_merge_sort.time_ms}ms</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {data.parallel_merge_sort.result.map((p, i) => (
            <div key={i} style={{ background: '#080c14', border: '1px solid rgba(244,114,182,0.3)', borderRadius: 5, padding: '3px 7px', fontSize: 10, color: '#f472b6', fontFamily: 'monospace' }}>
              {p.id}
            </div>
          ))}
        </div>
      </div>

      <div className="card-sm">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#f472b6', marginBottom: 8 }}>Closest Pair of Warehouses</div>
        <div style={{ fontSize: 13, color: '#f472b6', fontWeight: 700, marginBottom: 6 }}>Min Distance: {data.closest_pair.min_distance}</div>
        {data.closest_pair.pair?.length === 2 && (
          <div style={{ fontSize: 12, color: '#94a3b8' }}>
            Point A: ({data.closest_pair.pair[0][0]}, {data.closest_pair.pair[0][1]}) &nbsp;↔&nbsp;
            Point B: ({data.closest_pair.pair[1][0]}, {data.closest_pair.pair[1][1]})
          </div>
        )}
      </div>

      <div className="card-sm" style={{ background: 'rgba(244,114,182,0.05)', border: '1px solid rgba(244,114,182,0.2)' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#f472b6', marginBottom: 6 }}>Master Theorem Analysis</div>
        <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#e2e8f0' }}>{data.master_theorem}</div>
        <div style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>Case 2: a=2, b=2, f(n)=O(n) → Θ(n log n)</div>
      </div>
    </div>
  )
}

// ── Optimal Path Animator ────────────────────────────────────────────────────
const MAP_W = 560, MAP_H = 360
const LAT_MIN = 10, LAT_MAX = 30, LNG_MIN = 70, LNG_MAX = 90

function geoProject(lat, lng) {
  return {
    x: ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * MAP_W,
    y: ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * MAP_H
  }
}

function OptimalPathAnimator() {
  const [nodes,       setNodes]       = useState([])
  const [edges,       setEdges]       = useState([])
  const [coords,      setCoords]      = useState({})
  const [source,      setSource]      = useState('')
  const [destination, setDestination] = useState('')
  const [frames,      setFrames]      = useState([])
  const [frameIdx,    setFrameIdx]    = useState(-1)
  const [playing,     setPlaying]     = useState(false)
  const [speed,       setSpeed]       = useState(600)
  const [result,      setResult]      = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [alpha, setAlpha] = useState(0.4)
  const [beta,  setBeta]  = useState(0.4)
  const [gamma, setGamma] = useState(0.2)
  const timerRef = useRef(null)

  // load graph nodes on mount
  useEffect(() => {
    axios.get('/api/graph').then(r => {
      setNodes(r.data.nodes)
      setEdges(r.data.edges)
      setCoords(r.data.coords)
      setSource(r.data.nodes[0])
      setDestination(r.data.nodes[4] || r.data.nodes[1])
    })
  }, [])

  // auto-advance frames when playing
  useEffect(() => {
    if (playing && frames.length > 0) {
      timerRef.current = setTimeout(() => {
        setFrameIdx(i => {
          if (i >= frames.length - 1) { setPlaying(false); return i }
          return i + 1
        })
      }, speed)
    }
    return () => clearTimeout(timerRef.current)
  }, [playing, frameIdx, frames, speed])

  const fetchAndPlay = async () => {
    setLoading(true)
    setFrames([]); setFrameIdx(-1); setResult(null); setPlaying(false)
    try {
      const r = await axios.get(
        `/api/algo/optimal-path?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&alpha=${alpha}&beta=${beta}&gamma=${gamma}`
      )
      setFrames(r.data.frames)
      setResult(r.data)
      // update coords/edges in case new cities were added
      setNodes(r.data.nodes)
      setEdges(r.data.edges)
      setCoords(r.data.coords)
      setFrameIdx(0)
      setPlaying(true)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const frame = frameIdx >= 0 && frames[frameIdx] ? frames[frameIdx] : null
  const visited    = frame?.visited    || []
  const pathSoFar  = frame?.path_so_far || []
  const current    = frame?.current
  const edgeRelaxed = frame?.edge_relaxed

  const pathEdgeSet = new Set()
  for (let i = 0; i < pathSoFar.length - 1; i++) {
    pathEdgeSet.add([pathSoFar[i], pathSoFar[i+1]].sort().join('|'))
  }
  const finalPathSet = new Set()
  if (!playing && result) {
    const fp = result.final_path || []
    for (let i = 0; i < fp.length - 1; i++) finalPathSet.add([fp[i], fp[i+1]].sort().join('|'))
  }

  const sel = { background: '#080c14', border: '1px solid #1e2d45', borderRadius: 6, padding: '5px 10px', color: '#94a3b8', fontSize: 12 }
  const numInp = { ...sel, width: 60 }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', padding: '12px 14px', background: '#fb923c08', border: '1px solid #fb923c20', borderRadius: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
          <label style={{ fontSize: 11, color: '#475569' }}>Source</label>
          <select style={sel} value={source} onChange={e => setSource(e.target.value)}>
            {nodes.map(n => <option key={n}>{n}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
          <label style={{ fontSize: 11, color: '#475569' }}>Destination</label>
          <select style={sel} value={destination} onChange={e => setDestination(e.target.value)}>
            {nodes.filter(n => n !== source).map(n => <option key={n}>{n}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <label style={{ fontSize: 11, color: '#475569' }}>α dist</label>
          <input style={numInp} type="number" step="0.1" min="0" max="1" value={alpha} onChange={e => setAlpha(+e.target.value)} />
          <label style={{ fontSize: 11, color: '#475569' }}>β cost</label>
          <input style={numInp} type="number" step="0.1" min="0" max="1" value={beta}  onChange={e => setBeta(+e.target.value)} />
          <label style={{ fontSize: 11, color: '#475569' }}>γ time</label>
          <input style={numInp} type="number" step="0.1" min="0" max="1" value={gamma} onChange={e => setGamma(+e.target.value)} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <label style={{ fontSize: 11, color: '#475569' }}>Speed</label>
          <input type="range" min="100" max="1200" step="100" value={speed} onChange={e => setSpeed(+e.target.value)} style={{ width: 80 }} />
          <span style={{ fontSize: 11, color: '#334155' }}>{speed}ms</span>
        </div>
        <button className="btn btn-primary" onClick={fetchAndPlay} disabled={loading || source === destination}
          style={{ background: '#fb923c', borderColor: '#fb923c' }}>
          {loading ? '⟳ Loading...' : '▶ Animate'}
        </button>
        {frames.length > 0 && (
          <>
            <button onClick={() => setPlaying(p => !p)}
              style={{ padding: '6px 12px', borderRadius: 6, background: playing ? '#1e2d45' : '#0f1623', border: '1px solid #1e2d45', color: '#94a3b8', fontSize: 12, cursor: 'pointer' }}>
              {playing ? '⏸ Pause' : '▶ Resume'}
            </button>
            <button onClick={() => { setFrameIdx(0); setPlaying(false) }}
              style={{ padding: '6px 12px', borderRadius: 6, background: '#0f1623', border: '1px solid #1e2d45', color: '#94a3b8', fontSize: 12, cursor: 'pointer' }}>
              ⏮ Reset
            </button>
          </>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 14 }}>

        {/* SVG Animation Canvas */}
        <div>
          <div style={{ fontSize: 11, color: '#475569', marginBottom: 6, display: 'flex', justifyContent: 'space-between' }}>
            <span>GRAPH ANIMATION</span>
            {frames.length > 0 && (
              <span style={{ color: '#334155' }}>
                Step {Math.max(frameIdx + 1, 0)} / {frames.length}
                {!playing && frameIdx >= frames.length - 1 && <span style={{ color: '#34d399', marginLeft: 8 }}>✓ Complete</span>}
              </span>
            )}
          </div>

          {/* Progress bar */}
          {frames.length > 0 && (
            <div style={{ height: 3, background: '#1e2d45', borderRadius: 2, marginBottom: 8, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: '#fb923c', borderRadius: 2, transition: 'width 0.3s', width: `${((frameIdx + 1) / frames.length) * 100}%` }} />
            </div>
          )}

          <svg width="100%" viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            style={{ background: '#050a10', borderRadius: 10, border: '1px solid #1e2d45' }}>

            {/* All edges */}
            {edges.map((e, i) => {
              const a = coords[e.from] ? geoProject(coords[e.from].lat, coords[e.from].lng) : null
              const b = coords[e.to]   ? geoProject(coords[e.to].lat,   coords[e.to].lng)   : null
              if (!a || !b) return null
              const key = [e.from, e.to].sort().join('|')
              const isRelaxed = edgeRelaxed && [edgeRelaxed.from, edgeRelaxed.to].sort().join('|') === key
              const isPath    = pathEdgeSet.has(key)
              const isFinal   = finalPathSet.has(key)
              return (
                <g key={i}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    stroke={isFinal ? '#34d399' : isRelaxed ? '#fb923c' : isPath ? '#818cf8' : '#1e2d45'}
                    strokeWidth={isFinal ? 3 : isRelaxed ? 2.5 : isPath ? 2 : 1}
                    opacity={isFinal ? 1 : isRelaxed ? 1 : isPath ? 0.8 : 0.4}
                    strokeDasharray={isRelaxed ? '5,3' : 'none'}
                  />
                  {(isPath || isFinal) && (
                    <text x={(a.x+b.x)/2} y={(a.y+b.y)/2 - 5} fill={isFinal ? '#34d399' : '#818cf8'}
                      fontSize="9" textAnchor="middle" fontWeight="600">{e.weight}km</text>
                  )}
                </g>
              )
            })}

            {/* Nodes */}
            {nodes.map(n => {
              const c = coords[n]
              if (!c) return null
              const p = geoProject(c.lat, c.lng)
              const isVisited  = visited.includes(n)
              const isCurrent  = n === current
              const isSrc      = n === source
              const isDst      = n === destination
              const isOnPath   = pathSoFar.includes(n)
              const isFinalNode = result?.final_path?.includes(n)
              const dist = frame?.distances?.[n]

              const r = isCurrent ? 14 : isSrc || isDst ? 12 : isOnPath ? 10 : 8
              const fill = isCurrent ? '#fb923c'
                : isFinalNode && !playing ? '#34d399'
                : isSrc ? '#10b981'
                : isDst ? '#ef4444'
                : isOnPath ? '#818cf8'
                : isVisited ? '#1e3a5f'
                : '#0a1525'
              const stroke = isCurrent ? '#fed7aa'
                : isFinalNode && !playing ? '#6ee7b7'
                : isSrc ? '#34d399'
                : isDst ? '#f87171'
                : isOnPath ? '#a5b4fc'
                : isVisited ? '#334155'
                : '#1e2d45'

              return (
                <g key={n}>
                  {isCurrent && <circle cx={p.x} cy={p.y} r={r+8} fill="#fb923c" opacity={0.15} />}
                  <circle cx={p.x} cy={p.y} r={r} fill={fill} stroke={stroke} strokeWidth={isCurrent ? 2.5 : 1.5} />
                  <text x={p.x} y={p.y - r - 4} fill={isCurrent ? '#fed7aa' : isSrc ? '#34d399' : isDst ? '#f87171' : '#64748b'}
                    fontSize="9" textAnchor="middle" fontWeight="700">{n}</text>
                  {dist !== undefined && dist !== -1 && dist !== 0 && (
                    <text x={p.x} y={p.y + r + 10} fill={isCurrent ? '#fb923c' : '#334155'}
                      fontSize="8" textAnchor="middle">{Math.round(dist)}</text>
                  )}
                </g>
              )
            })}

            {/* Legend */}
            <g transform="translate(8,8)">
              <rect width="140" height="82" rx="5" fill="#050a10" stroke="#1e2d45" strokeWidth="1" opacity="0.92" />
              {[
                { color: '#10b981', label: 'Source' },
                { color: '#ef4444', label: 'Destination' },
                { color: '#fb923c', label: 'Currently visiting' },
                { color: '#818cf8', label: 'Path so far' },
                { color: '#34d399', label: 'Final optimal path' },
              ].map((l, i) => (
                <g key={i} transform={`translate(8,${13 + i * 14})`}>
                  <circle cx={5} cy={0} r={4} fill={l.color} />
                  <text x={14} y={4} fill="#64748b" fontSize="8">{l.label}</text>
                </g>
              ))}
            </g>
          </svg>

          {/* Frame scrubber */}
          {frames.length > 0 && (
            <input type="range" min={0} max={frames.length - 1} value={frameIdx}
              onChange={e => { setPlaying(false); setFrameIdx(+e.target.value) }}
              style={{ width: '100%', marginTop: 8, accentColor: '#fb923c' }} />
          )}
        </div>

        {/* Right panel: current frame info + final result */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

          {/* Current step info */}
          <div style={{ background: '#080c14', border: '1px solid #1e2d45', borderRadius: 8, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 8 }}>CURRENT STEP</div>
            {frame ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 12 }}>
                  <span style={{ color: '#475569' }}>Visiting: </span>
                  <span style={{ color: '#fb923c', fontWeight: 700 }}>{frame.current}</span>
                </div>
                <div style={{ fontSize: 12 }}>
                  <span style={{ color: '#475569' }}>Visited: </span>
                  <span style={{ color: '#818cf8' }}>{frame.visited.length} nodes</span>
                </div>
                {edgeRelaxed && (
                  <div style={{ background: '#fb923c10', border: '1px solid #fb923c30', borderRadius: 6, padding: '6px 8px', fontSize: 11 }}>
                    <div style={{ color: '#fb923c', fontWeight: 600, marginBottom: 3 }}>Edge Relaxed</div>
                    <div style={{ color: '#94a3b8' }}>{edgeRelaxed.from} → {edgeRelaxed.to}</div>
                    <div style={{ color: '#64748b', marginTop: 2 }}>
                      {edgeRelaxed.km} km · ₹{edgeRelaxed.fuel} · {edgeRelaxed.hrs}h
                    </div>
                    <div style={{ color: '#fb923c', marginTop: 2 }}>Score: {edgeRelaxed.score}</div>
                  </div>
                )}
                <div style={{ fontSize: 11, color: '#334155', marginTop: 4 }}>
                  Path so far: {pathSoFar.join(' → ') || '—'}
                </div>
              </div>
            ) : (
              <div style={{ color: '#334155', fontSize: 12 }}>Click Animate to start</div>
            )}
          </div>

          {/* Distance table for current frame */}
          {frame && (
            <div style={{ background: '#080c14', border: '1px solid #1e2d45', borderRadius: 8, padding: 12, flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 8 }}>DISTANCE TABLE</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 160, overflowY: 'auto' }}>
                {Object.entries(frame.distances)
                  .sort((a, b) => (a[1] === -1 ? 1 : b[1] === -1 ? -1 : a[1] - b[1]))
                  .map(([city, d]) => (
                    <div key={city} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, padding: '2px 0', borderBottom: '1px solid #0f1e30' }}>
                      <span style={{ color: city === current ? '#fb923c' : '#64748b' }}>{city}</span>
                      <span style={{ color: d === -1 ? '#334155' : '#34d399', fontFamily: 'monospace' }}>
                        {d === -1 ? '∞' : Math.round(d)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Final result */}
          {result && !playing && frameIdx >= frames.length - 1 && (
            <div style={{ background: 'linear-gradient(135deg,#0a2010,#051a10)', border: '1px solid #34d39940', borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#34d399', marginBottom: 8 }}>✓ OPTIMAL RESULT</div>
              <div style={{ fontSize: 12, color: 'white', fontWeight: 600, marginBottom: 8 }}>
                {result.final_path.join(' → ')}
              </div>
              {[
                { label: 'Distance',    val: `${result.total_km} km`,         color: '#34d399' },
                { label: 'Fuel Cost',   val: `₹${result.total_fuel}`,         color: '#f59e0b' },
                { label: 'Travel Time', val: `${result.total_hrs.toFixed(1)}h`, color: '#60a5fa' },
              ].map(k => (
                <div key={k.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0', borderBottom: '1px solid #0a2010' }}>
                  <span style={{ color: '#475569' }}>{k.label}</span>
                  <span style={{ color: k.color, fontFamily: 'monospace', fontWeight: 700 }}>{k.val}</span>
                </div>
              ))}
              <div style={{ fontSize: 10, color: '#334155', marginTop: 8 }}>
                Weights: α={result.weights.alpha} β={result.weights.beta} γ={result.weights.gamma}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main AlgoLab ─────────────────────────────────────────────────────────────
export default function AlgoLab() {
  const [active, setActive] = useState('sorting')
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState(false)

  const mod = MODULES.find(m => m.id === active)

  const run = async () => {
    setLoading(true)
    const endpoints = { sorting: '/api/algo/sorting', graph: '/api/algo/graph', greedy: '/api/algo/greedy', dp: '/api/algo/dp', dc: '/api/algo/divide_conquer' }
    try {
      const r = await axios.get(endpoints[active])
      setResults(prev => ({ ...prev, [active]: r.data }))
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const data = results[active]

  return (
    <div>
      <PageHeader icon="⚙" title="Algorithm Lab" subtitle="Live execution of all 5 algorithm modules with step-by-step process logs" />

      {/* Module tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
        {MODULES.map(m => (
          <button key={m.id} onClick={() => setActive(m.id)}
            style={{
              padding: '8px 14px', borderRadius: 8, border: `1px solid ${active === m.id ? m.color + '50' : '#1e2d45'}`,
              background: active === m.id ? `${m.color}12` : '#0f1623',
              color: active === m.id ? m.color : '#475569',
              fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s'
            }}>
            <span style={{ marginRight: 6 }}>{m.icon}</span>
            {m.label}: {m.name}
          </button>
        ))}
      </div>

      {/* Active module header — hidden for optimal (has own controls) */}
      {active !== 'optimal' && (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, padding: '12px 16px', background: `${mod.color}08`, border: `1px solid ${mod.color}20`, borderRadius: 10 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: mod.color }}>{mod.icon} {mod.name}</div>
          <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{mod.desc}</div>
        </div>
        <button className="btn btn-primary" onClick={run} disabled={loading}
          style={{ background: mod.color, minWidth: 120, justifyContent: 'center' }}>
          {loading ? '⟳ Running...' : '▶ Run Algorithm'}
        </button>
      </div>
      )}

      {/* Results + Log side by side */}
      {active === 'optimal' ? (
        <OptimalPathAnimator />
      ) : (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 10 }}>RESULTS OUTPUT</div>
          {!data && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#334155', fontSize: 13, background: '#0f1623', borderRadius: 10, border: '1px solid #1e2d45' }}>
              Click "Run Algorithm" to execute {mod.name}
            </div>
          )}
          {active === 'sorting' && <SortingResult data={data} />}
          {active === 'greedy'  && <GreedyResult  data={data} />}
          {active === 'dp'      && <DPResult      data={data} />}
          {active === 'dc'      && <DCResult      data={data} />}
          {active === 'graph'   && data && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="card-sm">
                <div style={{ fontSize: 12, fontWeight: 700, color: '#60a5fa', marginBottom: 8 }}>Dijkstra Distances · {data.dijkstra.time_ms}ms</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 180, overflowY: 'auto' }}>
                  {Object.entries(data.dijkstra.distances).map(([c, d]) => (
                    <div key={c} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                      <span style={{ color: '#94a3b8' }}>{c}</span>
                      <span style={{ color: d === -1 ? '#ef4444' : '#34d399', fontFamily: 'monospace' }}>{d === -1 ? '∞' : d}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card-sm">
                <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', marginBottom: 8 }}>MST Total Cost: {data.mst.total_cost}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 120, overflowY: 'auto' }}>
                  {data.mst.edges.map((e, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                      <span style={{ color: '#94a3b8' }}>{e.from} → {e.to}</span>
                      <span style={{ color: '#f59e0b', fontFamily: 'monospace' }}>{e.weight}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live log */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 10 }}>LIVE PROCESS LOG</div>
          <LogBox lines={data?.log || []} title={`${mod.name} — Step-by-step execution`} />

          {/* Complexity info */}
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#0f1623', border: '1px solid #1e2d45', borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: '#475569', fontWeight: 600, marginBottom: 6 }}>COMPLEXITY ANALYSIS</div>
            {active === 'sorting' && (
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.8, fontFamily: 'monospace' }}>
                Merge Sort: O(n log n) · Stable<br />
                Quick Sort: O(n log n) avg, O(n²) worst<br />
                Heap Sort:  O(n log n) · In-place
              </div>
            )}
            {active === 'graph' && (
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.8, fontFamily: 'monospace' }}>
                Dijkstra:     O((V+E) log V)<br />
                Bellman-Ford: O(VE)<br />
                Prim MST:     O(E log V)<br />
                BFS:          O(V+E)
              </div>
            )}
            {active === 'greedy' && (
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.8, fontFamily: 'monospace' }}>
                Activity Selection: O(n log n)<br />
                Fractional KS:      O(n log n)<br />
                Job Scheduling:     O(n² ) worst
              </div>
            )}
            {active === 'dp' && (
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.8, fontFamily: 'monospace' }}>
                0/1 Knapsack:    O(nW) time, O(nW) space<br />
                Floyd-Warshall:  O(V³)<br />
                Multi-Stage DP:  O(V+E)
              </div>
            )}
            {active === 'dc' && (
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.8, fontFamily: 'monospace' }}>
                Merge Sort D&C:  T(n) = 2T(n/2) + O(n)<br />
                Closest Pair:    O(n log n)<br />
                Master Theorem:  → Θ(n log n)
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  )
}
