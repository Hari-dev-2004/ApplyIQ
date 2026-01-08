import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText,
  Briefcase,
  MessageSquare,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Crown,
  CreditCard,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";

interface MembershipInfo {
  membership_type: string;
  credits_balance: number;
  total_resumes_generated: number;
  membership_expires_at: string | null;
}

interface ResumeItem {
  id: string;
  title: string;
  company_name: string | null;
  status: string;
  created_at: string;
}

const Dashboard = () => {
  const [membership, setMembership] = useState<MembershipInfo | null>(null);
  const [recentResumes, setRecentResumes] = useState<ResumeItem[]>([]);
  const [resumeCount, setResumeCount] = useState(0);

  useEffect(() => {
    loadMembership();
    loadRecentResumes();
  }, []);

  const loadMembership = async () => {
    try {
      const response = await api.get("/membership/current");
      setMembership(response);
    } catch (error) {
      console.error("Failed to load membership:", error);
    }
  };

  const loadRecentResumes = async () => {
    try {
      const response = await api.get("/resumes/?limit=5");
      setRecentResumes(response);
      setResumeCount(response.length);
    } catch (error) {
      console.error("Failed to load resumes:", error);
    }
  };

  const stats = [
    { 
      label: "Resumes", 
      value: String(resumeCount), 
      icon: FileText, 
      change: membership ? `+${membership.total_resumes_generated}` : "+0"
    },
    { 
      label: "Applications", 
      value: "0", 
      icon: Briefcase, 
      change: "+0"
    },
    { 
      label: "Interviews", 
      value: "0", 
      icon: MessageSquare, 
      change: "+0"
    },
    { 
      label: "Response Rate", 
      value: "0%", 
      icon: TrendingUp, 
      change: "+0%"
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Track your job search progress</p>
          </div>
          <Link to="/jd-input">
            <Button className="gap-2">
              <Sparkles className="w-4 h-4" />
              Create Resume
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <stat.icon className="w-6 h-6 text-primary" />
                  </div>
                  <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    {stat.change}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {recentResumes.length > 0 ? (
                <div className="space-y-3">
                  {recentResumes.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/5 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{item.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.company_name || "Resume"} • {new Date(item.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                        item.status === "applied" ? "bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-300" :
                        item.status === "interview" ? "bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-300" :
                        "bg-primary/10 text-primary"
                      }`}>
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </span>
                    </div>
                  ))}
                  <Link to="/resume-history">
                    <Button variant="ghost" className="w-full mt-2">
                      View All
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-4">No activity yet</p>
                  <Link to="/jd-input">
                    <Button size="sm">
                      Create Your First Resume
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions & Membership */}
          <div className="space-y-6">
            {/* Membership Card */}
            {membership && (
              <Card className="border-2 border-primary/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Crown className="w-5 h-5 text-yellow-500" />
                    Membership
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Plan</span>
                    <Badge variant={membership.membership_type === "gold" ? "default" : "secondary"} className="capitalize">
                      {membership.membership_type.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Resumes Generated</span>
                    <span className="font-semibold">{membership.total_resumes_generated}</span>
                  </div>
                  {membership.membership_type === "pay_as_you_go" && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Credits</span>
                      <span className="font-semibold">${membership.credits_balance.toFixed(2)}</span>
                    </div>
                  )}
                  {membership.membership_expires_at && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Expires</span>
                      <span className="text-sm">{new Date(membership.membership_expires_at).toLocaleDateString()}</span>
                    </div>
                  )}
                  <Link to="/membership">
                    <Button variant="outline" size="sm" className="w-full mt-2">
                      <CreditCard className="w-4 h-4 mr-2" />
                      {membership.membership_type === "free" ? "Upgrade Plan" : "Manage Plan"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/jd-input">
                  <Button variant="outline" className="w-full justify-start gap-3">
                    <FileText className="w-4 h-4" />
                    New Resume
                  </Button>
                </Link>
                <Link to="/applications">
                  <Button variant="outline" className="w-full justify-start gap-3">
                    <Briefcase className="w-4 h-4" />
                    Applications
                  </Button>
                </Link>
                <Link to="/interview-prep">
                  <Button variant="outline" className="w-full justify-start gap-3">
                    <MessageSquare className="w-4 h-4" />
                    Interview Prep
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
