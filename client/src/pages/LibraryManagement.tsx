import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { trpc } from "@/lib/trpc";
import { BookOpen, FileText, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

const MEDICAL_SPECIALTIES = [
  "طب الأطفال",
  "الطب الباطني",
  "الجراحة",
  "طب النساء والولادة",
  "طب الأعصاب",
  "طب القلب",
  "علم الوراثة الطبية",
  "الطب النفسي",
  "طب الأسرة",
  "طب الطوارئ",
  "الأمراض الجلدية",
  "طب العيون",
  "طب الأنف والأذن والحنجرة",
  "جراحة العظام",
  "المسالك البولية",
  "الأشعة التشخيصية",
  "علم الأمراض",
  "التخدير",
  "طب الأورام",
  "أخرى",
];

export default function LibraryManagement() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: papers, isLoading, refetch } = trpc.library.getAll.useQuery();
  const createPaper = trpc.libraryAdmin.create.useMutation();
  const deletePaper = trpc.libraryAdmin.delete.useMutation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfFileName, setPdfFileName] = useState("");

  useEffect(() => {
    if (!authLoading && user?.role !== "admin") {
      setLocation("/");
    }
  }, [user, authLoading, setLocation]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast.error("يرجى اختيار ملف PDF فقط");
        return;
      }
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        toast.error("حجم الملف كبير جداً (الحد الأقصى 50 ميجابايت)");
        return;
      }
      setPdfFile(file);
      setPdfFileName(file.name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !specialty || !pdfFile) {
      toast.error("يرجى ملء جميع الحقول وإرفاق ملف PDF");
      return;
    }

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        const base64Data = base64.split(',')[1]; // Remove data:application/pdf;base64, prefix

        await createPaper.mutateAsync({
          title: title.trim(),
          description: description.trim(),
          specialty,
          pdfBase64: base64Data,
          fileName: pdfFileName,
        });

        toast.success("تم إضافة البحث بنجاح");
        setTitle("");
        setDescription("");
        setSpecialty("");
        setPdfFile(null);
        setPdfFileName("");
        refetch();
      };
      reader.readAsDataURL(pdfFile);
    } catch (error) {
      toast.error("حدث خطأ أثناء إضافة البحث");
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا البحث؟")) {
      return;
    }

    try {
      await deletePaper.mutateAsync({ id });
      toast.success("تم حذف البحث بنجاح");
      refetch();
    } catch (error) {
      toast.error("حدث خطأ أثناء حذف البحث");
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <ProfessionalHeader />

      <main className="container py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2" dir="rtl">
            إدارة المكتبة العلمية
          </h1>
          <p className="text-gray-600" dir="rtl">
            إضافة وإدارة الأبحاث العلمية والمراجع الطبية
          </p>
        </div>

        {/* Add New Research Form */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Plus className="h-6 w-6 text-primary" />
              <div>
                <CardTitle>إضافة بحث جديد</CardTitle>
                <CardDescription>أضف بحثاً علمياً جديداً إلى المكتبة</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">عنوان البحث *</Label>
                <Input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: دور حمض الفوليك في اضطرابات دورة المثيلة"
                  required
                  dir="rtl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">وصف مختصر *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="وصف موجز للبحث ومحتواه..."
                  required
                  dir="rtl"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialty">التخصص الطبي *</Label>
                <select
                  id="specialty"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  required
                  dir="rtl"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="">اختر التخصص</option>
                  {MEDICAL_SPECIALTIES.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pdf">ملف PDF *</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="pdf"
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById("pdf")?.click()}
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    {pdfFileName || "اختر ملف PDF"}
                  </Button>
                  {pdfFileName && (
                    <span className="text-sm text-gray-600" dir="rtl">
                      {pdfFileName}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500" dir="rtl">
                  الحد الأقصى لحجم الملف: 50 ميجابايت
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={createPaper.isPending}
              >
                {createPaper.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    جاري الرفع...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    إضافة البحث
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Existing Research Papers List */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <BookOpen className="h-6 w-6 text-primary" />
              <div>
                <CardTitle>الأبحاث الموجودة</CardTitle>
                <CardDescription>
                  {papers?.length || 0} بحث في المكتبة
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {!papers || papers.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600" dir="rtl">
                  لا توجد أبحاث بعد. ابدأ بإضافة أول بحث!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {papers.map((paper) => (
                  <div
                    key={paper.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2" dir="rtl">
                          {paper.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3" dir="rtl">
                          {paper.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span
                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full"
                            dir="rtl"
                          >
                            {paper.specialty}
                          </span>
                          <span className="text-gray-500">
                            {new Date(paper.createdAt).toLocaleDateString("ar-LY")}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(paper.pdfUrl, "_blank")}
                          className="gap-2"
                        >
                          <FileText className="h-4 w-4" />
                          عرض
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(paper.id)}
                          disabled={deletePaper.isPending}
                          className="gap-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          حذف
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
