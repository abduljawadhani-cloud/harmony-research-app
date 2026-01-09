import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { trpc } from "@/lib/trpc";
import { Loader2, CheckCircle, XCircle, Clock, UserCheck } from "lucide-react";
import { toast } from "sonner";

export default function DoctorApproval() {
  const { user, loading: authLoading } = useAuth();
  const { data: allDoctors, isLoading } = trpc.doctorApproval.getAll.useQuery();
  const approveMutation = trpc.doctorApproval.approve.useMutation();
  const rejectMutation = trpc.doctorApproval.reject.useMutation();
  const utils = trpc.useUtils();

  const handleApprove = async (doctorId: number, doctorName: string) => {
    if (!confirm(`هل أنت متأكد من تفعيل حساب ${doctorName}؟`)) {
      return;
    }

    try {
      await approveMutation.mutateAsync({ doctorId });
      toast.success(`تم تفعيل حساب ${doctorName}`);
      await utils.doctorApproval.getAll.invalidate();
    } catch (error) {
      toast.error("حدث خطأ أثناء تفعيل الحساب");
      console.error(error);
    }
  };

  const handleReject = async (doctorId: number, doctorName: string) => {
    if (!confirm(`هل أنت متأكد من رفض طلب ${doctorName}؟`)) {
      return;
    }

    try {
      await rejectMutation.mutateAsync({ doctorId });
      toast.success(`تم رفض طلب ${doctorName}`);
      await utils.doctorApproval.getAll.invalidate();
    } catch (error) {
      toast.error("حدث خطأ أثناء رفض الطلب");
      console.error(error);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <ProfessionalHeader />
        <div className="container max-w-2xl py-12">
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                غير مصرح لك بالوصول لهذه الصفحة
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const pendingDoctors = allDoctors?.filter((d) => d.status === "pending") || [];
  const approvedDoctors = allDoctors?.filter((d) => d.status === "approved") || [];
  const rejectedDoctors = allDoctors?.filter((d) => d.status === "rejected") || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="gap-1 bg-amber-50 text-amber-700 border-amber-300">
            <Clock className="h-3 w-3" />
            قيد المراجعة
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-300">
            <CheckCircle className="h-3 w-3" />
            مفعّل
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="gap-1 bg-red-50 text-red-700 border-red-300">
            <XCircle className="h-3 w-3" />
            مرفوض
          </Badge>
        );
      default:
        return null;
    }
  };

  const renderDoctorCard = (doctor: any) => (
    <div
      key={doctor.id}
      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-lg" dir="rtl">
              {doctor.name}
            </h3>
            {getStatusBadge(doctor.status)}
          </div>
          <p className="text-sm text-muted-foreground" dir="rtl">
            <strong>التخصص:</strong> {doctor.specialty}
          </p>
          <p className="text-sm text-muted-foreground" dir="rtl">
            <strong>المدينة:</strong> {doctor.city}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            <strong>رقم القيد النقابي:</strong>{" "}
            <span className="font-mono">{doctor.licenseNumber}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            تاريخ التسجيل: {new Date(doctor.createdAt).toLocaleDateString("ar-LY")}
          </p>
        </div>
      </div>

      {doctor.status === "pending" && (
        <div className="flex gap-2 mt-4">
          <Button
            onClick={() => handleApprove(doctor.id, doctor.name)}
            disabled={approveMutation.isPending || rejectMutation.isPending}
            className="flex-1 gap-2"
          >
            <CheckCircle className="h-4 w-4" />
            تفعيل
          </Button>
          <Button
            variant="destructive"
            onClick={() => handleReject(doctor.id, doctor.name)}
            disabled={approveMutation.isPending || rejectMutation.isPending}
            className="flex-1 gap-2"
          >
            <XCircle className="h-4 w-4" />
            رفض
          </Button>
        </div>
      )}

      {doctor.status === "rejected" && (
        <Button
          onClick={() => handleApprove(doctor.id, doctor.name)}
          disabled={approveMutation.isPending}
          className="w-full gap-2 mt-4"
        >
          <CheckCircle className="h-4 w-4" />
          إعادة التفعيل
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />
      <div className="container max-w-6xl py-12">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <UserCheck className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-2xl">الموافقة على الأطباء</CardTitle>
                <CardDescription>
                  مراجعة وتفعيل حسابات الأطباء المنتظرين
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Pending Doctors */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" dir="rtl">
                <Clock className="h-5 w-5 text-amber-600" />
                طلبات قيد المراجعة ({pendingDoctors.length})
              </h3>
              {pendingDoctors.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <p className="text-muted-foreground">لا توجد طلبات قيد المراجعة</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {pendingDoctors.map(renderDoctorCard)}
                </div>
              )}
            </div>

            {/* Approved Doctors */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" dir="rtl">
                <CheckCircle className="h-5 w-5 text-green-600" />
                الأطباء المفعّلون ({approvedDoctors.length})
              </h3>
              {approvedDoctors.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <p className="text-muted-foreground">لا يوجد أطباء مفعّلون</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {approvedDoctors.map(renderDoctorCard)}
                </div>
              )}
            </div>

            {/* Rejected Doctors */}
            {rejectedDoctors.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" dir="rtl">
                  <XCircle className="h-5 w-5 text-red-600" />
                  الطلبات المرفوضة ({rejectedDoctors.length})
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {rejectedDoctors.map(renderDoctorCard)}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
