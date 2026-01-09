import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { trpc } from "@/lib/trpc";
import { Clock, Loader2, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { useLocation } from "wouter";

export default function PendingApproval() {
  const { user, loading: authLoading } = useAuth();
  const { data: doctor, isLoading: profileLoading, refetch } = trpc.doctor.getProfile.useQuery();
  const [, setLocation] = useLocation();

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If doctor is approved, redirect to home
  if (doctor?.status === "approved") {
    setLocation("/");
    return null;
  }

  const handleRefresh = () => {
    refetch();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />
      <div className="container max-w-2xl py-12">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              {doctor?.status === "pending" && (
                <Clock className="h-8 w-8 text-amber-600" />
              )}
              {doctor?.status === "rejected" && (
                <XCircle className="h-8 w-8 text-red-600" />
              )}
              <div>
                <CardTitle className="text-2xl">
                  {doctor?.status === "pending" && "حسابك قيد المراجعة"}
                  {doctor?.status === "rejected" && "تم رفض طلبك"}
                </CardTitle>
                <CardDescription>
                  {doctor?.status === "pending" && "يرجى الانتظار حتى يتم تفعيل حسابك"}
                  {doctor?.status === "rejected" && "يرجى التواصل مع الإدارة"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {doctor?.status === "pending" && (
              <>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <Clock className="h-6 w-6 text-amber-600 flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-amber-900 mb-2" dir="rtl">
                        حسابك قيد المراجعة
                      </h3>
                      <p className="text-sm text-amber-800 mb-3" dir="rtl">
                        شكراً لتسجيلك في منصة البحث الوطني لاضطرابات دورة المثيلة. 
                        حسابك حالياً قيد المراجعة من قبل الإدارة.
                      </p>
                      <p className="text-sm text-amber-800" dir="rtl">
                        سيتم تفعيل حسابك خلال 24-48 ساعة بعد التحقق من بياناتك.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border rounded-lg p-4 bg-white">
                  <h4 className="font-semibold mb-3" dir="rtl">معلومات حسابك:</h4>
                  <div className="space-y-2 text-sm">
                    <p dir="rtl"><strong>الاسم:</strong> {doctor.name}</p>
                    <p dir="rtl"><strong>التخصص:</strong> {doctor.specialty}</p>
                    <p dir="rtl"><strong>المدينة:</strong> {doctor.city}</p>
                    <p><strong>رقم القيد النقابي:</strong> <span className="font-mono">{doctor.licenseNumber}</span></p>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2" dir="rtl">
                    لتسريع عملية التفعيل:
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside" dir="rtl">
                    <li>تأكد من صحة رقم القيد النقابي المدخل</li>
                    <li>يمكنك التواصل معنا عبر وسائل التواصل لإرسال صورة من كرتك النقابي</li>
                    <li>بعد التحقق، سنقوم بتفعيل حسابك فوراً</li>
                  </ul>
                </div>

                <Button
                  onClick={handleRefresh}
                  className="w-full gap-2"
                  variant="outline"
                >
                  <RefreshCw className="h-4 w-4" />
                  تحديث الحالة
                </Button>
              </>
            )}

            {doctor?.status === "rejected" && (
              <>
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <XCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-red-900 mb-2" dir="rtl">
                        تم رفض طلب التسجيل
                      </h3>
                      <p className="text-sm text-red-800 mb-3" dir="rtl">
                        نأسف لإبلاغك بأنه تم رفض طلب تسجيلك في المنصة.
                      </p>
                      <p className="text-sm text-red-800" dir="rtl">
                        قد يكون السبب عدم صحة البيانات المدخلة أو عدم التحقق من رقم القيد النقابي.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2" dir="rtl">
                    للمراجعة:
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside" dir="rtl">
                    <li>تحقق من صحة رقم القيد النقابي</li>
                    <li>تواصل مع الإدارة لمعرفة سبب الرفض</li>
                    <li>يمكنك تحديث بياناتك في صفحة الملف الشخصي</li>
                  </ul>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => setLocation("/profile")}
                    className="flex-1 gap-2"
                  >
                    تحديث البيانات
                  </Button>
                  <Button
                    onClick={handleRefresh}
                    className="flex-1 gap-2"
                    variant="outline"
                  >
                    <RefreshCw className="h-4 w-4" />
                    تحديث الحالة
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
