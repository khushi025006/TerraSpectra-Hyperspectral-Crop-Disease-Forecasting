import { useState, useEffect } from 'react'
import SymptomAnalysis from './SymptomAnalysis'
import PlantMonitoring from './PlantMonitoring'
import CaptureConditions from './CaptureConditions'
import Reports from './Reports'
import DiseaseForecasting from './DiseaseForecasting'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import {
  LayoutDashboard, ScanEye, Image, Activity, Leaf,
  Microscope, TrendingUp, FileText, Bell, Search,
  ChevronDown, ChevronLeft, ChevronRight, Menu,
  Sprout, Database, CalendarDays, Download,
  ArrowUpRight, CircleCheck, Clock3, AlertCircle,
  FlaskConical, X,
} from 'lucide-react'
import HyperspectralAnalysis from './HyperspectralAnalysis'
import './App.css'
import RGBImageAnalysis from './RGBImageAnalysis'
const navigation = [
  {
    title: 'COMMAND',
    items: [{ label: 'Dashboard Overview', icon: LayoutDashboard }],
  },
  {
    title: 'IMAGING LAB',
    items: [
      { label: 'Hyperspectral Analysis', icon: ScanEye },
      { label: 'RGB Image Analysis', icon: Image },
      { label: 'Symptom Analysis', icon: Microscope },
    ],
  },
  {
    title: 'FIELD INTELLIGENCE',
    items: [
      { label: 'Plant Monitoring', icon: Leaf },
      { label: 'Capture Conditions', icon: Activity },
      { label: 'Disease Forecasting', icon: TrendingUp },
    ],
  },
  {
    title: 'OUTPUT',
    items: [{ label: 'Reports', icon: FileText }],
  },
]

const metrics = [
  {
    label: 'MONITORED PLANTS',
    value: '11',
    description: 'Across 3 plant groups',
    icon: Sprout,
    color: '#10B981',
    background: '#ECFDF5',
  },
  {
    label: 'IMAGES CAPTURED',
    value: '247',
    description: 'Trial 4 dataset records',
    icon: Image,
    color: '#6366F1',
    background: '#EEF2FF',
  },
  {
    label: 'PLANT-DAY RECORDS',
    value: '71',
    description: 'Temporal observations',
    icon: CalendarDays,
    color: '#0891B2',
    background: '#ECFEFF',
  },
  {
    label: 'LEAF-PART RECORDS',
    value: '245',
    description: 'Daily aggregated records',
    icon: Database,
    color: '#D97706',
    background: '#FFFBEB',
  },
]

