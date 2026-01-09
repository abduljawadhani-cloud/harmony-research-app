import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from "lucide-react";

interface CityData {
  name: string;
  count: number;
  x: number; // Percentage position from left
  y: number; // Percentage position from top
}

interface LibyaMapProps {
  cityCounts: Record<string, number>;
}

// Major Libyan cities with approximate map positions
const CITY_POSITIONS: Record<string, { x: number; y: number }> = {
  "طرابلس": { x: 15, y: 45 },
  "بنغازي": { x: 75, y: 45 },
  "مصراتة": { x: 25, y: 48 },
  "الزاوية": { x: 12, y: 43 },
  "البيضاء": { x: 78, y: 42 },
  "سبها": { x: 40, y: 75 },
  "زليتن": { x: 22, y: 47 },
  "طبرق": { x: 88, y: 38 },
  "درنة": { x: 82, y: 40 },
  "غريان": { x: 18, y: 50 },
  "صبراتة": { x: 10, y: 45 },
  "الخمس": { x: 20, y: 46 },
  "ترهونة": { x: 20, y: 48 },
  "غدامس": { x: 12, y: 55 },
  "نالوت": { x: 14, y: 52 },
  "مرزق": { x: 35, y: 78 },
  "الكفرة": { x: 82, y: 75 },
  "أوباري": { x: 30, y: 75 },
  "هون": { x: 50, y: 60 },
  "سرت": { x: 45, y: 50 },
  "أجدابيا": { x: 70, y: 52 },
  "المرج": { x: 77, y: 43 },
};

export default function LibyaMap({ cityCounts }: LibyaMapProps) {
  const cityData: CityData[] = Object.entries(cityCounts)
    .map(([name, count]) => ({
      name,
      count,
      x: CITY_POSITIONS[name]?.x || 50,
      y: CITY_POSITIONS[name]?.y || 50,
    }))
    .filter((city) => city.count > 0);

  const maxCount = Math.max(...cityData.map((c) => c.count), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          التوزيع الجغرافي للحالات
        </CardTitle>
        <CardDescription>خريطة ليبيا توضح توزيع الحالات حسب المدن</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative w-full aspect-[3/2] bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border-2 border-blue-200 overflow-hidden">
          {/* Libya outline (simplified SVG) */}
          <svg
            className="absolute inset-0 w-full h-full opacity-20"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              d="M 10,40 L 15,38 L 20,40 L 30,42 L 40,43 L 50,45 L 60,46 L 70,45 L 80,43 L 90,40 L 92,45 L 90,50 L 88,55 L 85,60 L 80,65 L 75,70 L 70,73 L 65,75 L 60,77 L 55,78 L 50,79 L 45,78 L 40,77 L 35,75 L 30,73 L 25,70 L 20,65 L 15,60 L 12,55 L 10,50 L 10,45 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-blue-400"
            />
          </svg>

          {/* City markers */}
          {cityData.map((city) => {
            const size = 20 + (city.count / maxCount) * 30; // Size based on count
            const opacity = 0.6 + (city.count / maxCount) * 0.4;

            return (
              <div
                key={city.name}
                className="absolute group cursor-pointer"
                style={{
                  left: `${city.x}%`,
                  top: `${city.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                {/* Marker dot */}
                <div
                  className="rounded-full bg-red-500 border-2 border-white shadow-lg transition-transform hover:scale-125"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    opacity,
                  }}
                />

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                  <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                    <div className="font-semibold">{city.name}</div>
                    <div>{city.count} حالة</div>
                  </div>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1">
                    <div className="border-4 border-transparent border-t-gray-900" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 opacity-60" />
            <span>حالات قليلة</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500 opacity-80" />
            <span>حالات متوسطة</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-red-500" />
            <span>حالات كثيرة</span>
          </div>
        </div>

        {/* City list */}
        {cityData.length > 0 && (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
            {cityData
              .sort((a, b) => b.count - a.count)
              .map((city) => (
                <div
                  key={city.name}
                  className="flex items-center justify-between p-2 bg-muted rounded text-sm"
                >
                  <span className="font-medium">{city.name}</span>
                  <span className="text-muted-foreground">{city.count}</span>
                </div>
              ))}
          </div>
        )}

        {cityData.length === 0 && (
          <div className="mt-4 text-center text-muted-foreground">
            لا توجد حالات مسجلة بعد
          </div>
        )}
      </CardContent>
    </Card>
  );
}
