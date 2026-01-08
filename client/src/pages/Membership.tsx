import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import {
  Check,
  Crown,
  Sparkles,
  Zap,
  CreditCard,
  Loader2,
  Star,
  Shield,
  Clock,
  FileText,
} from "lucide-react";

interface MembershipPlan {
  name: string;
  price?: number;
  price_per_resume?: number;
  duration_days?: number;
  resumes_per_month?: number;
  features: {
    resume_generation: boolean;
    ats_optimization: boolean;
    pdf_download: boolean;
    job_match_analysis: boolean;
    priority_support: boolean;
    unlimited_resumes: boolean;
  };
}

interface CurrentMembership {
  membership_type: string;
  membership_started_at: string | null;
  membership_expires_at: string | null;
  credits_balance: number;
  total_resumes_generated: number;
  features: Record<string, boolean>;
}

const planIcons: Record<string, any> = {
  free: Sparkles,
  silver: Star,
  gold: Crown,
  pay_as_you_go: Zap,
};

const planColors: Record<string, string> = {
  free: "bg-gray-100 dark:bg-gray-800",
  silver: "bg-gradient-to-br from-gray-200 to-gray-400 dark:from-gray-600 dark:to-gray-800",
  gold: "bg-gradient-to-br from-yellow-200 to-yellow-500 dark:from-yellow-600 dark:to-yellow-800",
  pay_as_you_go: "bg-gradient-to-br from-blue-200 to-blue-400 dark:from-blue-600 dark:to-blue-800",
};

