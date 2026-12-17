import { useState } from 'react'

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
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

function DiseaseForecasting({
  plantData = [],
  leafPartData = [],
  temporalData = [],
  modelMetrics = [],
  plantWiseMetrics = [],
  modelPredictions = [],
}) {
  const totalPlants = new Set(plantData.map(row => row.plant)).size
  const totalObservations = plantData.length
  const totalLeafParts = leafPartData.length
  const [selectedTarget, setSelectedTarget] = useState('green_pixel_percent')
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
      // Forecasting model comparison data
  const targetMetrics = modelMetrics
    .filter(row => row.target === selectedTarget)
    .map(row => ({
      model: row.model,
      mae: Number(row.mae),
      rmse: Number(row.rmse),
      improvement: Number(row.mae_improvement_percent),
    }))

  // Plant-wise performance data
  const plantModels = [
    'Linear Regression',
    'Random Forest',
    'Gradient Boosting',
  ]

  const plantPerformance = [
    ...new Set(
      plantWiseMetrics
        .filter(row => row.target === selectedTarget)
        .map(row => row.plant)
    ),
  ].sort().map(plant => {
    const result = { plant }

    plantModels.forEach(model => {
      const record = plantWiseMetrics.find(
        row =>
          row.target === selectedTarget &&
          row.plant === plant &&
          row.model === model
      )

      result[model] = record ? Number(record.mae) : null
    })

    return result
  })

  // Actual versus predicted data
  const predictionPoints = modelPredictions
    .filter(row =>
      row.target === selectedTarget &&
      row.model === 'Linear Regression'
    )
    .map(row => ({
      actual: Number(row.actual),
      prediction: Number(row.prediction),
      plant: row.plant,
    }))
    .filter(row =>
      Number.isFinite(row.actual) &&
      Number.isFinite(row.prediction)
    )

  const targetLabels = {
    green_pixel_percent: 'Green Pixel (%)',
    yellow_pixel_percent: 'Yellow Pixel (%)',
    brown_pixel_percent: 'Brown Pixel (%)',
  }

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
            <span>03 / FORECAST EVALUATION</span>
            <h2>Machine Learning Model Performance</h2>
            <p>
              Comparison of forecasting models using Leave-One-Plant-Out
              validation. Lower MAE indicates better prediction accuracy.
            </p>
          </div>
        </div>

        <div className="forecast-insight">
          <Activity size={20} />
          <p>
            Select a visual indicator to explore model performance.
            Values represent errors in percentage points, not disease
            diagnosis accuracy.
          </p>
        </div>

        <div className="forecast-target-selector">
          <label htmlFor="forecast-target">Select prediction target:</label>
          <select
            id="forecast-target"
            value={selectedTarget}
            onChange={(event) => setSelectedTarget(event.target.value)}
          >
            <option value="green_pixel_percent">Green Pixel Percentage</option>
            <option value="yellow_pixel_percent">Yellow Pixel Percentage</option>
            <option value="brown_pixel_percent">Brown Pixel Percentage</option>
          </select>
        </div>

        <div className="forecast-chart-heading">
          <h3>01. Model Comparison</h3>
          <p>Mean Absolute Error (MAE) across forecasting models.</p>
        </div>

        {targetMetrics.length > 0 ? (
          <div className="forecast-chart">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={targetMetrics}
                layout="vertical"
                margin={{ top: 10, right: 30, left: 30, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis
                  type="category"
                  dataKey="model"
                  width={150}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value) => [
                    Number(value).toFixed(3),
                    'MAE',
                  ]}
                />
                <Bar
                  dataKey="mae"
                  name="MAE"
                  fill="#2563EB"
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="forecast-empty">Model comparison data is not available.</p>
        )}

        <div className="forecast-chart-heading">
          <h3>02. Plant-wise Model Performance</h3>
          <p>MAE comparison across individual plants.</p>
        </div>

        {plantPerformance.length > 0 ? (
          <div className="forecast-chart">
            <ResponsiveContainer width="100%" height={380}>
              <BarChart
                data={plantPerformance}
                margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="plant" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="Linear Regression"
                  fill="#2563EB"
                />
                <Bar
                  dataKey="Random Forest"
                  fill="#16A34A"
                />
                <Bar
                  dataKey="Gradient Boosting"
                  fill="#D97706"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="forecast-empty">Plant-wise metrics are not available.</p>
        )}

        <div className="forecast-chart-heading">
          <h3>03. Actual vs Predicted Values</h3>
          <p>
            Linear Regression predictions compared with actual observations
            for {targetLabels[selectedTarget]}.
          </p>
        </div>

        {predictionPoints.length > 0 ? (
          <div className="forecast-chart">
            <ResponsiveContainer width="100%" height={350}>
              <ScatterChart
                margin={{ top: 20, right: 30, bottom: 20, left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="actual"
                  name="Actual"
                  label={{
                    value: 'Actual value (%)',
                    position: 'insideBottom',
                    offset: -10,
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="prediction"
                  name="Predicted"
                  label={{
                    value: 'Predicted value (%)',
                    angle: -90,
                    position: 'insideLeft',
                  }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(value) => Number(value).toFixed(2)}
                />
                <Scatter
                  name="Linear Regression"
                  data={predictionPoints}
                  fill="#2563EB"
                  fillOpacity={0.55}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="forecast-empty">Prediction data is not available.</p>
        )}

        <small className="forecast-caption">
          Evaluation note: These models forecast next-observation
          RGB-derived colour percentages. Results are exploratory and
          do not represent validated crop disease predictions.
        </small>
      </section>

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
