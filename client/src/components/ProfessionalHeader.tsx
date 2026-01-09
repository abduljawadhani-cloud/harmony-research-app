import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Home, User, Plus, ClipboardList, Activity, LogOut, BookOpen, BarChart3, Video } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function ProfessionalHeader() {
  const { user, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      window.location.href = "/";
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="bg-white border-b-4 border-primary shadow-md">
      <div className="container py-4 md:py-6">
        <div className="flex items-center justify-between gap-3 md:gap-6 mb-3 md:mb-4">
          {/* Ministry of Health Logo - Right */}
          <div className="flex-shrink-0">
            <img
              src="/moh-logo.png"
              alt="وزارة الصحة الليبية"
              className="h-16 w-auto object-contain md:h-32"
            />
          </div>

          {/* Research Initiative Logo - Left */}
          <div className="flex-shrink-0">
            <img
              src="/research-logo.jpg"
              alt="مبادرة البحث"
              className="h-16 w-16 object-contain md:h-32 md:w-32"
            />
          </div>
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-primary leading-tight">
            البحث الوطني لاضطرابات دورة المثيلة
          </h1>
          <p className="text-sm md:text-base lg:text-lg xl:text-xl text-muted-foreground mt-1 md:mt-2 font-semibold">
            National Research on Methylation Cycle Disorders
          </p>
        </div>
      </div>

      {/* Navigation Bar */}
      {isAuthenticated && (
        <div className="border-t bg-white/95">
          <div className="container py-3">
            <div className="flex items-center justify-between gap-4">
              <nav className="flex items-center gap-2 md:gap-4 flex-wrap">
                <Button
                  variant={location === "/" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setLocation("/")}
                  className="gap-2"
                >
                  <Home className="h-4 w-4" />
                  <span className="hidden sm:inline">الرئيسية</span>
                </Button>
                <Button
                  variant={location === "/my-profile" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setLocation("/my-profile")}
                  className="gap-2"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">ملفي الشخصي</span>
                </Button>
                <Button
                  variant={location === "/new-case" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setLocation("/new-case")}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">إضافة حالة</span>
                </Button>
                <Button
                  variant={location === "/cases" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setLocation("/cases")}
                  className="gap-2"
                >
                  <ClipboardList className="h-4 w-4" />
                  <span className="hidden sm:inline">حالاتي</span>
                </Button>
                <Button
                  variant={location === "/dashboard" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setLocation("/dashboard")}
                  className="gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden sm:inline">إحصائياتي</span>
                </Button>
                <Button
                  variant={location === "/resources" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setLocation("/resources")}
                  className="gap-2"
                >
                  <BookOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">المصادر العلمية</span>
                </Button>
                <Button
                  variant={location === "/library" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setLocation("/library")}
                  className="gap-2"
                >
                  <BookOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">المكتبة العلمية</span>
                </Button>
                <Button
                  variant={location === "/videos" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setLocation("/videos")}
                  className="gap-2"
                >
                  <Video className="h-4 w-4" />
                  <span className="hidden sm:inline">الفيديوهات التعليمية</span>
                </Button>
                {user?.role === "admin" && (
                  <Button
                    variant={location === "/admin" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setLocation("/admin")}
                    className="gap-2"
                  >
                    <Activity className="h-4 w-4" />
                    <span className="hidden sm:inline">لوحة التحكم</span>
                  </Button>
                )}
              </nav>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">تسجيل الخروج</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {!isAuthenticated && (
        <div className="border-t bg-white/95">
          <div className="container py-3 flex justify-end">
            <Button asChild size="sm">
              <a href={getLoginUrl()}>تسجيل الدخول</a>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
