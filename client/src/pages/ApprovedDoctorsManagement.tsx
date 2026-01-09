import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { trpc } from "@/lib/trpc";
import { Loader2, Trash2, UserCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ApprovedDoctorsManagement() {
  const { user, loading: authLoading } = useAuth();
  const { data: doctors, isLoading, refetch } = trpc.doctor.getAll.useQuery();
  const deleteMutation = trpc.doctor.delete.useMutation();
  const utils = trpc.useUtils();

  const handleDelete = async (id: number, doctorName: string) => {
    if (!confirm(`هل أنت متأكد من حذف ${doctorName}؟\n\nتحذير: سيتم حذف جميع الحالات المرتبطة بهذا الطبيب!`)) {
      return;
    }

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("تم حذف الطبيب وجميع حالاته بنجاح");
      await utils.doctor.getAll.invalidate();
    } catch (error) {
      toast.error("حدث خطأ أثناء حذف الطبيب");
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />
      <div className="container max-w-6xl py-12">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <UserCheck className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-2xl">قاعدة بيانات الأطباء المسجلين</CardTitle>
                <CardDescription>
                  جميع الأطباء المسجلين في النظام ({doctors?.length || 0} طبيب)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {!doctors || doctors.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  لا توجد أطباء مسجلين في النظام
                </p>
                <p className="text-sm text-muted-foreground">
                  سيظهر الأطباء هنا بعد تسجيلهم في التطبيق
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-900" dir="rtl">
                    <strong>تحذير:</strong> حذف طبيب سيؤدي إلى حذف جميع الحالات المرتبطة به بشكل نهائي!
                  </p>
                </div>
                <div className="grid gap-4">
                  {doctors.map((doctor) => (
                    <div
                      key={doctor.id}
                      className="border rounded-lg p-4 flex items-center justify-between hover:shadow-md transition-shadow"
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg" dir="rtl">
                          {doctor.name}
                        </h3>
                        <p className="text-sm text-muted-foreground" dir="rtl">
                          {doctor.specialty} • {doctor.city}
                        </p>
                        {doctor.licenseNumber && (
                          <p className="text-sm text-muted-foreground mt-1">
                            رقم القيد: <span className="font-mono">{doctor.licenseNumber}</span>
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          تاريخ التسجيل: {new Date(doctor.createdAt).toLocaleDateString('ar-LY')}
                        </p>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(doctor.id, doctor.name)}
                        disabled={deleteMutation.isPending}
                        className="gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        حذف
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
