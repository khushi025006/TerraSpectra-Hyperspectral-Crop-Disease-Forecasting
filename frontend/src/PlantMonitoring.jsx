import { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import './PlantMonitoring.css'

function PlantMonitoring({ plantData = [], leafPartData = [] }) {
  const [selectedPlant, setSelectedPlant] = useState('')
  const [selectedLeafPart, setSelectedLeafPart] = useState('')

  const plants = useMemo(
    () => [...new Set(plantData.map(row => row.plant))].sort(),
    [plantData]
  )

  const activePlant = selectedPlant || plants[0] || ''

  const plantRecords = useMemo(
    () =>
      plantData
        .filter(row => row.plant === activePlant)
        .sort((a, b) => new Date(a.date) - new Date(b.date)),
    [plantData, activePlant]
  )

  const leafParts = useMemo(
    () => [
      ...new Set(
        leafPartData
          .filter(row => row.plant === activePlant)
          .map(row => `${row.leaf}|${row.part}`)
      ),
    ].sort(),
    [leafPartData, activePlant]
  )

  const activeLeafPart = selectedLeafPart || leafParts[0] || ''

  const leafRecords = useMemo(
    () =>
      leafPartData
        .filter(
          row =>
            row.plant === activePlant &&
            `${row.leaf}|${row.part}` === activeLeafPart
        )
        .sort((a, b) => new Date(a.date) - new Date(b.date)),
    [leafPartData, activePlant, activeLeafPart]
  )

  const groupSummary = useMemo(() => {
    const groups = {}

    plantData.forEach(row => {
      if (!groups[row.plant_group]) {
        groups[row.plant_group] = {
          group: row.plant_group,
          plants: new Set(),
          observations: 0,
          green: [],
          yellow: [],
          brown: [],
        }
      }

      const group = groups[row.plant_group]
      group.plants.add(row.plant)
      group.observations += 1
      group.green.push(Number(row.green_pixel_percent) || 0)
      group.yellow.push(Number(row.yellow_pixel_percent) || 0)
      group.brown.push(Number(row.brown_pixel_percent) || 0)
    })

    return Object.values(groups).map(group => ({
      group: group.group,
      plants: group.plants.size,
      observations: group.observations,
      green: average(group.green),
      yellow: average(group.yellow),
      brown: average(group.brown),
    }))
  }, [plantData])

  const totalPlants = plants.length
  const totalGroups = new Set(plantData.map(row => row.plant_group)).size

  const latestRecord = plantRecords[plantRecords.length - 1]

  const groupChartData = groupSummary.map(group => ({
    group: group.group,
    Green: Number(group.green.toFixed(2)),
    Yellow: Number(group.yellow.toFixed(2)),
    Brown: Number(group.brown.toFixed(2)),
  }))

  const pieData = latestRecord
    ? [
        { name: 'Green', value: Number(latestRecord.green_pixel_percent) || 0 },
        { name: 'Yellow', value: Number(latestRecord.yellow_pixel_percent) || 0 },
        { name: 'Brown', value: Number(latestRecord.brown_pixel_percent) || 0 },
      ]
    : []

  const COLORS = ['#55b98a', '#e8bb55', '#b87958']

  return (
    <div className="plant-monitoring-page">
      <div className="plant-page-header">
        <div>
          <span className="plant-eyebrow">FIELD INTELLIGENCE</span>
          <h1>Plant Monitoring</h1>
          <p>
            Track plant-level RGB observations and leaf-part changes over time.
          </p>
        </div>

        <div className="plant-live-badge">
          <span /> DATA CONNECTED
        </div>
      </div>

      <div className="plant-stat-grid">
        <StatCard label="Monitored Plants" value={totalPlants} detail="Unique plants" />
        <StatCard label="Plant Groups" value={totalGroups} detail="Experimental groups" />
        <StatCard label="Plant-Day Records" value={plantData.length} detail="Daily observations" />
        <StatCard label="Leaf-Part Records" value={leafPartData.length} detail="Leaf-part observations" />
      </div>

      {plantData.length === 0 ? (
        <div className="plant-empty-state">
          <h3>No plant monitoring data available</h3>
          <p>Check whether plant_daily_summary.csv has loaded correctly.</p>
        </div>
      ) : (
        <>
          <section className="plant-panel">
            <div className="plant-section-heading">
              <div>
                <span className="plant-section-label">GROUP COMPARISON</span>
                <h2>Plant Group Overview</h2>
                <p>Average RGB colour-region measurements across plant-day records.</p>
              </div>
            </div>

            <div className="plant-group-grid">
              {groupSummary.map(group => (
                <div className="plant-group-card" key={group.group}>
                  <div className="plant-group-top">
                    <span>GROUP {group.group}</span>
                    <strong>{group.plants} Plants</strong>
                  </div>
                  <div className="plant-group-value">
                    {group.observations}
                    <small>observations</small>
                  </div>
                  <div className="plant-group-metrics">
                    <span>Green <b>{group.green.toFixed(1)}%</b></span>
                    <span>Yellow <b>{group.yellow.toFixed(1)}%</b></span>
                    <span>Brown <b>{group.brown.toFixed(1)}%</b></span>
                  </div>
                </div>
              ))}
            </div>

            <div className="plant-chart-container">
              <ResponsiveContainer width="100%" height={290}>
                <BarChart data={groupChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="group" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Green" fill="#55b98a" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="Yellow" fill="#e8bb55" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="Brown" fill="#b87958" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="plant-panel">
            <div className="plant-section-heading plant-selection-heading">
              <div>
                <span className="plant-section-label">INDIVIDUAL TRACKING</span>
                <h2>Plant Observation Timeline</h2>
                <p>Explore colour-region measurements for an individual plant.</p>
              </div>

              <select
                value={activePlant}
                onChange={event => {
                  setSelectedPlant(event.target.value)
                  setSelectedLeafPart('')
                }}
                className="plant-select"
              >
                {plants.map(plant => (
                  <option value={plant} key={plant}>{plant}</option>
                ))}
              </select>
            </div>

            {plantRecords.length > 0 ? (
              <>
                <div className="plant-detail-strip">
                  <div>
                    <span>PLANT</span>
                    <strong>{activePlant}</strong>
                  </div>
                  <div>
                    <span>GROUP</span>
                    <strong>{plantRecords[0].plant_group}</strong>
                  </div>
                  <div>
                    <span>OBSERVATIONS</span>
                    <strong>{plantRecords.length}</strong>
                  </div>
                  <div>
                    <span>LAST OBSERVED</span>
                    <strong>{latestRecord.date}</strong>
                  </div>
                </div>

                <div className="plant-chart-container">
                  <h3>Colour Region Trends (%)</h3>
                  <ResponsiveContainer width="100%" height={310}>
                    <LineChart data={plantRecords}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 'auto']} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="green_pixel_percent" name="Green" stroke="#55b98a" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="yellow_pixel_percent" name="Yellow" stroke="#e8bb55" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="brown_pixel_percent" name="Brown" stroke="#b87958" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="plant-latest-grid">
                  <div className="plant-chart-container">
                    <h3>Latest Colour Distribution</h3>
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                          {pieData.map((entry, index) => (
                            <Cell key={entry.name} fill={COLORS[index]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="plant-latest-details">
                    <h3>Latest RGB Observation</h3>
                    <MetricRow label="Brightness" value={latestRecord.brightness_mean} />
                    <MetricRow label="Red mean" value={latestRecord.red_mean} />
                    <MetricRow label="Green mean" value={latestRecord.green_mean} />
                    <MetricRow label="Blue mean" value={latestRecord.blue_mean} />
                    <MetricRow label="Texture variance" value={latestRecord.texture_laplacian_variance} />
                  </div>
                </div>
              </>
            ) : (
              <p className="plant-empty-state">No observations found for this plant.</p>
            )}
          </section>

          <section className="plant-panel">
            <div className="plant-section-heading plant-selection-heading">
              <div>
                <span className="plant-section-label">LEAF-LEVEL TRACKING</span>
                <h2>Leaf-Part Monitoring</h2>
                <p>Track an individual leaf and part across available capture dates.</p>
              </div>

              {leafParts.length > 0 && (
                <select
                  value={activeLeafPart}
                  onChange={event => setSelectedLeafPart(event.target.value)}
                  className="plant-select"
                >
                  {leafParts.map(part => (
                    <option value={part} key={part}>
                      Leaf {part.split('|')[0]} / Part {part.split('|')[1]}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {leafRecords.length > 0 ? (
              <>
                <div className="plant-chart-container">
                  <h3>Selected Leaf-Part Colour Trends (%)</h3>
                  <ResponsiveContainer width="100%" height={290}>
                    <LineChart data={leafRecords}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="green_pixel_percent" name="Green" stroke="#55b98a" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="yellow_pixel_percent" name="Yellow" stroke="#e8bb55" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="brown_pixel_percent" name="Brown" stroke="#b87958" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="plant-table-wrapper">
                  <table className="plant-data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Captures</th>
                        <th>Green %</th>
                        <th>Yellow %</th>
                        <th>Brown %</th>
                        <th>Brightness</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leafRecords.map((row, index) => (
                        <tr key={`${row.date}-${index}`}>
                          <td>{row.date}</td>
                          <td>{row.capture_count}</td>
                          <td>{formatValue(row.green_pixel_percent)}%</td>
                          <td>{formatValue(row.yellow_pixel_percent)}%</td>
                          <td>{formatValue(row.brown_pixel_percent)}%</td>
                          <td>{formatValue(row.brightness_mean)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="plant-empty-state">
                No leaf-part observations are available for this plant.
              </p>
            )}
          </section>

          <div className="plant-note">
            <strong>Research note:</strong> Green, yellow and brown percentages are
            exploratory RGB colour measurements. They are not validated disease
            severity scores or diagnostic predictions. Lighting and capture
            conditions can influence these values.
          </div>
        </>
      )}
    </div>
  )
}

function average(values) {
  if (!values.length) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function formatValue(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number.toFixed(2) : '—'
}

function StatCard({ label, value, detail }) {
  return (
    <div className="plant-stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

function MetricRow({ label, value }) {
  return (
    <div className="plant-metric-row">
      <span>{label}</span>
      <strong>{formatValue(value)}</strong>
    </div>
  )
}

export default PlantMonitoring