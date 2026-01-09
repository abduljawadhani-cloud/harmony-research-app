import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Activity, Download, Loader2, Search } from "lucide-react";
import * as XLSX from 'xlsx';
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import LibyaMap from "@/components/LibyaMap";
import HomocysteineChart from "@/components/HomocysteineChart";
import CityHeatMap from "@/components/CityHeatMap";

export default function AdminDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: cases, isLoading: casesLoading } = trpc.case.getAll.useQuery(undefined, {
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });
  const { data: executiveSummary } = trpc.statistics.getExecutiveSummary.useQuery(undefined, {
    refetchInterval: 30000,
  });
  const { data: casesByCity } = trpc.statistics.getCasesByCity.useQuery(undefined, {
    refetchInterval: 30000,
  });
  const { data: successStories } = trpc.successStories.getAll.useQuery(undefined, {
    refetchInterval: 30000,
  });
  const exportCases = trpc.admin.exportCases.useQuery(undefined, { enabled: false });
  const [searchQuery, setSearchQuery] = useState("");

  const handleExportToExcel = async () => {
    try {
      const { data } = await exportCases.refetch();
      if (!data) return;

      // Prepare data for Excel
      const excelData = data.map((c, index) => ({
        'الرقم': index + 1,
        'رقم الحالة': c.id,
        'اسم المريض': c.patientName,
        'رقم الهاتف': c.patientPhone,
        'العمر': c.patientAge,
        'الجنس': c.patientGender,
        'رمز QR': c.qrCode,
        'اسم الطبيب': c.doctorName,
        'التخصص': c.doctorSpecialty,
        'المدينة': c.doctorCity,
        'الملاحظات': c.notes,
        'رابط بطاقة التتبع': c.trackingCardImageUrl,
        'رابط نتائج المختبر': c.labResultsImageUrl,
        'تاريخ التسجيل': new Date(c.createdAt).toLocaleString('ar-LY'),
      }));

      // Create worksheet
      const ws = XLSX.utils.json_to_sheet(excelData);
      
      // Set column widths
      ws['!cols'] = [
        { wch: 8 },  // الرقم
        { wch: 12 }, // رقم الحالة
        { wch: 20 }, // اسم المريض
        { wch: 15 }, // رقم الهاتف
        { wch: 10 }, // العمر
        { wch: 10 }, // الجنس
        { wch: 20 }, // رمز QR
        { wch: 20 }, // اسم الطبيب
        { wch: 20 }, // التخصص
        { wch: 15 }, // المدينة
        { wch: 40 }, // الملاحظات
        { wch: 50 }, // رابط بطاقة التتبع
        { wch: 50 }, // رابط نتائج المختبر
        { wch: 20 }, // تاريخ التسجيل
      ];

      // Create workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'الحالات');

      // Generate filename with current date
      const filename = `حالات-البحث-الطبي-${new Date().toISOString().split('T')[0]}.xlsx`;

      // Download file
      XLSX.writeFile(wb, filename);
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
  }, [isAuthenticated, authLoading, setLocation]);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user?.role !== "admin") {
      setLocation("/cases");
    }
  }, [user, isAuthenticated, authLoading, setLocation]);

  const filteredCases = cases?.filter((caseItem) => {
    const query = searchQuery.toLowerCase();
    return (
      caseItem.patientName.toLowerCase().includes(query) ||
      caseItem.patientPhone.includes(query) ||
      caseItem.qrCode.toLowerCase().includes(query) ||
      caseItem.doctor?.name.toLowerCase().includes(query) ||
      caseItem.doctor?.specialty.toLowerCase().includes(query) ||
      caseItem.doctor?.city.toLowerCase().includes(query)
    );
  });

  if (authLoading || casesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />

      {/* Main Content */}
      <main className="container py-8">
        {/* Admin Quick Links */}
        <div className="mb-6 flex gap-4 flex-wrap">
          <Button
            onClick={() => setLocation("/admin/approved-doctors")}
            variant="outline"
            className="gap-2"
          >
            <Activity className="h-4 w-4" />
            قاعدة بيانات الأطباء المعتمدين
          </Button>
          <Button
            onClick={() => setLocation("/admin/doctor-approval")}
            variant="outline"
            className="gap-2"
          >
            <Activity className="h-4 w-4" />
            الموافقة على الأطباء
          </Button>
          <Button
            onClick={() => setLocation("/admin/library")}
            variant="outline"
            className="gap-2"
          >
            <Activity className="h-4 w-4" />
            إدارة المكتبة العلمية
          </Button>
          <Button
            onClick={() => setLocation("/admin/qr-code")}
            variant="outline"
            className="gap-2"
          >
            <Activity className="h-4 w-4" />
            رمز QR للدخول السريع
          </Button>
          <Button
            onClick={() => setLocation("/admin/videos")}
            variant="outline"
            className="gap-2"
          >
            <Activity className="h-4 w-4" />
            إدارة الفيديوهات التعليمية
          </Button>
        </div>
        {/* Executive Summary Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الحالات</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{executiveSummary?.totalCases || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {executiveSummary?.casesThisWeek || 0} هذا الأسبوع
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">عدد الأطباء</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{executiveSummary?.totalDoctors || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">مسجلين في النظام</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">متوسط Homocysteine</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{executiveSummary?.averageHomocysteine.toFixed(1) || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">µmol/L</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">معدل النجاح</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{executiveSummary?.successRate.toFixed(1) || 0}%</div>
              <p className="text-xs text-muted-foreground mt-1">حالات &lt; 15 µmol/L</p>
            </CardContent>
          </Card>
        </div>

        {/* City Heat Map & Homocysteine Chart */}
        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <CityHeatMap data={casesByCity || []} />
          <HomocysteineChart cases={cases || []} />
        </div>

        {/* Success Stories Section */}
        {successStories && successStories.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">🌟</span>
                قصص النجاح
              </CardTitle>
              <CardDescription>
                حالات التحسن المسجلة بعد المتابعة
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {successStories.slice(0, 5).map((story) => {
                  const caseData = cases?.find(c => c.id === story.caseId);
                  const improvementLabels = {
                    significant: "تحسن كبير",
                    moderate: "تحسن متوسط",
                    minimal: "تحسن طفيف",
                    none: "لا يوجد تحسن"
                  };
                  const improvementColors = {
                    significant: "bg-green-100 text-green-800",
                    moderate: "bg-blue-100 text-blue-800",
                    minimal: "bg-yellow-100 text-yellow-800",
                    none: "bg-gray-100 text-gray-800"
                  };

                  return (
                    <div key={story.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">{caseData?.patientName || "غير متوفر"}</h4>
                          <p className="text-sm text-muted-foreground">
                            متابعة بعد {story.followUpMonths} أشهر
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${improvementColors[story.improvementStatus]}`}>
                          {improvementLabels[story.improvementStatus]}
                        </span>
                      </div>
                      <p className="text-sm mb-2">{story.symptomsImprovement}</p>
                      {story.homocysteineAfter && (
                        <p className="text-xs text-muted-foreground">
                          Homocysteine بعد العلاج: {story.homocysteineAfter} µmol/L
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              {successStories.length > 5 && (
                <p className="text-sm text-muted-foreground text-center mt-4">
                  و {successStories.length - 5} قصة نجاح أخرى...
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Search Bar & Export */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="ابحث عن حالة، طبيب، أو رقم هاتف..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                  dir="rtl"
                />
              </div>
              <Button 
                onClick={handleExportToExcel}
                disabled={exportCases.isFetching || !cases || cases.length === 0}
                className="bg-green-600 hover:bg-green-700"
              >
                {exportCases.isFetching ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    جاري التصدير...
                  </>
                ) : (
                  <>
                    <Download className="ml-2 h-4 w-4" />
                    تصدير إلى Excel
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Cases List */}
        {!filteredCases || filteredCases.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Activity className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {searchQuery ? "لا توجد نتائج" : "لا توجد حالات بعد"}
              </h3>
              <p className="text-muted-foreground">
                {searchQuery
                  ? "جرب البحث بكلمات مختلفة"
                  : "سيتم عرض الحالات المسجلة هنا"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredCases.map((caseItem) => {
              const trackingCard = caseItem.images.find(
                (img) => img.imageType === "tracking_card"
              );
              const labResults = caseItem.images.find(
                (img) => img.imageType === "lab_results"
              );

              return (
                <Card key={caseItem.id} className="overflow-hidden">
                  <CardHeader className="bg-primary/5">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{caseItem.patientName}</CardTitle>
                        <CardDescription dir="ltr" className="text-base mt-1">
                          {caseItem.patientPhone}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(caseItem.createdAt), "dd MMM yyyy", {
                            locale: ar,
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(caseItem.createdAt), "hh:mm a", {
                            locale: ar,
                          })}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Case Info */}
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-sm font-semibold mb-2">معلومات الحالة</h4>
                          <div className="space-y-2">
                            <div>
                              <p className="text-xs text-muted-foreground">رمز التتبع</p>
                              <p className="font-mono text-sm bg-muted px-2 py-1 rounded" dir="ltr">
                                {caseItem.qrCode}
                              </p>
                            </div>
                            {caseItem.patientAge && (
                              <div>
                                <p className="text-xs text-muted-foreground">العمر</p>
                                <p className="text-sm">{caseItem.patientAge} سنة</p>
                              </div>
                            )}
                            {caseItem.patientGender && (
                              <div>
                                <p className="text-xs text-muted-foreground">الجنس</p>
                                <p className="text-sm">
                                  {caseItem.patientGender === 'male' ? 'ذكر' : 'أنثى'}
                                </p>
                              </div>
                            )}
                            {caseItem.notes && (
                              <div>
                                <p className="text-xs text-muted-foreground">الملاحظات</p>
                                <p className="text-sm bg-amber-50 border border-amber-200 rounded p-2" dir="rtl">
                                  {caseItem.notes}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Doctor Info */}
                        {caseItem.doctor && (
                          <div>
                            <h4 className="text-sm font-semibold mb-2">معلومات الطبيب</h4>
                            <div className="space-y-1 text-sm">
                              <p>
                                <span className="text-muted-foreground">الاسم:</span>{" "}
                                {caseItem.doctor.name}
                              </p>
                              <p>
                                <span className="text-muted-foreground">التخصص:</span>{" "}
                                {caseItem.doctor.specialty}
                              </p>
                              <p>
                                <span className="text-muted-foreground">المدينة:</span>{" "}
                                {caseItem.doctor.city}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Images */}
                      <div>
                        <h4 className="text-sm font-semibold mb-2">الصور</h4>
                        <div className="space-y-4">
                          {trackingCard && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-2">
                                صورة بطاقة التتبع
                              </p>
                              <a
                                href={trackingCard.imageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block"
                              >
                                <img
                                  src={trackingCard.imageUrl}
                                  alt="Tracking Card"
                                  className="w-full h-48 object-cover rounded border hover:opacity-80 transition-opacity"
                                />
                              </a>
                            </div>
                          )}
                          {labResults && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-2">
                                صورة نتائج المختبر
                              </p>
                              <a
                                href={labResults.imageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block"
                              >
                                <img
                                  src={labResults.imageUrl}
                                  alt="Lab Results"
                                  className="w-full h-48 object-cover rounded border hover:opacity-80 transition-opacity"
                                />
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
