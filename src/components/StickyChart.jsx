import { useMemo, useState, useEffect, useRef } from 'react'
import Treemap from './charts/Treemap.jsx'
import LineChart from './charts/LineChart.jsx'


function useCrossfade(chartType, durationOut = 600, durationIn = 600) {
  const duration = Math.max(durationOut, durationIn)
  const [visible, setVisible] = useState(chartType)
  const [fading, setFading] = useState(null)
  const [entering, setEntering] = useState(null)
  const timerRef = useRef(null)
  useEffect(() => {
  if (chartType === visible) return
  clearTimeout(timerRef.current)
  setFading(visible) // el chart que está saliendo
  setEntering(chartType)
  setVisible(chartType) // el chart que llega
  timerRef.current = setTimeout(() => {
  setFading(null)
  setEntering(null)
  }, duration)
  return () => clearTimeout(timerRef.current)
  }, [chartType])
  return { visible, fading, entering }
  }

export default function StickyChart({ step, economiaData, industryData, seriesData, economiaSeriesData, interactive = true }) {
  const effectiveInteractive = step.interactive ?? interactive
  const { visible, fading, entering } = useCrossfade(step.chart)
  const showTreemap = visible === 'treemap' || fading === 'treemap'
  const showLine = visible === 'lineplot' || fading === 'lineplot'
  const isExiting = (type) => fading === type
  const isEntering = (type) => entering === type

  const treemapData = useMemo(() => {
    if (step.treemapMode === 'economia') return economiaData
    if (step.treemapMode === 'industria') return industryData
    return []
  }, [step.treemapMode, economiaData, industryData])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* Chart title */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        padding: '0 4px 10px',
        fontSize: '10px',
        fontWeight: 500,
        color: 'rgba(255,255,255,0.3)',
        letterSpacing: '.08em',
        textTransform: 'uppercase',
        zIndex: 2,
      }}>
        {showTreemap && step.treemapMode === 'economia' && 'PIB por sector — Uruguay 2018–2025'}
        {showTreemap && step.treemapMode === 'industria' && 'Industria manufacturera — composición y crecimiento anual 2018–2025'}
        {showLine && step.lineMode === 'economia' && 'Evolución PIB por sector (2018 = 100)'}
        {showLine && step.lineMode === 'industria' && 'Índice de volumen físico (2018 = 100)'}
      </div>

      {/* Color legend for CAGR mode */}
      {showTreemap && step.colorMode === 'cagr' && (
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: '8px 4px 0',
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: '9px', color: 'rgba(255,255,255,0.4)',
          zIndex: 2,
        }}>
          <span style={{ color: '#e11d48' }}>■</span>
          <span>Por debajo del promedio industrial</span>
          <span style={{ margin: '0 4px', color: '#6b6660' }}>■</span>
          <span>Promedio (1,9%)</span>
          <span style={{ margin: '0 4px', color: '#22c55e' }}>■</span>
          <span>Por encima del promedio</span>
        </div>
      )}

      {/* Charts */}
      <div style={{
        position: 'absolute',
        top: 22,
        bottom: (step.colorMode === 'cagr') ? 22 : 0,
        left: 0, right: 0,
      }}>
        {showTreemap && (
          <div style={chartLayerStyle(isExiting('treemap'), isEntering('treemap'))}>
          <Treemap
            data={treemapData}
            colorMode={step.colorMode}
            highlight={step.highlight}
            highlightColor={step.highlightColor}
            zoomSector={step.zoomSector}
            interactive={effectiveInteractive}
          />
          </div>
        )}
        {showLine && (
          <div style={chartLayerStyle(isExiting('lineplot'), isEntering('lineplot'))}>
          <LineChart
            seriesData={step.lineSource === 'economia' ? economiaSeriesData : seriesData}
            lineGroups={step.lineGroups}
            lineHighlight={step.lineHighlight}
            yMax={step.yMax}
          />
        </div>
        )}
      </div>
    </div>
  )
}

function chartLayerStyle(isExiting, isEntering) {
  return {
    position: 'absolute', inset: 0,
    transition: isExiting
    ? 'opacity 600ms ease-out'
    : 'opacity 900ms ease-in',
    opacity: isExiting ? 0 : (isEntering ? 0 : 1),
    pointerEvents: isExiting ? 'none' : 'auto',
  }
}