function Sidebar({ activePage, setActivePage, collapsed, setCollapsed }) {
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="brand">
        <div className="brand-icon">
          <Sprout size={25} />
        </div>

        {!collapsed && (
          <div>
            <h2>TerraSpectra</h2>
            <span>AI INTELLIGENCE</span>
          </div>
        )}

        <button
          className="collapse-button"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </div>

      <div className="sidebar-content">
        {navigation.map((group) => (
          <div className="nav-group" key={group.title}>
            {!collapsed && <p className="nav-heading">{group.title}</p>}
            {group.items.map((item) => {
              const Icon = item.icon
              const active = activePage === item.label

              return (
                <button
                  key={item.label}
                  title={collapsed ? item.label : ''}
                  className={`nav-item ${active ? 'nav-active' : ''}`}
                  onClick={() => setActivePage(item.label)}
                >
                  <Icon size={19} />
                  {!collapsed && <span>{item.label}</span>}
                  {active && !collapsed && <span className="active-indicator" />}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {!collapsed && (
        <div className="sidebar-footer">
          <div className="footer-icon">
            <FlaskConical size={19} />
          </div>
          <div>
            <strong>Research Workspace</strong>
            <span>TerraSpectra v1.0</span>
          </div>
        </div>
      )}
    </aside>
  )
}

function Header({ activePage, onMenu }) {
  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onMenu}>
        <Menu size={21} />
      </button>

      <div className="breadcrumb">
        <span>Workspace</span>
        <ChevronRight size={15} />
        <strong>{activePage}</strong>
      </div>

      <div className="topbar-actions">
        <label className="search-box">
          <Search size={17} />
          <input placeholder="Search plants, images..." />
          <kbd>⌘ K</kbd>
        </label>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="profile">
          <div className="avatar">TS</div>
          <div className="profile-info">
            <strong>Researcher</strong>
            <span>Administrator</span>
          </div>
          <ChevronDown size={15} />
        </div>
      </div>
    </header>
  )
}

function FilterBar() {
  return (
    <div className="filter-bar">
      <div className="filter-item">
        <span className="filter-label">DATASET</span>
        <button className="filter-select">
          <Database size={15} />
          Trial 4 Dataset
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="filter-divider" />

      <div className="filter-item">
        <span className="filter-label">DATE RANGE</span>
        <button className="filter-select">
          <CalendarDays size={15} />
          All observation dates
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="filter-divider" />

      <div className="filter-item">
        <span className="filter-label">PLANT GROUP</span>
        <button className="filter-select">
          All Groups
          <ChevronDown size={14} />
        </button>
      </div>

      <button className="export-button" onClick={() => window.print()}>
        <Download size={16} />
        Export Snapshot
      </button>
    </div>
  )
}

function MetricCard({ metric }) {
  const Icon = metric.icon

  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{metric.label}</span>
        <div
          className="metric-icon"
          style={{ color: metric.color, background: metric.background }}
        >
          <Icon size={20} />
        </div>
      </div>

      <div className="metric-value">{metric.value}</div>
      <div className="metric-description">{metric.description}</div>
    </article>
  )
}

function EmptyAnalysis({ icon: Icon, title, description }) {
  return (
    <div className="empty-analysis">
      <div className="empty-icon">
        <Icon size={25} />
      </div>
      <strong>{title}</strong>
      <p>{description}</p>
      <span className="data-status">
        <Clock3 size={13} /> Awaiting data integration
      </span>
    </div>
  )
}

function PlantGroupChart({ data }) {
  return (
    <div style={{ width: '100%', height: 230, marginTop: 20 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 25, left: 5, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            stroke="#E2E8F0"
          />

          <XAxis
            type="number"
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94A3B8', fontSize: 10 }}
          />

          <YAxis
            type="category"
            dataKey="group"
            width={85}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#475569', fontSize: 10 }}
          />

          <Tooltip
            formatter={(value) => [`${value} images`, 'Records']}
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              fontSize: '11px',
            }}
          />

          <Bar
            dataKey="images"
            fill="#10B981"
            radius={[0, 6, 6, 0]}
            barSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function TemporalSymptomChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div
        style={{
          padding: '35px 10px',
          textAlign: 'center',
          color: '#64748B',
        }}
      >
        Temporal symptom data is loading or unavailable.
      </div>
    )
  }

  return (
    <div style={{ width: '100%', height: 290, marginTop: 18 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 10, right: 18, left: 0, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />

          <XAxis
            dataKey="Date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748B', fontSize: 10 }}
            tickFormatter={(value) => {
              const date = new Date(`${value}T00:00:00`)

              return Number.isNaN(date.getTime())
                ? value
                : date.toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })
            }}
          />

          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748B', fontSize: 10 }}
            tickFormatter={(value) => `${value}%`}
          />

          <Tooltip
            labelFormatter={(value) => `Date: ${value}`}
            formatter={(value, name) => [
              `${Number(value).toFixed(2)}%`,
              name,
            ]}
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              fontSize: '12px',
            }}
          />

          <Legend
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
          />

          <Line
            type="monotone"
            dataKey="Green_Percentage"
            name="Green"
            stroke="#10B981"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />

          <Line
            type="monotone"
            dataKey="Yellow_Percentage"
            name="Yellow"
            stroke="#EAB308"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />

          <Line
            type="monotone"
            dataKey="Brown_Percentage"
            name="Brown"
            stroke="#A16207"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function DatasetValidationSummary({ validation }) {
  const validationItems = [
    {
      label: 'Total observation sequences',
      value: validation.total_sequences,
      icon: Database,
      color: '#6366F1',
      background: '#EEF2FF',
    },
    {
      label: 'Image-count checks passed',
      value: `${validation.image_count_matches} / ${validation.total_sequences}`,
      icon: CircleCheck,
      color: '#059669',
      background: '#ECFDF5',
    },
    {
      label: 'Date-count checks passed',
      value: `${validation.date_count_matches} / ${validation.total_sequences}`,
      icon: CircleCheck,
      color: '#059669',
      background: '#ECFDF5',
    },
    {
      label: 'Repeated captures',
      value: validation.repeated_captures,
      icon: Clock3,
      color: '#D97706',
      background: '#FFFBEB',
    },
  ]

  return (
    <section className="dashboard-card validation-card">
      <div className="card-heading">
        <div>
          <div className="card-title">Dataset Validation Summary</div>
          <div className="card-subtitle">
            Quality checks across {validation.total_sequences} observation sequences
          </div>
        </div>

        <CircleCheck size={20} className="heading-icon" />
      </div>

      <div className="validation-grid">
        {validationItems.map((item) => {
          const Icon = item.icon

          return (
            <div className="validation-item" key={item.label}>
              <div
                className="validation-icon"
                style={{
                  color: item.color,
                  background: item.background,
                }}
              >
                <Icon size={19} />
              </div>

              <div>
                <div className="validation-value">{item.value}</div>
                <div className="validation-label">{item.label}</div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="validation-note">
        <AlertCircle size={15} />
        <span>
          {validation.image_count_mismatches} image-count mismatches and{' '}
          {validation.date_count_mismatches} date-count mismatches were found.
          {' '}{validation.repeated_captures} repeated captures were recorded during the audit.
        </span>
      </div>
    </section>
  )
}

function DashboardOverview({ dashboardData, temporalData, spectralData }) {
  const topSpectralBands = spectralData
    .filter((item) => item.rank === 1)
    .sort((a, b) => a.image_id - b.image_id)
    .map((item) => ({
      id: String(item.image_id),
      band: item.band,
      std: item.std,
    }))

  const maxSpectralStd = Math.max(
    ...topSpectralBands.map((item) => item.std),
    0.00001
  )

  const dynamicMetrics = [
    {
      ...metrics[0],
      value: dashboardData.dataset.monitored_plants,
      description: `Across ${dashboardData.dataset.plant_groups} plant groups`,
    },
    {
      ...metrics[1],
      value: dashboardData.dataset.total_images,
      description: `${dashboardData.dataset.name} records`,
    },
    {
      ...metrics[2],
      value: dashboardData.dataset.plant_day_records,
      description: 'Temporal observations',
    },
    {
      ...metrics[3],
      value: dashboardData.dataset.leaf_part_records,
      description: 'Daily aggregated records',
    },
  ]

  return (
    <>
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="status-dot" />
            AGRICULTURAL INTELLIGENCE PLATFORM
          </div>

          <h1>Dashboard Overview</h1>

          <p>
            Monitor crop health, explore spectral patterns and understand
            temporal plant behaviour.
          </p>
        </div>

        <div className="date-badge">
          <CalendarDays size={16} />
          Trial 4 · April – August 2025
        </div>
      </section>

      <section className="metrics-grid">
        {dynamicMetrics.map((metric) => (
          <MetricCard metric={metric} key={metric.label} />
        ))}
      </section>

      <DatasetValidationSummary validation={dashboardData.validation} />

      <section className="analysis-grid">
        <article className="dashboard-card main-analysis">
          <div className="card-heading">
            <div>
              <div className="card-title">Plant Health Trajectory</div>
              <div className="card-subtitle">
                Temporal monitoring across plant groups
              </div>
            </div>

            <button className="more-button">
              View analysis <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="card-subtitle" style={{ marginTop: '8px' }}>
            Exploratory colour-region percentages for Plant 028, Leaf 2, Part 7
          </div>

          <TemporalSymptomChart data={temporalData} />

          <div className="notice-box">
            <AlertCircle size={16} />
            <span>
              Colour percentages are exploratory RGB observations, not a
              validated disease-severity score or diagnosis.
            </span>
          </div>
        </article>

        <article className="dashboard-card severity-card">
          <div className="card-heading">
            <div>
              <div className="card-title">Plant Group Distribution</div>
              <div className="card-subtitle">Dataset composition</div>
            </div>
          </div>

          <PlantGroupChart data={dashboardData.plant_group_distribution} />

          <div className="group-total">
            <span>Total image records</span>
            <strong>{dashboardData?.dataset?.total_images || 247}</strong>
          </div>

          <div className="notice-box">
            <AlertCircle size={16} />
            <span>
              Group distribution represents dataset records, not disease severity.
            </span>
          </div>
        </article>
      </section>

      <section className="analysis-grid lower-grid">
        <article className="dashboard-card">
          <div className="card-heading">
            <div>
              <div className="card-title">Hyperspectral Intelligence</div>
              <div className="card-subtitle">Spectral signature exploration</div>
            </div>

            <ScanEye size={20} className="heading-icon" />
          </div>

          <div style={{ marginTop: '22px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '12px',
              }}
            >
              {[
                {
                  label: 'CAMERA SYSTEM',
                  value: 'Specim IQ',
                  detail: 'Hyperspectral camera',
                },
                {
                  label: 'SPECTRAL BANDS',
                  value: '204',
                  detail: 'Bands per cube',
                },
                {
                  label: 'IMAGE DIMENSIONS',
                  value: '512 × 512',
                  detail: 'Spatial resolution',
                },
                {
                  label: 'AVAILABLE CUBES',
                  value: '3',
                  detail: '1797, 1827, 1855',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '14px',
                  }}
                >
                  <span style={{ fontSize: '11px', color: '#64748B' }}>
                    {item.label}
                  </span>

                  <h3 style={{ margin: '8px 0', color: '#1E293B' }}>
                    {item.value}
                  </h3>

                  <span style={{ fontSize: '11px', color: '#64748B' }}>
                    {item.detail}
                  </span>
                </div>
              ))}
            </div>

            <h4 style={{ marginTop: '24px', color: '#1E293B' }}>
              Top Variable Spectral Bands
            </h4>

            <p style={{ fontSize: '12px', color: '#64748B' }}>
              Highest pixel-level standard deviation in each cube.
            </p>

            {topSpectralBands.length > 0 ? (
              topSpectralBands.map((item) => (
                <div key={item.id} style={{ margin: '18px 0' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      marginBottom: '7px',
                    }}
                  >
                    <strong>
                      Image {item.id} · Band {item.band}
                    </strong>

                    <span>{item.std.toFixed(5)}</span>
                  </div>

                  <div
                    style={{
                      height: '9px',
                      background: '#E2E8F0',
                      borderRadius: '10px',
                    }}
                  >
                    <div
                      style={{
                        width: `${(item.std / maxSpectralStd) * 100}%`,
                        height: '9px',
                        background: '#6366F1',
                        borderRadius: '10px',
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: '12px', color: '#64748B', marginTop: '15px' }}>
                Loading spectral results...
              </p>
            )}

            <h4 style={{ marginTop: '24px', color: '#1E293B' }}>
              Known RGB Wavelength Mapping
            </h4>

            {[
              {
                name: 'Red',
                band: 70,
                wavelength: '598.60 nm',
                color: '#EF4444',
              },
              {
                name: 'Green',
                band: 53,
                wavelength: '548.55 nm',
                color: '#10B981',
              },
              {
                name: 'Blue',
                band: 19,
                wavelength: '449.35 nm',
                color: '#3B82F6',
              },
            ].map((item) => (
              <div
                key={item.name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: item.color, fontWeight: '600' }}>
                  {item.name}
                </span>

                <span>
                  Band {item.band} · {item.wavelength}
                </span>
              </div>
            ))}

            <div className="notice-box" style={{ marginTop: '18px' }}>
              <AlertCircle size={16} />
              <span>
                Spectral variability is not a confirmed disease indicator.
                Exact wavelength calibration for all 204 bands is unavailable.
              </span>
            </div>
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading">
            <div>
              <div className="card-title">Recent Capture Sessions</div>
              <div className="card-subtitle">Dataset observation overview</div>
            </div>
          </div>

          <div className="capture-list">
            <div className="capture-row">
              <div className="capture-icon">
                <Image size={17} />
              </div>

              <div className="capture-info">
                <strong>Hyperspectral dataset</strong>
                <span>{dashboardData.dataset.total_images} metadata records</span>
              </div>

              <span className="capture-status validated">
                <CircleCheck size={13} /> Audited
              </span>
            </div>

            <div className="capture-row">
              <div className="capture-icon purple">
                <Activity size={17} />
              </div>

              <div className="capture-info">
                <strong>Plant-level analysis</strong>
                <span>{dashboardData.dataset.plant_day_records} daily records</span>
              </div>

              <span className="capture-status validated">
                <CircleCheck size={13} /> Complete
              </span>
            </div>

            <div className="capture-row">
              <div className="capture-icon amber">
                <FlaskConical size={17} />
              </div>

              <div className="capture-info">
                <strong>Symptom forecasting</strong>
                <span>Model validation pending</span>
              </div>

              <span className="capture-status pending">
                <Clock3 size={13} /> Pending
              </span>
            </div>
          </div>
        </article>
      </section>

      <footer className="dashboard-footer">
        <span>TerraSpectra AI · Agricultural Intelligence</span>
        <span>Research dataset · Trial 4</span>
      </footer>
    </>
  )
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard Overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const [dashboardData, setDashboardData] = useState(null)
  const [dataError, setDataError] = useState('')
  const [temporalData, setTemporalData] = useState([])
  const [spectralData, setSpectralData] = useState([])
  const [rgbData, setRgbData] = useState([])
  const [plantData, setPlantData] = useState([])
const [leafPartData, setLeafPartData] = useState([])
const [conditionData, setConditionData] = useState([])
const [weatherData, setWeatherData] = useState([])
const [modelMetrics, setModelMetrics] = useState([])
const [plantWiseMetrics, setPlantWiseMetrics] = useState([])
const [modelPredictions, setModelPredictions] = useState([])
  useEffect(() => {
    // Load dashboard summary JSON
    fetch('/data/dashboard_summary.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load dashboard data.')
        }

        return response.json()
      })
      .then((data) => {
        setDashboardData(data)
        console.log('TerraSpectra dashboard data loaded:', data)
      })
      .catch((error) => {
        setDataError(error.message)
        console.error('Dashboard data error:', error)
      })

    // Load hyperspectral CSV
    fetch('/data/top_variable_bands.csv')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load hyperspectral data.')
        }

        return response.text()
      })
      .then((csvText) => {
        const rows = csvText.trim().split(/\r?\n/)

        if (rows.length < 2) {
          throw new Error('Hyperspectral CSV has no data rows.')
        }

        const headers = rows[0].split(',').map((header) => header.trim())

        const parsedData = rows
          .slice(1)
          .map((row) => {
            const values = row.split(',')
            const record = {}

            headers.forEach((header, index) => {
              record[header] = values[index]?.trim() ?? ''
            })

            return {
              ...record,
              image_id: Number(record.image_id),
              band: Number(record.band),
              mean: Number(record.mean),
              std: Number(record.std),
              rank: Number(record.rank),
            }
          })
          .filter((record) =>
            Number.isFinite(record.image_id) &&
            Number.isFinite(record.band) &&
            Number.isFinite(record.std) &&
            Number.isFinite(record.rank)
          )

        setSpectralData(parsedData)

        console.log('Hyperspectral data loaded:', parsedData)
      })
      .catch((error) => {
        console.error('Hyperspectral data error:', error)
      })

    // Load temporal symptom CSV
    fetch('/data/temporal_symptom_results.csv')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load temporal symptom data.')
        }

        return response.text()
      })
      .then((csvText) => {
        const rows = csvText.trim().split(/\r?\n/)

        if (rows.length < 2) {
          throw new Error('Temporal symptom CSV has no observation rows.')
        }

        const headers = rows[0].split(',').map((header) => header.trim())

        const parsedData = rows
          .slice(1)
          .map((row) => {
            const values = row.split(',')
            const record = {}

            headers.forEach((header, index) => {
              record[header] = values[index]?.trim() ?? ''
            })

            return {
              ...record,
              Green_Percentage: Number(record.Green_Percentage),
              Yellow_Percentage: Number(record.Yellow_Percentage),
              Brown_Percentage: Number(record.Brown_Percentage),
            }
          })
          .filter((record) => record.Date)

        parsedData.sort((a, b) => a.Date.localeCompare(b.Date))

        setTemporalData(parsedData)

        console.log('Temporal symptom data loaded:', parsedData)
      })
      .catch((error) => {
        console.error('Temporal data error:', error)
      })
      // Load comparative RGB feature dataset
