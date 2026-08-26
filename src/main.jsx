import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ChevronLeft, CircleHelp, Plane, Plus, X } from 'lucide-react'
import './styles.css'

const rows = [
  { label: 'Business Class', seats: [['A', 0], ['B', 0], ['aisle', 0], ['C', 0], ['D', 1]] },
  { label: '', seats: [['A', 1], ['B', 0], ['aisle', 0], ['C', 1], ['D', 1]] },
  { label: '', seats: [['A', 0], ['B', 0], ['aisle', 0], ['C', 0], ['D', 1]] },
  { label: '', seats: [['A', 1], ['B', 1], ['aisle', 0], ['C', 0], ['D', 0]] },
  { label: 'First Class', seats: [['A', 0], ['B', 0], ['aisle', 0], ['D', 1], ['E', 0]] },
  { label: '', seats: [['A', 0], ['B', 0], ['C', 0], ['aisle', 0], ['D', 1], ['E', 0]] },
  { label: '', seats: [['A', 0], ['B', 0], ['C', 1], ['aisle', 0], ['D', 0], ['E', 0]] },
  { label: '', seats: [['A', 0], ['B', 1], ['C', 0], ['aisle', 0], ['D', 0], ['E', 1]] },
  { label: '', seats: [['A', 0], ['B', 0], ['C', 1], ['aisle', 0], ['D', 1], ['E', 0]] },
  { label: 'Economy Class', seats: [['A', 0], ['B', 1], ['C', 0], ['aisle', 0], ['D', 0], ['E', 1]] },
  { label: '', seats: [['A', 0], ['B', 0], ['C', 0], ['aisle', 0], ['D', 0], ['E', 0]] },
]

function SeatMap({ selected, onToggle }) {
  return (
    <div className="seat-map" aria-label="Seat map">
      <div className="cabin-cap"><span>1</span><Plane size={14} className="plane-icon" /><span>2</span></div>
      <div className="legend"><span><i className="dot available" />Available</span><span><i className="dot chosen" />Selected</span><span><i className="dot taken" />Taken</span></div>
      <div className="cabin-body">
        {rows.map((row, rowIndex) => (
          <React.Fragment key={rowIndex}>
            {row.label && <div className="class-label">{row.label}</div>}
            <div className="seat-row">
              {row.seats.map(([seat, taken], seatIndex) => seat === 'aisle' ? <span className="aisle" key={`${rowIndex}-${seatIndex}`} /> : (
                <button
                  key={`${rowIndex}-${seatIndex}`}
                  className={`seat ${taken ? 'taken' : ''} ${selected.includes(`${rowIndex}-${seat}`) ? 'selected' : ''}`}
                  disabled={Boolean(taken)}
                  onClick={() => onToggle(`${rowIndex}-${seat}`, rowIndex < 4 ? 50 : 25)}
                  aria-label={`${seat}${rowIndex + 1}${taken ? ', taken' : ''}`}
                >
                  {selected.includes(`${rowIndex}-${seat}`) ? '✓' : seat}
                </button>
              ))}
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

function FlightCard() {
  return <div className="flight-card">
    <div className="flight-top"><span className="flight-code">MUC</span><span className="flight-line"><b /> <Plane size={12} /> <b /></span><span className="flight-code">LXR</span></div>
    <div className="flight-bottom"><span>Munich</span><span>London</span></div>
  </div>
}

function Price({ value }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    const start = display
    const distance = value - start
    if (!distance) return
    const started = performance.now()
    let frame
    const tick = (now) => {
      const progress = Math.min((now - started) / 650, 1)
      setDisplay(Math.round(start + distance * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <span className="price-number">${display}</span>
}

function Summary({ selected, total, onClear }) {
  return <aside className="summary">
    <div className="summary-title"><strong>Your selection</strong><button onClick={onClear} className="close-button" aria-label="Clear selection"><X size={15} /></button></div>
    {selected.length === 0 ? <div className="empty-state">Pick up to 2 seats<br />from the cabin map</div> : <div className="selected-list">{selected.map((seat) => <span key={seat}>{seat.split('-')[1]}{Number(seat.split('-')[0]) + 1}</span>)}</div>}
    <div className="summary-details"><div><span>Seats</span><b>{selected.length ? selected.length : 'None'}</b></div><div><span>Taxes & fees</span><b>${selected.length ? 0 : 0}</b></div></div>
    <div className="total-line"><span>Total</span><Price value={total} /></div>
    <button className={`continue-button ${selected.length ? 'active' : ''}`} disabled={!selected.length}>Select a seat</button>
  </aside>
}

function App() {
  const [selected, setSelected] = useState([])
  const [total, setTotal] = useState(0)
  const toggleSeat = (seat, price) => {
    setSelected((current) => {
      if (current.includes(seat)) { setTotal((amount) => amount - price); return current.filter((item) => item !== seat) }
      if (current.length >= 2) return current
      setTotal((amount) => amount + price)
      return [...current, seat]
    })
  }
  const clear = () => { setSelected([]); setTotal(0) }
  return <main className="app-shell">
    <section className="travel-panel">
      <div className="back-link"><ArrowLeft size={12} /> Flight details</div>
      <div className="ticket-card"><div className="ticket-icon"><Plane size={14} /></div><strong>Business<br />Class</strong><div className="ticket-seats"><span>Seat</span><span>Seat</span><b>--</b><b>--</b></div><small>Price: <em>$0</em></small></div>
      <div className="route"><h1>MUC</h1><span>Munich</span><div className="route-path"><i /><span>✦</span><i /></div><h1>LXR</h1><span>London</span></div>
      <div className="travel-meta"><div><small>DATE</small><b>Dec 1, 2026</b></div><div><small>FLIGHT</small><b>No 25</b></div></div>
    </section>
    <section className="content-panel"><div className="mobile-head"><button><ChevronLeft size={14} /></button><span>{selected.length}/2</span><button><CircleHelp size={13} /></button></div><FlightCard /><SeatMap selected={selected} onToggle={toggleSeat} /></section>
    <Summary selected={selected} total={total} onClear={clear} />
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
