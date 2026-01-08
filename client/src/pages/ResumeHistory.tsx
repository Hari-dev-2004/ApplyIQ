import { useState, useEffect, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import {
  Download,
  Eye,
  Trash2,
  Loader2,
  FileText,
  Sparkles,
  X,
  Crown,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ResumeItem {
  id: string;
  title: string;
  company_name: string | null;
  template_used: string;
  status: string;
  ats_score: number | null;
  created_at: string;
}

interface ResumeDetail {
  id: string;
  title: string;
  content: string;
  formatted_content: string | null;
  templates_html: Record<string, string> | null;
  template_used: string;
  status: string;
  ats_score: number | null;
  keywords_used: string[] | null;
  created_at: string;
}

interface StorageInfo {
  membership_type: string;
  current_count: number;
  storage_limit: string | number;
  is_unlimited: boolean;
}


const ResumeHistory = () => {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null);
  const [selectedResume, setSelectedResume] = useState<ResumeDetail | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadResumes();
    loadStorageInfo();
  }, []);

  const loadResumes = async () => {
    try {
      const response = await api.get("/resumes/");
      setResumes(response);
    } catch (error) {
      console.error("Failed to load resumes:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadStorageInfo = async () => {
    try {
      const response = await api.get("/resumes/storage-info");
      setStorageInfo(response);
    } catch (error) {
      console.error("Failed to load storage info:", error);
    }
  };

  const handleView = async (resumeId: string) => {
    try {
      const response = await api.get(`/resumes/${resumeId}`);
      console.log("Resume data:", response);
      setSelectedResume(response);
      setPreviewOpen(true);
    } catch (error: any) {
      console.error("Failed to load resume:", error);
      toast({
        title: "Error",
        description: error.detail || "Failed to load resume details",
        variant: "destructive",
      });
    }
  };

  const handleDownload = async (resumeId: string) => {
    try {
      const response = await api.get(`/resumes/${resumeId}`);
      const html = response.formatted_content || 
        (response.templates_html && response.templates_html[response.template_used || "professional"]);
      
      if (!html) {
        toast({
          title: "Error",
          description: "No formatted content available",
          variant: "destructive",
        });
        return;
      }

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 500);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download resume",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    setDeleting(true);
    try {
      await api.delete(`/resumes/${deleteId}`);
      setResumes(resumes.filter(r => r.id !== deleteId));
      loadStorageInfo();
      toast({
        title: "Deleted",
        description: "Resume deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete resume",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "applied":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300";
      case "interview":
        return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
      default:
        return "bg-primary/10 text-primary";
    }
  };

  const getTemplateLabel = (template: string) => {
    const labels: Record<string, string> = {
      professional: "Professional",
      modern: "Modern",
      minimal: "Minimal",
      executive: "Executive",
    };
    return labels[template] || template;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Resume History</h1>
            <p className="text-muted-foreground">
              View, download, and manage your generated resumes
            </p>
          </div>
          <Link to="/resume-builder">
            <Button variant="hero">
              <Sparkles className="w-4 h-4 mr-2" />
              Create New Resume
            </Button>
          </Link>
        </div>

        {/* Storage Info Card */}
        {storageInfo && (
          <Card className="border-2 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <Crown className="w-5 h-5 text-yellow-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Storage</p>
                    <p className="font-semibold">
                      {storageInfo.current_count} / {storageInfo.storage_limit} resumes
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="capitalize">
                  {storageInfo.membership_type.replace('_', ' ')} Plan
                </Badge>
                {!storageInfo.is_unlimited && (
                  <Link to="/membership">
                    <Button variant="outline" size="sm">
                      Upgrade for More Storage
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        )}


        {/* Resumes List */}
        {resumes.length === 0 ? (
          <Card className="border-2 border-dashed">
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Resumes Yet</h3>
              <p className="text-muted-foreground mb-6">
                Generate your first AI-powered resume to get started
              </p>
              <Link to="/jd-input">
                <Button variant="hero">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Create Your First Resume
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {resumes.map((resume) => (
              <Card key={resume.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="font-semibold text-lg truncate">{resume.title}</h3>
                        <Badge className={getStatusColor(resume.status)}>
                          {resume.status.charAt(0).toUpperCase() + resume.status.slice(1)}
                        </Badge>
                        {resume.ats_score && (
                          <Badge variant="outline" className="bg-green-50 dark:bg-green-950">
                            ATS: {resume.ats_score}%
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                        {resume.company_name && (
                          <>
                            <span>{resume.company_name}</span>
                            <span>•</span>
                          </>
                        )}
                        <span>{getTemplateLabel(resume.template_used)}</span>
                        <span>•</span>
                        <span>
                          {new Date(resume.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleView(resume.id)}
                        title="Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(resume.id)}
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(resume.id)}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Preview Dialog */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-4xl h-[90vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>{selectedResume?.title}</span>
                <div className="flex items-center gap-2">
                  {selectedResume && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(selectedResume.id)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export PDF
                    </Button>
                  )}
                </div>
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-900">
              {selectedResume && (
                <iframe
                  ref={iframeRef}
                  srcDoc={
                    selectedResume.formatted_content ||
                    (selectedResume.templates_html &&
                      selectedResume.templates_html[selectedResume.template_used || "professional"])
                  }
                  className="w-full h-full border-0 bg-white"
                  title="Resume Preview"
                />
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Resume?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the resume from your history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleting}
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
};

export default ResumeHistory;
