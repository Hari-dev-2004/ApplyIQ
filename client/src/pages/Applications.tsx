import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  Briefcase, Sparkles, ExternalLink, MapPin, Building2, 
  Clock, DollarSign, Loader2, RefreshCw, Bookmark, BookmarkCheck,
  CheckCircle
} from "lucide-react";
import { api } from "@/lib/api";

interface JobRole {
  id: string;
  role_title: string;
  match_score: number;
  reasoning: string;
  keywords: string[];
  is_active: boolean;
}

interface Job {
  id: string;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  job_url: string;
  source: string;
  posted_date: string | null;
  salary_range: string | null;
  job_type: string | null;
  experience_level: string | null;
  matched_role: string | null;
  match_score: number | null;
  is_saved: boolean;
  is_applied: boolean;
}

const Applications = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [generatingRoles, setGeneratingRoles] = useState(false);
  const [searchingJobs, setSearchingJobs] = useState(false);
  
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [location, setLocation] = useState("");

  useEffect(() => {
    initializeJobs();
  }, []);

  const initializeJobs = async () => {
    setLoading(true);
    try {
      // First fetch existing roles
      const rolesData = await api.get("/jobs/roles");
      const existingRoles = rolesData as JobRole[];
      setRoles(existingRoles);
      
      // If no roles, generate them first
      if (existingRoles.length === 0) {
        try {
          const genData: any = await api.post("/jobs/generate-roles", {});
          setRoles(genData.roles || []);
          // Then search for jobs
          const jobsData: any = await api.post("/jobs/search", { location: null });
          setJobs(jobsData.jobs || []);
        } catch (e) {
          // Profile not complete, just show empty state
        }
      } else {
        // Roles exist, fetch jobs or search for new ones
        const jobsData: any = await api.get("/jobs/listings");
        if (jobsData.jobs && jobsData.jobs.length > 0) {
          setJobs(jobsData.jobs);
        } else {
          // No jobs cached, search for new ones
          const searchData: any = await api.post("/jobs/search", { location: null });
          setJobs(searchData.jobs || []);
        }
      }
    } catch (error) {
      // Silent fail on initial load
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const data = await api.get("/jobs/roles");
      setRoles(data as JobRole[]);
    } catch (error) {
      // Roles not generated yet
    }
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data: any = await api.get("/jobs/listings");
      setJobs(data.jobs || []);
    } catch (error) {
      // No jobs yet
    } finally {
      setLoading(false);
    }
  };

  const refreshJobs = async () => {
    if (roles.length === 0) return;
    try {
      setSearchingJobs(true);
      const data: any = await api.post("/jobs/search", { location: location || null });
      setJobs(data.jobs || []);
      toast({
        title: "Jobs Refreshed",
        description: data.message,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.detail || "Failed to refresh jobs",
        variant: "destructive",
      });
    } finally {
      setSearchingJobs(false);
    }
  };

  const generateRoles = async () => {
    try {
      setGeneratingRoles(true);
      const data: any = await api.post("/jobs/generate-roles", {});
      setRoles(data.roles || []);
      toast({
        title: "Roles Generated",
        description: data.message,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.detail || "Failed to generate roles. Complete your profile first.",
        variant: "destructive",
      });
    } finally {
      setGeneratingRoles(false);
    }
  };

  const searchJobs = async () => {
    if (roles.length === 0) {
      toast({
        title: "Generate Roles First",
        description: "Please generate job roles before searching",
        variant: "destructive",
      });
      return;
    }

    try {
      setSearchingJobs(true);
      const data: any = await api.post("/jobs/search", { location: location || null });
      setJobs(data.jobs || []);
      toast({
        title: "Jobs Found",
        description: data.message,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.detail || "Failed to search jobs",
        variant: "destructive",
      });
    } finally {
      setSearchingJobs(false);
    }
  };

  const toggleSaveJob = async (jobId: string) => {
    try {
      const data: any = await api.put(`/jobs/listings/${jobId}/save`, {});
      setJobs(jobs.map(j => j.id === jobId ? { ...j, is_saved: data.saved } : j));
    } catch (error) {
      toast({ title: "Error", description: "Failed to save job", variant: "destructive" });
    }
  };

  const markApplied = async (jobId: string) => {
    try {
      await api.put(`/jobs/listings/${jobId}/applied`, {});
      setJobs(jobs.map(j => j.id === jobId ? { ...j, is_applied: true } : j));
      toast({ title: "Marked as Applied", description: "Job marked as applied" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to update", variant: "destructive" });
    }
  };

  const applyToJob = (job: Job) => {
    window.open(job.job_url, "_blank");
  };

  const getMatchColor = (score: number | null) => {
    if (!score) return "bg-muted text-muted-foreground";
    if (score >= 80) return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
    if (score >= 60) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100";
    return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100";
  };

  const savedJobs = jobs.filter(j => j.is_saved);
  const appliedJobs = jobs.filter(j => j.is_applied);

  return (
    <DashboardLayout>
      <div className="p-8 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Job Search</h1>
          <p className="text-muted-foreground">
            AI-powered job matching based on your profile
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Sparkles className="w-8 h-8 text-accent" />
                <span className="text-3xl font-bold">{roles.length}</span>
              </div>
              <p className="text-sm text-muted-foreground">Matched Roles</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Briefcase className="w-8 h-8 text-primary" />
                <span className="text-3xl font-bold">{jobs.length}</span>
              </div>
              <p className="text-sm text-muted-foreground">Jobs Found</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Briefcase className="w-8 h-8 text-success" />
                <span className="text-3xl font-bold">{appliedJobs.length}</span>
              </div>
              <p className="text-sm text-muted-foreground">Applied</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="search" className="space-y-6">
          <TabsList>
            <TabsTrigger value="search">Find Jobs</TabsTrigger>
            <TabsTrigger value="roles">My Roles ({roles.length})</TabsTrigger>
            <TabsTrigger value="saved">Saved ({savedJobs.length})</TabsTrigger>
            <TabsTrigger value="applied">Applied ({appliedJobs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            {/* Search Controls */}
            <Card>
              <CardHeader>
                <CardTitle>Search Jobs</CardTitle>
                <CardDescription>
                  Jobs are automatically fetched based on your profile. Use refresh to get latest jobs.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4 flex-wrap">
                  <Button 
                    variant="outline" 
                    onClick={generateRoles}
                    disabled={generatingRoles}
                  >
                    {generatingRoles ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-2" />
                    )}
                    {roles.length > 0 ? "Regenerate Roles" : "Generate Roles"}
                  </Button>
                  
                  <div className="flex gap-2 flex-1 min-w-[200px]">
                    <div className="flex-1">
                      <Input
                        placeholder="Location (optional)"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                    <Button 
                      variant="hero"
                      onClick={refreshJobs}
                      disabled={searchingJobs || roles.length === 0}
                    >
                      {searchingJobs ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-2" />
                      )}
                      Refresh Jobs
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Job Listings */}
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
            ) : jobs.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Jobs Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Generate roles from your profile and search for jobs
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <JobCard 
                    key={job.id} 
                    job={job}
                    onApply={applyToJob}
                    onSave={toggleSaveJob}
                    onMarkApplied={markApplied}
                    getMatchColor={getMatchColor}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="roles" className="space-y-4">
            {roles.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Roles Generated</h3>
                  <p className="text-muted-foreground mb-4">
                    Click "Generate Roles" to analyze your profile
                  </p>
                  <Button variant="hero" onClick={generateRoles} disabled={generatingRoles}>
                    {generatingRoles && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Generate Roles
                  </Button>
                </CardContent>
              </Card>
            ) : (
              roles.map((role) => (
                <Card key={role.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{role.role_title}</h3>
                          <Badge className={getMatchColor(role.match_score)}>
                            {role.match_score}% Match
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{role.reasoning}</p>
                        <div className="flex flex-wrap gap-2">
                          {role.keywords?.map((kw, i) => (
                            <Badge key={i} variant="outline">{kw}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="saved" className="space-y-4">
            {savedJobs.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Bookmark className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">No Saved Jobs</h3>
                  <p className="text-muted-foreground">Save jobs to review later</p>
                </CardContent>
              </Card>
            ) : (
              savedJobs.map((job) => (
                <JobCard 
                  key={job.id} 
                  job={job}
                  onApply={applyToJob}
                  onSave={toggleSaveJob}
                  onMarkApplied={markApplied}
                  getMatchColor={getMatchColor}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="applied" className="space-y-4">
            {appliedJobs.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">No Applications Yet</h3>
                  <p className="text-muted-foreground">Apply to jobs and track them here</p>
                </CardContent>
              </Card>
            ) : (
              appliedJobs.map((job) => (
                <JobCard 
                  key={job.id} 
                  job={job}
                  onApply={applyToJob}
                  onSave={toggleSaveJob}
                  onMarkApplied={markApplied}
                  getMatchColor={getMatchColor}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

// Job Card Component
const JobCard = ({ 
  job, 
  onApply, 
  onSave, 
  onMarkApplied,
  getMatchColor 
}: { 
  job: Job;
  onApply: (job: Job) => void;
  onSave: (id: string) => void;
  onMarkApplied: (id: string) => void;
  getMatchColor: (score: number | null) => string;
}) => (
  <Card>
    <CardContent className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h3 className="font-semibold text-lg">{job.title}</h3>
            {job.match_score && (
              <Badge className={getMatchColor(job.match_score)}>
                {job.match_score}% Match
              </Badge>
            )}
            {job.is_applied && (
              <Badge variant="outline" className="bg-green-50 text-green-700">
                Applied
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3 flex-wrap">
            <span className="flex items-center gap-1">
              <Building2 className="w-4 h-4" />
              {job.company}
            </span>
            {job.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {job.location}
              </span>
            )}
            {job.posted_date && (
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {job.posted_date}
              </span>
            )}
            {job.salary_range && (
              <span className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                {job.salary_range}
              </span>
            )}
          </div>
          
          {job.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {job.description}
            </p>
          )}
          
          <div className="flex gap-2 flex-wrap">
            {job.job_type && <Badge variant="secondary">{job.job_type}</Badge>}
            {job.experience_level && <Badge variant="secondary">{job.experience_level}</Badge>}
            {job.matched_role && <Badge variant="outline">{job.matched_role}</Badge>}
          </div>
        </div>
        
        <div className="flex flex-col gap-2">
          <Button variant="hero" size="sm" onClick={() => onApply(job)}>
            <ExternalLink className="w-4 h-4 mr-1" />
            Apply
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onSave(job.id)}
          >
            {job.is_saved ? (
              <BookmarkCheck className="w-4 h-4 mr-1" />
            ) : (
              <Bookmark className="w-4 h-4 mr-1" />
            )}
            {job.is_saved ? "Saved" : "Save"}
          </Button>
          {!job.is_applied && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onMarkApplied(job.id)}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              Mark Applied
            </Button>
          )}
        </div>
      </div>
    </CardContent>
  </Card>
);

export default Applications;
