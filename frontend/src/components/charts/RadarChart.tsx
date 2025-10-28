import React from 'react';
import { Radar, RadarChart as ReRadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip, ResponsiveContainer } from 'recharts';

type DataPoint = {
  metric: string;
  score: number;
};

type Props = {
  data: DataPoint[];
  max?: number;
};

const RadarChart: React.FC<Props> = ({ data, max = 100 }) => {
  if (!Array.isArray(data) || data.length === 0) return <div className="text-sm text-muted-foreground">No category data</div>;

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <ReRadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
          <PolarRadiusAxis angle={40} domain={[0, max]} tickCount={5} />
          <Radar name="Score" dataKey="score" stroke="#60A5FA" fill="#60A5FA" fillOpacity={0.3} />
          <Tooltip formatter={(value: number) => `${value}%`} />
        </ReRadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarChart;
