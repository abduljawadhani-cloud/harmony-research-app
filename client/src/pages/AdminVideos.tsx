import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Video, Plus, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";

// Category labels in Arabic
const categoryLabels: Record<string, string> = {
  basics: "الأساسيات",
  diagnosis: "التشخيص",
  treatment: "العلاج",
  research: "الأبحاث الحديثة",
};

// Category colors
const categoryColors: Record<string, string> = {
  basics: "bg-blue-100 text-blue-800",
  diagnosis: "bg-green-100 text-green-800",
  treatment: "bg-purple-100 text-purple-800",
  research: "bg-orange-100 text-orange-800",
};

export default function AdminVideos() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [category, setCategory] = useState<"basics" | "diagnosis" | "treatment" | "research">("basics");

  // Check if user is admin
  if (user && user.role !== "admin") {
    setLocation("/");
    return null;
  }

  const { data: videos = [], isLoading } = trpc.video.getAll.useQuery();

  const createMutation = trpc.video.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الفيديو التعليمي بنجاح");
      // Reset form
      setTitle("");
      setDescription("");
      setYoutubeUrl("");
      setCategory("basics");
      // Refresh list
      utils.video.getAll.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في إضافة الفيديو");
    },
  });

  const deleteMutation = trpc.video.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الفيديو بنجاح");
      utils.video.getAll.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في حذف الفيديو");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!title.trim() || !description.trim() || !youtubeUrl.trim()) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    // Validate YouTube URL
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
    if (!youtubeRegex.test(youtubeUrl)) {
      toast.error("يرجى إدخال رابط YouTube صحيح");
      return;
    }

    createMutation.mutate({
      title,
      description,
      youtubeUrl,
      category,
    });
  };

  const handleDelete = (id: number, title: string) => {
    if (window.confirm(`هل أنت متأكد من حذف الفيديو "${title}"؟`)) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white" dir="rtl">
      <ProfessionalHeader />

      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-600 rounded-lg">
              <Video className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">إدارة الفيديوهات التعليمية</h1>
              <p className="text-gray-600 mt-1">إضافة وإدارة الفيديوهات التعليمية للأطباء</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Video Form */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  إضافة فيديو جديد
                </CardTitle>
                <CardDescription>أضف فيديو تعليمي من YouTube</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="title">عنوان الفيديو *</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="مثال: مقدمة عن دورة المثيلة"
                      required
                      dir="rtl"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">الوصف *</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="وصف مختصر عن محتوى الفيديو..."
                      rows={4}
                      required
                      dir="rtl"
                    />
                  </div>

                  <div>
                    <Label htmlFor="youtubeUrl">رابط YouTube *</Label>
                    <Input
                      id="youtubeUrl"
                      type="url"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      required
                      dir="ltr"
                    />
                    <p className="text-xs text-gray-500 mt-1 text-right">
                      انسخ الرابط الكامل من YouTube
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="category">التصنيف *</Label>
                    <Select value={category} onValueChange={(value: any) => setCategory(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basics">{categoryLabels.basics}</SelectItem>
                        <SelectItem value="diagnosis">{categoryLabels.diagnosis}</SelectItem>
                        <SelectItem value="treatment">{categoryLabels.treatment}</SelectItem>
                        <SelectItem value="research">{categoryLabels.research}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createMutation.isPending}
                  >
                    {createMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white ml-2"></div>
                        جاري الإضافة...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 ml-2" />
                        إضافة الفيديو
                      </>
                    )}
                  </Button>
                </form>

                {/* Info Box */}
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex gap-2">
                    <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-1">ملاحظة:</p>
                      <p>تأكد من أن الفيديو متاح للمشاهدة العامة على YouTube</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Videos List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>الفيديوهات الموجودة ({videos.length})</CardTitle>
                <CardDescription>جميع الفيديوهات التعليمية المضافة</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading && (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="mt-2 text-gray-600">جاري التحميل...</p>
                  </div>
                )}

                {!isLoading && videos.length === 0 && (
                  <div className="text-center py-8">
                    <Video className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">لم يتم إضافة أي فيديوهات بعد</p>
                  </div>
                )}

                {!isLoading && videos.length > 0 && (
                  <div className="space-y-4">
                    {videos.map((video) => (
                      <div
                        key={video.id}
                        className="flex items-start gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h3 className="font-semibold text-gray-900">{video.title}</h3>
                            <Badge className={categoryColors[video.category]}>
                              {categoryLabels[video.category]}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                            {video.description}
                          </p>
                          <a
                            href={video.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                          >
                            <Video className="h-3 w-3" />
                            عرض على YouTube
                          </a>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(video.id, video.title)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
