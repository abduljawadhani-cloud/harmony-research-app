import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, FileImage, Loader2, QrCode, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import imageCompression from "browser-image-compression";
import { useLocation } from "wouter";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import HomocysteineFeedback from "@/components/HomocysteineFeedback";

export default function NewCase() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: doctor } = trpc.doctor.getProfile.useQuery();
  const utils = trpc.useUtils();
  const createCase = trpc.case.create.useMutation();

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientAge, setPatientAge] = useState<number | "">("");
  const [patientGender, setPatientGender] = useState<"male" | "female" | "">("");
  const [notes, setNotes] = useState("");
  const [homocysteineLevel, setHomocysteineLevel] = useState<number | "">("");
  const [qrCode, setQrCode] = useState("");
  const [qrVerificationStatus, setQrVerificationStatus] = useState<"idle" | "verifying" | "valid" | "invalid">("idle");
  const [trackingCardImage, setTrackingCardImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [labResultsImage, setLabResultsImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [trackingCardPreview, setTrackingCardPreview] = useState<string | null>(null);
  const [labResultsPreview, setLabResultsPreview] = useState<string | null>(null);

  const qrScannerRef = useRef<Html5Qrcode | null>(null);
  const qrReaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
  }, [isAuthenticated, authLoading, setLocation]);

  useEffect(() => {
    if (!authLoading && isAuthenticated && !doctor) {
      toast.error("يرجى إنشاء ملفك الشخصي أولاً");
      setLocation("/profile");
    }
    // Approval check removed - all doctors are auto-approved now
  }, [doctor, isAuthenticated, authLoading, setLocation]);

  const startQrScanner = async () => {
    setShowQrScanner(true);
    
    setTimeout(async () => {
      try {
        if (qrReaderRef.current) {
          const html5QrCode = new Html5Qrcode("qr-reader");
          qrScannerRef.current = html5QrCode;

          await html5QrCode.start(
            { facingMode: "environment" },
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
            },
            (decodedText) => {
              setQrCode(decodedText);
              stopQrScanner();
              toast.success("تم مسح رمز QR بنجاح");
              // Trigger verification
              verifyQRCode(decodedText);
            },
            (errorMessage) => {
              // Ignore scanning errors
            }
          );
        }
      } catch (err) {
        console.error("Error starting QR scanner:", err);
        toast.error("فشل تشغيل ماسح QR");
        setShowQrScanner(false);
      }
    }, 100);
  };

  const stopQrScanner = async () => {
    if (qrScannerRef.current) {
      try {
        await qrScannerRef.current.stop();
        qrScannerRef.current.clear();
      } catch (err) {
        console.error("Error stopping QR scanner:", err);
      }
      qrScannerRef.current = null;
    }
    setShowQrScanner(false);
  };

  const [qrToVerify, setQrToVerify] = useState<string | null>(null);
  
  const { data: verificationResult, isLoading: isVerifying } = trpc.qr.verify.useQuery(
    { qrCode: qrToVerify || "" },
    { enabled: !!qrToVerify }
  );

  useEffect(() => {
    if (verificationResult && qrToVerify) {
      if (verificationResult.isValid) {
        setQrVerificationStatus("valid");
        toast.success("✅ الكود صالح ولم يتم استخدامه من قبل");
      } else {
        setQrVerificationStatus("invalid");
        toast.error("⚠️ هذا الكود تم استخدامه مسبقاً");
      }
      setQrToVerify(null);
    }
  }, [verificationResult, qrToVerify]);

  useEffect(() => {
    if (isVerifying) {
      setQrVerificationStatus("verifying");
    }
  }, [isVerifying]);

  const verifyQRCode = (code: string) => {
    if (!code) return;
    setQrToVerify(code);
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "tracking" | "lab"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (16MB limit)
    if (file.size > 16 * 1024 * 1024) {
      toast.error("حجم الملف يجب أن يكون أقل من 16 ميجابايت");
      return;
    }

    try {
      // Compress image before upload
      const options = {
        maxSizeMB: 1, // Max 1MB
        maxWidthOrHeight: 1920, // Max dimension
        useWebWorker: true,
        fileType: file.type as any,
      };
      
      const compressedFile = await imageCompression(file, options);
      
      // Show compression result
      const originalSizeMB = (file.size / 1024 / 1024).toFixed(2);
      const compressedSizeMB = (compressedFile.size / 1024 / 1024).toFixed(2);
      toast.success(`تم ضغط الصورة: ${originalSizeMB}MB → ${compressedSizeMB}MB`);

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        const base64Data = base64.split(",")[1];
      
        const imageData = {
          data: base64Data,
          mimeType: compressedFile.type,
        };

        if (type === "tracking") {
          setTrackingCardImage(imageData);
          setTrackingCardPreview(base64);
        } else {
          setLabResultsImage(imageData);
          setLabResultsPreview(base64);
        }
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error("Error compressing image:", error);
      toast.error("حدث خطأ أثناء معالجة الصورة");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Comprehensive validation with specific error messages
    const missingFields: string[] = [];
    
    if (!patientName.trim()) missingFields.push("اسم المريض");
    if (!patientPhone.trim()) missingFields.push("رقم الهاتف");
    if (!qrCode.trim()) missingFields.push("رمز QR");
    if (!trackingCardImage) missingFields.push("صورة بطاقة التتبع");
    if (!labResultsImage) missingFields.push("صورة نتائج المختبر");
    
    if (missingFields.length > 0) {
      toast.error(
        `يرجى ملء الحقول التالية: ${missingFields.join("، ")}`,
        { duration: 5000 }
      );
      return;
    }
    
    // Validate phone number format
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    if (!phoneRegex.test(patientPhone.trim())) {
      toast.error("رقم الهاتف غير صحيح. يجب أن يحتوي على 10-15 رقم");
      return;
    }
    
    // Validate QR code status
    if (qrVerificationStatus !== "valid") {
      toast.error("يرجى التحقق من رمز QR أولاً");
      return;
    }

    try {
      console.log('[NewCase] Submitting case...', { patientName, patientPhone, qrCode });
      
      const result = await createCase.mutateAsync({
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        patientAge: patientAge === "" ? undefined : patientAge,
        patientGender: patientGender === "" ? undefined : patientGender,
        qrCode: qrCode.trim(),
        notes: notes.trim() || undefined,
        homocysteineLevel: homocysteineLevel === "" ? undefined : homocysteineLevel,
        trackingCardImage: trackingCardImage!,
        labResultsImage: labResultsImage!,
      });

      console.log('[NewCase] Case created successfully:', result);
      console.log('[NewCase] Invalidating queries...');
      
      // Invalidate queries to refresh data
      await utils.case.getMyCases.invalidate();
      await utils.case.getAll.invalidate();
      await utils.doctor.getMyStats.invalidate();
      
      console.log('[NewCase] Queries invalidated, navigating to /cases');

      toast.success("تم إضافة الحالة بنجاح");
      setLocation("/cases");
    } catch (error) {
      toast.error("حدث خطأ أثناء إضافة الحالة");
      console.error(error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />
      <div className="container max-w-3xl py-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">إضافة حالة جديدة</CardTitle>
            <CardDescription>سجل معلومات المريض والصور المطلوبة</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Patient Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">معلومات المريض</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="patientName">اسم المريض</Label>
                  <Input
                    id="patientName"
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="محمد أحمد"
                    required
                    dir="rtl"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="patientPhone">رقم الهاتف</Label>
                  <Input
                    id="patientPhone"
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="05xxxxxxxx"
                    required
                    dir="ltr"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patientAge">العمر (اختياري)</Label>
                    <Input
                      id="patientAge"
                      type="number"
                      min="0"
                      max="150"
                      value={patientAge}
                      onChange={(e) => setPatientAge(e.target.value === "" ? "" : parseInt(e.target.value))}
                      placeholder="مثال: 25"
                      dir="ltr"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="patientGender">الجنس (اختياري)</Label>
                    <select
                      id="patientGender"
                      value={patientGender}
                      onChange={(e) => setPatientGender(e.target.value as "male" | "female" | "")}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      dir="rtl"
                    >
                      <option value="">اختر الجنس</option>
                      <option value="male">ذكر</option>
                      <option value="female">أنثى</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="homocysteineLevel">
                      Homocysteine (µmol/L) (اختياري)
                    </Label>
                    <Input
                      id="homocysteineLevel"
                      type="number"
                      min="0"
                      max="200"
                      value={homocysteineLevel}
                      onChange={(e) => setHomocysteineLevel(e.target.value === "" ? "" : parseInt(e.target.value))}
                      placeholder="مثال: 12"
                      dir="ltr"
                    />
                    <HomocysteineFeedback value={homocysteineLevel} />
                  </div>
                </div>
              </div>

              {/* QR Code Scanner */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">رمز بطاقة التتبع</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="qrCode">رمز QR</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="qrCode"
                        type="text"
                        value={qrCode}
                        onChange={(e) => {
                          setQrCode(e.target.value);
                          setQrVerificationStatus("idle");
                        }}
                        placeholder="امسح رمز QR أو أدخله يدوياً"
                        required
                        dir="ltr"
                        className={qrVerificationStatus === "valid" ? "border-green-500" : qrVerificationStatus === "invalid" ? "border-red-500" : ""}
                      />
                      {qrVerificationStatus === "valid" && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600">
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                      {qrVerificationStatus === "invalid" && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-red-600">
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                      {qrVerificationStatus === "verifying" && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-600">
                          <Loader2 className="h-5 w-5 animate-spin" />
                        </div>
                      )}
                    </div>
                    {qrCode && qrVerificationStatus === "idle" && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => verifyQRCode(qrCode)}
                        className="gap-2"
                      >
                        تحقق
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={showQrScanner ? stopQrScanner : startQrScanner}
                    >
                      {showQrScanner ? (
                        <>
                          <X className="h-4 w-4 mr-2" />
                          إيقاف
                        </>
                      ) : (
                        <>
                          <Camera className="h-4 w-4 mr-2" />
                          مسح
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {showQrScanner && (
                  <div className="border rounded-lg p-4 bg-black">
                    <div id="qr-reader" ref={qrReaderRef}></div>
                  </div>
                )}
              </div>

              {/* Image Uploads */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">الصور المطلوبة</h3>

                {/* Tracking Card Image */}
                <div className="space-y-2">
                  <Label>صورة بطاقة التتبع</Label>
                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    {trackingCardPreview ? (
                      <div className="space-y-4">
                        <img
                          src={trackingCardPreview}
                          alt="Tracking Card"
                          className="max-h-48 mx-auto rounded"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setTrackingCardImage(null);
                            setTrackingCardPreview(null);
                          }}
                        >
                          <X className="h-4 w-4 mr-2" />
                          إزالة
                        </Button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e, "tracking")}
                        />
                        <FileImage className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                          انقر لرفع صورة بطاقة التتبع
                        </p>
                      </label>
                    )}
                  </div>
                </div>

                {/* Lab Results Image */}
                <div className="space-y-2">
                  <Label>صورة نتائج المختبر</Label>
                  <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-md p-2" dir="rtl">
                    ⚠️ يرجى التأكد من وضوح قيمة الهوموسيستين (Homocysteine) و (Serum Folate) لضمان دقة القراءة الآلية
                  </p>
                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    {labResultsPreview ? (
                      <div className="space-y-4">
                        <img
                          src={labResultsPreview}
                          alt="Lab Results"
                          className="max-h-48 mx-auto rounded"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setLabResultsImage(null);
                            setLabResultsPreview(null);
                          }}
                        >
                          <X className="h-4 w-4 mr-2" />
                          إزالة
                        </Button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e, "lab")}
                        />
                        <FileImage className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                          انقر لرفع صورة نتائج المختبر
                        </p>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {/* Notes Section */}
              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات الحالة (اختياري)</Label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أدخل أي ملاحظات إضافية أو أعراض مهمة..."
                  rows={4}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                  dir="rtl"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={createCase.isPending}
              >
                {createCase.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    حفظ الحالة
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
