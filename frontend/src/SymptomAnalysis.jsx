import {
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
  Microscope,
  Leaf,
  CalendarDays,
  TrendingUp,
  AlertCircle,
} from 'lucide-react'

function SymptomAnalysis({ data = [] }) {
  const observations = [...data].sort(
    (a, b) => a.Date.localeCompare(b.Date)
  )

  if (observations.length === 0) {
    return (
      <section className="dashboard-card">
        <h2>Symptom Analysis</h2>
        <p>Temporal symptom data is loading or unavailable.</p>
      </section>
    )
  }

  const first = observations[0]
  const latest = observations[observations.length - 1]

  const greenChange =
    latest.Green_Percentage - first.Green_Percentage

  const yellowChange =
    latest.Yellow_Percentage - first.Yellow_Percentage

  const brownChange =
    latest.Brown_Percentage - first.Brown_Percentage

  const startDate = new Date(`${first.Date}T00:00:00`)
  const endDate = new Date(`${latest.Date}T00:00:00`)

  const monitoringDays = Math.round(
    (endDate - startDate) / (1000 * 60 * 60 * 24)
  )

  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  const metrics = [
    {
      label: 'OBSERVATIONS',
      value: observations.length,
      description: 'Images in the verified sequence',
      icon: Microscope,
    },
    {
      label: 'MONITORING PERIOD',
      value: `${monitoringDays} Days`,
      description: `${formatDate(first.Date)} – ${formatDate(latest.Date)}`,
      icon: CalendarDays,
    },
    {
      label: 'LATEST GREEN REGION',
      value: `${latest.Green_Percentage.toFixed(2)}%`,
      description: `${greenChange > 0 ? '+' : ''}${greenChange.toFixed(2)} percentage points`,
      icon: Leaf,
    },
    {
      label: 'LATEST YELLOW REGION',
      value: `${latest.Yellow_Percentage.toFixed(2)}%`,
      description: `${yellowChange > 0 ? '+' : ''}${yellowChange.toFixed(2)} percentage points`,
      icon: TrendingUp,
    },
  ]

  return (
    <div className="symptom-analysis-page">

      {/* Page heading */}
      <section className="dashboard-card" style={{ marginBottom: 20 }}>
        <div className="card-heading">
          <div>
            <div className="card-title">Temporal Symptom Analysis</div>
            <div className="card-subtitle">
              RGB colour-region observations across a verified leaf sequence
            </div>
          </div>

          <Microscope size={25} className="heading-icon" />
        </div>

        <div style={{ marginTop: 18, color: '#64748B', fontSize: 13 }}>
          Plant: <strong>028/I</strong>
          {' · '}
          Leaf: <strong>2</strong>
          {' · '}
          Part: <strong>7</strong>
          {' · '}
          Trial: <strong>4</strong>
        </div>
      </section>

      {/* Metrics */}
      <section
        className="metrics-grid"
        style={{ marginBottom: 20 }}
      >
        {metrics.map((metric) => {
          const Icon = metric.icon

          return (
            <article className="metric-card" key={metric.label}>
              <div className="metric-top">
                <span>{metric.label}</span>
                <Icon size={19} />
              </div>

              <div className="metric-value">
                {metric.value}
              </div>

              <div className="metric-description">
                {metric.description}
              </div>
            </article>
          )
        })}
      </section>

      {/* Trend chart */}
      <section className="dashboard-card" style={{ marginBottom: 20 }}>
        <div className="card-heading">
          <div>
            <div className="card-title">Colour Region Trends</div>
            <div className="card-subtitle">
              Changes in RGB colour percentages over observation dates
            </div>
          </div>
        </div>

        <div style={{ width: '100%', height: 350, marginTop: 20 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={observations}
              margin={{ top: 10, right: 20, left: 5, bottom: 10 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="Date"
                tickFormatter={(value) =>
                  new Date(`${value}T00:00:00`).toLocaleDateString(
                    'en-IN',
                    { day: 'numeric', month: 'short' }
                  )
                }
                tick={{ fontSize: 11, fill: '#64748B' }}
              />

              <YAxis
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                tick={{ fontSize: 11, fill: '#64748B' }}
              />

              <Tooltip
                labelFormatter={(value) => formatDate(value)}
                formatter={(value) => `${Number(value).toFixed(2)}%`}
              />

              <Legend />

              <Line
                type="monotone"
                dataKey="Green_Percentage"
                name="Green"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ r: 4 }}
              />

              <Line
                type="monotone"
                dataKey="Yellow_Percentage"
                name="Yellow"
                stroke="#EAB308"
                strokeWidth={3}
                dot={{ r: 4 }}
              />

              <Line
                type="monotone"
                dataKey="Brown_Percentage"
                name="Brown"
                stroke="#A16207"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Observation table */}
      <section className="dashboard-card" style={{ marginBottom: 20 }}>
        <div className="card-heading">
          <div>
            <div className="card-title">Observation Records</div>
            <div className="card-subtitle">
              Seven chronological image observations
            </div>
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginTop: 18 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {[
                  'Image ID',
                  'Date',
                  'Green %',
                  'Yellow %',
                  'Brown %',
                  'Leaf Pixels',
                ].map((heading) => (
                  <th
                    key={heading}
                    style={tableHeader}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {observations.map((row) => (
                <tr key={row.Image_ID}>
                  <td style={tableCell}>{row.Image_ID}</td>
                  <td style={tableCell}>{formatDate(row.Date)}</td>
                  <td style={tableCell}>
                    {row.Green_Percentage.toFixed(2)}%
                  </td>
                  <td style={tableCell}>
                    {row.Yellow_Percentage.toFixed(2)}%
                  </td>
                  <td style={tableCell}>
                    {row.Brown_Percentage.toFixed(2)}%
                  </td>
                  <td style={tableCell}>
                    {Number(row.Total_Leaf_Pixels).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interpretation */}
      <section className="dashboard-card" style={{ marginBottom: 20 }}>
        <div className="card-heading">
          <div>
            <div className="card-title">Exploratory Interpretation</div>
            <div className="card-subtitle">
              First observation compared with the last observation
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18, lineHeight: 1.8, fontSize: 14 }}>
          <p>
            Green region changed by{' '}
            <strong>{greenChange.toFixed(2)} percentage points</strong>.
          </p>

          <p>
            Yellow region changed by{' '}
            <strong>{yellowChange.toFixed(2)} percentage points</strong>.
          </p>

          <p>
            Brown region changed by{' '}
            <strong>{brownChange.toFixed(2)} percentage points</strong>.
          </p>
        </div>

        <div className="notice-box" style={{ marginTop: 18 }}>
          <AlertCircle size={17} />
          <span>
            These values represent exploratory RGB colour-region
            measurements. They are not validated disease-severity
            scores, laboratory-confirmed symptoms, or disease
            predictions. Changes may also be influenced by lighting,
            imaging conditions and segmentation.
          </span>
        </div>
      </section>
    </div>
  )
}

const tableHeader = {
  padding: '12px',
  textAlign: 'left',
  fontSize: 12,
  color: '#64748B',
  background: '#F8FAFC',
  borderBottom: '1px solid #E2E8F0',
  whiteSpace: 'nowrap',
}

const tableCell = {
  padding: '13px 12px',
  fontSize: 13,
  borderBottom: '1px solid #E2E8F0',
  whiteSpace: 'nowrap',
}

export default SymptomAnalysis