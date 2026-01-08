import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/layout/Navbar";
import { Logo } from "@/components/Logo";
import {
  Sparkles,
  Target,
  Zap,
  Shield,
  Rocket,
  Users,
  Star,
  Check,
} from "lucide-react";

const Landing = () => {
  const features = [
    {
      icon: Sparkles,
      title: "AI-Powered Resume",
      description: "Generate tailored resumes that pass ATS systems with 95% accuracy",
    },
    {
      icon: Target,
      title: "Job Matching",
      description: "Smart algorithms match your profile with perfect job opportunities",
    },
    {
      icon: Zap,
      title: "Auto Apply",
      description: "Apply to hundreds of jobs automatically across multiple platforms",
    },
    {
      icon: Shield,
      title: "Interview Prep",
      description: "Practice with AI mock interviews and get instant feedback",
    },
  ];

  const pricing = [
    {
      name: "Starter",
      price: "₹0",
      period: "forever",
      features: [
        "5 AI Resume Generations",
        "Basic ATS Templates",
        "Job Match Score",
        "Email Support",
      ],
    },
    {
      name: "Professional",
      price: "₹59",
      period: "per month",
      features: [
        "Unlimited AI Resumes",
        "Premium Templates",
        "Auto-Apply to 100 Jobs/mo",
        "Interview Prep AI",
        "Priority Support",
        "LinkedIn Integration",
      ],
      popular: true,
    },
    {
      name: "Enterprise",
      price: "₹299",
      period: "per month",
      features: [
        "Everything in Pro",
        "Unlimited Auto-Apply",
        "Personal Career Coach",
        "Custom Branding",
        "API Access",
        "Dedicated Support",
      ],
    },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Software Engineer",
      image: "SJ",
      content:
        "ApplyIQ helped me land my dream job in just 2 weeks! The AI-generated resumes are incredible.",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Product Manager",
      image: "MC",
      content:
        "The auto-apply feature saved me countless hours. I got 10x more interviews than before.",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Marketing Director",
      image: "ER",
      content:
        "Interview prep feature is a game-changer. I felt so confident during my interviews.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-primary-light/10">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 bg-primary-light/30 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6 animate-float">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Career Automation Platform</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Land Your Dream Job with{" "}
            <span className="text-gradient-primary">AI Automation</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Create perfect resumes, auto-apply to thousands of jobs, and ace interviews
            with our AI-powered career platform. Get hired 10x faster.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register">
              <Button variant="hero" size="xl" className="w-full sm:w-auto">
                <Rocket className="w-5 h-5" />
                Start Free Trial
              </Button>
            </Link>
            <Link to="/#features">
              <Button variant="outline" size="xl" className="w-full sm:w-auto">
                Learn More
              </Button>
            </Link>
          </div>

          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-success" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-success" />
              <span>95% ATS Pass Rate</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-success" />
              <span>10,000+ Success Stories</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-background">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to accelerate your job search
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="border-2 hover:border-primary hover:shadow-lg transition-all duration-300"
              >
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-muted-foreground">
              Choose the plan that fits your career goals
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {pricing.map((plan, index) => (
              <Card
                key={index}
                className={`relative ${
                  plan.popular
                    ? "border-primary border-2 shadow-lg scale-105"
                    : "border-2"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground text-sm font-semibold px-4 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardContent className="pt-8">
                  <h3 className="font-bold text-2xl mb-2">{plan.name}</h3>
                  <div className="mb-6">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground ml-2">/ {plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/register">
                    <Button
                      variant={plan.popular ? "hero" : "outline"}
                      className="w-full"
                      size="lg"
                    >
                      Get Started
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 px-4 bg-background">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Loved by Job Seekers</h2>
            <p className="text-xl text-muted-foreground">
              Join thousands who landed their dream jobs
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-2">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-sm mb-6 leading-relaxed">{testimonial.content}</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                      {testimonial.image}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <Card className="bg-gradient-to-r from-primary to-primary-glow border-0 text-primary-foreground">
            <CardContent className="py-16 text-center">
              <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Career?</h2>
              <p className="text-xl mb-8 opacity-90">
                Join 10,000+ professionals who landed their dream jobs with ApplyIQ
              </p>
              <Link to="/register">
                <Button variant="accent" size="xl">
                  <Users className="w-5 h-5" />
                  Start Your Free Trial
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-sidebar border-t border-sidebar-border py-12 px-4">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center mb-4">
            <Logo size="md" />
          </div>
          <p className="text-sm text-sidebar-foreground/70">
            © 2024 ApplyIQ. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
