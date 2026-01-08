import { useState, useEffect, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Download, 
  Eye, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  Layout,
} from "lucide-react";
import { api } from "@/lib/api";

interface ResumeData {
  resume_data: Record<string, any>;
  templates: Record<string, string>;
  default_template: string;
  keywords_used: string[];
  skills_from_profile: string[];
  skills_added_by_ai: string[];
  suggestions_for_profile: Array<{
    type: string;
    value: string;
    reason: string;
  }>;
  ats_score_estimate: number;
  optimization_notes: string[];
}

const TEMPLATE_INFO = {
  professional: {
    name: "Professional",
    description: "Classic FAANGPATH style - Clean and ATS-friendly",
    icon: "📄",
  },
  modern: {
    name: "Modern",
    description: "Contemporary design with accent colors",
    icon: "✨",
  },
  minimal: {
    name: "Minimal",
    description: "Simple and elegant - Let content shine",
    icon: "🎯",
  },
  executive: {
    name: "Executive",
    description: "Bold header - Perfect for senior roles",
    icon: "👔",
  },
};

const ResumeBuilder = () => {
  const [jobDescription, setJobDescription] = useState("");
  const [building, setBuilding] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState("professional");
  const [activeTab, setActiveTab] = useState("build");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const storedJD = localStorage.getItem('current_jd');
    if (storedJD) {
      setJobDescription(storedJD);
      localStorage.removeItem('current_jd');
    }
  }, []);

  const handleBuildResume = async () => {
    if (!jobDescription.trim()) {
      toast({
        title: "Job Description Required",
        description: "Please paste a job description to build a tailored resume",
        variant: "destructive",
      });
      return;
    }

    setBuilding(true);
    try {
      const response = await api.post("/rag/generate-ats-resume", {
        job_description: jobDescription,
        template: selectedTemplate,
      });

      setResumeData(response);
      setActiveTab("templates");

      toast({
        title: "Resume Generated!",
        description: `ATS Score: ${response.ats_score_estimate}%`,
      });
    } catch (error: any) {
      console.error("Resume generation error:", error);
      toast({
        title: "Generation Failed",
        description: error.detail || "Failed to generate resume. Please try again.",
        variant: "destructive",
      });
    } finally {
      setBuilding(false);
    }
  };

  const handlePrint = () => {
    if (!resumeData?.templates[selectedTemplate]) return;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(resumeData.templates[selectedTemplate]);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">AI Resume Builder</h1>
            <p className="text-muted-foreground">
              Generate ATS-optimized resumes with multiple template options
            </p>
          </div>
          {resumeData && resumeData.templates && (
            <div className="flex gap-2">
              <Button variant="hero" onClick={handlePrint}>
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl">
            <TabsTrigger value="build">Build</TabsTrigger>
            <TabsTrigger value="templates" disabled={!resumeData}>Templates</TabsTrigger>
            <TabsTrigger value="preview" disabled={!resumeData}>Preview</TabsTrigger>
            <TabsTrigger value="suggestions" disabled={!resumeData}>Suggestions</TabsTrigger>
          </TabsList>

          {/* Build Tab */}
          <TabsContent value="build" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  AI-Powered Resume Generation
                </CardTitle>
                <CardDescription>
                  Paste the job description to generate a highly ATS-optimized resume
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="jobDescription">Job Description</Label>
                  <Textarea
                    id="jobDescription"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the complete job description here..."
                    rows={12}
                    className="font-mono text-sm"
                  />
                </div>
                <Button
                  onClick={handleBuildResume}
                  disabled={building || !jobDescription.trim()}
                  className="w-full"
                  size="lg"
                  variant="hero"
                >
                  {building ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating ATS-Optimized Resume...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Resume
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            {resumeData && resumeData.templates && (
              <>
                <Card className="border-2 border-primary">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>ATS Score</span>
                      <Badge className="text-2xl px-4 py-2">
                        {resumeData.ats_score_estimate}%
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                </Card>

                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Layout className="w-5 h-5" />
                    Choose Your Template
                  </h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Object.entries(TEMPLATE_INFO).map(([key, info]) => (
                      <Card
                        key={key}
                        className={`cursor-pointer transition-all hover:shadow-lg ${
                          selectedTemplate === key
                            ? "ring-2 ring-primary border-primary"
                            : "hover:border-primary/50"
                        }`}
                        onClick={() => setSelectedTemplate(key)}
                      >
                        <CardContent className="p-4 text-center">
                          <div className="text-4xl mb-2">{info.icon}</div>
                          <h4 className="font-semibold">{info.name}</h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {info.description}
                          </p>
                          {selectedTemplate === key && (
                            <Badge className="mt-2" variant="default">
                              Selected
                            </Badge>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setActiveTab("preview")}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Preview Selected Template
                  </Button>
                  <Button variant="hero" className="flex-1" onClick={handlePrint}>
                    <Download className="w-4 h-4 mr-2" />
                    Export to PDF
                  </Button>
                </div>

                {resumeData.keywords_used.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        Keywords Included ({resumeData.keywords_used.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {resumeData.keywords_used.map((keyword, idx) => (
                          <Badge key={idx} variant="outline" className="bg-green-50 dark:bg-green-950">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-6">
            {resumeData && resumeData.templates && resumeData.templates[selectedTemplate] ? (
              <Card className="border-2">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between flex-wrap gap-2">
                    <span className="flex items-center gap-2">
                      <Eye className="w-5 h-5" />
                      {TEMPLATE_INFO[selectedTemplate as keyof typeof TEMPLATE_INFO]?.name} Template
                    </span>
                    <div className="flex gap-2">
                      <Button variant="hero" size="sm" onClick={handlePrint}>
                        <Download className="w-4 h-4 mr-1" />
                        Export PDF
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div 
                    className="bg-gray-100 dark:bg-gray-900 rounded-b-lg overflow-hidden"
                    style={{ height: 'calc(100vh - 280px)', minHeight: '700px' }}
                  >
                    <iframe
                      ref={iframeRef}
                      srcDoc={resumeData.templates[selectedTemplate]}
                      className="w-full h-full border-0 bg-white"
                      title="Resume Preview"
                    />
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-2">
                <CardContent className="p-8 text-center">
                  <Eye className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Preview Available</h3>
                  <p className="text-muted-foreground mb-4">
                    Generate a resume first to see the preview
                  </p>
                  <Button onClick={() => setActiveTab("build")}>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Build Resume
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Suggestions Tab */}
          <TabsContent value="suggestions" className="space-y-6">
            {resumeData && (
              <>
                {resumeData.skills_added_by_ai.length > 0 && (
                  <Card className="border-2 border-orange-200 dark:border-orange-800">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-orange-500" />
                        Skills Added by AI
                      </CardTitle>
                      <CardDescription>
                        Consider adding these to your profile if accurate
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {resumeData.skills_added_by_ai.map((skill, idx) => (
                          <Badge key={idx} variant="outline" className="bg-orange-50 dark:bg-orange-950">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {resumeData.suggestions_for_profile.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Plus className="w-5 h-5 text-primary" />
                        Profile Improvement Suggestions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {resumeData.suggestions_for_profile.map((suggestion, idx) => (
                        <div key={idx} className="p-4 bg-primary/5 rounded-lg border">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">{suggestion.type}</Badge>
                            <span className="font-semibold">{suggestion.value}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{suggestion.reason}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {resumeData.optimization_notes.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" />
                        Optimization Notes
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {resumeData.optimization_notes.map((note, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ResumeBuilder;
