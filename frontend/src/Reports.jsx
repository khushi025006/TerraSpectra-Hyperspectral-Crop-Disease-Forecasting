import {
  FileText,
  Download,
  Printer,
  Database,
  Sprout,
  Image,
  CalendarDays,
  CheckCircle,
  Activity,
  Microscope,
  ScanEye,
} from 'lucide-react'

import './Reports.css'

function Reports({
  dashboardData,
  spectralData = [],
  temporalData = [],
  rgbData = [],
  plantData = [],
  leafPartData = [],
  conditionData = [],
  weatherData = [],
}) {
  const dataset = dashboardData?.dataset || {}
  const validation = dashboardData?.validation || {}

  const groupData = dashboardData?.plant_group_distribution || []

  // Download data as CSV
  const downloadCSV = (data, filename) => {
    if (!data || data.length === 0) {
      alert('No data available to download.')
      return
    }

    const headers = Object.keys(data[0])

    const csvRows = [
      headers.join(','),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header] ?? ''
            return `"${String(value).replace(/"/g, '""')}"`
          })
          .join(',')
      ),
    ]

    const blob = new Blob(
      [csvRows.join('\n')],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()

    URL.revokeObjectURL(url)
  }

  // Print report or save as PDF
  const exportPDF = () => {
    window.print()
  }

  const reports = [
    {
      title: 'Hyperspectral Analysis',
      description: 'Spectral band variability and image-level statistics.',
      icon: ScanEye,
      data: spectralData,
      filename: 'terraspectra_hyperspectral_analysis.csv',
    },
    {
      title: 'Temporal Symptom Analysis',
      description: 'Exploratory temporal colour-region observations.',
      icon: Microscope,
      data: temporalData,
      filename: 'terraspectra_temporal_symptoms.csv',
    },
    {
      title: 'RGB Image Analysis',
      description: 'RGB image features and colour statistics.',
      icon: Image,
      data: rgbData,
      filename: 'terraspectra_rgb_analysis.csv',
    },
    {
      title: 'Plant Monitoring',
      description: 'Plant-level daily observations.',
      icon: Sprout,
      data: plantData,
      filename: 'terraspectra_plant_monitoring.csv',
    },
    {
      title: 'Leaf-Part Monitoring',
      description: 'Leaf and part-level temporal observations.',
      icon: Database,
      data: leafPartData,
      filename: 'terraspectra_leaf_part_monitoring.csv',
    },
    {
      title: 'Capture Conditions',
      description: 'Acquisition parameter correlations.',
      icon: Activity,
      data: conditionData,
      filename: 'terraspectra_capture_conditions.csv',
    },
    {
      title: 'Weather Summary',
      description: 'Weather category and brightness statistics.',
      icon: CalendarDays,
      data: weatherData,
      filename: 'terraspectra_weather_summary.csv',
    },
  ]

  return (
    <div className="reports-page">

      {/* Header */}
      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">OUTPUT / RESEARCH CENTER</span>
          <h1>Research Reports</h1>
          <p>
            Explore, export and download TerraSpectra research data.
          </p>
        </div>

        <button className="report-pdf-button" onClick={exportPDF}>
          <Printer size={17} />
          Export PDF
        </button>
      </div>

      {/* Dataset Overview */}
      <section className="report-section">

        <div className="report-section-heading">
          <div>
            <h2>Dataset Overview</h2>
            <p>Verified statistics from the Trial 4 dataset.</p>
          </div>

          <span className="report-status">
            <CheckCircle size={14} />
            Dataset Loaded
          </span>
        </div>

        <div className="report-stats-grid">

          <div className="report-stat-card">
            <Image size={21} />
            <span>Total Images</span>
            <strong>{dataset.total_images ?? '—'}</strong>
          </div>

          <div className="report-stat-card">
            <Sprout size={21} />
            <span>Monitored Plants</span>
            <strong>{dataset.monitored_plants ?? '—'}</strong>
          </div>

          <div className="report-stat-card">
            <Database size={21} />
            <span>Plant Groups</span>
            <strong>{dataset.plant_groups ?? '—'}</strong>
          </div>

          <div className="report-stat-card">
            <CalendarDays size={21} />
            <span>Plant-Day Records</span>
            <strong>{dataset.plant_day_records ?? '—'}</strong>
          </div>

          <div className="report-stat-card">
            <Activity size={21} />
            <span>Leaf-Part Records</span>
            <strong>{dataset.leaf_part_records ?? '—'}</strong>
          </div>

        </div>
      </section>

      {/* Plant Group Distribution */}
      <section className="report-section">
        <div className="report-section-heading">
          <div>
            <h2>Plant Group Distribution</h2>
            <p>Image distribution across the three plant groups.</p>
          </div>
        </div>

        <div className="group-distribution-list">
          {groupData.map((group) => {
            const percentage = dataset.total_images
              ? (group.images / dataset.total_images) * 100
              : 0

            return (
              <div className="group-report-row" key={group.group}>
                <div className="group-report-info">
                  <span>{group.group}</span>
                  <strong>{group.images} images</strong>
                </div>

                <div className="group-report-track">
                  <div
                    className="group-report-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <small>{percentage.toFixed(1)}%</small>
              </div>
            )
          })}
        </div>
      </section>

      {/* Validation */}
      <section className="report-section">
        <div className="report-section-heading">
          <div>
            <h2>Dataset Validation</h2>
            <p>Metadata and sequence consistency checks.</p>
          </div>
        </div>

        <div className="validation-report-grid">

          <div>
            <span>Total Sequences</span>
            <strong>{validation.total_sequences ?? '—'}</strong>
          </div>

          <div>
            <span>Image Count Matches</span>
            <strong>{validation.image_count_matches ?? '—'}</strong>
          </div>

          <div>
            <span>Date Count Matches</span>
            <strong>{validation.date_count_matches ?? '—'}</strong>
          </div>

          <div>
            <span>Image Mismatches</span>
            <strong>{validation.image_count_mismatches ?? '—'}</strong>
          </div>

          <div>
            <span>Date Mismatches</span>
            <strong>{validation.date_count_mismatches ?? '—'}</strong>
          </div>

          <div>
            <span>Repeated Captures</span>
            <strong>{validation.repeated_captures ?? '—'}</strong>
          </div>

        </div>
      </section>

      {/* Download Reports */}
      <section className="report-section">
        <div className="report-section-heading">
          <div>
            <h2>Analysis Data Exports</h2>
            <p>Download the available analysis datasets in CSV format.</p>
          </div>
        </div>

        <div className="report-download-grid">

          {reports.map((report) => {
            const Icon = report.icon

            return (
              <div className="report-download-card" key={report.title}>

                <div className="report-download-icon">
                  <Icon size={21} />
                </div>

                <div className="report-download-info">
                  <h3>{report.title}</h3>
                  <p>{report.description}</p>

                  <span>
                    {report.data.length} records available
                  </span>
                </div>

                <button
                  onClick={() =>
                    downloadCSV(report.data, report.filename)
                  }
                  disabled={report.data.length === 0}
                  title="Download CSV"
                >
                  <Download size={17} />
                </button>

              </div>
            )
          })}

        </div>
      </section>

      {/* Research Limitation */}
      <section className="report-limitation">
        <FileText size={21} />

        <div>
          <h3>Research Interpretation</h3>

          <p>
            TerraSpectra currently provides exploratory hyperspectral,
            RGB, temporal symptom and capture-condition analysis using
            the available tomato leaf dataset. These results are not
            a validated disease diagnosis, severity assessment or
            forecasting model. Further biological validation and
            independent testing are required.
          </p>
        </div>
      </section>

    </div>
  )
}

export default Reports