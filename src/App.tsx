import FloatingToolbar, { type ToolbarVariant } from './components/FloatingToolbar/FloatingToolbar'
import './App.css'

const variants: { id: ToolbarVariant; label: string; wide?: boolean }[] = [
  { id: 'chrome', label: 'Chrome' },
  { id: 'monolith', label: 'Monolith' },
  { id: 'luxe', label: 'Luxe', wide: true },
  { id: 'fab', label: 'FAB' },
  { id: 'nebula', label: 'Nebula', wide: true },
]

function App() {
  return (
    <div className="showcase">
      <header className="showcase-header">
        <h1>Floating <span>Toolbar</span></h1>
        <p>5 variants — metallic ring indicator</p>
      </header>

      <div className="showcase-grid">
        {variants.map((v, i) => (
          <div key={v.id} className={`showcase-cell${v.wide ? ' showcase-cell--wide' : ''}`}>
            <span className="variant-label">
              <span className="variant-index">0{i + 1}</span>
              {v.label}
            </span>
            <FloatingToolbar variant={v.id} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
