import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Checkbox removed - no longer needed
import { trpc } from "@/lib/trpc";
import { Loader2, UserCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function DoctorProfile() {
  const { user, loading: authLoading } = useAuth();
  const { data: doctor, isLoading: profileLoading } = trpc.doctor.getProfile.useQuery();
  const upsertProfile = trpc.doctor.upsertProfile.useMutation();
  const utils = trpc.useUtils();

  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [city, setCity] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  // Removed agreedToTerms - no longer needed

  useEffect(() => {
    if (doctor) {
      setName(doctor.name);
      setSpecialty(doctor.specialty);
      setCity(doctor.city);
      setLicenseNumber(doctor.licenseNumber || "");
    }
  }, [doctor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !specialty.trim() || !city.trim()) {
      toast.error("يرجى ملء جميع الحقول الإجبارية");
      return;
    }

    try {
      await upsertProfile.mutateAsync({
        name: name.trim(),
        specialty: specialty.trim(),
        city: city.trim(),
        licenseNumber: licenseNumber.trim() || undefined,
      });

      await utils.doctor.getProfile.invalidate();
      toast.success(doctor ? "تم تحديث الملف الشخصي بنجاح" : "تم إنشاء الملف الشخصي بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء حفظ الملف الشخصي");
      console.error(error);
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />
      <div className="container max-w-2xl py-12">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <UserCircle className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-2xl">الملف الشخصي للطبيب</CardTitle>
                <CardDescription>
                  {doctor ? "تحديث معلوماتك الشخصية" : "أنشئ ملفك الشخصي للبدء"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">الاسم الكامل</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="د. أحمد محمد"
                  required
                  dir="rtl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialty">التخصص</Label>
                <Input
                  id="specialty"
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="طب الأطفال"
                  required
                  dir="rtl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">المدينة</Label>
                <select
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  dir="rtl"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="">اختر المدينة</option>
                  <option value="طرابلس">طرابلس</option>
                  <option value="بنغازي">بنغازي</option>
                  <option value="مصراتة">مصراتة</option>
                  <option value="الزاوية">الزاوية</option>
                  <option value="صبراتة">صبراتة</option>
                  <option value="الخمس">الخمس</option>
                  <option value="زليتن">زليتن</option>
                  <option value="سرت">سرت</option>
                  <option value="أجدابيا">أجدابيا</option>
                  <option value="درنة">درنة</option>
                  <option value="طبرق">طبرق</option>
                  <option value="البيضاء">البيضاء</option>
                  <option value="المرج">المرج</option>
                  <option value="غريان">غريان</option>
                  <option value="ترهونة">ترهونة</option>
                  <option value="سبها">سبها</option>
                  <option value="هون">هون</option>
                  <option value="غدامس">غدامس</option>
                  <option value="نالوت">نالوت</option>
                  <option value="مرزق">مرزق</option>
                  <option value="الكفرة">الكفرة</option>
                  <option value="أوباري">أوباري</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="licenseNumber">رقم القيد النقابي (اختياري)</Label>
                <Input
                  id="licenseNumber"
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="12345"
                  dir="ltr"
                />
                <p className="text-sm text-muted-foreground" dir="rtl">
                  يمكنك ترك هذا الحقل فارغاً إذا لم يكن لديك رقم قيد نقابي
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={upsertProfile.isPending}
              >
                {upsertProfile.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : doctor ? (
                  "تحديث الملف الشخصي"
                ) : (
                  "إنشاء الملف الشخصي"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
