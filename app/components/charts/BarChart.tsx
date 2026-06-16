import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from '../common/Card';

const CustomBarChart: React.FC<{ data: Array<any>; bars: Array<{ key: string; color: string; name: string }>; title?: string }> = ({ data, bars, title }) => (
  <Card>
    {title && <Card.Header>{title}</Card.Header>}
    <Card.Body>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          {bars.map(bar => <Bar key={bar.key} dataKey={bar.key} fill={bar.color} name={bar.name} />)}
        </BarChart>
      </ResponsiveContainer>
    </Card.Body>
  </Card>
);