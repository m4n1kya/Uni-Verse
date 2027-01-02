import { ReactNode, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { AIConcierge } from "../ai/AIConcierge";
import {
  X,
  User,
  Mail,
  Lock,
  LogIn,
  LogOut,
  Plus,
  ShieldCheck,
  Search,
  Bell,
  Check,
  Clock,
  Bus,
  Coffee,
  BookOpen,
  Target,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { readStorageJson, writeStorageJson, removeStorageKey } from "@/lib/storage";

interface MainLayoutProps {
  children: ReactNode;
}

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Hubs & Portals" | "Campus Actions";
  path: string;
  icon: any;
}

interface CampusNotification {
  id: number;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  type: "transit" | "placement" | "dining" | "academic";
  actionPath: string;
}

const defaultCommands: CommandItem[] = [
  { id: "dash", title: "Campus Dashboard", subtitle: "Unified overview & live pulse", category: "Hubs & Portals", path: "/", icon: Compass },
  { id: "ebooks", title: "E-Books & Academic Hub", subtitle: "Course notes, unit PPTs & CGPA engine", category: "Hubs & Portals", path: "/ebooks", icon: BookOpen },
  { id: "faculty", title: "Faculty Directory", subtitle: "120+ professors, cabins & consultation booking", category: "Hubs & Portals", path: "/faculty", icon: Users },
  { id: "food", title: "Campus Food Court", subtitle: "Mayuri, Bistro, UnderBelly live menus & tokens", category: "Hubs & Portals", path: "/food", icon: Coffee },
  { id: "transport", title: "Transport Hub", subtitle: "Live GPS bus telemetry & driver directory", category: "Hubs & Portals", path: "/transport", icon: Bus },
  { id: "career", title: "Career & Placement Hub", subtitle: "Recruitment benchmarks & GPA eligibility predictor", category: "Hubs & Portals", path: "/career", icon: Target },
  { id: "journey", title: "Roadmap & Student Journey", subtitle: "4-year undergraduate milestone tracker", category: "Hubs & Portals", path: "/journey", icon: Sparkles },
  
  // Quick Actions
  { id: "act-gpa", title: "Calculate CGPA & Academic Distinction", subtitle: "10-point credit weighting calculator", category: "Campus Actions", path: "/ebooks", icon: BookOpen },
  { id: "act-bus", title: "Track Route A Shuttle Arrival", subtitle: "Arriving at Main Gate Security in 3m", category: "Campus Actions", path: "/transport", icon: Bus },
  { id: "act-sos", title: "Transit SOS & Safety Escort Hotlines", subtitle: "24×7 campus security, ambulance & patrol lines", category: "Campus Actions", path: "/transport", icon: ShieldCheck },
  { id: "act-food", title: "Order Contactless Meal Token", subtitle: "Express pickup counter token issuance", category: "Campus Actions", path: "/food", icon: Coffee },
  { id: "act-fac", title: "Book Faculty Consultation", subtitle: "Reserve 1-on-1 thesis & project guidance slot", category: "Campus Actions", path: "/faculty", icon: Users },
  { id: "act-jrn", title: "Inspect 4-Year Graduation Milestones", subtitle: "Toggle coursework & pin engineering roadmaps", category: "Campus Actions", path: "/journey", icon: Sparkles },
  { id: "act-cut", title: "Check Placement Cutoffs & Shortlist", subtitle: "View OA rounds, CTC filters & required CGPA", category: "Campus Actions", path: "/career", icon: Target },
];

const initialNotifications: CampusNotification[] = [
  {
    id: 1,
    title: "Route A Shuttle Approaching",
    message: "Bus TN 01 AB 1234 is 3 minutes away from Main Gate Terminal.",
    time: "2 mins ago",
    unread: true,
    type: "transit",
    actionPath: "/transport",
  },
  {
    id: 2,
    title: "Dream Placement Alert",
    message: "Microsoft & Google placement interview roadmaps are now live.",
    time: "1 hour ago",
    unread: true,
    type: "placement",
    actionPath: "/career",
  },
  {
    id: 3,
    title: "Food Court Express Specials",
    message: "Chef's specials ready at Mayuri and Bistro with 15-minute pickup.",
    time: "3 hours ago",
    unread: false,
    type: "dining",
    actionPath: "/food",
  },
];

export function MainLayout({ children }: MainLayoutProps) {
  const navigate = useNavigate();
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  
  // Persistent Auth State
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(
    () => !!readStorageJson<{ email: string } | null>("universe_auth_user", null)
  );

  const [userEmail, setUserEmail] = useState(
    () => readStorageJson<{ email: string } | null>("universe_auth_user", null)?.email || ""
  );

  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");

  // Global Command Palette State
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const commandInputRef = useRef<HTMLInputElement>(null);
  const commandListRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);

  // Notification Center State
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<CampusNotification[]>(() =>
    readStorageJson<CampusNotification[]>("universe_campus_notifications", initialNotifications)
  );

  useEffect(() => {
    writeStorageJson("universe_campus_notifications", notifications);
  }, [notifications]);

  useEffect(() => {
    if (!isNotificationsOpen && !isProfileDropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (topBarRef.current && !topBarRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isNotificationsOpen, isProfileDropdownOpen]);

  // Global Keyboard Shortcuts (Ctrl+K / Cmd+K and Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsCommandOpen(false);
        setIsNotificationsOpen(false);
        setIsSignInModalOpen(false);
        setIsProfileDropdownOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isCommandOpen) {
      setCommandQuery("");
      setSelectedIdx(0);
      setTimeout(() => commandInputRef.current?.focus(), 50);
    }
  }, [isCommandOpen]);

  useEffect(() => {
    if (!isCommandOpen) return;
    const activeItem = commandListRef.current?.children[selectedIdx] as HTMLElement | undefined;
    activeItem?.scrollIntoView({ block: "nearest" });
  }, [selectedIdx, isCommandOpen]);

  const filteredCommands = defaultCommands.filter((cmd) =>
    cmd.title.toLowerCase().includes(commandQuery.toLowerCase()) ||
    cmd.subtitle.toLowerCase().includes(commandQuery.toLowerCase()) ||
    cmd.category.toLowerCase().includes(commandQuery.toLowerCase())
  );

  const executeCommand = (cmd: CommandItem) => {
    setIsCommandOpen(false);
    navigate(cmd.path);
  };

  const handleCommandKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((prev) => (prev + 1) % (filteredCommands.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((prev) => (prev - 1 + filteredCommands.length) % (filteredCommands.length || 1));
    } else if (e.key === "Enter" && filteredCommands[selectedIdx]) {
      e.preventDefault();
      executeCommand(filteredCommands[selectedIdx]);
    }
  };

  const handleSignOut = () => {
    setIsUserLoggedIn(false);
    setUserEmail("");
    setIsProfileDropdownOpen(false);
    removeStorageKey("universe_auth_user");
    toast.success("Successfully signed out!");
  };

  const getInitials = (email: string) => (email ? email.charAt(0).toUpperCase() : "U");

  const getFirstName = (email: string) => {
    if (!email) return "User";
    const namePart = email.split("@")[0].split(".")[0].replace(/[0-9]/g, "");
    return namePart.charAt(0).toUpperCase() + namePart.slice(1);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      toast.error("Please enter both email and password.");
      return;
    }
    // Simulate persistent authentication
    setIsUserLoggedIn(true);
    setUserEmail(emailInput);
    setIsSignInModalOpen(false);
    writeStorageJson("universe_auth_user", { email: emailInput, signedInAt: Date.now() });
    toast.success(`Welcome back, ${getFirstName(emailInput)}!`);
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success("All campus notifications marked as read.");
  };

  const handleNotificationClick = (item: CampusNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    setIsNotificationsOpen(false);
    navigate(item.actionPath);
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="flex min-h-screen w-full bg-background selection:bg-primary/25">
      <Sidebar />
      <main className="flex-1 pb-20 md:pb-0 overflow-x-hidden relative bg-[radial-gradient(ellipse_at_top,hsl(238_85%_65%/0.045),transparent_55%)]">
        {/* Sleek Top Navigation Action Bar */}
        <div ref={topBarRef} className="absolute top-4 right-4 md:top-6 md:right-6 z-[60] flex items-center gap-2.5 animate-fade-in">
          {/* Quick Omnisearch Command Palette Trigger */}
          <button
            onClick={() => setIsCommandOpen(true)}
            aria-label="Search Uni-Verse (Ctrl+K)"
            className="h-9 nav-glass-bar px-3.5 rounded-2xl flex items-center gap-2 shadow-lg border border-white/10 text-muted-foreground hover:text-foreground text-xs transition-all hover:border-white/20 hover:bg-white/[0.05] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Search className="w-3.5 h-3.5 text-primary" />
            <span className="hidden sm:inline font-medium">Search Uni-Verse...</span>
            <kbd className="hidden sm:inline-flex text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded border border-white/10 text-muted-foreground">
              ⌘K
            </kbd>
          </button>

          {/* Campus Alerts & Notification Center */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen);
                setIsProfileDropdownOpen(false);
              }}
              aria-label="Campus Notifications"
              aria-expanded={isNotificationsOpen}
              className="w-9 h-9 rounded-2xl nav-glass-bar border border-white/10 hover:border-white/20 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary ring-2 ring-background animate-pulse" />
              )}
            </button>

            {/* Notification Flyout */}
            {isNotificationsOpen && (
              <div className="absolute top-12 right-0 w-80 md:w-96 sleek-card overflow-hidden border border-white/10 shadow-2xl flex flex-col p-3 z-[70] animate-scale-in origin-top-right bg-card/95 backdrop-blur-2xl">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold text-xs tracking-tight">Campus Advisories</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-md bg-primary/20 text-primary border border-primary/30">
                        {unreadCount} New
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-[10px] text-primary hover:underline font-medium cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-hide">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleNotificationClick(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleNotificationClick(item);
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        item.unread
                          ? "bg-primary/5 border-primary/20 hover:border-primary/40"
                          : "bg-white/[0.02] border-white/5 hover:border-white/10 opacity-75"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1 gap-2">
                        <span className="font-semibold text-foreground text-[11px] flex items-center gap-1.5">
                          {item.unread && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                          {item.title}
                        </span>
                        <span className="text-[9px] text-muted-foreground flex items-center gap-1 font-mono shrink-0">
                          <Clock className="w-2.5 h-2.5" />
                          {item.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">{item.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile / Sign In Section */}
          {isUserLoggedIn ? (
            <div className="relative">
              <button
                aria-label="Toggle profile menu"
                aria-expanded={isProfileDropdownOpen}
                onClick={() => {
                  setIsProfileDropdownOpen(!isProfileDropdownOpen);
                  setIsNotificationsOpen(false);
                }}
                className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-primary to-accent hover:brightness-110 flex items-center justify-center text-primary-foreground text-sm font-semibold shadow-lg transition-all border border-white/20 focus:border-primary/50 select-none cursor-pointer"
              >
                {getInitials(userEmail)}
              </button>

              {isProfileDropdownOpen && (
                <div className="absolute top-12 right-0 w-80 md:w-[22rem] sleek-card overflow-hidden border border-white/10 shadow-2xl flex flex-col p-2 z-[70] animate-scale-in origin-top-right bg-card/95 backdrop-blur-2xl">
                  <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
                  <div className="p-4 flex flex-col items-center relative">
                    <button
                      onClick={() => setIsProfileDropdownOpen(false)}
                      className="absolute top-2 right-2 p-1.5 hover:bg-white/10 rounded-full transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <p className="text-sm font-semibold text-foreground tracking-tight mt-1">{userEmail}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 mb-5 font-medium">
                      Managed by {userEmail.split("@")[1] || "vitbhopal.ac.in"}
                    </p>

                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-primary-foreground text-2xl font-bold shadow-md mb-3 border-2 border-white/20">
                      {getInitials(userEmail)}
                    </div>

                    <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">
                      Hi, {getFirstName(userEmail)}!
                    </h2>

                    <button className="px-5 py-2 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-primary transition-all shadow-sm">
                      Campus Student Profile
                    </button>
                  </div>

                  <div className="flex bg-muted/30 rounded-2xl overflow-hidden border border-white/5 mx-2 mb-2 p-1">
                    <button
                      onClick={handleSignOut}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 hover:bg-destructive/10 transition-colors rounded-xl text-xs font-medium text-destructive cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-3 py-2 text-[10px] text-muted-foreground font-medium">
                    <span className="text-primary font-mono">v2.8 Live</span>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/40"></span>
                    <span>Encrypted Session</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setIsSignInModalOpen(true)}
              className="h-9 px-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl font-semibold text-xs shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-1.5 cursor-pointer border border-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
          )}
        </div>

        {children}
      </main>
      <BottomNav />
      <AIConcierge />

      {/* Global Command Palette Dialog */}
      {isCommandOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global Uni-Verse Command Palette"
          onClick={() => setIsCommandOpen(false)}
          className="fixed inset-0 z-[120] bg-background/80 backdrop-blur-md flex items-start justify-center p-4 pt-16 md:pt-24"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="sleek-card relative w-full max-w-xl animate-scale-in border border-white/10 shadow-2xl bg-card/95 backdrop-blur-2xl overflow-hidden"
          >
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
            <div className="p-4 border-b border-white/[0.08] flex items-center gap-3">
              <Search className="w-4 h-4 text-primary shrink-0" />
              <input
                ref={commandInputRef}
                type="text"
                placeholder="Type a command or search portals, buses, cutoffs..."
                value={commandQuery}
                onChange={(e) => {
                  setCommandQuery(e.target.value);
                  setSelectedIdx(0);
                }}
                onKeyDown={handleCommandKeyDown}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none font-medium"
              />
              {commandQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setCommandQuery("");
                    setSelectedIdx(0);
                    commandInputRef.current?.focus();
                  }}
                  aria-label="Clear command query"
                  className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/[0.05] hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => setIsCommandOpen(false)}
                aria-label="Close command palette"
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              ref={commandListRef}
              role="listbox"
              aria-label="Command palette results"
              className="max-h-80 overflow-y-auto p-2 space-y-1 scrollbar-hide"
            >
              {filteredCommands.map((cmd, i) => (
                <div
                  key={cmd.id}
                  role="option"
                  aria-selected={selectedIdx === i}
                  onMouseEnter={() => setSelectedIdx(i)}
                  onClick={() => executeCommand(cmd)}
                  className={`p-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                    selectedIdx === i
                      ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                      : "hover:bg-white/[0.04] text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                        selectedIdx === i
                          ? "bg-primary-foreground/15 border-white/20 text-primary-foreground"
                          : "bg-white/[0.03] border-white/10 text-primary"
                      }`}
                    >
                      <cmd.icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-xs truncate">{cmd.title}</p>
                      <p
                        className={`text-[10px] truncate ${
                          selectedIdx === i ? "text-primary-foreground/80" : "text-muted-foreground"
                        }`}
                      >
                        {cmd.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                        selectedIdx === i
                          ? "bg-primary-foreground/15 border-white/20 text-primary-foreground"
                          : "bg-white/[0.03] border-white/10 text-muted-foreground"
                      }`}
                    >
                      {cmd.category === "Hubs & Portals" ? "Hub" : "Action"}
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 shrink-0 ${
                        selectedIdx === i ? "text-primary-foreground" : "text-muted-foreground"
                      }`}
                    />
                  </div>
                </div>
              ))}

              {filteredCommands.length === 0 && (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  No commands or portals found matching "{commandQuery}".
                </div>
              )}
            </div>

            <div className="p-2.5 border-t border-white/[0.06] bg-white/[0.01] flex items-center justify-between text-[10px] text-muted-foreground">
              <span>Navigate with <kbd className="font-mono bg-white/10 px-1 rounded">↑</kbd> <kbd className="font-mono bg-white/10 px-1 rounded">↓</kbd></span>
              <span>Execute with <kbd className="font-mono bg-white/10 px-1 rounded">↵</kbd></span>
              <span>Dismiss with <kbd className="font-mono bg-white/10 px-1 rounded">esc</kbd></span>
            </div>
          </div>
        </div>
      )}

      {/* Modern Sleek Sign In Modal */}
      {isSignInModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Student Sign In"
          onClick={() => setIsSignInModalOpen(false)}
          className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="sleek-card overflow-hidden w-full max-w-md p-6 md:p-8 animate-scale-in relative border border-white/10 shadow-2xl bg-card/95 backdrop-blur-2xl"
          >
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
            <button
              aria-label="Close modal"
              onClick={() => setIsSignInModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/10 text-primary flex items-center justify-center mx-auto mb-3 border border-primary/25 shadow-inner">
                <User className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display font-bold text-2xl text-foreground tracking-tight">Student Sign In</h2>
              <p className="text-muted-foreground text-xs mt-1">Authenticate with your campus credentials</p>
            </div>

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  College Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="student@college.edu"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all text-sm font-medium placeholder:text-muted-foreground/50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all text-sm font-medium placeholder:text-muted-foreground/50"
                    required
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm rounded-xl transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Sign In Securely
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
