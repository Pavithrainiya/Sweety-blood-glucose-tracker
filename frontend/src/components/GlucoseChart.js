import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
} from 'recharts';
import './GlucoseChart.css';

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

function shortSlot(slot) {
  switch (slot) {
    case 'Morning (fasting)':
      return 'Morning';
    case 'After breakfast':
      return 'Breakfast';
    case 'After lunch':
      return 'Lunch';
    case 'After dinner':
      return 'Dinner';
    default:
      return slot;
  }
}

function GlucoseChart({ title, readings = [], average = null, mode = 'month-to-date' }) {
  const isEmpty = readings.length === 0;
  const data = readings.map((r) => ({
    label: mode === 'daily' ? shortSlot(r.time_slot) : formatShortDate(r.reading_date),
    slot: r.time_slot,
    date: r.reading_date,
    value: Number(r.glucose_value),
  }));

  const maxValue = data.length > 0 ? Math.max(180, ...data.map((d) => d.value + 20)) : 200;

  return (
    <div className="glucose-chart-card">
      <div className="chart-head">
        <div>
          <h3>{title}</h3>
          <p className="chart-sub">
            {isEmpty
              ? 'Your readings will appear here as a trend line once logged.'
              : `${data.length} reading${data.length === 1 ? '' : 's'} plotted`}
          </p>
        </div>
        <div className="chart-legends">
          <span className="chart-legend chart-legend-normal">Normal: 70–140 mg/dl</span>
          {average !== null && average !== undefined && (
            <span className="chart-legend chart-legend-avg">
              Avg: {Number(average).toFixed(1)} mg/dl
            </span>
          )}
        </div>
      </div>

      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 14, right: 24, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <ReferenceArea y1={70} y2={140} fill="#16a34a" fillOpacity={0.09} />
            <ReferenceLine y={140} stroke="#16a34a" strokeDasharray="4 4" strokeOpacity={0.55} />
            <ReferenceLine y={70} stroke="#16a34a" strokeDasharray="4 4" strokeOpacity={0.55} />
            {average !== null && average !== undefined && (
              <ReferenceLine
                y={Number(average)}
                stroke="#0284c7"
                strokeDasharray="6 4"
                strokeWidth={1.5}
              />
            )}
            <XAxis
              dataKey="label"
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              stroke="var(--border)"
            />
            <YAxis
              domain={[40, maxValue]}
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              stroke="var(--border)"
              width={42}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--text)',
                fontSize: '13px',
              }}
              formatter={(value, _name, item) => [
                `${value} mg/dl`,
                item?.payload?.slot || 'Glucose',
              ]}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.date || label
              }
            />
            <Line
              type="monotone"
              dataKey="value"
              name="Glucose"
              stroke="var(--accent)"
              strokeWidth={2.5}
              dot={{ r: 4.5, fill: 'var(--surface)', stroke: 'var(--accent)', strokeWidth: 2.2 }}
              activeDot={{ r: 6.5, fill: 'var(--accent)' }}
              isAnimationActive={true}
            />
          </LineChart>
        </ResponsiveContainer>

        {isEmpty && (
          <div className="chart-empty-overlay">
            <span>No readings logged for this period yet.</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default GlucoseChart;
