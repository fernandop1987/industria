import { useEffect, useRef, useMemo, useState } from 'react'
import * as d3 from 'd3'

// ─── Constantes ───────────────────────────────────────────────────────────────

const DUR_LAYOUT = 650   // ms — transición de geometría (posición/tamaño)
const DUR_OPACITY= 350   // ms — transición de highlight
const DUR_ENTER  = 300   // ms — fade-in celdas nuevas
const DUR_EXIT   = 200   // ms — fade-out celdas que desaparecen 

// ─── Escala de color ──────────────────────────────────────────────────────────

const colorScale = d3.scaleLinear()
  .domain([-9.5, 0, 7.5])
  .range(['#e11d48', '#6b6660', '#22c55e'])
  .clamp(true)

function cagrToColor(cagrRel) {
  if (cagrRel === null || cagrRel === undefined) return '#3a3a3a'
  return colorScale(cagrRel)
}

const NEUTRAL_COLOR = '#2a2a2a'

function getFill(d, colorMode, highlight, highlightColor) {
  if (colorMode === 'cagr') return cagrToColor(d.data.cagr_rel)
  if (highlightColor && (!highlight || highlight.includes(d.data.sector))) return highlightColor
  return NEUTRAL_COLOR
}

// ─── Helpers de layout ────────────────────────────────────────────────────────

function buildLayout(data, W, H) {
  const root = d3.hierarchy({ children: data })
    .sum(d => d.peso || 0)
    .sort((a, b) => b.value - a.value)
  d3.treemap()
    .size([W, H])
    .padding(2)
    .paddingInner(3)
    .round(true)(root)
  return root
}

function layoutMap(root) {
  const map = {}
  root.leaves().forEach(d => {
    map[d.data.sector] = { x0: d.x0, y0: d.y0, x1: d.x1, y1: d.y1 }
  })
  return map
}

// ─── Etiquetas ────────────────────────────────────────────────────────────────

function renderLabels(cellG, colorMode, highlight) {
  cellG.selectAll('text').remove()

  cellG.each(function(d) {
    const cellW = d.x1 - d.x0
    const cellH = d.y1 - d.y0
    if (cellW < 50 || cellH < 28) return

    const hasHighlight = highlight && highlight.length > 0
    const isActive     = !hasHighlight || highlight.includes(d.data.sector)
    const textOpacity  = isActive ? 1 : 0.12
    const g            = d3.select(this)

    const maxChars = Math.floor(cellW / 6.5)
    let label = d.data.sector || ''
    if (label.length > maxChars && maxChars > 4) label = label.slice(0, maxChars - 1) + '…'

    const textColor = colorMode === 'cagr' ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.75)'
    const yName     = cellH > 50 ? 18 : cellH / 2 - 2

    g.append('text')
      .attr('x', 7).attr('y', yName)
      .attr('font-size', cellW > 120 ? '11px' : '9px')
      .attr('font-weight', '500')
      .attr('fill', textColor)
      .attr('opacity', 0)
      .text(label)
      .transition().duration(DUR_ENTER).delay(DUR_LAYOUT * 0.4)
      .attr('opacity', textOpacity)

    if (cellH > 44 && cellW > 60) {
      g.append('text')
        .attr('x', 7).attr('y', 33)
        .attr('font-size', '9px')
        .attr('fill', 'rgba(255,255,255,0.45)')
        .attr('opacity', 0)
        .text(`(${d.data.peso?.toFixed(1)}%)`)
        .transition().duration(DUR_ENTER).delay(DUR_LAYOUT * 0.5)
        .attr('opacity', textOpacity * 0.8)
    }

    if (colorMode === 'cagr' && cellH > 58 && cellW > 70 && d.data.cagr !== null) {
      const cagrStr = d.data.cagr > 0 ? `+${d.data.cagr.toFixed(1)}%` : `${d.data.cagr.toFixed(1)}%`
      g.append('text')
        .attr('x', 7).attr('y', cellH > 70 ? 47 : 44)
        .attr('font-size', '9px')
        .attr('fill', 'rgba(255,255,255,0.55)')
        .attr('opacity', 0)
        .text(`CAGR: ${cagrStr}`)
        .transition().duration(DUR_ENTER).delay(DUR_LAYOUT * 0.6)
        .attr('opacity', textOpacity * 0.7)
    }
  })
}

