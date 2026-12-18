import React, { memo, useMemo, useState } from 'react';
import { Calendar, Loader2 } from 'lucide-react';
import type { ActivityPoint } from './types';

interface AdminActivityChartProps {
  series: ActivityPoint[];
  days: 7 | 30 | 90;
  onDaysChange: (days: 7 | 30 | 90) => void;
  loading?: boolean;
  error?: string | null;
}

function formatAxisDate(isoDate: string): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export const AdminActivityChart = memo(function AdminActivityChart({
  series,
  days,
  onDaysChange,
  loading = false,
  error = null,
}: AdminActivityChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 680;
  const height = 220;
  const padLeft = 34;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 34;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const { maxVal, hasActivity, enquiryLine, orderLine, enquiryArea, orderArea, points, tickIndices } =
    useMemo(() => {
      if (series.length === 0) {
        return {
          maxVal: 4,
          hasActivity: false,
          enquiryLine: '',
          orderLine: '',
          enquiryArea: '',
          orderArea: '',
          points: [],
          tickIndices: [] as number[],
        };
      }

      const peak = Math.max(
        1,
        ...series.map((d) => Math.max(d.enquiries, d.orders))
      );
      const anyNonZero = series.some((d) => d.enquiries > 0 || d.orders > 0);
      const yMax = Math.max(4, Math.ceil(peak * 1.25));

      const coords = series.map((item, idx) => {
        const x =
          series.length === 1
            ? padLeft + plotWidth / 2
            : padLeft + (idx / (series.length - 1)) * plotWidth;
        const yEnq = padTop + plotHeight - (item.enquiries / yMax) * plotHeight;
        const yOrd = padTop + plotHeight - (item.orders / yMax) * plotHeight;
        return { x, yEnq, yOrd, item };
      });

      const enqPath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.yEnq}`).join(' ');
      const ordPath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.yOrd}`).join(' ');

      const baselineY = padTop + plotHeight;
      const firstX = coords[0].x;
      const lastX = coords[coords.length - 1].x;

      const enqArea = `${enqPath} L ${lastX} ${baselineY} L ${firstX} ${baselineY} Z`;
      const ordArea = `${ordPath} L ${lastX} ${baselineY} L ${firstX} ${baselineY} Z`;

      // Choose ~8 evenly spaced X-axis labels matching reference layout
      const maxTicks = Math.min(8, series.length);
      const ticks: number[] = [];
      for (let t = 0; t < maxTicks; t++) {
        const idx =
          maxTicks === 1
            ? 0
            : Math.round((t / (maxTicks - 1)) * (series.length - 1));
        if (!ticks.includes(idx)) ticks.push(idx);
      }

      return {
        maxVal: yMax,
        hasActivity: anyNonZero,
        enquiryLine: enqPath,
        orderLine: ordPath,
        enquiryArea: enqArea,
        orderArea: ordArea,
        points: coords,
        tickIndices: ticks,
      };
    }, [series, plotWidth, plotHeight]);

  const activePoint = hoveredIdx != null ? points[hoveredIdx] : null;
  const gridRatios = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section
      aria-labelledby="activity-chart-heading"
      className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      {/* Header + Date Range Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="activity-chart-heading"
            className="font-display text-base font-bold text-[#172338] sm:text-lg"
          >
            Enquiries &amp; orders
          </h2>
          {!loading && !error && !hasActivity && (
            <p className="mt-0.5 text-xs text-slate-500">
              No enquiries or orders recorded in the last {days} days.
            </p>
          )}
        </div>

        <div className="relative">
          <Calendar
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <select
            aria-label="Chart date range"
            value={days}
            onChange={(e) => onDaysChange(Number(e.target.value) as 7 | 30 | 90)}
            className="rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-[#0369A1]/50 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative mt-4 flex-1">
        {loading ? (
          <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-xs text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0369A1]" aria-hidden="true" />
            Loading activity series...
          </div>
        ) : error ? (
          <div className="flex h-52 items-center justify-center rounded-xl border border-orange-200 bg-orange-50/70 px-4 text-center text-xs text-slate-700">
            {error}
          </div>
        ) : series.length === 0 ? (
          <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-xs text-slate-500">
            Activity time-series unavailable.
          </div>
        ) : (
          <div className="relative">
            {activePoint && (
              <div
                className="pointer-events-none absolute right-2 top-1 z-10 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-[11px] shadow-md backdrop-blur-sm"
              >
                <p className="font-bold text-[#172338]">
                  {formatAxisDate(activePoint.item.date)}
                </p>
                <p className="text-[#0369A1]">
                  Enquiries: <strong>{activePoint.item.enquiries}</strong>
                </p>
                <p className="text-[#009B1C]">
                  Orders: <strong>{activePoint.item.orders}</strong>
                </p>
              </div>
            )}

            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={`Enquiries and orders over the last ${days} days`}
              className="h-52 w-full overflow-visible sm:h-56"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="auroEnquiryFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0369A1" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0369A1" stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="auroOrderFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#009B1C" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#009B1C" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines + Y-Axis Labels */}
              {gridRatios.map((r) => {
                const y = padTop + plotHeight - r * plotHeight;
                const labelVal = Math.round(r * maxVal);
                return (
                  <g key={r}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px]"
                    >
                      {labelVal}
                    </text>
                  </g>
                );
              })}

              {/* Area Fills */}
              <path d={enquiryArea} fill="url(#auroEnquiryFill)" />
              <path d={orderArea} fill="url(#auroOrderFill)" />

              {/* Series Lines */}
              <path
                d={enquiryLine}
                fill="none"
                stroke="#0369A1"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={orderLine}
                fill="none"
                stroke="#009B1C"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* X-Axis Labels */}
              {tickIndices.map((idx) => {
                const pt = points[idx];
                if (!pt) return null;
                return (
                  <text
                    key={pt.item.date}
                    x={pt.x}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-medium"
                  >
                    {formatAxisDate(pt.item.date)}
                  </text>
                );
              })}

              {/* Data Points + Interactive Hover Column */}
              {points.map((pt, idx) => {
                const showMarker = series.length <= 35 || pt.item.enquiries > 0 || pt.item.orders > 0 || hoveredIdx === idx;
                return (
                  <g
                    key={pt.item.date}
                    onMouseEnter={() => setHoveredIdx(idx)}
                  >
                    {hoveredIdx === idx && (
                      <line
                        x1={pt.x}
                        y1={padTop}
                        x2={pt.x}
                        y2={padTop + plotHeight}
                        stroke="#94A3B8"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    )}
                    {showMarker && (
                      <>
                        <circle
                          cx={pt.x}
                          cy={pt.yEnq}
                          r={hoveredIdx === idx ? 4.5 : 3}
                          fill="#0369A1"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.yOrd}
                          r={hoveredIdx === idx ? 4.5 : 3}
                          fill="#009B1C"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      </>
                    )}
                    <rect
                      x={pt.x - Math.max(8, plotWidth / Math.max(1, series.length) / 2)}
                      y={padTop}
                      width={Math.max(16, plotWidth / Math.max(1, series.length))}
                      height={plotHeight}
                      fill="transparent"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-2 flex items-center justify-center gap-6 border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0369A1]" aria-hidden="true" />
          <span>Enquiries</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#009B1C]" aria-hidden="true" />
          <span>Orders</span>
        </span>
      </div>
    </section>
  );
});
