/**
 * steps.js
 * Each step defines:
 *   - id: unique identifier
 *   - chart: which chart to show ('treemap' | 'lineplot')
 *   - treemapMode: 'economia' | 'industria'
 *   - colorMode: 'neutral' | 'cagr'
 *   - highlight: array of sector names to highlight (dim others), or null
 *   - lineGroups: array of sector keys to show in lineplot, or null
 *   - heading + text: narrative content (JSX-safe strings, use ** for bold)
 */

export const STEPS = [
  // Step 0 — Economía completa, neutral
  {
    id: 0,
    chart: 'treemap',
    treemapMode: 'economia',
    lineMode: null,
    colorMode: 'neutral',
    highlight: null,
    highlightColor: null,
    zoomSector: null,
    lineGroups: null,
    label: 'Contexto',
    heading: 'Economía de servicios',
    text: 'Entre los sectores que componen la economía del Uruguay, aquellos asociados a servicios representan más del 60% del PIB, con un peso significativo de Salud & Educación (24,5%) y Comercio & Turismo (12,7%).',
  },

  // Step 1 — Economía, highlight industria con color naranja
  {
    id: 1,
    chart: 'treemap',
    treemapMode: 'economia',
    lineMode: null,
    colorMode: 'neutral',
    highlight: ['Industria manuf.'],
    highlightColor: '#E07800',
    zoomSector: null,
    lineGroups: null,
    label: 'Contexto',
    heading: 'Industria: 10,7% del PIB',
    text: 'La industria manufacturera representó en 2025 el 10,7% del PIB, ubicándose por debajo de economías más industrializadas, pero manteniendo aún un peso relevante.',
  },

  // Step 2 — Zoom sobre Industria manuf.
  {
    id: 2,
    chart: 'treemap',
    treemapMode: 'economia',
    lineMode: null,
    colorMode: 'neutral',
    highlight: ['Industria manuf.'],
    highlightColor: '#E07800',
    zoomSector: 'Industria manuf.',
    lineGroups: null,
    label: 'Contexto',
    heading: 'Importancia de la Industria',
    text: 'La industria manufacturera representa además algo menos del 10% del total de ocupados (ECH/INE 2025), y más del 70% de los bienes exportables del país (BCU).',
  },

  // Step 3 — Lineplot todos los sectores del PIB, highlight Economía e Industria
  {
    id: 3,
    chart: 'lineplot',
    treemapMode: null,
    lineMode: 'economia',
    colorMode: null,
    highlight: null,
    highlightColor: null,
    zoomSector: null,
    lineSource: 'economia',
    lineGroups: [
      'Adm. pública', 'Act. profesionales', 'Agropecuario', 'Comercio y Aloj.',
      'Construcción', 'Energía', 'Impuestos netos', 'Salud, Educ. y otros',
      'Serv. financieros', 'Transporte y TIC',
      'Total Economía', 'Industria manuf.',
    ],
    lineHighlight: ['Total Economía', 'Industria manuf.'],
    label: 'Evolución',
    heading: '¿Estancamiento de la Industria?',
    text: 'Si bien hubo una leve recuperación del sector luego de la pandemia, el crecimiento promedio se ubicó incluso por debajo del total de la economía.',
  },

  // Step 4 — Treemap industria, neutral naranja
  {
    id: 4,
    chart: 'treemap',
    treemapMode: 'industria',
    lineMode: null,
    colorMode: 'neutral',
    highlight: null,
    highlightColor: '#E07800',
    zoomSector: null,
    lineGroups: null,
    label: 'Composición',
    heading: 'Sectores industriales',
    text: 'Sin embargo, la industria está compuesta por diversos sectores, con pesos distintos. Mientras que la industria de **Alimentos** representa casi el **40% del total**, el resto de los sectores tienen un peso considerablemente menor.',
  },

  // Step 5 — Treemap industria, color CAGR
  {
    id: 5,
    chart: 'treemap',
    treemapMode: 'industria',
    lineMode: null,
    colorMode: 'cagr',
    highlight: null,
    highlightColor: null,
    zoomSector: null,
    lineGroups: null,
    interactive: true,
    label: 'Composición',
    heading: 'Desempeños desiguales',
    text: 'Según la evolución del Índice de Volumen Físico (IVF), aquellos sectores con una mayor tasa de crecimiento anual (CAGR) aparecen destacados en verde, mientras que aquellos con crecimiento nulo o negativo aparecen en rojo.',
  },

  // Step 6 — Highlight sectores con bajo desempeño
  {
    id: 6,
    chart: 'treemap',
    treemapMode: 'industria',
    lineMode: null,
    colorMode: 'cagr',
    highlight: ['Cueros, textiles', 'Metal y derivados', 'Refinación petróleo', 'Instalación/reparación maquinaria', 'Impresión y grabaciones', 'Otras industrias', 'Bebidas', 'Químicos'],
    highlightColor: null,
    zoomSector: null,
    lineGroups: null,
    interactive: true,
    label: 'Rezagados',
    heading: 'Sectores estancados o en declive',
    text: 'Los casos más notorios fueron **Cueros y textiles** que perdió el 40% de su volumen en 7 años (–7,4% anual) y  **Metal y derivados** que perdió el 30% de su volumen (-5,1% anual). Otras industrias importantes como Bebidas y Químicos permanecen estancadas con un crecimiento cercano a cero.',
  },

  // Step 7 — Lineplot sectores mal desempeño
  {
    id: 7,
    chart: 'lineplot',
    treemapMode: null,
    lineMode: 'industria',
    colorMode: null,
    highlight: null,
    highlightColor: null,
    zoomSector: null,
    lineGroups: [
      'Alimentos', 'Bebidas', 'Caucho y plástico', 'Cueros, textiles',
      'Equipo eléctrico, electrónico e informático', 'Fabricación vehículos y maquinaria',
      'Farmacéutica', 'Impresión y grabaciones', 'Instalación/reparación maquinaria',
      'Madera y muebles', 'Metal y derivados', 'Minerales no metálicos',
      'Otras industrias', 'Papel', 'Químicos', 'Refinación petróleo',
      'Total Industria',
    ],
    lineHighlight: ['Total Industria', 'Cueros, textiles', 'Metal y derivados', 'Refinación petróleo', 'Químicos', 'Bebidas'],
    yMax: 200,
    label: 'Rezagados',
    heading: 'Caídas estructurales',
    text: 'Si bien hay una caída generalizada de todos los sectores durante la pandemia, los sectores más críticos como Cueros y textiles, Metal y derivados, muestran caídas más estructurales que explican gran parte del estancamiento de la industria.',
  },

  // Step 8 — Highlight sectores con buen desempeño
  {
    id: 8,
    chart: 'treemap',
    treemapMode: 'industria',
    lineMode: null,
    colorMode: 'cagr',
    highlight: ['Fabricación vehículos y maquinaria', 'Papel', 'Alimentos', 'Farmacéutica', 'Minerales no metálicos'],
    highlightColor: null,
    zoomSector: null,
    lineGroups: null,
    interactive: true,
    label: 'Líderes',
    heading: 'Sectores en crecimiento',
    text: 'Al mismo tiempo, hay sectores de la industria con buen desempeño en los últimos años. **Fabricación de vehículos y maquinaria** creció al 8,9% anual. **Papel** lo hizo al 5,8%, impulsado por la expansión de la producción de celulosa. Le siguen Alimentos, Farmacéutica y Minerales no metálicos.',
  },

  // Step 9 — Lineplot sectores buen desempeño
  {
    id: 9,
    chart: 'lineplot',
    treemapMode: null,
    lineMode: 'industria',
    colorMode: null,
    highlight: null,
    highlightColor: null,
    zoomSector: null,
    lineGroups: [
      'Alimentos', 'Bebidas', 'Caucho y plástico', 'Cueros, textiles',
      'Equipo eléctrico, electrónico e informático', 'Fabricación vehículos y maquinaria',
      'Farmacéutica', 'Impresión y grabaciones', 'Instalación/reparación maquinaria',
      'Madera y muebles', 'Metal y derivados', 'Minerales no metálicos',
      'Otras industrias', 'Papel', 'Químicos', 'Refinación petróleo',
      'Total Industria',
    ],
    lineHighlight: ['Total Industria', 'Fabricación vehículos y maquinaria', 'Papel', 'Alimentos', 'Farmacéutica'],
    label: 'Líderes',
    heading: 'Trayectorias de los sectores líderes',
    text: '**Alimentos** muestra crecimiento continuo. El sector de **Vehículos y maquinaria**, aunque pequeño, registra una gran expansión luego de la pandemia. **Papel** y **Farmacéutica**, aunque con trayectorias un poco más irregulares, también tuvieron buenos desempeños.',
  },
]

export const TOTAL_STEPS = STEPS.length
