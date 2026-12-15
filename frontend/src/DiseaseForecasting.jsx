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
  Activity,
  Sprout,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Microscope,
} from 'lucide-react'
import './DiseaseForecasting.css'

function DiseaseForecasting({ plantData = [], leafPartData = [], temporalData = [] }) {

  const totalPlants = new Set(plantData.map(row => row.plant)).size
  const totalObservations = plantData.length
  const totalLeafParts = leafPartData.length

  const symptomTrend = temporalData
    .map(row => ({
      date: row.Date,
      green: Number(row.Green_Percentage),
      yellow: Number(row.Yellow_Percentage),
      brown: Number(row.Brown_Percentage),
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  const groupDates = {}

  plantData.forEach(row => {
    const date = row.date
    const group = row.plant_group

    if (!groupDates[date]) {
      groupDates[date] = {}
    }

    if (!groupDates[date][group]) {
      groupDates[date][group] = {
        total: 0,
        count: 0,
      }
    }

    groupDates[date][group].total += Number(row.yellow_pixel_percent || 0)
    groupDates[date][group].count += 1
  })

  const groupTrend = Object.entries(groupDates)
    .map(([date, groups]) => {
      const result = { date }

      Object.entries(groups).forEach(([group, values]) => {
        result[group] = Number((values.total / values.count).toFixed(2))
      })

      return result
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  const firstObservation = symptomTrend[0]
  const latestObservation = symptomTrend[symptomTrend.length - 1]

  const yellowChange = firstObservation && latestObservation
    ? latestObservation.yellow - firstObservation.yellow
    : 0

  return (
    <div className="forecast-page">

      <div className="forecast-heading">
        <div>
          <span className="forecast-eyebrow">FIELD INTELLIGENCE / ANALYTICS</span>
          <h1>Disease Progression & Early Warning</h1>
          <p>
            Explore temporal changes in plant appearance using
            RGB-based observations and plant monitoring data.
          </p>
        </div>

        <div className="forecast-status">
          <Activity size={17} />
          Exploratory Analysis
        </div>
      </div>

      <div className="forecast-notice">
        <AlertTriangle size={20} />
        <div>
          <strong>Research limitation</strong>
          <p>
            This dashboard monitors visual feature changes. It does not
            provide validated disease diagnoses or trained disease predictions.
          </p>
        </div>
      </div>

      <div className="forecast-metrics">

        <div className="forecast-card">
          <div className="forecast-card-icon green">
            <Sprout size={21} />
          </div>
          <span>MONITORED PLANTS</span>
          <h2>{totalPlants}</h2>
          <small>Unique plant identifiers</small>
        </div>

        <div className="forecast-card">
          <div className="forecast-card-icon blue">
            <Activity size={21} />
          </div>
          <span>PLANT-DAY OBSERVATIONS</span>
          <h2>{totalObservations}</h2>
          <small>Daily aggregated records</small>
        </div>

        <div className="forecast-card">
          <div className="forecast-card-icon purple">
            <Microscope size={21} />
          </div>
          <span>LEAF-PART RECORDS</span>
          <h2>{totalLeafParts}</h2>
          <small>Individual leaf-part observations</small>
        </div>

        <div className="forecast-card">
          <div className="forecast-card-icon orange">
            <TrendingUp size={21} />
          </div>
          <span>YELLOW REGION CHANGE</span>
          <h2>{yellowChange >= 0 ? '+' : ''}{yellowChange.toFixed(2)} pp</h2>
          <small>Selected leaf: first to last observation</small>
        </div>

      </div>

      <section className="forecast-section">
        <div className="forecast-section-heading">
          <div>
            <span>01 / TEMPORAL ANALYSIS</span>
            <h2>Selected Leaf Symptom Progression</h2>
            <p>
              Changes in green, yellow and brown pixel percentages
              across seven observations.
            </p>
          </div>
        </div>

        {symptomTrend.length > 0 ? (
          <div className="forecast-chart">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={symptomTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="green"
                  name="Green (%)"
                  stroke="#16A34A"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="yellow"
                  name="Yellow (%)"
                  stroke="#EAB308"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="brown"
                  name="Brown (%)"
                  stroke="#92400E"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="forecast-empty">Symptom data is not available.</p>
        )}

        <div className="forecast-insight">
          <TrendingUp size={20} />
          <p>
            {latestObservation
              ? `Yellow pixel percentage changed by ${yellowChange.toFixed(2)} percentage points between the first and latest observation.`
              : 'No symptom progression observations are currently available.'}
          </p>
        </div>

        <small className="forecast-caption">
          Important: These measurements describe image appearance,
          not independently validated disease severity.
        </small>
      </section>

      <section className="forecast-section">
        <div className="forecast-section-heading">
          <div>
            <span>02 / GROUP COMPARISON</span>
            <h2>Yellow Region Trends by Plant Group</h2>
            <p>
              Daily average yellow pixel percentage across plant groups.
            </p>
          </div>
        </div>

        {groupTrend.length > 0 ? (
          <div className="forecast-chart">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={groupTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="028"
                  name="Group 028"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="065"
                  name="Group 065"
                  stroke="#D97706"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="K"
                  name="Control K"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="forecast-empty">Plant group data is not available.</p>
        )}
      </section>

      <section className="forecast-section">
        <div className="forecast-section-heading">
          <div>
            <span>03 / MONITORING INSIGHTS</span>
            <h2>Research Observations</h2>
          </div>
        </div>

        <div className="forecast-insight-grid">

          <div className="forecast-insight-card">
            <Activity size={22} />
            <h3>Temporal Monitoring</h3>
            <p>
              Repeated plant and leaf-part observations allow us
              to investigate changes in visual features over time.
            </p>
          </div>

          <div className="forecast-insight-card">
            <ShieldCheck size={22} />
            <h3>Control Comparison</h3>
            <p>
              Group K provides a control-group reference for
              exploratory comparisons with groups 028 and 065.
            </p>
          </div>

          <div className="forecast-insight-card">
            <AlertTriangle size={22} />
            <h3>Forecasting Readiness</h3>
            <p>
              Validated disease-severity labels and additional
              longitudinal observations are needed for reliable
              machine-learning forecasting.
            </p>
          </div>

        </div>
      </section>

      <section className="forecast-readiness">
        <div>
          <span>04 / MODEL DEVELOPMENT</span>
          <h2>Machine Learning Forecasting Readiness</h2>
          <p>
            Current data supports exploratory temporal analysis.
            A validated forecasting model requires ground-truth
            disease labels, sufficient longitudinal samples,
            independent validation and uncertainty evaluation.
          </p>
        </div>

        <span className="readiness-badge">
          <AlertTriangle size={15} />
          Research Phase
        </span>
      </section>

    </div>
  )
}

export default DiseaseForecasting
