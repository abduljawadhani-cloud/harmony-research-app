import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { toast } from "sonner";

export default function SuccessStoryForm() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/success-story/:caseId");
  const caseId = params?.caseId ? parseInt(params.caseId) : null;

  const { data: doctor } = trpc.doctor.getProfile.useQuery();
  const { data: caseData } = trpc.case.getById.useQuery(
    { id: caseId! },
    { enabled: !!caseId }
  );
  const createStory = trpc.successStories.create.useMutation();

  const [followUpMonths, setFollowUpMonths] = useState<string>("3");
  const [improvementStatus, setImprovementStatus] = useState<string>("");
  const [homocysteineAfter, setHomocysteineAfter] = useState("");
  const [symptomsImprovement, setSymptomsImprovement] = useState("");
  const [treatmentAdjustments, setTreatmentAdjustments] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
    // Approval check removed - all doctors are auto-approved now
    if (!caseId) {
      setLocation("/cases");
    }
  }, [isAuthenticated, authLoading, doctor, caseId, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!improvementStatus || !symptomsImprovement) {
      toast.error("يرجى ملء جميع الحقول الإلزامية");
      return;
    }

    try {
      await createStory.mutateAsync({
        caseId: caseId!,
        followUpMonths: parseInt(followUpMonths),
        improvementStatus: improvementStatus as "significant" | "moderate" | "minimal" | "none",
        homocysteineAfter: homocysteineAfter || undefined,
        symptomsImprovement,
        treatmentAdjustments: treatmentAdjustments || undefined,
        notes: notes || undefined,
      });

      toast.success("تم إضافة قصة النجاح بنجاح");
      setLocation("/cases");
    } catch (error) {
      toast.error("حدث خطأ أثناء إضافة قصة النجاح");
    }
  };

  if (authLoading || !caseData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />

      <main className="container py-8">
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div>
                <CardTitle className="text-2xl">إضافة قصة نجاح</CardTitle>
                <CardDescription>
                  سجل تحسن المريض بعد المتابعة (3-6 أشهر)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Case Info */}
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold mb-2">معلومات الحالة:</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">اسم المريض: </span>
                  <span className="font-medium">{caseData.patientName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">رمز التتبع: </span>
                  <span className="font-mono">{caseData.qrCode}</span>
                </div>
                {caseData.homocysteineLevel && (
                  <div>
                    <span className="text-muted-foreground">Homocysteine الأولي: </span>
                    <span className="font-medium">{caseData.homocysteineLevel} µmol/L</span>
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Follow-up Period */}
              <div className="space-y-2">
                <Label htmlFor="followUpMonths">فترة المتابعة *</Label>
                <Select value={followUpMonths} onValueChange={setFollowUpMonths}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر فترة المتابعة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 أشهر</SelectItem>
                    <SelectItem value="6">6 أشهر</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Improvement Status */}
              <div className="space-y-2">
                <Label htmlFor="improvementStatus">حالة التحسن *</Label>
                <Select value={improvementStatus} onValueChange={setImprovementStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر حالة التحسن" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="significant">تحسن كبير</SelectItem>
                    <SelectItem value="moderate">تحسن متوسط</SelectItem>
                    <SelectItem value="minimal">تحسن طفيف</SelectItem>
                    <SelectItem value="none">لا يوجد تحسن</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Homocysteine After */}
              <div className="space-y-2">
                <Label htmlFor="homocysteineAfter">
                  مستوى Homocysteine بعد العلاج (µmol/L)
                </Label>
                <Input
                  id="homocysteineAfter"
                  type="text"
                  value={homocysteineAfter}
                  onChange={(e) => setHomocysteineAfter(e.target.value)}
                  placeholder="مثال: 12.5"
                />
              </div>

              {/* Symptoms Improvement */}
              <div className="space-y-2">
                <Label htmlFor="symptomsImprovement">وصف تحسن الأعراض *</Label>
                <Textarea
                  id="symptomsImprovement"
                  value={symptomsImprovement}
                  onChange={(e) => setSymptomsImprovement(e.target.value)}
                  placeholder="صف التحسن في الأعراض والحالة الصحية للمريض..."
                  rows={4}
                  required
                />
              </div>

              {/* Treatment Adjustments */}
              <div className="space-y-2">
                <Label htmlFor="treatmentAdjustments">تعديلات خطة العلاج</Label>
                <Textarea
                  id="treatmentAdjustments"
                  value={treatmentAdjustments}
                  onChange={(e) => setTreatmentAdjustments(e.target.value)}
                  placeholder="أي تغييرات تم إجراؤها على خطة العلاج..."
                  rows={3}
                />
              </div>

              {/* Additional Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات إضافية</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أي ملاحظات أخرى..."
                  rows={3}
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={createStory.isPending}
                  className="flex-1"
                >
                  {createStory.isPending && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  حفظ قصة النجاح
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/cases")}
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