fetch('/data/comparative_rgb_features.csv')
  .then((response) => {
    if (!response.ok) {
      throw new Error('Unable to load RGB feature data.')
    }

    return response.text()
  })
  .then((csvText) => {
    const rows = csvText.trim().split(/\r?\n/)

    if (rows.length < 2) {
      throw new Error('RGB CSV has no data rows.')
    }

    const headers = rows[0].split(',').map((header) => header.trim())

    const parsedData = rows.slice(1).map((row) => {
      const values = row.split(',')
      const record = {}

      headers.forEach((header, index) => {
        record[header] = values[index]?.trim() ?? ''
      })

      return record
    })

    const numericFields = [
      'image_id',
      'image_height', 
      'image_width',
      'red_mean',
      'red_std',
      'red_median',
      'green_mean', 
      'green_std', 
      'green_median',
      'blue_mean', 
      'blue_std', 
      'blue_median',
      'hue_mean', 
      'saturation_mean', 
      'value_mean',
      'green_pixel_percent', 
      'yellow_pixel_percent',
      'brown_pixel_percent', 
      'brightness_mean',
      'brightness_std', 
      'texture_laplacian_variance',
      'edge_pixel_percent',
    ]

    const finalData = parsedData.map((record) => {
      numericFields.forEach((field) => {
        record[field] = Number(record[field])
      })

      return record
    })

    setRgbData(finalData)

    console.log('RGB feature data loaded:', finalData.length)
  })
  .catch((error) => {
    console.error('RGB data error:', error)
  })

      // Load plant-level monitoring dataset
    fetch('/data/plant_daily_summary.csv')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load plant monitoring data.')
        }
        return response.text()
      })
      .then((csvText) => {
        const rows = csvText.trim().split(/\r?\n/)
        const headers = rows[0].split(',').map((header) => header.trim())

        const parsedData = rows.slice(1).map((row) => {
          const values = row.split(',')
          const record = {}

          headers.forEach((header, index) => {
            record[header] = values[index]?.trim() ?? ''
          })

          return record
        })

        const numericFields = headers.filter((field) =>
          field !== 'plant_group' &&
          field !== 'plant' &&
          field !== 'trial' &&
          field !== 'date' &&
          field !== 'weather'
        )

        parsedData.forEach((record) => {
          numericFields.forEach((field) => {
            record[field] = Number(record[field])
          })
        })

        setPlantData(parsedData)
        console.log('Plant monitoring data loaded:', parsedData.length)
      })
      .catch((error) => {
        console.error('Plant monitoring data error:', error)
      })

    // Load leaf-part monitoring dataset
    fetch('/data/leaf_part_daily_summary.csv')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load leaf-part monitoring data.')
        }
        return response.text()
      })
      .then((csvText) => {
        const rows = csvText.trim().split(/\r?\n/)
        const headers = rows[0].split(',').map((header) => header.trim())

        const parsedData = rows.slice(1).map((row) => {
          const values = row.split(',')
          const record = {}

          headers.forEach((header, index) => {
            record[header] = values[index]?.trim() ?? ''
          })

          return record
        })

        const numericFields = headers.filter((field) =>
          !['plant_group', 'plant', 'trial', 'leaf', 'part', 'date', 'weather', 'image_ids'].includes(field)
        )

        parsedData.forEach((record) => {
          numericFields.forEach((field) => {
            record[field] = Number(record[field])
          })
        })

        setLeafPartData(parsedData)
        console.log('Leaf-part monitoring data loaded:', parsedData.length)
      })
      .catch((error) => {
        console.error('Leaf-part monitoring data error:', error)
      })

    // Load capture condition correlations
    fetch('/data/capture_condition_correlations.csv')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load capture condition data.')
        }
        return response.text()
      })
      .then((csvText) => {
        const lines = csvText.trim().split('\n')
        const headers = lines[0].split(',')

        const rows = lines.slice(1).map((line) => {
          const values = line.split(',')
          return Object.fromEntries(
            headers.map((header, index) => [
              header.trim(),
              values[index]?.trim(),
            ])
          )
        })

        setConditionData(rows)
        console.log('Capture condition data loaded:', rows)
      })
      .catch((error) => console.error(error))

    // Load weather brightness summary
    fetch('/data/weather_brightness_summary.csv')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load weather data.')
        }
        return response.text()
      })
      .then((csvText) => {
        const lines = csvText.trim().split('\n')
        const headers = lines[0].split(/\s+/)
        console.log('Weather CSV loaded:', csvText)
      })
      .catch((error) => console.error(error))

    // CSV parser (supports quoted values and spaces)
    const parseCSV = (csvText) => {
      const lines = csvText.trim().split(/\r?\n/)

      const parseLine = (line) => {
        const values = []
        let value = ''
        let insideQuotes = false

        for (let i = 0; i < line.length; i++) {
          const char = line[i]

          if (char === '"') {
            if (insideQuotes && line[i + 1] === '"') {
              value += '"'
              i++
            } else {
              insideQuotes = !insideQuotes
            }
          } else if (char === ',' && !insideQuotes) {
            values.push(value.trim())
            value = ''
          } else {
            value += char
          }
        }

        values.push(value.trim())
        return values
      }

      const headers = parseLine(lines[0])

      return lines.slice(1).filter(Boolean).map((line) => {
        const values = parseLine(line)

        return Object.fromEntries(
          headers.map((header, index) => [
            header,
            values[index] ?? '',
          ])
        )
      })
    }

    // Load capture condition correlations
    fetch('/data/capture_condition_correlations.csv')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load correlation data.')
        return response.text()
      })
      .then((csvText) => {
        const rows = parseCSV(csvText)
        setConditionData(rows)
        console.log('Capture condition data loaded:', rows)
      })
      .catch((error) => console.error(error))

    // Load weather brightness summary
    fetch('/data/weather_brightness_summary.csv')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load weather data.')
        return response.text()
      })
      .then((csvText) => {
        const rows = parseCSV(csvText)
        setWeatherData(rows)
        console.log('Weather data loaded:', rows)
      })
      .catch((error) => console.error(error))

    // Load forecasting model comparison metrics
    fetch('/data/model_comparison_metrics.csv')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load model metrics.')
        return response.text()
      })
      .then((csvText) => {
        const rows = parseCSV(csvText)
        setModelMetrics(rows)
        console.log('Model metrics loaded:', rows)
      })
      .catch((error) => console.error(error))

    // Load plant-wise forecasting metrics
    fetch('/data/plant_wise_metrics.csv')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load plant-wise metrics.')
        return response.text()
      })
      .then((csvText) => {
        const rows = parseCSV(csvText)
        setPlantWiseMetrics(rows)
        console.log('Plant-wise metrics loaded:', rows)
      })
      .catch((error) => console.error(error))

    // Load actual vs predicted forecasting values
    fetch('/data/model_comparison_predictions.csv')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load forecasting predictions.')
        return response.text()
      })
      .then((csvText) => {
        const rows = parseCSV(csvText)
        setModelPredictions(rows)
        console.log('Model predictions loaded:', rows)
      })
      .catch((error) => console.error(error))
  }, [])

  return (
    <div className="app-layout">
      <div
        className={`mobile-overlay ${mobileOpen ? 'show' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <div className={`sidebar-wrapper ${mobileOpen ? 'mobile-open' : ''}`}>
        <Sidebar
          activePage={activePage}
          setActivePage={(page) => {
            setActivePage(page)
            setMobileOpen(false)
          }}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />

        <button
          className="mobile-close"
          onClick={() => setMobileOpen(false)}
        >
          <X size={20} />
        </button>
      </div>

      <main className="main-area">
        <Header
          activePage={activePage}
          onMenu={() => setMobileOpen(true)}
        />

        <div className="page-content">
          <FilterBar />

         {activePage === 'Dashboard Overview' ? (
  !dashboardData ? (
    <section
      className="dashboard-card"
      style={{ padding: '30px', textAlign: 'center' }}
    >
      {dataError ? (
        <>
          <AlertCircle size={28} color="#DC2626" />
          <h3>Dashboard Data Error</h3>
          <p>{dataError}</p>
        </>
      ) : (
        <>
          <Clock3 size={28} color="#0891B2" />
          <h3>Loading TerraSpectra Data...</h3>
          <p>Please wait while dashboard statistics are loaded.</p>
        </>
      )}
    </section>
  ) : (
    <DashboardOverview
      dashboardData={dashboardData}
      temporalData={temporalData}
      spectralData={spectralData}
    />
  )
) : activePage === 'Hyperspectral Analysis' ? (
  <HyperspectralAnalysis spectralData={spectralData} />
) : activePage === 'Symptom Analysis' ? (
  <SymptomAnalysis data={temporalData} />
) : activePage === 'RGB Image Analysis' ? (
  <RGBImageAnalysis data={rgbData} />
) : activePage === 'Plant Monitoring' ? (
  <PlantMonitoring
    plantData={plantData}
    leafPartData={leafPartData}
  />
) : activePage === 'Capture Conditions' ? (
  <CaptureConditions
    conditionData={conditionData}
    weatherData={weatherData}
  />
) : activePage === 'Disease Forecasting' ? (
    <DiseaseForecasting
    plantData={plantData}
    leafPartData={leafPartData}
    temporalData={temporalData}
    modelMetrics={modelMetrics}
    plantWiseMetrics={plantWiseMetrics}
    modelPredictions={modelPredictions}
  />
) : activePage === 'Reports' ? (
  <Reports
    dashboardData={dashboardData}
    spectralData={spectralData}
    temporalData={temporalData}
    rgbData={rgbData}
    plantData={plantData}
    leafPartData={leafPartData}
    conditionData={conditionData}
    weatherData={weatherData}
  />
) : (  <section className="coming-soon dashboard-card">
    <div className="empty-icon">
      <Sprout size={27} />
    </div>

    <h2>{activePage}</h2>

    <p>
      This workspace will be implemented and connected to
      the corresponding TerraSpectra research data.
    </p>

    <button onClick={() => setActivePage('Dashboard Overview')}>
      Return to Dashboard
    </button>
  </section>
)}
        </div>
      </main>
    </div>
  )
}

export default App
