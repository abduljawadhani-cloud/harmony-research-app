import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, UserPlus } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Welcome() {
  const handleLogin = () => {
    window.location.href = getLoginUrl();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50" dir="rtl">
      {/* Hero Section with Logos */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6 md:py-8">
          {/* Logos Row */}
          <div className="flex items-center justify-between gap-4 mb-6 md:mb-8">
            {/* Ministry of Health Logo - Left (with blue background) */}
            <div className="flex-shrink-0 bg-gradient-to-br from-sky-100 to-blue-100 rounded-2xl p-4 md:p-6">
              <img
                src="/moh-logo.png"
                alt="وزارة الصحة الليبية"
                className="h-24 w-24 md:h-40 md:w-40 object-contain"
              />
            </div>

            {/* Harmony Nutrition Logo - Right */}
            <div className="flex-shrink-0">
              <img
                src="/harmony-logo.jpeg"
                alt="Harmony Nutrition"
                className="h-24 w-24 md:h-40 md:w-40 object-contain"
              />
            </div>
          </div>

          {/* Title */}
          <div className="text-center">
            <h1 className="text-xl md:text-3xl font-bold text-blue-600 mb-2 leading-tight">
              البحث الوطني لاضطرابات دورة المثيلة
            </h1>
            <p className="text-base md:text-xl text-gray-600 font-medium">
              National Research on Methylation Cycle Disorders
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto py-8 md:py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Message */}
          <Card className="mb-8 border-sky-200 bg-sky-50">
            <CardHeader>
              <CardTitle className="text-xl md:text-2xl text-sky-900">
                أهلاً بك في منصة البحث الوطني
              </CardTitle>
              <CardDescription className="text-sky-700 text-base md:text-lg">
                نظام إلكتروني متكامل لتسجيل ومتابعة حالات اضطرابات دورة المثيلة في ليبيا
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Features */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                <CheckCircle2 className="h-5 w-5 md:h-6 md:w-6 text-green-600" />
                ميزات المنصة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1 text-sm md:text-base">تسجيل الحالات بسهولة</h4>
                    <p className="text-xs md:text-sm text-gray-600">نموذج بسيط لإدخال بيانات المريض والتحاليل</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1 text-sm md:text-base">تفسير سريري ذكي</h4>
                    <p className="text-xs md:text-sm text-gray-600">توصيات طبية تلقائية بناءً على نتائج التحاليل</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1 text-sm md:text-base">تقارير PDF احترافية</h4>
                    <p className="text-xs md:text-sm text-gray-600">تحميل تقارير شاملة لكل حالة</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1 text-sm md:text-base">مكتبة علمية</h4>
                    <p className="text-xs md:text-sm text-gray-600">أبحاث ومراجع طبية حسب التخصص</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1 text-sm md:text-base">لوحة معلومات شخصية</h4>
                    <p className="text-xs md:text-sm text-gray-600">إحصائياتك ومقارنة مع المتوسط الوطني</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1 text-sm md:text-base">قصص النجاح</h4>
                    <p className="text-xs md:text-sm text-gray-600">متابعة تحسن المرضى بعد 3-6 أشهر</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CTA Button */}
          <div className="text-center">
            <Button
              onClick={handleLogin}
              size="lg"
              className="gap-2 text-base md:text-lg px-8 md:px-12 py-6 md:py-7 bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg"
            >
              تسجيل الدخول
            </Button>
            <p className="text-xs md:text-sm text-gray-500 mt-4 px-4">
              بالتسجيل، أنت توافق على المشاركة في البحث الوطني وتلتزم بدقة البيانات المدخلة
            </p>
          </div>

          {/* Contact Info */}
          <Card className="mt-8 bg-gray-50">
            <CardHeader>
              <CardTitle className="text-base md:text-lg">هل تحتاج مساعدة؟</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm md:text-base text-gray-600">
                للاستفسارات والدعم الفني، يرجى التواصل مع فريق البحث الوطني عبر وزارة الصحة الليبية
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
