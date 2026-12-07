import { useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  ScanEye,
  Database,
  Layers,
  Activity,
  AlertCircle,
} from 'lucide-react'

function HyperspectralAnalysis({ spectralData }) {
  const imageIds = [...new Set(
    spectralData.map((item) => item.image_id)
  )].sort((a, b) => a - b)

  const [selectedImage, setSelectedImage] = useState('')

  const activeImage = selectedImage || String(imageIds[0] || '')

  const imageData = spectralData
    .filter(
      (item) =>
        item.image_id === Number(activeImage) &&
        item.rank <= 10
    )
    .sort((a, b) => a.band - b.band)

  const topBand = spectralData.filter(
    (item) => item.rank === 1
  )

  const highestVariability = [...topBand].sort(
    (a, b) => b.std - a.std
  )[0]

  const averageVariability =
    topBand.length > 0
      ? topBand.reduce((sum, item) => sum + item.std, 0) /
        topBand.length
      : 0

  if (!spectralData.length) {
    return (
      <div className="dashboard-card" style={{ padding: 30 }}>
        <h2>Loading hyperspectral data...</h2>
        <p>Please wait while spectral measurements are loaded.</p>
      </div>
    )
  }

  return (
    <>
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="status-dot" />
            IMAGING LAB / SPECTRAL INTELLIGENCE
          </div>

          <h1>Hyperspectral Analysis</h1>

          <p>
            Explore spectral variability and compare
            hyperspectral measurements across available image cubes.
          </p>
        </div>

        <div className="date-badge">
          <ScanEye size={16} />
          Specim IQ · 204 Bands
        </div>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <div className="metric-icon">
            <Database size={21} />
          </div>
          <div className="metric-label">AVAILABLE CUBES</div>
          <div className="metric-value">{imageIds.length}</div>
          <div className="metric-description">
            Hyperspectral image samples
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-icon">
            <Layers size={21} />
          </div>
          <div className="metric-label">SPECTRAL BANDS</div>
          <div className="metric-value">204</div>
          <div className="metric-description">
            Bands per hyperspectral cube
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-icon">
            <Activity size={21} />
          </div>
          <div className="metric-label">TOP VARIABLE BANDS</div>
          <div className="metric-value">{topBand.length}</div>
          <div className="metric-description">
            Highest-ranked records
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-icon">
            <ScanEye size={21} />
          </div>
          <div className="metric-label">HIGHEST VARIABILITY</div>
          <div className="metric-value">
            {highestVariability
              ? highestVariability.std.toFixed(5)
              : 'N/A'}
          </div>
          <div className="metric-description">
            Image {highestVariability?.image_id ?? 'N/A'}
          </div>
        </article>
      </section>

      <section className="dashboard-card" style={{ marginBottom: 22 }}>
        <div className="card-heading">
          <div>
            <div className="card-title">
              Spectral Variability Explorer
            </div>
            <div className="card-subtitle">
              Compare the ten highest-ranked variable bands
              for each image.
            </div>
          </div>

          <ScanEye size={21} className="heading-icon" />
        </div>

        <div style={{ marginTop: 22 }}>
          <label
            htmlFor="spectral-image"
            style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 8,
              color: '#475569',
            }}
          >
            SELECT HYPERSPECTRAL IMAGE
          </label>

          <select
            id="spectral-image"
            value={activeImage}
            onChange={(event) =>
              setSelectedImage(event.target.value)
            }
            style={{
              padding: '11px 14px',
              border: '1px solid #CBD5E1',
              borderRadius: 8,
              minWidth: 200,
              background: 'white',
              color: '#1E293B',
            }}
          >
            {imageIds.map((id) => (
              <option key={id} value={id}>
                Image {id}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginTop: 25 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: '#334155',
              marginBottom: 15,
            }}
          >
            Standard Deviation by Spectral Band
          </div>

          {imageData.length > 0 ? (
            <div style={{ width: '100%', height: 330 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={imageData}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 5,
                    bottom: 10,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="band"
                    tick={{ fontSize: 11 }}
                    label={{
                      value: 'Spectral Band',
                      position: 'insideBottom',
                      offset: -5,
                      fontSize: 12,
                    }}
                  />

                  <YAxis
                    tick={{ fontSize: 11 }}
                    label={{
                      value: 'Standard Deviation',
                      angle: -90,
                      position: 'insideLeft',
                      fontSize: 12,
                    }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      Number(value).toFixed(6),
                      'Standard Deviation',
                    ]}
                    labelFormatter={(label) => `Band ${label}`}
                  />

                  <Bar
                    dataKey="std"
                    fill="#6366F1"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p>No spectral records available for this image.</p>
          )}
        </div>

        <div className="notice-box" style={{ marginTop: 15 }}>
          <AlertCircle size={16} />
          <span>
            The chart displays the ten highest-ranked bands
            according to pixel-level standard deviation.
            It does not represent a complete spectral signature.
          </span>
        </div>
      </section>

      <section className="dashboard-card" style={{ marginBottom: 22 }}>
        <div className="card-heading">
          <div>
            <div className="card-title">
              Top Spectral Variability Comparison
            </div>
            <div className="card-subtitle">
              Highest-ranked band from each available image cube
            </div>
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginTop: 18 }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 13,
              textAlign: 'left',
            }}
          >
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th style={tableHeader}>Image ID</th>
                <th style={tableHeader}>Band</th>
                <th style={tableHeader}>Mean</th>
                <th style={tableHeader}>Std Dev</th>
                <th style={tableHeader}>Rank</th>
              </tr>
            </thead>

            <tbody>
              {topBand.map((item) => (
                <tr key={item.image_id}>
                  <td style={tableCell}>{item.image_id}</td>
                  <td style={tableCell}>{item.band}</td>
                  <td style={tableCell}>
                    {item.mean.toFixed(5)}
                  </td>
                  <td style={tableCell}>
                    {item.std.toFixed(5)}
                  </td>
                  <td style={tableCell}>
                    <span
                      style={{
                        background: '#EEF2FF',
                        color: '#4F46E5',
                        padding: '4px 9px',
                        borderRadius: 20,
                      }}
                    >
                      {item.rank}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-card">
        <div className="card-title">
          Scientific Interpretation
        </div>

        <p style={{ color: '#475569', fontSize: 13, lineHeight: 1.8 }}>
          The highest-ranked bands indicate regions of greater
          pixel-level spectral variability in the available image
          cubes. The average standard deviation across the
          highest-ranked band of each cube is{' '}
          <strong>{averageVariability.toFixed(5)}</strong>.
        </p>

        <div className="notice-box">
          <AlertCircle size={16} />
          <span>
            Spectral variability alone does not establish disease
            presence or severity. Further wavelength calibration,
            biological validation and comparative experiments are
            required before drawing disease-related conclusions.
          </span>
        </div>
      </section>
    </>
  )
}

const tableHeader = {
  padding: 13,
  color: '#475569',
  borderBottom: '1px solid #E2E8F0',
}

const tableCell = {
  padding: 13,
  borderBottom: '1px solid #F1F5F9',
  color: '#334155',
}

export default HyperspectralAnalysis