import { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import {
  Image,
  Database,
  Leaf,
  Search,
  Activity,
  Filter,
} from 'lucide-react'

function RGBImageAnalysis({ data = [] }) {
  const [selectedGroup, setSelectedGroup] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')

  const validData = useMemo(
    () => data.filter((item) => Number.isFinite(item.image_id)),
    [data]
  )

  const filteredData = useMemo(() => {
    return validData.filter((item) => {
      const matchesGroup =
        selectedGroup === 'All' || item.plant_group === selectedGroup

      const matchesSearch =
        String(item.image_id).includes(searchTerm) ||
        String(item.plant).toLowerCase().includes(searchTerm.toLowerCase())

      return matchesGroup && matchesSearch
    })
  }, [validData, selectedGroup, searchTerm])

  const average = (field) => {
    if (!filteredData.length) return 0

    return (
      filteredData.reduce(
        (total, item) => total + (Number(item[field]) || 0),
        0
      ) / filteredData.length
    )
  }

  const groupData = ['028', '065', 'K'].map((group) => ({
    group,
    images: validData.filter((item) => item.plant_group === group).length,
  }))

  const rgbData = [
    { channel: 'Red', value: average('red_mean') },
    { channel: 'Green', value: average('green_mean') },
    { channel: 'Blue', value: average('blue_mean') },
  ]

  const colourData = [
    { name: 'Green', value: average('green_pixel_percent') },
    { name: 'Yellow', value: average('yellow_pixel_percent') },
    { name: 'Brown', value: average('brown_pixel_percent') },
  ]

  const brightness = average('brightness_mean')
  const texture = average('texture_laplacian_variance')

  const cardStyle = {
    background: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '14px',
    padding: '20px',
    minWidth: 0,
  }

  const headingStyle = {
    fontSize: '17px',
    fontWeight: 700,
    color: '#172033',
    marginBottom: '6px',
  }

  const mutedStyle = {
    fontSize: '13px',
    color: '#64748b',
  }

  const metricStyle = {
    fontSize: '27px',
    fontWeight: 700,
    color: '#172033',
    marginTop: '12px',
  }

  if (!data.length) {
    return (
      <section style={cardStyle}>
        <h2 style={headingStyle}>RGB Image Analysis</h2>
        <p style={mutedStyle}>Loading RGB image feature data...</p>
      </section>
    )
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <section style={{ marginBottom: '2px' }}>
        <h2 style={{ fontSize: '24px', color: '#172033', margin: 0 }}>
          RGB Image Analysis
        </h2>
        <p style={{ ...mutedStyle, marginTop: '7px' }}>
          Comparative analysis of colour, brightness and texture features
          extracted from the Trial 4 RGB image dataset.
        </p>
      </section>

      {/* Dataset summary cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '15px',
        }}
      >
        <div style={cardStyle}>
          <Image size={22} color="#2563eb" />
          <p style={mutedStyle}>Total RGB Images</p>
          <div style={metricStyle}>{validData.length}</div>
          <p style={mutedStyle}>Unique image records</p>
        </div>

        <div style={cardStyle}>
          <Database size={22} color="#0891b2" />
          <p style={mutedStyle}>Plant Groups</p>
          <div style={metricStyle}>{groupData.filter((g) => g.images > 0).length}</div>
          <p style={mutedStyle}>Groups 028, 065 and K</p>
        </div>

        <div style={cardStyle}>
          <Activity size={22} color="#7c3aed" />
          <p style={mutedStyle}>Average Brightness</p>
          <div style={metricStyle}>{brightness.toFixed(2)}</div>
          <p style={mutedStyle}>Mean image brightness</p>
        </div>

        <div style={cardStyle}>
          <Leaf size={22} color="#16a34a" />
          <p style={mutedStyle}>Average Green Indicator</p>
          <div style={metricStyle}>
            {average('green_pixel_percent').toFixed(2)}%
          </div>
          <p style={mutedStyle}>Whole-image colour indicator</p>
        </div>
      </div>

      {/* Charts */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '18px',
        }}
      >
        <section style={cardStyle}>
          <h3 style={headingStyle}>Plant Group Distribution</h3>
          <p style={mutedStyle}>Number of RGB images in each group</p>

          <div style={{ height: 280, marginTop: 15 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={groupData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="group" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="images" fill="#16a34a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section style={cardStyle}>
          <h3 style={headingStyle}>Average RGB Channel Values</h3>
          <p style={mutedStyle}>Mean intensity of each colour channel</p>

          <div style={{ height: 280, marginTop: 15 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rgbData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="channel" />
                <YAxis domain={[0, 255]} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section style={cardStyle}>
          <h3 style={headingStyle}>Colour Region Indicators</h3>
          <p style={mutedStyle}>Average whole-image colour percentages</p>

          <div style={{ height: 280, marginTop: 15 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={colourData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label={({ name, value }) =>
                    `${name}: ${Number(value).toFixed(1)}%`
                  }
                >
                  {colourData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={['#16a34a', '#eab308', '#92400e'][index]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Image records */}
      <section style={cardStyle}>
        <h3 style={headingStyle}>RGB Image Records</h3>
        <p style={mutedStyle}>
          Search and filter the extracted image-level features.
        </p>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            margin: '18px 0',
          }}
        >
          <div style={{ position: 'relative', flex: '1', minWidth: '180px' }}>
            <Search
              size={17}
              style={{
                position: 'absolute',
                left: 11,
                top: 11,
                color: '#64748b',
              }}
            />
            <input
              type="text"
              placeholder="Search image ID or plant..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px 10px 36px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <Filter
              size={16}
              style={{
                position: 'absolute',
                left: 10,
                top: 11,
                color: '#64748b',
              }}
            />
            <select
              value={selectedGroup}
              onChange={(event) => setSelectedGroup(event.target.value)}
              style={{
                padding: '10px 12px 10px 32px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                background: '#fff',
              }}
            >
              <option value="All">All Groups</option>
              <option value="028">Group 028</option>
              <option value="065">Group 065</option>
              <option value="K">Group K</option>
            </select>
          </div>
        </div>

        <p style={mutedStyle}>
          Showing {filteredData.length} of {validData.length} records
        </p>

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              minWidth: '750px',
              textAlign: 'left',
            }}
          >
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                {[
                  'Image ID',
                  'Date',
                  'Plant',
                  'Group',
                  'Red Mean',
                  'Green Mean',
                  'Blue Mean',
                  'Brightness',
                ].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      padding: '12px',
                      borderBottom: '1px solid #e2e8f0',
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredData.slice(0, 20).map((item) => (
                <tr key={item.image_id}>
                  {[
                    item.image_id,
                    item.date,
                    item.plant,
                    item.plant_group,
                    Number(item.red_mean).toFixed(2),
                    Number(item.green_mean).toFixed(2),
                    Number(item.blue_mean).toFixed(2),
                    Number(item.brightness_mean).toFixed(2),
                  ].map((value, index) => (
                    <td
                      key={index}
                      style={{
                        padding: '11px 12px',
                        borderBottom: '1px solid #e2e8f0',
                      }}
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {filteredData.length > 20 && (
            <p style={mutedStyle}>
              Displaying the first 20 matching records.
            </p>
          )}

          {filteredData.length === 0 && (
            <p style={{ ...mutedStyle, padding: 20, textAlign: 'center' }}>
              No matching image records found.
            </p>
          )}
        </div>
      </section>

      {/* Research note */}
      <section
        style={{
          ...cardStyle,
          background: '#f0fdf4',
          borderColor: '#bbf7d0',
        }}
      >
        <h3 style={{ ...headingStyle, color: '#166534' }}>
          Research Interpretation
        </h3>
        <p style={{ color: '#166534', fontSize: '13px', lineHeight: 1.7 }}>
          This page presents exploratory RGB image-level features. Green,
          yellow and brown percentages are colour indicators calculated from
          whole images. They are not validated leaf-specific disease severity
          measurements or disease predictions. Image colour can also be
          influenced by lighting and capture conditions.
        </p>
        <p style={{ color: '#166534', fontSize: '13px' }}>
          Average texture Laplacian variance: {texture.toFixed(2)}
        </p>
      </section>
    </div>
  )
}

export default RGBImageAnalysis