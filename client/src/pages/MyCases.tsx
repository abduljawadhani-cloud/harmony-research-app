import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { ClipboardList, Loader2, Plus, FileDown, TrendingUp } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { generatePatientReport } from "@/lib/pdfGenerator";
import { toast } from "sonner";

export default function MyCases() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: doctor } = trpc.doctor.getProfile.useQuery();
  const { data: cases, isLoading: casesLoading } = trpc.case.getMyCases.useQuery(undefined, {
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
    // Approval check removed - all doctors are auto-approved now
  }, [isAuthenticated, authLoading, doctor, setLocation]);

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

      {/* Cases List */}
      <main className="container py-8">
        {!cases || cases.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ClipboardList className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">لا توجد حالات بعد</h3>
              <p className="text-muted-foreground mb-4">
                ابدأ بإضافة أول حالة لك
              </p>
              <Button onClick={() => setLocation("/new-case")}>
                <Plus className="h-4 w-4 mr-2" />
                إضافة حالة جديدة
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((caseItem) => {
              const trackingCard = caseItem.images.find(
                (img) => img.imageType === "tracking_card"
              );
              const labResults = caseItem.images.find(
                (img) => img.imageType === "lab_results"
              );

              return (
                <Card key={caseItem.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardHeader className="bg-primary/5">
                    <CardTitle className="text-lg">{caseItem.patientName}</CardTitle>
                    <CardDescription dir="ltr">{caseItem.patientPhone}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">رمز التتبع</p>
                        <p className="font-mono text-sm bg-muted px-2 py-1 rounded" dir="ltr">
                          {caseItem.qrCode}
                        </p>
                      </div>
                      {caseItem.patientAge && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">العمر</p>
                          <p className="text-sm">{caseItem.patientAge} سنة</p>
                        </div>
                      )}
                      {caseItem.patientGender && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">الجنس</p>
                          <p className="text-sm">
                            {caseItem.patientGender === 'male' ? 'ذكر' : 'أنثى'}
                          </p>
                        </div>
                      )}
                    </div>

                    {caseItem.notes && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">الملاحظات</p>
                        <p className="text-sm bg-amber-50 border border-amber-200 rounded p-2" dir="rtl">
                          {caseItem.notes}
                        </p>
                      </div>
                    )}

                    {/* Success Story Button */}
                    <Button
                      onClick={() => setLocation(`/success-story/${caseItem.id}`)}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      إضافة قصة نجاح
                    </Button>

                    {/* Download PDF Button */}
                    <Button
                      onClick={() => {
                        try {
                          generatePatientReport({
                            patientName: caseItem.patientName,
                            patientPhone: caseItem.patientPhone,
                            patientAge: caseItem.patientAge,
                            patientGender: caseItem.patientGender,
                            qrCode: caseItem.qrCode,
                            homocysteineLevel: caseItem.homocysteineLevel,
                            notes: caseItem.notes,
                            createdAt: caseItem.createdAt,
                            doctor: doctor ? {
                              name: doctor.name,
                              specialty: doctor.specialty,
                              city: doctor.city,
                              licenseNumber: doctor.licenseNumber,
                            } : undefined,
                          });
                          toast.success("تم تحميل التقرير بنجاح");
                        } catch (error) {
                          toast.error("حدث خطأ أثناء إنشاء التقرير");
                        }
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <FileDown className="h-4 w-4 mr-2" />
                      تحميل تقرير PDF
                    </Button>

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">الصور</p>
                      <div className="grid grid-cols-2 gap-2">
                        {trackingCard && (
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">بطاقة التتبع</p>
                            <a
                              href={trackingCard.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block"
                            >
                              <img
                                src={trackingCard.imageUrl}
                                alt="Tracking Card"
                                className="w-full h-24 object-cover rounded border hover:opacity-80 transition-opacity"
                              />
                            </a>
                          </div>
                        )}
                        {labResults && (
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">نتائج المختبر</p>
                            <a
                              href={labResults.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block"
                            >
                              <img
                                src={labResults.imageUrl}
                                alt="Lab Results"
                                className="w-full h-24 object-cover rounded border hover:opacity-80 transition-opacity"
                              />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        تاريخ الإضافة:{" "}
                        {format(new Date(caseItem.createdAt), "dd MMMM yyyy - hh:mm a", {
                          locale: ar,
                        })}
                      </p>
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
