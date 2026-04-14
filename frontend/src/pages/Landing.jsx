import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Package, Truck, Map, Cpu, BarChart3, Shield } from 'lucide-react'

function ElegantShape({ className, delay = 0, width = 400, height = 100, rotate = 0, gradient }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -150, rotate: rotate - 15 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{ duration: 2.4, delay, ease: [0.23, 0.86, 0.39, 0.96], opacity: { duration: 1.2 } }}
      style={{ position: 'absolute' }}
      className={className}
    >
      <motion.div
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width, height, position: 'relative' }}
      >
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 9999,
          background: gradient,
          backdropFilter: 'blur(2px)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 8px 32px 0 rgba(255,255,255,0.05)',
        }} />
      </motion.div>
    </motion.div>
  )
}

const FEATURES = [
  { icon: Package,  color: '#2dd4bf', label: 'Smart Sorting',      desc: 'Merge, Quick & Heap sort for real-time delivery prioritization' },
  { icon: Map,      color: '#a78bfa', label: 'Route Optimization',  desc: 'Dijkstra & Bellman-Ford on real city graphs with fuel cost scoring' },
  { icon: Truck,    color: '#fb7185', label: 'Vehicle Assignment',  desc: 'Greedy algorithms for max throughput under capacity constraints' },
  { icon: Cpu,      color: '#fbbf24', label: 'DP Cost Minimizer',   desc: '0/1 Knapsack & Floyd-Warshall for global cost optimization' },
  { icon: BarChart3,color: '#34d399', label: 'Scalability Engine',  desc: 'Divide & Conquer with Master Theorem analysis for 10⁶+ requests' },
  { icon: Shield,   color: '#60a5fa', label: 'Live Algorithm Lab',  desc: 'Watch every algorithm animate step-by-step in real time' },
]

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.4 + i * 0.15, ease: [0.25, 0.4, 0.25, 1] } })
}

export default function Landing() {
  const nav = useNavigate()

  return (
    <div style={{ minHeight: '100vh', background: '#03060f', overflow: 'hidden', position: 'relative' }}>

      {/* Ambient gradient */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(45,212,191,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(167,139,250,0.06) 0%, transparent 60%)'
      }} />

      {/* Floating shapes */}
      <ElegantShape delay={0.3} width={580} height={130} rotate={12}
        gradient="linear-gradient(90deg,rgba(45,212,191,0.12),transparent)"
        className="left-[-8%] top-[18%]" />
      <ElegantShape delay={0.5} width={460} height={110} rotate={-14}
        gradient="linear-gradient(90deg,rgba(167,139,250,0.12),transparent)"
        className="right-[-4%] top-[65%]" />
      <ElegantShape delay={0.4} width={280} height={70} rotate={-7}
        gradient="linear-gradient(90deg,rgba(251,113,133,0.1),transparent)"
        className="left-[8%] bottom-[12%]" />
      <ElegantShape delay={0.6} width={180} height={50} rotate={22}
        gradient="linear-gradient(90deg,rgba(251,191,36,0.1),transparent)"
        className="right-[18%] top-[12%]" />
      <ElegantShape delay={0.7} width={130} height={36} rotate={-28}
        gradient="linear-gradient(90deg,rgba(96,165,250,0.1),transparent)"
        className="left-[28%] top-[8%]" />

      {/* Hero */}
      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '0 24px', textAlign: 'center' }}>

        {/* Badge */}
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: 'rgba(45,212,191,0.06)', border: '1px solid rgba(45,212,191,0.15)', marginBottom: 32 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#2dd4bf', boxShadow: '0 0 8px #2dd4bf' }} />
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.08em', fontWeight: 500 }}>
            Algorithmic Logistics Intelligence
          </span>
        </motion.div>

        {/* Title */}
        <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible">
          <h1 style={{ fontSize: 'clamp(3rem,8vw,6.5rem)', fontWeight: 800, lineHeight: 1.05, marginBottom: 24, letterSpacing: '-0.03em' }}>
            <span style={{ color: 'rgba(255,255,255,0.92)' }}>Route</span>
            <span style={{ background: 'linear-gradient(135deg,#2dd4bf,#a78bfa,#fb7185)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>IQ</span>
            <br />
            <span style={{ fontSize: '0.55em', fontWeight: 700, color: 'rgba(255,255,255,0.75)', letterSpacing: '-0.01em' }}>
              Smart Logistics Intelligence
            </span>
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible">
          <p style={{ fontSize: 'clamp(1rem,2vw,1.2rem)', color: 'rgba(255,255,255,0.35)', maxWidth: 560, lineHeight: 1.7, marginBottom: 48, fontWeight: 300 }}>
            A full-stack logistics optimizer powered by 5 algorithm modules —
            sorting, graph routing, greedy assignment, dynamic programming, and divide & conquer.
          </p>
        </motion.div>

        {/* CTA buttons */}
        <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible"
          style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 80 }}>
          <button onClick={() => nav('/dashboard')}
            style={{ padding: '14px 32px', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer', border: 'none', background: 'linear-gradient(135deg,#0d9488,#2dd4bf)', color: '#03060f', boxShadow: '0 0 32px rgba(45,212,191,0.3)', letterSpacing: '0.01em', transition: 'all 0.2s' }}
            onMouseEnter={e => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.target.style.transform = 'translateY(0)'}>
            Launch Dashboard →
          </button>
          <button onClick={() => nav('/algo')}
            style={{ padding: '14px 32px', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer', background: 'rgba(167,139,250,0.08)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)', letterSpacing: '0.01em', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.target.style.background = 'rgba(167,139,250,0.14)'; e.target.style.transform = 'translateY(-2px)' }}
            onMouseLeave={e => { e.target.style.background = 'rgba(167,139,250,0.08)'; e.target.style.transform = 'translateY(0)' }}>
            Algorithm Lab ⚙
          </button>
        </motion.div>

        {/* Feature grid */}
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 14, maxWidth: 900, width: '100%' }}>
          {FEATURES.map((f, i) => (
            <motion.div key={f.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.08, duration: 0.6 }}
              style={{ background: 'rgba(12,22,40,0.6)', backdropFilter: 'blur(12px)', border: `1px solid rgba(255,255,255,0.05)`, borderRadius: 14, padding: '18px 20px', textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s', borderTop: `2px solid ${f.color}40` }}
              whileHover={{ y: -4, borderColor: `${f.color}60` }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${f.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <f.icon size={16} color={f.color} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: f.color }}>{f.label}</span>
              </div>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', lineHeight: 1.6 }}>{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom fade */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, background: 'linear-gradient(to top, #03060f, transparent)', pointerEvents: 'none' }} />
      </div>
    </div>
  )
}
