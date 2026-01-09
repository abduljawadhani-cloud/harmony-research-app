import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { BookOpen, Download, FileText, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function Resources() {
  const { user, loading: authLoading } = useAuth();

  // Placeholder PDF URL - will be updated when the actual PDF is uploaded
  const pdfUrl = "/research-journal.pdf";
  const hasPdf = false; // Set to true once PDF is uploaded

  const handleViewPdf = () => {
    if (!hasPdf) {
      toast.info("سيتم إضافة ملف المجلة العلمية قريباً");
      return;
    }
    window.open(pdfUrl, "_blank");
  };

  const handleDownloadPdf = () => {
    if (!hasPdf) {
      toast.info("سيتم إضافة ملف المجلة العلمية قريباً");
      return;
    }
    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = "research-journal.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />
      <div className="container max-w-4xl py-12">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-2xl">المصادر العلمية</CardTitle>
                <CardDescription>
                  مراجع علمية ومجلات بحثية حول اضطرابات دورة المثيلة
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Main Research Journal */}
            <div className="border rounded-lg p-6 bg-blue-50/50">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <FileText className="h-12 w-12 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-primary mb-2" dir="rtl">
                    المجلة العلمية للبحث الوطني
                  </h3>
                  <p className="text-muted-foreground mb-4" dir="rtl">
                    دليل شامل حول اضطرابات دورة المثيلة، التشخيص، والعلاج
                  </p>
                  {hasPdf ? (
                    <div className="flex flex-wrap gap-3">
                      <Button
                        onClick={handleViewPdf}
                        className="gap-2"
                      >
                        <ExternalLink className="h-4 w-4" />
                        عرض المجلة
                      </Button>
                      <Button
                        onClick={handleDownloadPdf}
                        variant="outline"
                        className="gap-2"
                      >
                        <Download className="h-4 w-4" />
                        تحميل PDF
                      </Button>
                    </div>
                  ) : (
                    <div className="bg-amber-50 border border-amber-200 rounded-md p-4">
                      <p className="text-amber-800 text-sm" dir="rtl">
                        📚 سيتم إضافة ملف المجلة العلمية قريباً
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Additional Resources Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary" dir="rtl">
                مصادر إضافية
              </h3>
              
              <div className="grid gap-4">
                {/* Placeholder for future resources */}
                <div className="border rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                  <h4 className="font-semibold mb-2" dir="rtl">
                    إرشادات التشخيص السريري
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3" dir="rtl">
                    بروتوكولات التشخيص والفحوصات المخبرية الموصى بها
                  </p>
                  <Button variant="outline" size="sm" disabled>
                    قريباً
                  </Button>
                </div>

                <div className="border rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                  <h4 className="font-semibold mb-2" dir="rtl">
                    خطط العلاج والمتابعة
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3" dir="rtl">
                    بروتوكولات العلاج والمكملات الغذائية الموصى بها
                  </p>
                  <Button variant="outline" size="sm" disabled>
                    قريباً
                  </Button>
                </div>

                <div className="border rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                  <h4 className="font-semibold mb-2" dir="rtl">
                    نشرات التوعية للمرضى
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3" dir="rtl">
                    مواد تثقيفية يمكن تقديمها للمرضى وعائلاتهم
                  </p>
                  <Button variant="outline" size="sm" disabled>
                    قريباً
                  </Button>
                </div>
              </div>
            </div>

            {/* Instructions for uploading PDF */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
              <p className="text-sm text-blue-900" dir="rtl">
                <strong>ملاحظة للمطورين:</strong> لإضافة ملف المجلة العلمية:
              </p>
              <ol className="text-sm text-blue-800 mt-2 space-y-1 list-decimal list-inside" dir="rtl">
                <li>ضع ملف PDF في المجلد <code className="bg-blue-100 px-1 rounded">client/public/</code> باسم <code className="bg-blue-100 px-1 rounded">research-journal.pdf</code></li>
                <li>غيّر قيمة <code className="bg-blue-100 px-1 rounded">hasPdf</code> إلى <code className="bg-blue-100 px-1 rounded">true</code> في ملف <code className="bg-blue-100 px-1 rounded">Resources.tsx</code></li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