// ─── Componente ──────────────────────────────────────────────────────────────

export default function Treemap({ data, colorMode, highlight, highlightColor, zoomSector, interactive = false }) {
  const svgRef       = useRef(null)
  const containerRef = useRef(null)
  const prevLayout   = useRef({})
  const colorModeRef = useRef(colorMode)
  const [tooltip, setTooltip] = useState(null)

  const filteredData = useMemo(() => {
    if (!data) return []
    return data.filter(d => d.sector !== 'Total Industria' && d.sector !== 'Total Economia')
  }, [data])

  // ── useEffect 1: GEOMETRÍA Y COLOR ───────────────────────────────────────
  // Dispara cuando cambian los datos o el colorMode.
  // Gestiona enter/update/exit con transiciones de posición, tamaño y fill.
  useEffect(() => {
    if (!filteredData.length || !svgRef.current || !containerRef.current) return
    colorModeRef.current = colorMode

    const container = containerRef.current
    const W = container.clientWidth
    const H = container.clientHeight
    if (W === 0 || H === 0) return

    const svg = d3.select(svgRef.current)
    svg.attr('viewBox', `0 0 ${W} ${H}`)

    const root = buildLayout(filteredData, W, H)
    const prev = prevLayout.current
    const hasHighlight = highlight && highlight.length > 0

    // EXIT ─────────────────────────────────────────────────────────────────
    const cells = svg.selectAll('g.cell')
      .data(root.leaves(), d => d.data.sector)

    cells.exit()
      .transition().duration(DUR_EXIT)
      .attr('opacity', 0)
      .remove()

    // ENTER ────────────────────────────────────────────────────────────────
    const cellEnter = cells.enter()
      .append('g')
      .attr('class', 'cell')
      .attr('opacity', 0)
      .attr('transform', d => {
        const p = prev[d.data.sector]
        return p ? `translate(${p.x0},${p.y0})` : `translate(${d.x0},${d.y0})`
      })

    cellEnter.append('rect')
      .attr('rx', 3)
      .attr('stroke-width', 0.5)
      .attr('stroke', 'rgba(255,255,255,0.06)')
      .attr('width',  d => { const p = prev[d.data.sector]; return p ? Math.max(0, p.x1 - p.x0) : Math.max(0, d.x1 - d.x0) })
      .attr('height', d => { const p = prev[d.data.sector]; return p ? Math.max(0, p.y1 - p.y0) : Math.max(0, d.y1 - d.y0) })
      .attr('fill', d => getFill(d, colorMode, highlight, highlightColor))
      .attr('fill-opacity', d => {
        if (!hasHighlight) return 1
        return highlight.includes(d.data.sector) ? 1 : 0.12
      })

    // MERGE ────────────────────────────────────────────────────────────────
    const cellMerge = cellEnter.merge(cells)

    // Named 'fade' — runs concurrently with 'layout', no cancellation
    cellMerge
      .transition('fade').duration(DUR_ENTER)
      .attr('opacity', 1)

    // Named 'layout' — saved so we can call .end() on it directly
    const tLayout = cellMerge
      .transition('layout').duration(DUR_LAYOUT)
      .ease(d3.easeCubicInOut)
      .attr('transform', d => `translate(${d.x0},${d.y0})`)

    cellMerge.select('rect')
      .transition('layout').duration(DUR_LAYOUT)
      .ease(d3.easeCubicInOut)
      .attr('width',  d => Math.max(0, d.x1 - d.x0))
      .attr('height', d => Math.max(0, d.y1 - d.y0))
      .attr('fill', d => getFill(d, colorMode, highlight, highlightColor))
      .attr('fill-opacity', d => {
        if (!hasHighlight) return 1
        return highlight.includes(d.data.sector) ? 1 : 0.12
      })
      .attr('stroke', d => {
        if (colorMode === 'neutral' && hasHighlight && highlight.includes(d.data.sector)) {
          return 'rgba(255,255,255,0.35)'
        }
        return 'rgba(255,255,255,0.06)'
      })

    // Etiquetas después de que el layout termina — usa el tLayout existente, sin crear una transición nueva
    tLayout.end()
      .then(() => renderLabels(cellMerge, colorMode, highlight))
      .catch(() => {})

    prevLayout.current = layoutMap(root)

  }, [filteredData, colorMode, highlightColor]) // ← highlight intencionalmente ausente


  // ── useEffect 2: HIGHLIGHT ────────────────────────────────────────────────
  // Solo anima fill-opacity y opacidad de textos — no toca geometría.
  useEffect(() => {
    if (!svgRef.current) return

    const svg = d3.select(svgRef.current)
    const hasHighlight = highlight && highlight.length > 0
    const currentColorMode = colorModeRef.current

    svg.selectAll('g.cell').each(function(d) {
      if (!d?.data) return
      const isActive = !hasHighlight || highlight.includes(d.data.sector)
      const cellG = d3.select(this)

      cellG.select('rect')
        .transition().duration(DUR_OPACITY)
        .ease(d3.easeQuadOut)
        .attr('fill-opacity', isActive ? 1 : 0.12)
        .attr('stroke', () => {
          if (currentColorMode === 'neutral' && isActive && hasHighlight) {
            return 'rgba(255,255,255,0.35)'
          }
          return 'rgba(255,255,255,0.06)'
        })

      cellG.selectAll('text')
        .transition().duration(DUR_OPACITY)
        .ease(d3.easeQuadOut)
        .attr('opacity', isActive ? 1 : 0.12)
    })

  }, [highlight]) // ← SOLO highlight


  // ── useEffect 3: RESIZE ───────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current) return
    const observer = new ResizeObserver(() => {
      prevLayout.current = {}
      const container = containerRef.current
      if (!container || !svgRef.current || !filteredData.length) return
      const W = container.clientWidth
      const H = container.clientHeight
      if (W === 0 || H === 0) return

      const svg  = d3.select(svgRef.current)
      const root = buildLayout(filteredData, W, H)
      svg.attr('viewBox', `0 0 ${W} ${H}`)

      svg.selectAll('g.cell')
        .data(root.leaves(), d => d.data.sector)
        .attr('transform', d => `translate(${d.x0},${d.y0})`)
        .select('rect')
        .attr('width',  d => Math.max(0, d.x1 - d.x0))
        .attr('height', d => Math.max(0, d.y1 - d.y0))

      prevLayout.current = layoutMap(root)
    })
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [filteredData])


  // ── useEffect 4: ZOOM ────────────────────────────────────────────────────
  // Anima el viewBox para hacer zoom sobre un sector cuando zoomSector cambia.
  // Depende de filteredData para garantizar que prevLayout ya fue calculado.
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return

    const container = containerRef.current
    const W = container.clientWidth
    const H = container.clientHeight
    if (!W || !H) return

    const svg = d3.select(svgRef.current)

    let targetVB
    if (zoomSector && prevLayout.current[zoomSector]) {
      const { x0, y0, x1, y1 } = prevLayout.current[zoomSector]
      const pad = 20
      targetVB = [x0 - pad, y0 - pad, (x1 - x0) + pad * 2, (y1 - y0) + pad * 2]
    } else {
      targetVB = [0, 0, W, H]
    }

    const currentVBStr = svg.attr('viewBox')
    const currentVB = currentVBStr ? currentVBStr.split(' ').map(Number) : [0, 0, W, H]
    const interp = d3.interpolate(currentVB, targetVB)

    svg.transition('zoom')
      .duration(700)
      .ease(d3.easeCubicInOut)
      .attrTween('viewBox', () => t => interp(t).join(' '))

  }, [zoomSector, filteredData])


  // ── useEffect 5: TOOLTIP INTERACTIVO ────────────────────────────────────
  // Solo activo cuando interactive=true. Escucha mousemove/mouseleave sobre
  // los g.cell y actualiza el estado React del tooltip.
  useEffect(() => {
    if (!interactive || !svgRef.current) return

    const svg = d3.select(svgRef.current)

    svg.selectAll('g.cell')
      .style('cursor', 'crosshair')
      .on('mouseenter.tooltip', function(_event, d) {
        if (!d?.data) return
        const container = containerRef.current
        const rect = container.getBoundingClientRect()
        const cellCenterX = d.x0 + (d.x1 - d.x0) / 2
        const cellCenterY = d.y0 + (d.y1 - d.y0) / 2
        // Convertir coordenadas SVG a coordenadas del contenedor
        const svgEl = svgRef.current
        const vb = svgEl.viewBox.baseVal
        const scaleX = rect.width  / (vb.width  || rect.width)
        const scaleY = rect.height / (vb.height || rect.height)

        setTooltip({
          x: cellCenterX * scaleX,
          y: cellCenterY * scaleY,
          sector: d.data.sector,
          peso: d.data.peso,
          cagr: d.data.cagr,
          cagrRel: d.data.cagr_rel,
        })
      })
      .on('mouseleave.tooltip', function() {
        setTooltip(null)
      })

    return () => {
      svg.selectAll('g.cell')
        .on('mouseenter.tooltip', null)
        .on('mouseleave.tooltip', null)
    }
  }, [interactive, filteredData])


  // ── Posición inteligente del tooltip ─────────────────────────────────────
  // Evita que salga del contenedor empujándolo hacia adentro.
  function tooltipPosition(x, y) {
    const TW = 230, TH = 120, PAD = 12
    const container = containerRef.current
    const W = container?.clientWidth  || 600
    const H = container?.clientHeight || 400
    let tx = x + PAD
    let ty = y - TH / 2
    if (tx + TW > W - PAD) tx = x - TW - PAD
    if (ty < PAD)           ty = PAD
    if (ty + TH > H - PAD)  ty = H - TH - PAD
    return { left: tx, top: ty }
  }


  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />

      {/* Tooltip — solo visible en modo interactivo */}
      {interactive && tooltip && (() => {
        const pos = tooltipPosition(tooltip.x, tooltip.y)
        const diffPP = tooltip.cagrRel
        const isAbove = diffPP !== null && diffPP >= 0
        const diffStr = diffPP !== null
          ? `${diffPP >= 0 ? '+' : ''}${diffPP.toFixed(1)} pp ${isAbove ? 'por encima' : 'por debajo'}`
          : '—'
        const cagrStr = tooltip.cagr !== null
          ? `${tooltip.cagr >= 0 ? '+' : ''}${tooltip.cagr.toFixed(1)}% anual`
          : '—'

        return (
          <div style={{
            position: 'absolute',
            left: pos.left,
            top: pos.top,
            width: 230,
            background: '#161616',
            border: '0.5px solid rgba(255,255,255,0.15)',
            borderRadius: 10,
            padding: '12px 14px',
            pointerEvents: 'none',
            zIndex: 10,
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
            fontFamily: 'inherit',
          }}>
            {/* Nombre sector */}
            <div style={{
              fontSize: 12,
              fontWeight: 600,
              color: '#f0ede6',
              marginBottom: 10,
              lineHeight: 1.35,
            }}>
              {tooltip.sector}
            </div>

            {/* Peso */}
            <div style={rowStyle}>
              <span style={labelStyle}>Peso en la industria</span>
              <span style={valueStyle}>{tooltip.peso?.toFixed(1)}%</span>
            </div>

            {/* CAGR */}
            <div style={rowStyle}>
              <span style={labelStyle}>Crecimiento (CAGR)</span>
              <span style={valueStyle}>{cagrStr}</span>
            </div>

            {/* vs promedio */}
            <div style={{ ...rowStyle, borderBottom: 'none' }}>
              <span style={labelStyle}>vs. promedio industrial</span>
              <span style={{
                fontSize: 10,
                fontWeight: 500,
                padding: '2px 7px',
                borderRadius: 10,
                background: isAbove ? 'rgba(34,197,94,0.15)' : 'rgba(225,29,72,0.15)',
                color: isAbove ? '#4ade80' : '#fb7185',
              }}>
                {diffStr}
              </span>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

// ── Estilos del tooltip ───────────────────────────────────────────────────────
const rowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '4px 0',
  borderBottom: '0.5px solid rgba(255,255,255,0.06)',
  gap: 12,
}
const labelStyle = {
  fontSize: 11,
  color: 'rgba(255,255,255,0.4)',
  flexShrink: 0,
}
const valueStyle = {
  fontSize: 12,
  fontWeight: 500,
  color: '#f0ede6',
  fontVariantNumeric: 'tabular-nums',
}