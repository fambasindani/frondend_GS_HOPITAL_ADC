// components/charts/CustomAreaChart.tsx
import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface CustomAreaChartProps {
  data: Array<{ [key: string]: any }>;
  areas: Array<{ dataKey: string; color: string; name: string }>;
  xAxisDataKey: string;
  height?: number;
  title?: string;
}

const CustomAreaChart: React.FC<CustomAreaChartProps> = ({
  data,
  areas,
  xAxisDataKey,
  height = 300,
  title,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full">
      {title && <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data}>
          <defs>
            {areas.map((area, idx) => (
              <linearGradient key={`grad-${idx}`} id={`grad-${area.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={area.color} stopOpacity={0.8} />
                <stop offset="95%" stopColor={area.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey={xAxisDataKey} tick={{ fill: '#6c757d' }} />
          <YAxis tick={{ fill: '#6c757d' }} />
          <Tooltip
            contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          {areas.map((area) => (
            <Area
              key={area.dataKey}
              type="monotone"
              dataKey={area.dataKey}
              name={area.name}
              stroke={area.color}
              fillOpacity={1}
              fill={`url(#grad-${area.dataKey})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CustomAreaChart;