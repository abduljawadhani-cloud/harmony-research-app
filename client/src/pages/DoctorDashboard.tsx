import { trpc } from "../lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, TrendingUp, Users, Award } from "lucide-react";

export default function DoctorDashboard() {
  const { data: myStats, isLoading: statsLoading } = trpc.statistics.getMyStatistics.useQuery(undefined, {
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });
  const { data: nationalStats, isLoading: nationalLoading } = trpc.statistics.getNationalAverages.useQuery(undefined, {
    refetchInterval: 30000,
  });

  if (statsLoading || nationalLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600 mx-auto"></div>
            <p className="mt-4 text-muted-foreground">جاري تحميل الإحصائيات...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!myStats || !nationalStats) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">لا توجد بيانات كافية لعرض الإحصائيات</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Prepare comparison data for chart
  const comparisonData = [
    {
      metric: 'عدد الحالات',
      'إحصائياتي': myStats.totalCases,
      'المتوسط الوطني': nationalStats.totalCases / 10, // Normalize for better visualization
    },
    {
      metric: 'متوسط Homocysteine',
      'إحصائياتي': myStats.avgHomocysteine,
      'المتوسط الوطني': nationalStats.avgHomocysteine,
    },
    {
      metric: 'معدل المتابعة %',
      'إحصائياتي': myStats.followUpRate,
      'المتوسط الوطني': nationalStats.followUpRate,
    },
  ];

  // Calculate performance indicators
  const performanceBetter = {
    cases: myStats.totalCases > 0,
    homocysteine: myStats.avgHomocysteine < nationalStats.avgHomocysteine,
    followUp: myStats.followUpRate > nationalStats.followUpRate,
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">لوحة المعلومات الشخصية</h1>
        <p className="text-gray-600">إحصائياتك الشخصية مقارنة بالمتوسط الوطني</p>
      </div>

      {/* Personal Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-sky-50 to-white border-sky-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الحالات</CardTitle>
            <Users className="h-5 w-5 text-sky-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-sky-700">{myStats.totalCases}</div>
            <p className="text-xs text-muted-foreground mt-2">
              {performanceBetter.cases ? (
                <span className="text-green-600 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  مساهمة فعالة في البحث
                </span>
              ) : (
                <span className="text-gray-600">ابدأ بإضافة حالات جديدة</span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">متوسط Homocysteine</CardTitle>
            <Activity className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-700">{myStats.avgHomocysteine}</div>
            <p className="text-xs text-muted-foreground mt-2">
              {myStats.totalCases > 0 ? (
                performanceBetter.homocysteine ? (
                  <span className="text-green-600 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    أقل من المتوسط الوطني
                  </span>
                ) : (
                  <span className="text-orange-600">أعلى من المتوسط الوطني</span>
                )
              ) : (
                <span className="text-gray-600">لا توجد بيانات كافية</span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-50 to-white border-violet-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">معدل المتابعة</CardTitle>
            <Award className="h-5 w-5 text-violet-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-violet-700">{myStats.followUpRate}%</div>
            <p className="text-xs text-muted-foreground mt-2">
              {myStats.totalCases > 0 ? (
                performanceBetter.followUp ? (
                  <span className="text-green-600 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    أعلى من المتوسط الوطني
                  </span>
                ) : (
                  <span className="text-orange-600">أقل من المتوسط الوطني</span>
                )
              ) : (
                <span className="text-gray-600">لا توجد متابعات بعد</span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Chart */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>مقارنة الأداء مع المتوسط الوطني</CardTitle>
          <CardDescription>
            مخطط بياني يوضح إحصائياتك الشخصية مقارنة بالمتوسط الوطني للأطباء المشاركين
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="metric" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="إحصائياتي" fill="#0ea5e9" />
              <Bar dataKey="المتوسط الوطني" fill="#94a3b8" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <Card className="bg-gradient-to-br from-blue-50 to-white">
        <CardHeader>
          <CardTitle>تحليل الأداء</CardTitle>
          <CardDescription>نصائح لتحسين مساهمتك في البحث الوطني</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {myStats.totalCases === 0 && (
              <div className="flex items-start gap-3 p-4 bg-sky-100 rounded-lg">
                <div className="flex-shrink-0 w-2 h-2 bg-sky-600 rounded-full mt-2"></div>
                <div>
                  <p className="font-medium text-sky-900">ابدأ بإضافة حالات</p>
                  <p className="text-sm text-sky-700 mt-1">
                    لم تقم بإضافة أي حالات بعد. ابدأ بتسجيل حالاتك للمساهمة في البحث الوطني.
                  </p>
                </div>
              </div>
            )}

            {myStats.totalCases > 0 && myStats.followUpRate < 50 && (
              <div className="flex items-start gap-3 p-4 bg-orange-100 rounded-lg">
                <div className="flex-shrink-0 w-2 h-2 bg-orange-600 rounded-full mt-2"></div>
                <div>
                  <p className="font-medium text-orange-900">حسّن معدل المتابعة</p>
                  <p className="text-sm text-orange-700 mt-1">
                    معدل المتابعة لديك أقل من 50%. حاول متابعة حالاتك بعد 3-6 أشهر وتسجيل قصص النجاح.
                  </p>
                </div>
              </div>
            )}

            {myStats.totalCases > 0 && performanceBetter.followUp && (
              <div className="flex items-start gap-3 p-4 bg-green-100 rounded-lg">
                <div className="flex-shrink-0 w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                <div>
                  <p className="font-medium text-green-900">أداء ممتاز!</p>
                  <p className="text-sm text-green-700 mt-1">
                    معدل المتابعة لديك أعلى من المتوسط الوطني. استمر في هذا الأداء المتميز!
                  </p>
                </div>
              </div>
            )}

            {myStats.totalCases > 0 && !performanceBetter.homocysteine && (
              <div className="flex items-start gap-3 p-4 bg-blue-100 rounded-lg">
                <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                <div>
                  <p className="font-medium text-blue-900">ملاحظة إحصائية</p>
                  <p className="text-sm text-blue-700 mt-1">
                    متوسط مستوى Homocysteine في حالاتك أعلى من المتوسط الوطني. قد يشير هذا إلى حالات أكثر تعقيداً.
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
