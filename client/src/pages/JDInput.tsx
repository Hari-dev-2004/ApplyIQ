import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Sparkles, 
  AlertCircle, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Loader2 
} from "lucide-react";
import { api } from "@/lib/api";

interface MatchAnalysis {
  match_percentage: number;
  overall_assessment: string;
  matched_requirements: Array<{
    requirement: string;
    candidate_evidence: string;
    strength: string;
  }>;
  missing_requirements: Array<{
    requirement: string;
    importance: string;
    impact: string;
  }>;
  skill_gaps: Array<{
    skill: string;
    priority: string;
    suggestion: string;
  }>;
  strengths: string[];
  recommendations: string[];
  experience_match: {
    required_years: string;
    candidate_years: string;
    assessment: string;
  };
  education_match: {
    required: string;
    candidate: string;
    assessment: string;
  };
}

const JDInput = () => {
  const [jobDescription, setJobDescription] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<MatchAnalysis | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      toast({
        title: "Job Description Required",
        description: "Please paste a job description to analyze",
        variant: "destructive",
      });
      return;
    }

    setAnalyzing(true);
    try {
      const response = await api.post("/rag/analyze-profile-match", {
        job_description: jobDescription,
      });

      // Parse the JSON response from AI
      const analysisData = JSON.parse(response.analysis);
      setAnalysis(analysisData);

      toast({
        title: "Analysis Complete!",
        description: `Match Score: ${analysisData.match_percentage}%`,
      });
    } catch (error: any) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: error.detail || "Failed to analyze job match. Please try again.",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCreateResume = () => {
    // Store JD in localStorage for resume builder
    localStorage.setItem('current_jd', jobDescription);
    navigate("/resume-builder");
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">AI Job Match Analysis</h1>
          <p className="text-muted-foreground">
            Paste a job description to analyze how well your profile matches the requirements
          </p>
        </div>

        {/* Job Description Input */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Job Description
            </CardTitle>
            <CardDescription>
              Copy and paste the complete job posting here for AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="jobDescription">Job Posting</Label>
              <Textarea
                id="jobDescription"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the complete job description here...

Example:
Senior Software Engineer

We are seeking an experienced Senior Software Engineer with 5+ years of experience in React, TypeScript, and Node.js. The ideal candidate will have strong leadership skills and experience with AWS cloud services..."
                rows={12}
                className="font-mono text-sm"
              />
            </div>
            <Button
              onClick={handleAnalyze}
              disabled={analyzing || !jobDescription.trim()}
              className="w-full"
              size="lg"
              variant="hero"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Analyze Job Match
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-6">
            {/* Match Score Card */}
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Match Score</span>
                  <Badge
                    variant={
                      analysis.match_percentage >= 70
                        ? "default"
                        : analysis.match_percentage >= 50
                        ? "secondary"
                        : "destructive"
                    }
                    className="text-2xl px-4 py-2"
                  >
                    {analysis.match_percentage}%
                  </Badge>
                </CardTitle>
                <CardDescription>{analysis.overall_assessment}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={analysis.match_percentage} className="h-3" />
                <Button
                  variant="hero"
                  size="lg"
                  className="w-full"
                  onClick={handleCreateResume}
                >
                  Create Tailored Resume
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Experience & Education Match */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Experience Match</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Required:</span>
                    <span className="font-semibold">{analysis.experience_match.required_years}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">You have:</span>
                    <span className="font-semibold">{analysis.experience_match.candidate_years}</span>
                  </div>
                  <div className="pt-2 border-t">
                    <Badge
                      variant={
                        analysis.experience_match.assessment.includes("meets") ||
                        analysis.experience_match.assessment.includes("exceeds")
                          ? "default"
                          : "destructive"
                      }
                      className="w-full justify-center"
                    >
                      {analysis.experience_match.assessment}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Education Match</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Required:</span>
                    <span className="font-semibold text-right">{analysis.education_match.required}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">You have:</span>
                    <span className="font-semibold text-right">{analysis.education_match.candidate}</span>
                  </div>
                  <div className="pt-2 border-t">
                    <Badge
                      variant={
                        analysis.education_match.assessment.includes("meets") ||
                        analysis.education_match.assessment.includes("exceeds")
                          ? "default"
                          : "destructive"
                      }
                      className="w-full justify-center"
                    >
                      {analysis.education_match.assessment}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Matched Requirements */}
            {analysis.matched_requirements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    Matched Requirements ({analysis.matched_requirements.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.matched_requirements.map((req, idx) => (
                    <div key={idx} className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-semibold text-sm">{req.requirement}</p>
                        <Badge variant={req.strength === "strong" ? "default" : "secondary"} className="text-xs">
                          {req.strength}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{req.candidate_evidence}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Missing Requirements */}
            {analysis.missing_requirements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    Missing Requirements ({analysis.missing_requirements.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.missing_requirements.map((req, idx) => (
                    <div key={idx} className="p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-semibold text-sm">{req.requirement}</p>
                        <Badge
                          variant={
                            req.importance === "critical"
                              ? "destructive"
                              : req.importance === "important"
                              ? "secondary"
                              : "outline"
                          }
                          className="text-xs"
                        >
                          {req.importance}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{req.impact}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Skill Gaps */}
            {analysis.skill_gaps.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-500" />
                    Skill Gaps ({analysis.skill_gaps.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.skill_gaps.map((gap, idx) => (
                    <div key={idx} className="p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-semibold text-sm">{gap.skill}</p>
                        <Badge
                          variant={gap.priority === "high" ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {gap.priority} priority
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{gap.suggestion}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Strengths */}
            {analysis.strengths.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Your Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {analysis.strengths.map((strength, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Recommendations */}
            {analysis.recommendations.length > 0 && (
              <Card className="border-2 border-accent">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-accent" />
                    AI Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {analysis.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-accent font-bold mt-0.5">→</span>
                        <span className="text-sm">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default JDInput;