const Membership = () => {
  const [plans, setPlans] = useState<Record<string, MembershipPlan>>({});
  const [currentMembership, setCurrentMembership] = useState<CurrentMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadMembershipData();
  }, []);

  const loadMembershipData = async () => {
    try {
      const [plansRes, currentRes] = await Promise.all([
        api.get("/membership/plans"),
        api.get("/membership/current"),
      ]);
      setPlans(plansRes.plans);
      setCurrentMembership(currentRes);
    } catch (error) {
      console.error("Failed to load membership data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (planType: string) => {
    setPurchasing(planType);
    try {
      const response = await api.post("/membership/purchase", {
        plan_type: planType,
        amount: planType === "pay_as_you_go" ? 10 : undefined,
      });

      toast({
        title: "Success!",
        description: response.message,
      });

      // Reload membership data
      await loadMembershipData();
    } catch (error: any) {
      toast({
        title: "Purchase Failed",
        description: error.detail || "Failed to process purchase",
        variant: "destructive",
      });
    } finally {
      setPurchasing(null);
    }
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

  const isCurrentPlan = (planType: string) => currentMembership?.membership_type === planType;

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Membership Plans</h1>
          <p className="text-muted-foreground">
            Choose the plan that best fits your job search needs
          </p>
        </div>

        {/* Current Membership Status */}
        {currentMembership && (
          <Card className="border-2 border-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Your Current Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-6">
                <div>
                  <p className="text-sm text-muted-foreground">Plan</p>
                  <p className="text-xl font-bold capitalize">{currentMembership.membership_type.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Resumes Generated</p>
                  <p className="text-xl font-bold">{currentMembership.total_resumes_generated}</p>
                </div>
                {currentMembership.membership_type === "pay_as_you_go" && (
                  <div>
                    <p className="text-sm text-muted-foreground">Credits Balance</p>
                    <p className="text-xl font-bold">${currentMembership.credits_balance.toFixed(2)}</p>
                  </div>
                )}
                {currentMembership.membership_expires_at && (
                  <div>
                    <p className="text-sm text-muted-foreground">Expires</p>
                    <p className="text-xl font-bold">
                      {new Date(currentMembership.membership_expires_at).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Plans Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Free Plan */}
          <Card className={`relative ${isCurrentPlan("free") ? "ring-2 ring-primary" : ""}`}>
            {isCurrentPlan("free") && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Current Plan</Badge>
            )}
            <CardHeader className="text-center pb-2">
              <div className={`w-16 h-16 mx-auto rounded-full ${planColors.free} flex items-center justify-center mb-4`}>
                <Sparkles className="w-8 h-8 text-gray-600 dark:text-gray-300" />
              </div>
              <CardTitle>Free</CardTitle>
              <CardDescription>Get started for free</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-4xl font-bold mb-4">$0</div>
              <ul className="space-y-2 text-sm text-left">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  3 resumes per month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  ATS optimization
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  PDF download
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant={isCurrentPlan("free") ? "secondary" : "outline"}
                disabled={isCurrentPlan("free")}
              >
                {isCurrentPlan("free") ? "Current Plan" : "Downgrade"}
              </Button>
            </CardFooter>
          </Card>

          {/* Silver Plan */}
          <Card className={`relative ${isCurrentPlan("silver") ? "ring-2 ring-primary" : ""}`}>
            {isCurrentPlan("silver") && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Current Plan</Badge>
            )}
            <CardHeader className="text-center pb-2">
              <div className={`w-16 h-16 mx-auto rounded-full ${planColors.silver} flex items-center justify-center mb-4`}>
                <Star className="w-8 h-8 text-gray-700 dark:text-gray-200" />
              </div>
              <CardTitle>Silver</CardTitle>
              <CardDescription>For active job seekers</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-4xl font-bold mb-1">$9.99</div>
              <p className="text-sm text-muted-foreground mb-4">/month</p>
              <ul className="space-y-2 text-sm text-left">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  20 resumes per month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  ATS optimization
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  Job match analysis
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  PDF download
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant={isCurrentPlan("silver") ? "secondary" : "default"}
                disabled={isCurrentPlan("silver") || purchasing === "silver"}
                onClick={() => handlePurchase("silver")}
              >
                {purchasing === "silver" ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                {isCurrentPlan("silver") ? "Current Plan" : "Upgrade"}
              </Button>
            </CardFooter>
          </Card>

          {/* Gold Plan */}
          <Card className={`relative border-2 border-yellow-400 ${isCurrentPlan("gold") ? "ring-2 ring-primary" : ""}`}>
            {isCurrentPlan("gold") && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Current Plan</Badge>
            )}
            <Badge className="absolute -top-3 right-4 bg-yellow-500">Popular</Badge>
            <CardHeader className="text-center pb-2">
              <div className={`w-16 h-16 mx-auto rounded-full ${planColors.gold} flex items-center justify-center mb-4`}>
                <Crown className="w-8 h-8 text-yellow-700 dark:text-yellow-200" />
              </div>
              <CardTitle>Gold</CardTitle>
              <CardDescription>Unlimited power</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-4xl font-bold mb-1">$19.99</div>
              <p className="text-sm text-muted-foreground mb-4">/month</p>
              <ul className="space-y-2 text-sm text-left">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <strong>Unlimited</strong> resumes
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  ATS optimization
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  Job match analysis
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  Priority support
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black"
                disabled={isCurrentPlan("gold") || purchasing === "gold"}
                onClick={() => handlePurchase("gold")}
              >
                {purchasing === "gold" ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                {isCurrentPlan("gold") ? "Current Plan" : "Upgrade"}
              </Button>
            </CardFooter>
          </Card>

          {/* Pay As You Go */}
          <Card className={`relative ${isCurrentPlan("pay_as_you_go") ? "ring-2 ring-primary" : ""}`}>
            {isCurrentPlan("pay_as_you_go") && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Current Plan</Badge>
            )}
            <CardHeader className="text-center pb-2">
              <div className={`w-16 h-16 mx-auto rounded-full ${planColors.pay_as_you_go} flex items-center justify-center mb-4`}>
                <Zap className="w-8 h-8 text-blue-700 dark:text-blue-200" />
              </div>
              <CardTitle>Pay As You Go</CardTitle>
              <CardDescription>Pay only for what you use</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-4xl font-bold mb-1">$1.99</div>
              <p className="text-sm text-muted-foreground mb-4">/resume</p>
              <ul className="space-y-2 text-sm text-left">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  No monthly commitment
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  ATS optimization
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  Job match analysis
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  Credits never expire
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant="outline"
                disabled={purchasing === "pay_as_you_go"}
                onClick={() => handlePurchase("pay_as_you_go")}
              >
                {purchasing === "pay_as_you_go" ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <CreditCard className="w-4 h-4 mr-2" />
                )}
                Add $10 Credits
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-1">Can I cancel anytime?</h4>
              <p className="text-sm text-muted-foreground">
                Yes! You can cancel your subscription at any time. Your access will continue until the end of your billing period.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">What happens to my credits if I upgrade?</h4>
              <p className="text-sm text-muted-foreground">
                Your Pay As You Go credits remain in your account and can be used alongside your subscription.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Do credits expire?</h4>
              <p className="text-sm text-muted-foreground">
                No, Pay As You Go credits never expire. Use them whenever you need.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Membership;
