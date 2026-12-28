import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  PieChart,
  Pie,
} from 'recharts';
import './ReportCharts.css';

const SLOTS = [
  { key: 'Morning (fasting)', short: 'Morning', color: '#d97706' },
  { key: 'After breakfast', short: 'Breakfast', color: '#16a34a' },
  { key: 'After lunch', short: 'Lunch', color: '#0284c7' },
  { key: 'After dinner', short: 'Dinner', color: '#7c3aed' },
];

const RANGES = [
  { name: 'Low (<70)', color: '#ef4444', match: (v) => v < 70 },
  { name: 'Normal (70–140)', color: '#16a34a', match: (v) => v >= 70 && v <= 140 },
  { name: 'Elevated (141–180)', color: '#d97706', match: (v) => v > 140 && v <= 180 },
  { name: 'High (>180)', color: '#b91c1c', match: (v) => v > 180 },
];

function ReportCharts({ readings = [] }) {
  const isEmpty = readings.length === 0;

  // 1. Average glucose by time slot
  const slotData = SLOTS.map((slot) => {
    const matches = readings.filter((r) => r.time_slot === slot.key);
    const avg =
      matches.length > 0
        ? Math.round((matches.reduce((s, r) => s + Number(r.glucose_value), 0) / matches.length) * 10) / 10
        : 0;
    return {
      name: slot.short,
      fullSlot: slot.key,
      average: avg,
      count: matches.length,
      color: slot.color,
    };
  });

  // 2. Range distribution (Time in Range)
  const rangeData = RANGES.map((range) => ({
    name: range.name,
    color: range.color,
    value: readings.filter((r) => range.match(Number(r.glucose_value))).length,
  })).filter((r) => r.value > 0);

  const normalCount = readings.filter((r) => {
    const v = Number(r.glucose_value);
    return v >= 70 && v <= 140;
  }).length;
  const timeInRange = isEmpty ? 0 : Math.round((normalCount / readings.length) * 100);

  const barMax = Math.max(180, ...slotData.map((d) => d.average + 20));

  return (
    <div className="extra-charts-grid">
      {/* Bar Chart: Average by Time Slot */}
      <div className="extra-chart-card">
        <div className="extra-chart-head">
          <h3>Average by Time Slot</h3>
          <span className="extra-chart-sub">Compare fasting vs after-meal levels</span>
        </div>

        <div className="extra-chart-wrap">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={slotData} margin={{ top: 14, right: 16, left: 0, bottom: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <ReferenceLine y={140} stroke="#16a34a" strokeDasharray="4 4" strokeOpacity={0.6} />
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                stroke="var(--border)"
              />
              <YAxis
                domain={[0, barMax]}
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
                  item?.payload?.count > 0
                    ? `${Number(value).toFixed(1)} mg/dl (${item.payload.count} log${item.payload.count === 1 ? '' : 's'})`
                    : 'No readings',
                  item?.payload?.fullSlot || 'Average',
                ]}
              />
              <Bar dataKey="average" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {slotData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} fillOpacity={entry.count > 0 ? 0.9 : 0.2} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {isEmpty && (
            <div className="chart-empty-overlay">
              <span>No slot averages yet</span>
            </div>
          )}
        </div>
      </div>

      {/* Donut Chart: Time in Range Distribution */}
      <div className="extra-chart-card">
        <div className="extra-chart-head">
          <h3>Glucose Range Breakdown</h3>
          <span className="extra-chart-sub">Share of readings in each zone</span>
        </div>

        <div className="extra-chart-wrap donut-layout">
          <div className="donut-box">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={isEmpty ? [{ name: 'Empty', value: 1, color: 'var(--border)' }] : rangeData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={isEmpty ? 0 : 2}
                  stroke="none"
                >
                  {(isEmpty ? [{ name: 'Empty', color: 'var(--border)' }] : rangeData).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                {!isEmpty && (
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      color: 'var(--text)',
                      fontSize: '13px',
                    }}
                    formatter={(value, name) => [`${value} reading${value === 1 ? '' : 's'}`, name]}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <strong>{isEmpty ? '—' : `${timeInRange}%`}</strong>
              <span>In range</span>
            </div>
          </div>

          <ul className="range-legend-list">
            {RANGES.map((range) => {
              const count = readings.filter((r) => range.match(Number(r.glucose_value))).length;
              const pct = isEmpty ? 0 : Math.round((count / readings.length) * 100);
              return (
                <li key={range.name}>
                  <span className="legend-dot" style={{ backgroundColor: range.color }} />
                  <span className="legend-name">{range.name}</span>
                  <strong>{isEmpty ? '0' : `${count} (${pct}%)`}</strong>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ReportCharts;
