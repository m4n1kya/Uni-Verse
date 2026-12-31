import { Link, useLocation } from "react-router-dom";
import {
  BookOpen,
  Bus,
  UtensilsCrossed,
  Users,
  Home,
  Target,
  Map,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: BookOpen, label: "Books", path: "/ebooks" },
  { icon: Users, label: "Faculty", path: "/faculty" },
  { icon: UtensilsCrossed, label: "Food", path: "/food" },
  { icon: Bus, label: "Transit", path: "/transport" },
  { icon: Map, label: "Journey", path: "/journey" },
  { icon: Target, label: "Career", path: "/career" },
];

/**
 * Bottom navigation bar for mobile devices.
 * Sticky at the bottom of the viewport with modern frosted glass.
 */
export function BottomNav() {
  const location = useLocation();

  return (
    <nav 
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/85 backdrop-blur-2xl border-t border-white/[0.08] shadow-[0_-10px_30px_rgba(0,0,0,0.65)] safe-area-bottom select-none"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
      <div className="flex items-center justify-around py-1.5 px-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all duration-200 relative min-w-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isActive
                  ? "text-primary font-semibold bg-primary/10 border border-primary/20 shadow-sm shadow-primary/15"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <span className="absolute -top-0.5 w-4 h-[2px] rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
              )}
              <item.icon className={cn("w-[18px] h-[18px] transition-transform duration-200", isActive && "scale-105 drop-shadow-[0_0_8px_hsl(var(--primary)/0.6)]")} />
              <span className="text-[10px] font-medium tracking-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
