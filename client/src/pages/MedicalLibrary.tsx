import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import ProfessionalHeader from "@/components/ProfessionalHeader";
import { trpc } from "@/lib/trpc";
import { BookOpen, Download, FileText, Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";

const MEDICAL_SPECIALTIES = [
  "الكل",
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

export default function MedicalLibrary() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: allPapers, isLoading } = trpc.library.getAll.useQuery();
  
  const [selectedSpecialty, setSelectedSpecialty] = useState("الكل");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
  }, [isAuthenticated, authLoading, setLocation]);

  // Filter papers by specialty and search query
  const filteredPapers = allPapers?.filter((paper) => {
    const matchesSpecialty = selectedSpecialty === "الكل" || paper.specialty === selectedSpecialty;
    const matchesSearch = 
      searchQuery === "" ||
      paper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSpecialty && matchesSearch;
  });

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
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <BookOpen className="h-10 w-10 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900" dir="rtl">
                المكتبة العلمية
              </h1>
              <p className="text-gray-600" dir="rtl">
                مجموعة مختارة من الأبحاث والمراجع الطبية
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="ابحث في العناوين والأوصاف..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
                dir="rtl"
              />
            </div>
          </CardContent>
        </Card>

        {/* Specialty Filter Tabs */}
        <div className="mb-6 overflow-x-auto">
          <div className="flex gap-2 pb-2">
            {MEDICAL_SPECIALTIES.map((specialty) => (
              <Button
                key={specialty}
                variant={selectedSpecialty === specialty ? "default" : "outline"}
                onClick={() => setSelectedSpecialty(specialty)}
                className="whitespace-nowrap"
                dir="rtl"
              >
                {specialty}
              </Button>
            ))}
          </div>
        </div>

        {/* Papers Grid */}
        {!filteredPapers || filteredPapers.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2" dir="rtl">
                لا توجد أبحاث
              </h3>
              <p className="text-gray-600" dir="rtl">
                {searchQuery
                  ? "لم يتم العثور على نتائج تطابق بحثك"
                  : "لا توجد أبحاث في هذا التخصص حالياً"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPapers.map((paper) => (
              <Card
                key={paper.id}
                className="hover:shadow-lg transition-shadow duration-200 flex flex-col"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <CardTitle className="text-lg leading-tight" dir="rtl">
                      {paper.title}
                    </CardTitle>
                    <FileText className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                  </div>
                  <span
                    className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium w-fit"
                    dir="rtl"
                  >
                    {paper.specialty}
                  </span>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <CardDescription className="mb-4 flex-1" dir="rtl">
                    {paper.description}
                  </CardDescription>
                  <div className="flex items-center justify-between gap-3 pt-4 border-t">
                    <span className="text-xs text-gray-500">
                      {new Date(paper.createdAt).toLocaleDateString("ar-LY")}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => window.open(paper.pdfUrl, "_blank")}
                        className="gap-2"
                      >
                        <FileText className="h-4 w-4" />
                        عرض
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const link = document.createElement("a");
                          link.href = paper.pdfUrl;
                          link.download = `${paper.title}.pdf`;
                          link.click();
                        }}
                        className="gap-2"
                      >
                        <Download className="h-4 w-4" />
                        تحميل
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Stats Footer */}
        {filteredPapers && filteredPapers.length > 0 && (
          <div className="mt-8 text-center text-sm text-gray-600" dir="rtl">
            عرض {filteredPapers.length} من {allPapers?.length || 0} بحث
          </div>
        )}
      </main>
    </div>
  );
}
