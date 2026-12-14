import { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import {
  Activity,
  Cloud,
  Sun,
  Camera,
  TrendingUp,
  Info,
} from 'lucide-react'
import './CaptureConditions.css'

function CaptureConditions({ conditionData = [], weatherData = [] }) {
  const [selectedGroup, setSelectedGroup] = useState('ALL')

  const groups = ['ALL', '028', '065', 'K']

  const groupData = useMemo(() => {
    return conditionData.filter(
      (item) => item.Group === selectedGroup
    )
  }, [conditionData, selectedGroup])

  const distanceData = groupData
    .filter((item) => item.Acquisition_Parameter === 'imaging_distance_median')
    .map((item) => ({
      feature: item.Image_Feature.replace('_mean', '').toUpperCase(),
      correlation: Number(item.Spearman_Correlation),
      observations: Number(item.Observations),
    }))

  const integrationData = groupData
    .filter((item) => item.Acquisition_Parameter === 'integration_time_median')
    .map((item) => ({
      feature: item.Image_Feature.replace('_mean', '').toUpperCase(),
      correlation: Number(item.Spearman_Correlation),
      observations: Number(item.Observations),
    }))

  const weatherChartData = weatherData.map((item) => ({
    weather: item.weather_category,
    brightness: Number(item.mean_brightness),
    median: Number(item.median_brightness),
    observations: Number(item.observations),
  }))

  const stats = [
    {
      label: 'PLANT-DAY OBSERVATIONS',
      value: '71',
      description: 'Temporal observations',
      icon: Activity,
    },
    {
      label: 'MONITORED PLANTS',
      value: '11',
      description: 'Across three groups',
      icon: Camera,
    },
    {
      label: 'WEATHER CONDITIONS',
      value: '3',
      description: 'Cloudy, partly cloudy, sunny',
      icon: Cloud,
    },
    {
      label: 'CORRELATION RECORDS',
      value: conditionData.length,
      description: 'Spearman analysis results',
      icon: TrendingUp,
    },
  ]

  const strongestCorrelation = [...conditionData]
    .filter((item) => item.Group === 'ALL')
    .sort(
      (a, b) =>
        Math.abs(Number(b.Spearman_Correlation)) -
        Math.abs(Number(a.Spearman_Correlation))
    )[0]

  return (
    <div className="capture-page">

      <div className="capture-heading">
        <div>
          <span className="capture-eyebrow">
            FIELD INTELLIGENCE / ENVIRONMENT
          </span>

          <h1>Capture Conditions</h1>

          <p>
            Explore how imaging parameters and weather conditions
            relate to observed RGB image characteristics.
          </p>
        </div>

        <div className="capture-status">
          <span className="status-dot"></span>
          TRIAL 4 ANALYSIS
        </div>
      </div>

      {/* Overview Cards */}

      <div className="capture-stats">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div className="capture-stat-card" key={stat.label}>
              <div className="capture-stat-top">
                <span>{stat.label}</span>
                <Icon size={20} />
              </div>

              <h2>{stat.value}</h2>

              <p>{stat.description}</p>
            </div>
          )
        })}
      </div>

      {/* Weather Analysis */}

      <section className="capture-card">
        <div className="capture-card-heading">
          <div>
            <span className="capture-section-label">
              ENVIRONMENTAL ANALYSIS
            </span>
            <h2>Weather vs Image Brightness</h2>
            <p>
              Average RGB brightness across recorded weather conditions.
            </p>
          </div>

          <Sun size={23} />
        </div>

        {weatherChartData.length > 0 ? (
          <div className="capture-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weatherChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />

                <XAxis dataKey="weather" />

                <YAxis domain={[0, 'auto']} />

                <Tooltip
                  formatter={(value) => Number(value).toFixed(2)}
                />

                <Bar
                  dataKey="brightness"
                  name="Mean Brightness"
                  fill="#16A879"
                  radius={[7, 7, 0, 0]}
                />

                <Bar
                  dataKey="median"
                  name="Median Brightness"
                  fill="#83CDB0"
                  radius={[7, 7, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="capture-empty">Loading weather data...</p>
        )}

        <div className="weather-summary">
          {weatherChartData.map((item) => (
            <div className="weather-item" key={item.weather}>
              <span>{item.weather}</span>
              <strong>{item.brightness.toFixed(2)}</strong>
              <small>{item.observations} observations</small>
            </div>
          ))}
        </div>
      </section>

      {/* Correlation Analysis */}

      <section className="capture-card">
        <div className="capture-card-heading">
          <div>
            <span className="capture-section-label">
              SPEARMAN CORRELATION ANALYSIS
            </span>

            <h2>Acquisition Parameters vs RGB Features</h2>

            <p>
              Examine relationships between camera acquisition
              parameters and image characteristics.
            </p>
          </div>

          <Activity size={23} />
        </div>

        <div className="group-selector">
          <span>SELECT PLANT GROUP</span>

          {groups.map((group) => (
            <button
              key={group}
              className={selectedGroup === group ? 'selected' : ''}
              onClick={() => setSelectedGroup(group)}
            >
              {group === 'ALL' ? 'All Groups' : group}
            </button>
          ))}
        </div>

        <div className="correlation-grid">

          <div className="correlation-panel">
            <h3>Imaging Distance</h3>
            <p>Correlation with RGB image features</p>

            {distanceData.length > 0 ? (
              <div className="capture-chart small">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distanceData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />

                    <XAxis dataKey="feature" />

                    <YAxis domain={[-1, 1]} />

                    <ReferenceLine y={0} stroke="#64748b" />

                    <Tooltip
                      formatter={(value) => Number(value).toFixed(3)}
                    />

                    <Bar
                      dataKey="correlation"
                      name="Spearman Correlation"
                      fill="#3B82F6"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="capture-empty">No data available.</p>
            )}
          </div>

          <div className="correlation-panel">
            <h3>Integration Time</h3>
            <p>Correlation with RGB image features</p>

            {integrationData.length > 0 ? (
              <div className="capture-chart small">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={integrationData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />

                    <XAxis dataKey="feature" />

                    <YAxis domain={[-1, 1]} />

                    <ReferenceLine y={0} stroke="#64748b" />

                    <Tooltip
                      formatter={(value) => Number(value).toFixed(3)}
                    />

                    <Bar
                      dataKey="correlation"
                      name="Spearman Correlation"
                      fill="#D97706"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="capture-empty">No data available.</p>
            )}
          </div>

        </div>

        <div className="correlation-table-wrapper">
          <h3>Correlation Details</h3>

          <table className="correlation-table">
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Image Feature</th>
                <th>Observations</th>
                <th>Spearman ρ</th>
              </tr>
            </thead>

            <tbody>
              {groupData.map((item, index) => (
                <tr key={index}>
                  <td>
                    {item.Acquisition_Parameter.replace('_median', '').replaceAll('_', ' ')}
                  </td>

                  <td>{item.Image_Feature}</td>

                  <td>{item.Observations}</td>

                  <td>
                    {Number(item.Spearman_Correlation).toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Research Insights */}

      <section className="capture-insights">
        <div className="insight-heading">
          <Info size={21} />
          <h2>Research Insights</h2>
        </div>

        <div className="insight-grid">
          <div>
            <span>WEATHER OBSERVATION</span>
            <h3>Partly Cloudy</h3>
            <p>
              Recorded the highest mean brightness:
              {' '}
              {weatherChartData
                .find((item) => item.weather === 'Partly Cloudy')
                ?.brightness.toFixed(2) ?? 'N/A'}.
            </p>
          </div>

          <div>
            <span>STRONGEST POOLED CORRELATION</span>
            <h3>
              {strongestCorrelation
                ? strongestCorrelation.Image_Feature.replace('_mean', '').toUpperCase()
                : 'N/A'}
            </h3>
            <p>
              {strongestCorrelation
                ? `ρ = ${Number(strongestCorrelation.Spearman_Correlation).toFixed(3)} with ${strongestCorrelation.Acquisition_Parameter.replace('_median', '').replaceAll('_', ' ')}.`
                : 'Correlation data unavailable.'}
            </p>
          </div>
        </div>
      </section>

      {/* Limitations */}

      <section className="capture-warning">
        <Info size={20} />

        <div>
          <h3>Research Limitations</h3>

          <p>
            This analysis contains 71 plant-day observations from
            11 plants. Repeated observations within plants are not
            independent biological replicates. Correlations are
            exploratory and do not establish causation. Weather,
            acquisition settings and lighting may influence RGB
            measurements. These results do not represent validated
            disease severity or disease forecasting.
          </p>
        </div>
      </section>

    </div>
  )
}

export default CaptureConditions