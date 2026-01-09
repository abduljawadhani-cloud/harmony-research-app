import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Download, QrCode, Info } from "lucide-react";
import { toast } from "sonner";

export default function QRCodePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrGenerated, setQrGenerated] = useState(false);
  
  // Get the current app URL
  const appUrl = window.location.origin + "/welcome";
  const masterKey = "133488"; // The secret registration key

  useEffect(() => {
    generateQRCode();
  }, []);

  const generateQRCode = async () => {
    if (canvasRef.current) {
      try {
        await QRCode.toCanvas(canvasRef.current, appUrl, {
          width: 400,
          margin: 2,
          color: {
            dark: "#0369a1", // Sky blue
            light: "#ffffff",
          },
        });
        setQrGenerated(true);
      } catch (error) {
        console.error("Error generating QR code:", error);
        toast.error("فشل في توليد رمز QR");
      }
    }
  };

  const downloadQRCode = () => {
    if (canvasRef.current) {
      const url = canvasRef.current.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = "medical-research-qr-code.png";
      link.href = url;
      link.click();
      toast.success("تم تحميل رمز QR بنجاح");
    }
  };

  const downloadPoster = () => {
    // Create a printable poster
    const posterCanvas = document.createElement("canvas");
    posterCanvas.width = 2480; // A4 at 300 DPI
    posterCanvas.height = 3508;
    const ctx = posterCanvas.getContext("2d");
    
    if (!ctx || !canvasRef.current) return;

    // White background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, posterCanvas.width, posterCanvas.height);

    // Add gradient header
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);
    gradient.addColorStop(0, "#0ea5e9");
    gradient.addColorStop(1, "#0369a1");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, posterCanvas.width, 600);

    // Title
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 120px Arial";
    ctx.textAlign = "center";
    ctx.fillText("البحث الوطني لاضطرابات دورة المثيلة", posterCanvas.width / 2, 250);
    
    ctx.font = "80px Arial";
    ctx.fillText("National Research on Methylation Cycle Disorders", posterCanvas.width / 2, 400);

    // QR Code
    const qrSize = 1200;
    const qrX = (posterCanvas.width - qrSize) / 2;
    const qrY = 800;
    
    // Draw QR code background
    ctx.fillStyle = "#f0f9ff";
    ctx.fillRect(qrX - 50, qrY - 50, qrSize + 100, qrSize + 100);
    
    // Draw QR code
    ctx.drawImage(canvasRef.current, qrX, qrY, qrSize, qrSize);

    // Instructions
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 90px Arial";
    ctx.textAlign = "center";
    ctx.fillText("امسح الرمز للتسجيل في البحث", posterCanvas.width / 2, qrY + qrSize + 200);
    
    ctx.font = "70px Arial";
    ctx.fillText("Scan to Register in the Research", posterCanvas.width / 2, qrY + qrSize + 320);

    // Master key info
    ctx.fillStyle = "#0369a1";
    ctx.font = "bold 80px Arial";
    ctx.fillText(`الرقم السري للتسجيل السريع: ${masterKey}`, posterCanvas.width / 2, qrY + qrSize + 500);

    // Footer
    ctx.fillStyle = "#64748b";
    ctx.font = "60px Arial";
    ctx.fillText("وزارة الصحة الليبية - Libyan Ministry of Health", posterCanvas.width / 2, posterCanvas.height - 200);

    // Download
    const url = posterCanvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = "medical-research-poster.png";
    link.href = url;
    link.click();
    toast.success("تم تحميل البوستر بنجاح");
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(appUrl);
    toast.success("تم نسخ الرابط");
  };

  const copyMasterKey = () => {
    navigator.clipboard.writeText(masterKey);
    toast.success("تم نسخ الرقم السري");
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">رمز QR للدخول السريع</h1>
        <p className="text-gray-600">يمكن للأطباء مسح هذا الرمز للوصول السريع للتطبيق</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Code Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              رمز QR
            </CardTitle>
            <CardDescription>امسح هذا الرمز للوصول المباشر للتطبيق</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            <div className="bg-sky-50 p-6 rounded-lg">
              <canvas ref={canvasRef} className="max-w-full h-auto" />
            </div>
            
            {qrGenerated && (
              <div className="flex flex-col gap-3 w-full">
                <Button onClick={downloadQRCode} className="w-full gap-2">
                  <Download className="h-4 w-4" />
                  تحميل رمز QR
                </Button>
                <Button onClick={downloadPoster} variant="outline" className="w-full gap-2">
                  <Download className="h-4 w-4" />
                  تحميل بوستر قابل للطباعة
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Information */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                معلومات الوصول
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  رابط التطبيق
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={appUrl}
                    readOnly
                    className="flex-1 px-3 py-2 border rounded-md bg-gray-50 text-sm"
                  />
                  <Button onClick={copyUrl} variant="outline" size="sm">
                    نسخ
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  الرقم السري للتسجيل السريع
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={masterKey}
                    readOnly
                    className="flex-1 px-3 py-2 border rounded-md bg-gray-50 text-sm font-mono"
                  />
                  <Button onClick={copyMasterKey} variant="outline" size="sm">
                    نسخ
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  يمكن للأطباء استخدام هذا الرقم كرقم قيد نقابي للتسجيل الفوري
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">كيفية الاستخدام</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-blue-900">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  1
                </div>
                <p>اطبع البوستر القابل للطباعة وضعه في المستشفيات والعيادات</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <p>يقوم الطبيب بمسح رمز QR باستخدام كاميرا الهاتف</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  3
                </div>
                <p>يتم توجيهه لصفحة الترحيب مع تعليمات التسجيل</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  4
                </div>
                <p>يمكنه استخدام الرقم السري للتسجيل الفوري أو انتظار الموافقة</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
