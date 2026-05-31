import React, { useMemo } from "react";

interface ChartDataPoint {
  date: string;
  value: number;
}

interface TrafficChartProps {
  data: ChartDataPoint[];
  lineColor: string;
  gradientId: string;
}

export function TrafficChart({ data, lineColor, gradientId }: TrafficChartProps) {
  const width = 600;
  const height = 180;
  const padding = 30;

  // Coordinate math
  const coords = useMemo(() => {
    const maxVal = Math.max(...data.map((d) => d.value), 10);
    const stepX = (width - padding * 2) / (data.length - 1 || 1);

    return data.map((d, index) => {
      const x = padding + index * stepX;
      const y = height - padding - (d.value / maxVal) * (height - padding * 2);
      return { x, y, val: d.value, date: d.date };
    });
  }, [data]);

  const pathString = useMemo(() => {
    if (coords.length === 0) return "";
    let p = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const cpX1 = prev.x + (curr.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (curr.x - prev.x) / 2;
      const cpY2 = curr.y;
      p += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
    }
    return p;
  }, [coords]);

  if (data.length === 0) {
    return (
      <div className="w-full h-[180px] bg-[#0d0f11] rounded-sm border border-[#222930] flex items-center justify-center text-xs text-[#8a9a86]">
        [NO_DATA_AVAILABLE]
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden bg-[#0d0f11] rounded-sm border border-[#222930] py-2 relative flex items-center justify-center">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={lineColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid Lines */}
        <line
          x1={padding}
          y1={padding}
          x2={width - padding}
          y2={padding}
          stroke="#222930"
          strokeWidth="0.5"
          strokeDasharray="4 4"
        />
        <line
          x1={padding}
          y1={height / 2}
          x2={width - padding}
          y2={height / 2}
          stroke="#222930"
          strokeWidth="0.5"
          strokeDasharray="4 4"
        />
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          stroke="#222930"
          strokeWidth="1"
        />

        {/* Shaded Area Under Curve */}
        <path
          d={`${pathString} L ${coords[coords.length - 1].x} ${height - padding} L ${coords[0].x} ${height - padding} Z`}
          fill={`url(#${gradientId})`}
        />

        {/* Smooth Trend Line */}
        <path
          d={pathString}
          fill="none"
          stroke={lineColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Data Points */}
        {coords.map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r="3" fill={lineColor} stroke="#0d0f11" strokeWidth="1.5" />
            <text
              x={pt.x}
              y={height - 10}
              textAnchor="middle"
              fill="#8a9a86"
              fontSize="8"
              fontFamily="monospace"
            >
              {pt.date.substring(5)}
            </text>
            <text
              x={pt.x}
              y={pt.y - 8}
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="8"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {pt.val}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
