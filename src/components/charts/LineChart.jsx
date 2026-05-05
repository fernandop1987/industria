import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

const LINE_COLORS = {
  'Total Industria': '#d1cfc8',
  'Total Economia': '#d1cfc8',
  'Industria manufacturera': '#d1cfc8',
  'Alimentos': '#22c55e',
  'Papel': '#4ade80',
  'Farmacéutica': '#86efac',
  'Fabricación vehículos y maquinaria': '#bbf7d0',
  'Minerales no metálicos': '#a3e635',
  'Cueros, textiles': '#e11d48',
  'Metal y derivados': '#fb7185',
  'Refinación petróleo': '#fda4af',
  'Instalación/reparación maquinaria': '#fecdd3',
  'Impresión y grabaciones': '#fda4af',
  'Bebidas': '#fb923c',
  'Químicos': '#fbbf24',
}

// Colors used when the line is in lineHighlight
const LINE_HIGHLIGHT_COLORS = {
  'Industria manufacturera': '#E07800',
  'Industria manuf.': '#E07800',
  'Total Economia': '#c4c0bc',
  'Total Economía': '#c4c0bc',
  'Total Industria': '#c4c0bc',
}

const LINE_DASH = {
  'Total Industria': '6 3',
  'Total Economia': '6 3',
  'Total Economía': '6 3',
  'Industria manufacturera': '6 3',
  'Industria manuf.': '6 3',
}

const LABEL_MAP = {
  'Fabricación vehículos y maquinaria': 'Vehículos/maq.',
  'Instalación/reparación maquinaria': 'Inst./rep. maq.',
  'Total Industria': 'Total industria',
  'Total Economia': 'Total economía',
  'Total Economía': 'Total economía',
  'Industria manufacturera': 'Industria manuf.',
  'Industria manuf.': 'Industria manuf.',
  'Salud, Educ. y otros': 'Salud/Educ.',
  'Serv. financieros': 'Serv. financ.',
  'Act. profesionales': 'Act. prof.',
  'Comercio y Aloj.': 'Comercio/Aloj.',
  'Transporte y TIC': 'Transporte/TIC',
}

const BG_COLOR = 'rgba(255,255,255,0.1)'
const LABEL_MIN_GAP = 13 // px — minimum vertical distance between end labels

