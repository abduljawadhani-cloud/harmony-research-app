import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface CityHeatMapProps {
  data: { city: string; count: number }[];
}

export default function CityHeatMap({ data }: CityHeatMapProps) {
  // Define color scale based on count
  const getColor = (count: number, maxCount: number) => {
    const intensity = count / maxCount;
    if (intensity > 0.7) return "#1e40af"; // Dark blue
    if (intensity > 0.5) return "#3b82f6"; // Blue
    if (intensity > 0.3) return "#60a5fa"; // Light blue
    if (intensity > 0.1) return "#93c5fd"; // Very light blue
    return "#dbeafe"; // Pale blue
  };

  const maxCount = Math.max(...data.map(d => d.count), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-2xl">🗺️</span>
          التوزيع الجغرافي للحالات
        </CardTitle>
        <CardDescription>
          عدد الحالات المسجلة حسب المدن الليبية
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="city" type="category" style={{ fontSize: '12px' }} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                      <p className="font-semibold">{payload[0].payload.city}</p>
                      <p className="text-sm text-gray-600">
                        عدد الحالات: <span className="font-bold text-blue-600">{payload[0].value}</span>
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="count" radius={[0, 8, 8, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.count, maxCount)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#dbeafe" }}></div>
            <span>قليل</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#60a5fa" }}></div>
            <span>متوسط</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#1e40af" }}></div>
            <span>كثير</span>
          </div>
        </div>

        {/* Top Cities */}
        <div className="mt-6 pt-4 border-t">
          <h4 className="font-semibold mb-3 text-sm">المدن الأكثر تسجيلاً:</h4>
          <div className="space-y-2">
            {data.slice(0, 5).map((city, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="font-bold text-blue-600">#{index + 1}</span>
                  <span>{city.city}</span>
                </span>
                <span className="font-semibold">{city.count} حالة</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
