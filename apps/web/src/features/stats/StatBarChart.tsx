import { useState } from 'react';

export interface ChartPoint {
  date: string;
  label?: string;
  value: number;
}

interface StatBarChartProps {
  data: ChartPoint[];
  type: 'default' | 'time';
  valueLabel: string;
  xLeft: string;
  xRight: string;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatChartValue(val: number, type: 'default' | 'time'): string {
  if (type === 'time') {
    if (val === 0) return '0';
    const h = Math.floor(val / 3600);
    const m = Math.floor((val % 3600) / 60);
    const s = val % 60;
    if (h > 0) return `${h}h${m > 0 ? ` ${m}min` : ''}`;
    if (m > 0 && s > 0) return `${m}min ${s}sec`;
    if (m > 0) return `${m}min`;
    return `${s}sec`;
  }
  return String(val);
}

function computeTicks(maxVal: number, type: 'default' | 'time'): { tickStep: number; tickMax: number } {
  let tickStep = 1;
  let tickMax = Math.max(maxVal, 1);

  if (type === 'time') {
    if (maxVal === 0) {
      return { tickStep: 60, tickMax: 60 };
    }
    if (maxVal <= 120) tickStep = 30;
    else if (maxVal <= 600) tickStep = 120;
    else if (maxVal <= 3600) tickStep = 900;
    else if (maxVal <= 7200) tickStep = 1800;
    else tickStep = Math.ceil(maxVal / 5 / 3600) * 3600;

    tickMax = Math.max(tickStep, Math.ceil(maxVal / tickStep) * tickStep);
    return { tickStep, tickMax };
  }

  if (maxVal > 0) {
    const rawStep = maxVal / 5;
    const mag = Math.floor(Math.log10(rawStep || 1));
    const pow10 = Math.pow(10, mag);
    const normStep = rawStep / pow10;
    let niceStep = 10;
    if (normStep < 1.5) niceStep = 1;
    else if (normStep < 3) niceStep = 2;
    else if (normStep < 7.5) niceStep = 5;

    tickStep = Math.max(1, niceStep * pow10);
    tickMax = Math.max(tickStep, Math.ceil(maxVal / tickStep) * tickStep);
  }

  return { tickStep, tickMax };
}

export function StatBarChart({ data, type, valueLabel, xLeft, xRight }: StatBarChartProps) {
  const [hoverText, setHoverText] = useState<string | null>(null);

  if (data.length === 0) {
    return <p className="chart-empty-state">No data available.</p>;
  }

  const maxVal = Math.max(...data.map((d) => d.value), 0);
  const { tickStep, tickMax } = computeTicks(maxVal, type);

  const ticks: number[] = [];
  for (let i = 0; i <= tickMax; i += tickStep) {
    ticks.push(i);
  }

  return (
    <div className="chart-overall-wrapper">
      <div className="chart-y-axis">
        {ticks.map((t) => (
          <div key={t} className="y-axis-tick">
            <span>{formatChartValue(t, type)}</span>
          </div>
        ))}
      </div>

      <div className="chart-right-area">
        <div className="chart-cols-container">
          {data.map((d, idx) => {
            const heightPercent = (d.value / Math.max(tickMax, 1)) * 100;
            const actualHeight = Math.max(heightPercent, 2);
            const isDot = d.value === 0;

            let tooltipDate = d.label || d.date;
            if (!d.label && d.date.includes('-')) {
              const parts = d.date.split('-');
              const monthIdx = parseInt(parts[1] ?? '1', 10) - 1;
              tooltipDate = `${parseInt(parts[2] ?? '1', 10)} ${MONTH_NAMES[monthIdx] ?? ''}`;
            }
            const formattedVal = `${formatChartValue(d.value, type)}${valueLabel ? ` ${valueLabel}` : ''}`;

            return (
              <div
                key={`${d.date}-${idx}`}
                className="chart-col-wrapper"
                onMouseEnter={() => setHoverText(`${tooltipDate} · ${formattedVal}`)}
                onMouseLeave={() => setHoverText(null)}
              >
                <div
                  className={`chart-col ${isDot ? 'chart-col-dot' : ''}`}
                  style={{ ['--col-h' as string]: `${actualHeight}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="chart-hover-info" style={{ opacity: hoverText ? 1 : 0 }}>
          {hoverText ?? ''}
        </div>
        <div className="chart-x-axis">
          <span>{xLeft}</span>
          <span>{xRight || 'Today'}</span>
        </div>
      </div>
    </div>
  );
}
