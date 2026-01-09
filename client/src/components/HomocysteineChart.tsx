import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface HomocysteineChartProps {
  cases: Array<{ homocysteineLevel?: number | null }>;
}

// Classification based on Homocysteine levels (µmol/L)
const CATEGORIES = [
  { name: "منخفض (<4)", range: [0, 3], color: "#3b82f6", description: "Methylation Depletion" },
  { name: "طبيعي (5-9)", range: [5, 9], color: "#10b981", description: "Optimal" },
  { name: "حدي (10-14)", range: [10, 14], color: "#f59e0b", description: "Borderline High Risk" },
  { name: "خطر (≥15)", range: [15, Infinity], color: "#ef4444", description: "Danger - High Homocysteine" },
];

export default function HomocysteineChart({ cases }: HomocysteineChartProps) {
  // Filter cases with homocysteine values
  const casesWithValues = cases.filter((c) => c.homocysteineLevel != null && c.homocysteineLevel > 0);

  // Count cases in each category
  const categoryCounts = CATEGORIES.map((category) => {
    const count = casesWithValues.filter((c) => {
      const level = c.homocysteineLevel!;
      return level >= category.range[0] && level <= category.range[1];
    }).length;

    const percentage = casesWithValues.length > 0 ? (count / casesWithValues.length) * 100 : 0;

    return {
      name: category.name,
      count,
      percentage: Math.round(percentage * 10) / 10,
      color: category.color,
      description: category.description,
    };
  });

  const totalCases = casesWithValues.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          تصنيف مستويات Homocysteine
        </CardTitle>
        <CardDescription>
          توزيع الحالات حسب مستوى Homocysteine (إجمالي: {totalCases} حالة)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {totalCases > 0 ? (
          <>
            {/* Bar Chart */}
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryCounts} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-15} textAnchor="end" height={80} />
                <YAxis label={{ value: "عدد الحالات", angle: -90, position: "insideLeft" }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white border border-gray-200 rounded p-3 shadow-lg">
                          <p className="font-semibold">{data.name}</p>
                          <p className="text-sm text-gray-600">{data.description}</p>
                          <p className="text-sm mt-1">
                            <span className="font-medium">{data.count}</span> حالة (
                            <span className="font-medium">{data.percentage}%</span>)
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Bar dataKey="count" name="عدد الحالات" radius={[8, 8, 0, 0]}>
                  {categoryCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            {/* Summary Cards */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              {categoryCounts.map((category) => (
                <div
                  key={category.name}
                  className="p-4 rounded-lg border-2"
                  style={{ borderColor: category.color, backgroundColor: `${category.color}10` }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
                    <span className="text-sm font-semibold">{category.name}</span>
                  </div>
                  <div className="text-2xl font-bold" style={{ color: category.color }}>
                    {category.count}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{category.percentage}%</div>
                </div>
              ))}
            </div>

            {/* Reference Guide */}
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-3">دليل التصنيف</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {CATEGORIES.map((cat) => (
                  <div key={cat.name} className="flex items-start gap-2">
                    <div className="w-4 h-4 rounded mt-0.5 flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <div>
                      <span className="font-medium">{cat.name}:</span>{" "}
                      <span className="text-muted-foreground">{cat.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>لا توجد حالات بقيم Homocysteine مسجلة بعد</p>
            <p className="text-sm mt-2">سيتم عرض الرسم البياني عند إضافة حالات تحتوي على قيم Homocysteine</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
