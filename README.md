# ¿Hacia dónde avanza la Industria en Uruguay?

Un proyecto de visualización de datos scrollytelling sobre la evolución de la industria manufacturera en Uruguay entre 2018 y 2025.

**[Ver proyecto →](https://industria-scrolly.netlify.app)**

---

## Sobre el proyecto

La visualización explora tres preguntas:

- ¿Cuánto pesa la industria manufacturera en la economía uruguaya?
- ¿Cómo fue su desempeño en los últimos siete años?
- ¿Ese desempeño fue igual en todos sus sectores?

A través de treemaps y gráficos de líneas activados por scroll, se muestra cómo el agregado industrial esconde trayectorias muy distintas: desde sectores que perdieron más del 30% de su volumen (Cueros y textiles, Metales) hasta sectores con crecimiento sostenido orientado a la exportación (Papel/celulosa, Vehículos y maquinaria, Farmacéutica).

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| UI | React 19 |
| Visualizaciones | D3.js v7 |
| Scroll triggers | Scrollama 3 |
| Build | Vite |
| Deploy | Netlify |

La preparación de los datos se realizó con **Python / Jupyter notebooks** a partir de fuentes del Banco Central del Uruguay (BCU) y el INE.

---

## Estructura del proyecto

```
src/
├── App.jsx                  # Composición principal y carga de datos
├── components/
│   ├── StickyChart.jsx      # Contenedor sticky con crossfade entre charts
│   └── charts/
│       ├── Treemap.jsx      # Treemap D3 con zoom, highlight y tooltips
│       └── LineChart.jsx    # Gráfico de líneas con contexto y highlights
├── data/
│   └── steps.js             # Configuración de cada paso del scrolly
├── hooks/
│   └── useScrollama.js      # Hook de integración con Scrollama
└── styles/
    ├── global.css
    └── scrolly.css

public/data/
├── cuentas_nacionales.json  # Composición del PIB por sector (treemap economía)
├── sectores_industria.json  # Composición de la industria (treemap industria)
├── series_temporales.json   # IVF por sector industrial 2018–2025
└── series_economia.json     # IVF por sector del PIB 2018–2025
```

---

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173).

```bash
npm run build    # build de producción en /dist
npm run preview  # previsualizar el build
```

---

## Fuentes de datos

- **Banco Central del Uruguay (BCU)** — Cuentas Nacionales
- **Instituto Nacional de Estadística (INE)** — Índice de Volumen Físico de la Industria Manufacturera (IVF) y Encuesta Continua de Hogares 2025
- Período cubierto: 2018–2025
- Elaboración propia

---

## Contacto

**ABCData** · [abcdata-studio.com](https://abcdata-studio.com) · contacto@abcdata-studio.com
