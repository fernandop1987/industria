import { useState, useEffect } from 'react'
import { useScrollama } from './hooks/useScrollama.js'
import StickyChart from './components/StickyChart.jsx'
import { STEPS } from './data/steps.js'

function renderText(text) {
  // Convert **bold** to <strong> tags
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    return part
  })
}

export default function App() {
  const [economiaData, setEconomiaData] = useState([])
  const [industryData, setIndustryData] = useState([])
  const [seriesData, setSeriesData] = useState({})
  const [economiaSeriesData, setEconomiaSeriesData] = useState({})
  const { currentStep } = useScrollama()

  useEffect(() => {
    Promise.all([
      fetch('/data/cuentas_nacionales.json').then(r => r.json()),
      fetch('/data/sectores_industria.json').then(r => r.json()),
      fetch('/data/series_temporales.json').then(r => r.json()),
      fetch('/data/series_economia.json').then(r => r.json()),
    ]).then(([ec, ind, ser, serEc]) => {
      setEconomiaData(ec)
      setIndustryData(ind)
      setSeriesData(ser)
      setEconomiaSeriesData(serEc)
    }).catch(err => console.error('Error loading data:', err))
  }, [])

  const step = STEPS[currentStep] || STEPS[0]

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
        <div className="hero-eyebrow">ANÁLISIS · VISUALIZACIÓN · 2018–2025</div>
        <h1>¿Hacia dónde avanza la Industria en Uruguay?</h1>
        <p>
          ¿Cuánto pesa la industria manufacturera en la economía uruguaya? 
          ¿Cómo fue su desempeño en los últimos años? 
          ¿Ese desempeño fue igual en todos sus sectores?
        </p>
        <div className="scroll-hint">
          <span className="scroll-arrow">↓</span>
          <span>Desplazá para explorar</span>
        </div>
        </div>
        <div className="hero-image-wrap" aria-hidden="true">
          <img src="/Ind.png" alt="" className="hero-image" />
        </div> 
      </section>
      

      {/* Scrolly */}
      <section className="scrolly-section">
        {/* Text steps — left side */}
        <div className="scrolly-text">
          {STEPS.map((s, i) => (
            <div key={s.id} className="step" data-step={i}>
              <div className={`step-content ${currentStep === i ? 'is-active' : ''}`}>
                <div className="step-label">{s.label}</div>
                <h2>{s.heading}</h2>
                <p>{renderText(s.text)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Sticky chart — right side */}
        <div className="scrolly-sticky">
          <StickyChart
            step={step}
            economiaData={economiaData}
            industryData={industryData}
            seriesData={seriesData}
            economiaSeriesData={economiaSeriesData}
            interactive={false}
          />
        </div>
      </section>

      {/* Closing */}
      <section className="closing">
        <h2 className="closing-title">Industrias en crecimiento, industrias estancadas, industrias en declive</h2>
        <div className="closing-body">
          <p>Cueros, Textiles y Metales perdieron más del 30% de su volumen de producción en los últimos siete años. En el otro extremo, sectores dinámicos como Papel —impulsado por la celulosa—, Vehículos y maquinaria, y Farmacéutica crecen fuertemente con foco en la exportación. En el medio, sectores relevantes como Bebidas y Químicos prácticamente no crecen.</p>
          <p>Por otro lado, la industria de Alimentos —casi el 40% de la industria— crece de manera leve y sostenida, aunque con gran heterogeneidad interna (frigoríficos, lácteos, molinería, procesamiento pesquero, etc). Entender esa realidad interna es el próximo paso natural.</p>
        </div>
      </section>

      {/* Outro */}
      <section className="outro">
        <div className="source-note">
          Fuentes: Cuentas Nacionales, Banco Central del Uruguay (BCU), Índice de Volumen Físico de la Industria Manufacturera (IVF-INE), Encuesta Continua de Hogares 2025 (INE).<br />
          Período: 2018–2025 · Elaboración propia.
        </div>

        <div className="project-footer">
          <a href="/" className="footer-logo">
            <img src="/Logo_blanco.png" alt="ABCData" />
          </a>
          <p className="footer-about">
            Este proyecto fue desarrollado con Python para el procesamiento de datos, D3.js para las visualizaciones y React como framework de interfaz. 
          </p>
          <p className="footer-contact">
            Si querés saber más sobre este u otros proyectos escribinos a{' '}
            <a href="mailto:contacto@abcdata-studio.com">contacto@abcdata-studio.com</a> o visitá nuestro sitio web <a href="https://abcdata-studio.com" target="_blank" rel="noopener noreferrer">abcdata-studio.com</a>.
          </p>
        </div>
      </section>
    </div>
  )
}
