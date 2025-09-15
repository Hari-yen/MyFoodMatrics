import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';

interface TrendData {
  date: string;
  totalCalories: number;
  nutritionScore: number;
  totalProtein: number;
}

interface WeeklyTrendsProps {
  data?: TrendData[];
}

export function WeeklyTrends({ data = [] }: WeeklyTrendsProps) {
  // Transform data for chart
  const chartData = data.map((item, index) => {
    const date = new Date(item.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    
    return {
      day: dayName,
      calories: Number(item.totalCalories) || 0,
      score: item.nutritionScore || 0,
      protein: Number(item.totalProtein) || 0
    };
  });

  // If no data, show placeholder
  if (chartData.length === 0) {
    return (
      <div className="chart-placeholder h-32 rounded-lg flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading nutrition trends...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="day" 
            axisLine={false}
            tickLine={false}
            fontSize={12}
            stroke="hsl(var(--muted-foreground))"
          />
          <YAxis 
            yAxisId="left"
            orientation="left"
            axisLine={false}
            tickLine={false}
            fontSize={12}
            stroke="hsl(var(--muted-foreground))"
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            axisLine={false}
            tickLine={false}
            fontSize={12}
            stroke="hsl(var(--muted-foreground))"
          />
          
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="calories" 
            stroke="hsl(var(--chart-1))" 
            strokeWidth={2}
            dot={{ fill: 'hsl(var(--chart-1))', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, fill: 'hsl(var(--chart-1))' }}
          />
          
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="score" 
            stroke="hsl(var(--chart-3))" 
            strokeWidth={2}
            dot={{ fill: 'hsl(var(--chart-3))', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, fill: 'hsl(var(--chart-3))' }}
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* Legend */}
      <div className="flex justify-center space-x-6 mt-4">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-chart-1 rounded-full mr-2"></div>
          <span className="text-xs text-muted-foreground">Calories</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-chart-3 rounded-full mr-2"></div>
          <span className="text-xs text-muted-foreground">Nutrition Score</span>
        </div>
      </div>
    </div>
  );
}
