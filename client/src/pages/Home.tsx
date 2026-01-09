import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Activity, ClipboardList, Loader2, QrCode, Upload } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import ProfessionalHeader from "@/components/ProfessionalHeader";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { data: doctor, isLoading: profileLoading } = trpc.doctor.getProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (isAuthenticated && !profileLoading) {
      if (!doctor) {
        // Redirect to profile setup if doctor profile doesn't exist
        setLocation("/profile");
      } else if (user?.role === "admin") {
        // Redirect admin to dashboard
        setLocation("/admin");
      } else {
        // All doctors are auto-approved now, redirect to cases page
        setLocation("/cases");
      }
    }
  }, [isAuthenticated, doctor, profileLoading, user, setLocation]);

  if (loading || (isAuthenticated && profileLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        {/* Professional Header */}
        <ProfessionalHeader />
        
        {/* Navigation Bar */}
        <div className="border-b bg-white/80 backdrop-blur-sm">
          <div className="container py-3 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Activity className="h-6 w-6 text-primary" />
              <span className="text-lg font-semibold text-primary">نظام إدارة الحالات الطبية</span>
            </div>
            <Button asChild>
              <a href={getLoginUrl()}>تسجيل الدخول</a>
            </Button>
          </div>
        </div>

        {/* Hero Section */}
        <main className="container py-16">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4 text-foreground">
              منصة احترافية لتسجيل الحالات الطبية
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              نظام متكامل للأطباء لتسجيل حالات المرضى بسهولة مع دعم مسح رموز QR ورفع الصور
            </p>
            <Button size="lg" asChild>
              <a href={getLoginUrl()}>ابدأ الآن</a>
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <ClipboardList className="h-10 w-10 text-primary mb-2" />
                <CardTitle>تسجيل الحالات</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  نموذج سهل لإدخال معلومات المريض والحالة الطبية
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <QrCode className="h-10 w-10 text-primary mb-2" />
                <CardTitle>مسح رموز QR</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  مسح سريع لرموز بطاقات التتبع الفريدة
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Upload className="h-10 w-10 text-primary mb-2" />
                <CardTitle>رفع الصور</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  رفع صور بطاقة التتبع ونتائج المختبر بشكل منفصل
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Activity className="h-10 w-10 text-primary mb-2" />
                <CardTitle>لوحة التحكم</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  لوحة إدارية شاملة لعرض جميع الحالات والصور
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t bg-white/80 backdrop-blur-sm mt-16">
          <div className="container py-8 text-center text-muted-foreground">
            <p>© 2025 نظام إدارة الحالات الطبية. جميع الحقوق محفوظة.</p>
          </div>
        </footer>
      </div>
    );
  }

  // Loading state while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
