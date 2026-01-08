import { useState } from "react";
import { NavLink } from "@/components/NavLink";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo, LogoIcon } from "@/components/Logo";
import {
  LayoutDashboard,
  UserCircle,
  FileText,
  Briefcase,
  MessageSquare,
  History,
  Sparkles,
  LogOut,
  Menu,
  X,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { TokenManager } from "@/lib/api";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: UserCircle, label: "Master Profile", path: "/profile" },
  { icon: FileText, label: "Job Description", path: "/jd-input" },
  { icon: Sparkles, label: "Resume Builder", path: "/resume-builder" },
  { icon: History, label: "Resume History", path: "/resume-history" },
  { icon: Briefcase, label: "Applications", path: "/applications" },
  { icon: MessageSquare, label: "Mock Interview", path: "/interview-prep" },
  { icon: CreditCard, label: "Membership", path: "/membership" },
];

const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    TokenManager.clearTokens();
    if (onNavigate) onNavigate();
    navigate("/login");
  };

  return (
    <>
      <div className="p-6 border-b border-sidebar-border">
        <Logo size="lg" />
      </div>
      
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item, index) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-300 hover:translate-x-1 group"
            activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-sm"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <item.icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
            <span className="text-sm font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs text-sidebar-foreground/60 font-medium">Theme</span>
          <ThemeToggle />
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-300"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-3" />
          <span className="text-sm font-medium">Logout</span>
        </Button>
      </div>
    </>
  );
};

export const DashboardSidebar = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-16 bg-sidebar border-b border-sidebar-border flex items-center justify-between px-4">
        <Logo size="md" />
        
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 bg-sidebar">
            <div className="flex flex-col h-full">
              <SidebarContent onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-sidebar border-r border-sidebar-border flex-col h-screen sticky top-0">
        <SidebarContent />
      </aside>
    </>
  );
};
