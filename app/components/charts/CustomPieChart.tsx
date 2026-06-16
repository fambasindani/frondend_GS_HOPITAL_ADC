// components/charts/CustomPieChart.tsx
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CustomPieChartProps {
  data: Array<{ name: string; value: number }>;
  colors?: string[];
  height?: number;
  title?: string;
  innerRadius?: number;
  outerRadius?: number;
}

const DEFAULT_COLORS = ['#667eea', '#764ba2', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const CustomPieChart: React.FC<CustomPieChartProps> = ({
  data,
  colors = DEFAULT_COLORS,
  height = 300,
  title,
  innerRadius = 0,
  outerRadius = 80,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full">
      {title && <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            dataKey="value"
            label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CustomPieChart;