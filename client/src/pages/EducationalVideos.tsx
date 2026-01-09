import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Search, Video } from "lucide-react";
import ProfessionalHeader from "@/components/ProfessionalHeader";

// Helper function to extract YouTube video ID from URL
function getYouTubeVideoId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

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

export default function EducationalVideos() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: allVideos = [], isLoading } = trpc.video.getAll.useQuery();

  // Filter videos based on search and category
  const filteredVideos = allVideos.filter((video) => {
    const matchesSearch =
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || video.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Count videos by category
  const categoryCounts = {
    all: allVideos.length,
    basics: allVideos.filter((v) => v.category === "basics").length,
    diagnosis: allVideos.filter((v) => v.category === "diagnosis").length,
    treatment: allVideos.filter((v) => v.category === "treatment").length,
    research: allVideos.filter((v) => v.category === "research").length,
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
              <h1 className="text-3xl font-bold text-gray-900">الفيديوهات التعليمية</h1>
              <p className="text-gray-600 mt-1">محاضرات ومحتوى تعليمي عن البحث الطبي</p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="ابحث في الفيديوهات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 text-right"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
          <TabsList className="grid grid-cols-5 w-full max-w-3xl mx-auto">
            <TabsTrigger value="all">
              الكل ({categoryCounts.all})
            </TabsTrigger>
            <TabsTrigger value="basics">
              {categoryLabels.basics} ({categoryCounts.basics})
            </TabsTrigger>
            <TabsTrigger value="diagnosis">
              {categoryLabels.diagnosis} ({categoryCounts.diagnosis})
            </TabsTrigger>
            <TabsTrigger value="treatment">
              {categoryLabels.treatment} ({categoryCounts.treatment})
            </TabsTrigger>
            <TabsTrigger value="research">
              {categoryLabels.research} ({categoryCounts.research})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">جاري تحميل الفيديوهات...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredVideos.length === 0 && (
          <Card className="text-center py-12">
            <CardContent className="pt-6">
              <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">لا توجد فيديوهات</h3>
              <p className="text-gray-600">
                {searchQuery
                  ? "لم يتم العثور على فيديوهات تطابق بحثك"
                  : "لم يتم إضافة أي فيديوهات تعليمية بعد"}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Videos Grid */}
        {!isLoading && filteredVideos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => {
              const videoId = getYouTubeVideoId(video.youtubeUrl);
              const thumbnailUrl = videoId
                ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
                : "/placeholder-video.png";

              return (
                <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative aspect-video bg-gray-200">
                    {videoId ? (
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block relative group"
                      >
                        <img
                          src={thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                          <div className="bg-red-600 rounded-full p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Video className="h-8 w-8 text-white" />
                          </div>
                        </div>
                      </a>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Video className="h-12 w-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <CardTitle className="text-lg line-clamp-2">{video.title}</CardTitle>
                      <Badge className={categoryColors[video.category]}>
                        {categoryLabels[video.category]}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-3 text-right">
                      {video.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <a
                      href={video.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                    >
                      <Video className="h-4 w-4" />
                      مشاهدة الفيديو
                    </a>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Video Count */}
        {!isLoading && filteredVideos.length > 0 && (
          <div className="mt-8 text-center text-gray-600">
            عرض {filteredVideos.length} من أصل {allVideos.length} فيديو
          </div>
        )}
      </div>
    </div>
  );
}