export default function LineChart({ seriesData, lineGroups, lineHighlight, yMax }) {
  const svgRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!seriesData || !lineGroups?.length || !svgRef.current || !containerRef.current) return

    const container = containerRef.current
    const W = container.clientWidth
    const H = container.clientHeight
    const margin = { top: 30, right: 110, bottom: 44, left: 48 }
    const innerW = W - margin.left - margin.right
    const innerH = H - margin.top - margin.bottom

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    svg.attr('viewBox', `0 0 ${W} ${H}`)

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    // Collect all data points for selected groups
    const allPoints = lineGroups.flatMap(key => (seriesData[key] || []))
    if (!allPoints.length) return

    const yMin = Math.min(50, d3.min(allPoints, d => d.indice) * 0.96)
    const yTop = yMax != null
      ? yMax
      : Math.max(130, d3.max(allPoints, d => d.indice) * 1.04)

    const x = d3.scaleLinear()
      .domain(d3.extent(allPoints, d => d.año))
      .range([0, innerW])

    const y = d3.scaleLinear()
      .domain([yMin, yTop])
      .range([innerH, 0])

    // Clip path — lines exceeding yMax are hidden rather than drawn outside the chart
    const clipId = 'lc-clip'
    svg.append('defs').append('clipPath').attr('id', clipId)
      .append('rect').attr('x', 0).attr('y', 0).attr('width', innerW).attr('height', innerH)

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(y).tickSize(-innerW).tickFormat('').ticks(5))
      .call(gEl => {
        gEl.selectAll('line').attr('stroke', 'rgba(255,255,255,0.06)').attr('stroke-dasharray', '2 4')
        gEl.select('.domain').remove()
      })

    // Baseline 100
    g.append('line')
      .attr('x1', 0).attr('x2', innerW)
      .attr('y1', y(100)).attr('y2', y(100))
      .attr('stroke', 'rgba(255,255,255,0.2)')
      .attr('stroke-dasharray', '4 4')
      .attr('stroke-width', 0.75)

    g.append('text')
      .attr('x', innerW + 6)
      .attr('y', y(100))
      .attr('dy', '0.35em')
      .attr('font-size', '9px')
      .attr('fill', 'rgba(255,255,255,0.35)')
      .text('100')

    // X axis
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickFormat(d3.format('d')).ticks(7))
      .call(gEl => {
        gEl.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '10px')
        gEl.selectAll('line').attr('stroke', 'rgba(255,255,255,0.15)')
        gEl.select('.domain').attr('stroke', 'rgba(255,255,255,0.15)')
      })

    // Y axis
    g.append('g')
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => d))
      .call(gEl => {
        gEl.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '10px')
        gEl.selectAll('line').attr('stroke', 'rgba(255,255,255,0.1)')
        gEl.select('.domain').remove()
      })

    // Y label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerH / 2)
      .attr('y', -38)
      .attr('text-anchor', 'middle')
      .attr('font-size', '9px')
      .attr('fill', 'rgba(255,255,255,0.3)')
      .text('Índice (2018 = 100)')

    const lineGen = d3.line()
      .x(d => x(d.año))
      .y(d => y(d.indice))
      .curve(d3.curveMonotoneX)

    // Lines are drawn inside a clipped group so they don't overflow the chart area
    const linesG = g.append('g').attr('clip-path', `url(#${clipId})`)

    const bgGroups = lineHighlight ? lineGroups.filter(k => !lineHighlight.includes(k)) : []
    const fgGroups = lineHighlight ? lineGroups.filter(k => lineHighlight.includes(k)) : lineGroups

    // Background lines — no labels, no dots
    bgGroups.forEach(key => {
      const pts = seriesData[key]
      if (!pts?.length) return
      linesG.append('path')
        .datum(pts)
        .attr('fill', 'none')
        .attr('stroke', BG_COLOR)
        .attr('stroke-width', 0.75)
        .attr('d', lineGen)
    })

    // Foreground lines — collect label positions first so we can deconflict them
    const labelItems = []

    fgGroups.forEach(key => {
      const pts = seriesData[key]
      if (!pts?.length) return

      const color = lineHighlight
        ? (LINE_HIGHLIGHT_COLORS[key] || LINE_COLORS[key] || '#888')
        : (LINE_COLORS[key] || '#888')
      const dash = LINE_DASH[key]
      const isRef = !!LINE_DASH[key]

      linesG.append('path')
        .datum(pts)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', isRef ? 1.8 : 2)
        .attr('stroke-dasharray', dash || null)
        .attr('opacity', isRef ? 0.7 : 0.9)
        .attr('d', lineGen)

      const last = pts[pts.length - 1]
      const label = LABEL_MAP[key] || key
      labelItems.push({
        key, color, isRef,
        x: x(last.año) + 6,
        y: y(last.indice),
        label: label.length > 18 ? label.slice(0, 17) + '…' : label,
      })

      // Dots on data points (clipped with lines)
      if (!isRef) {
        linesG.selectAll(`.dot-${key.replace(/\W/g, '_')}`)
          .data(pts)
          .join('circle')
          .attr('cx', d => x(d.año))
          .attr('cy', d => y(d.indice))
          .attr('r', 2.5)
          .attr('fill', color)
          .attr('opacity', 0.7)
      }
    })

    // Deconflict end labels: sort by raw y, then push overlapping ones apart
    labelItems.sort((a, b) => a.y - b.y)
    for (let i = 1; i < labelItems.length; i++) {
      const prev = labelItems[i - 1]
      const curr = labelItems[i]
      if (curr.y - prev.y < LABEL_MIN_GAP) {
        curr.y = prev.y + LABEL_MIN_GAP
      }
    }

    // Draw end labels outside the clip group so they're never cropped
    labelItems.forEach(({ x: lx, y: ly, label, color, isRef }) => {
      g.append('text')
        .attr('x', lx)
        .attr('y', ly)
        .attr('dy', '0.35em')
        .attr('font-size', '9px')
        .attr('fill', color)
        .attr('opacity', isRef ? 0.7 : 0.85)
        .text(label)
    })

  }, [seriesData, lineGroups, lineHighlight, yMax])

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
    </div>
  )
}
