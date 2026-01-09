import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, UserCircle, FileText, TrendingUp, MapPin, Stethoscope, IdCard, Calendar } from "lucide-react";
import { useLocation } from "wouter";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function DoctorPublicProfile() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: doctor, isLoading: profileLoading } = trpc.doctor.getProfile.useQuery();
  const { data: stats, isLoading: statsLoading } = trpc.doctor.getMyStats.useQuery();
  const { data: cases, isLoading: casesLoading } = trpc.case.getMyCases.useQuery();

  if (authLoading || profileLoading || statsLoading || casesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <ProfessionalHeader />
        <div className="container max-w-2xl py-12">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">لم يتم إنشاء ملف شخصي بعد</p>
                <Button onClick={() => setLocation("/profile")}>
                  إنشاء ملف شخصي
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />
      <div className="container max-w-6xl py-12">
        <div className="grid gap-6 md:grid-cols-3">
          {/* Doctor Info Card */}
          <Card className="md:col-span-1">
            <CardHeader>
              <div className="flex items-center gap-3">
                <UserCircle className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle className="text-xl">الملف الشخصي</CardTitle>
                  <CardDescription>معلوماتك الأساسية</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3" dir="rtl">
                  <UserCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">الاسم</p>
                    <p className="font-medium">{doctor.name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3" dir="rtl">
                  <Stethoscope className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">التخصص</p>
                    <p className="font-medium">{doctor.specialty}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3" dir="rtl">
                  <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">المدينة</p>
                    <p className="font-medium">{doctor.city}</p>
                  </div>
                </div>

                {doctor.licenseNumber && (
                  <div className="flex items-start gap-3" dir="rtl">
                    <IdCard className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">رقم القيد النقابي</p>
                      <p className="font-medium">{doctor.licenseNumber}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3" dir="rtl">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">تاريخ التسجيل</p>
                    <p className="font-medium">
                      {new Date(doctor.createdAt).toLocaleDateString('ar-LY', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <Button 
                className="w-full mt-4" 
                variant="outline"
                onClick={() => setLocation("/profile")}
              >
                تعديل الملف الشخصي
              </Button>
            </CardContent>
          </Card>

          {/* Stats and Cases */}
          <div className="md:col-span-2 space-y-6">
            {/* Statistics Cards */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2" dir="rtl">
                    <FileText className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">إجمالي الحالات</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{stats?.totalCases || 0}</p>
                  <p className="text-sm text-muted-foreground mt-1">حالة مسجلة</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2" dir="rtl">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">متوسط Homocysteine</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">
                    {stats?.avgHomocysteine || 0}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">µmol/L</p>
                </CardContent>
              </Card>
            </div>

            {/* Cases List */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">الحالات المسجلة</CardTitle>
                <CardDescription>
                  {cases && cases.length > 0 
                    ? `لديك ${cases.length} حالة مسجلة` 
                    : "لم تقم بإضافة أي حالات بعد"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {cases && cases.length > 0 ? (
                  <div className="space-y-3">
                    {cases.map((caseItem) => (
                      <div
                        key={caseItem.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                        dir="rtl"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{caseItem.patientName}</p>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            <span>رمز QR: {caseItem.qrCode}</span>
                            {caseItem.homocysteineLevel && (
                              <span>
                                Homocysteine: {caseItem.homocysteineLevel} µmol/L
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(caseItem.createdAt).toLocaleDateString('ar-LY', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">لم تقم بإضافة أي حالات بعد</p>
                    <Button onClick={() => setLocation("/new-case")}>
                      إضافة حالة جديدة
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
