import { useEffect, useRef } from 'react'

export default function LogBox({ lines = [], title = 'Process Log' }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [lines])

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div className="pulse-dot" />
        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>{title}</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: '#334155' }}>{lines.length} steps</span>
      </div>
      <div className="log-box" ref={ref}>
        {lines.length === 0
          ? <span style={{ color: '#334155' }}>// Run an algorithm to see live output...</span>
          : lines.map((l, i) => (
            <div key={i} style={{ display: 'flex', gap: 8 }}>
              <span style={{ color: '#1e3a5f', userSelect: 'none', minWidth: 28 }}>{String(i+1).padStart(3,'0')}</span>
              <span>{l}</span>
            </div>
          ))
        }
      </div>
    </div>
  )
}
