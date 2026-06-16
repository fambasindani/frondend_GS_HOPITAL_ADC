import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../common/Card';

interface AreaChartProps {
  data: Array<{ name: string; valeur: number }>;
  title?: string;
}

const CustomAreaChart: React.FC<AreaChartProps> = ({ data, title }) => (
  <Card>
    {title && <Card.Header>{title}</Card.Header>}
    <Card.Body>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorValeur" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="valeur" stroke="#6366f1" fillOpacity={1} fill="url(#colorValeur)" />
        </AreaChart>
      </ResponsiveContainer>
    </Card.Body>
  </Card>
);