import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export const Logo = ({ size = "md", showText = true, className }: LogoProps) => {
  const sizes = {
    sm: { icon: "w-8 h-8", text: "text-lg" },
    md: { icon: "w-10 h-10", text: "text-xl" },
    lg: { icon: "w-12 h-12", text: "text-2xl" },
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn(
        sizes[size].icon,
        "rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600 flex items-center justify-center shadow-lg relative overflow-hidden"
      )}>
        {/* Circuit pattern */}
        <svg viewBox="0 0 40 40" className="w-full h-full p-1.5">
          <circle cx="20" cy="20" r="12" fill="none" stroke="white" strokeWidth="1.5" opacity="0.9"/>
          <path d="M12 16 L16 16 L20 12 L24 16 L28 16" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M14 24 L18 24 L22 28 L26 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="12" cy="16" r="2" fill="white"/>
          <circle cx="28" cy="16" r="2" fill="white"/>
          <circle cx="20" cy="12" r="2" fill="white"/>
          {/* Sparkle */}
          <path d="M30 8 L31 11 L34 12 L31 13 L30 16 L29 13 L26 12 L29 11 Z" fill="white" opacity="0.9"/>
        </svg>
      </div>
      {showText && (
        <span className={cn(
          sizes[size].text,
          "font-bold tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-purple-700 bg-clip-text text-transparent"
        )}>
          ApplyIQ
        </span>
      )}
    </div>
  );
};

export const LogoIcon = ({ className }: { className?: string }) => (
  <div className={cn(
    "w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600 flex items-center justify-center shadow-lg",
    className
  )}>
    <svg viewBox="0 0 40 40" className="w-full h-full p-1.5">
      <circle cx="20" cy="20" r="12" fill="none" stroke="white" strokeWidth="1.5" opacity="0.9"/>
      <path d="M12 16 L16 16 L20 12 L24 16 L28 16" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M14 24 L18 24 L22 28 L26 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="16" r="2" fill="white"/>
      <circle cx="28" cy="16" r="2" fill="white"/>
      <circle cx="20" cy="12" r="2" fill="white"/>
      <path d="M30 8 L31 11 L34 12 L31 13 L30 16 L29 13 L26 12 L29 11 Z" fill="white" opacity="0.9"/>
    </svg>
  </div>
);
