// components/charts/CustomBarChart.tsx
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CustomBarChartProps {
  data: Array<{ [key: string]: any }>;
  bars: Array<{ dataKey: string; color: string; name: string }>;
  xAxisDataKey: string;
  height?: number;
  title?: string;
  layout?: 'horizontal' | 'vertical';
}

const CustomBarChart: React.FC<CustomBarChartProps> = ({
  data,
  bars,
  xAxisDataKey,
  height = 300,
  title,
  layout = 'horizontal',
}) => {
  const isHorizontal = layout === 'horizontal';
  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full">
      {title && <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout={layout}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          {isHorizontal ? (
            <>
              <XAxis dataKey={xAxisDataKey} tick={{ fill: '#6c757d' }} />
              <YAxis tick={{ fill: '#6c757d' }} />
            </>
          ) : (
            <>
              <XAxis type="number" tick={{ fill: '#6c757d' }} />
              <YAxis type="category" dataKey={xAxisDataKey} tick={{ fill: '#6c757d' }} />
            </>
          )}
          <Tooltip
            contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          {bars.map((bar) => (
            <Bar key={bar.dataKey} dataKey={bar.dataKey} name={bar.name} fill={bar.color} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CustomBarChart;