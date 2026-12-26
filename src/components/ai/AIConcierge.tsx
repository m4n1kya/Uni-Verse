import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, X, Send, Sparkles, Bot, Trash2, Copy, Check, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { readStorageJson, writeStorageJson } from "@/lib/storage";

interface CampusAction {
  label: string;
  path: string;
}

interface SmartResponse {
  content: string;
  action?: CampusAction;
}

const quickActions = [
  "What's my CGPA?",
  "Bus schedule today",
  "Faculty contacts",
  "Placement stats",
  "Food court menus",
  "Student Journey",
  "Emergency SOS",
];

const getSmartCampusResponse = (query: string): SmartResponse => {
  const lower = query.toLowerCase();

  if (lower.includes("sos") || lower.includes("emergency") || lower.includes("security") || lower.includes("ambulance") || lower.includes("escort")) {
    return {
      content: "🚨 Campus Emergency Dispatch (24×7):\n• Main Security Control Room: +91 755 292 1000\n• Campus Health & Ambulance: +91 755 292 1008\n• Late-Night Women's Safety Escort: +91 755 292 1012\nOpen the Transport Hub and click 'Transit SOS' for instant 1-tap dialing.",
      action: { label: "Open Transit SOS Directory", path: "/transport" }
    };
  }
  if (lower.includes("journey") || lower.includes("roadmap") || lower.includes("milestone") || lower.includes("degree") || lower.includes("year")) {
    return {
      content: "🗺️ Student Journey & Roadmaps: Track your 4-year undergraduate milestones, NPTEL certifications, and pin Role/Skill engineering roadmaps (Frontend, Backend, DevOps, AI/ML) in the Roadmap Hub.",
      action: { label: "Inspect Student Journey", path: "/journey" }
    };
  }

  if (lower.includes("cgpa") || lower.includes("gpa") || lower.includes("grade") || lower.includes("credit")) {
    return {
      content: "📊 CGPA Engine: Open the 'E-Books & Academic Hub' and toggle the CGPA Engine. Enter your earned grades (S=10, A=9, B=8, C=7...) with credit weights to compute your cumulative GPA and academic standing with distinction status.",
      action: { label: "Open CGPA Engine", path: "/ebooks" }
    };
  }
  if (lower.includes("bus") || lower.includes("shuttle") || lower.includes("transit") || lower.includes("transport")) {
    return {
      content: "🚌 Live Campus Shuttle Status:\n• Route A: Arriving in 3 mins at Main Gate (24 km/h)\n• Route B: On time (every 20 min from Hostels)\n• Route C: Campus Loop running continuously\nHead to the Transport Hub for live GPS waypoint tracking & driver contact directory.",
      action: { label: "Track Live Shuttles", path: "/transport" }
    };
  }
  if (lower.includes("faculty") || lower.includes("professor") || lower.includes("cabin") || lower.includes("teacher")) {
    return {
      content: "👨‍🏫 Faculty Directory: Access 120+ faculty records across BCE, SCAI, SASL, BAI, and SMEC departments. View cabin locations in AB1 & AB2, office hours, and book 1-on-1 consultation appointments.",
      action: { label: "Search Faculty Cabins", path: "/faculty" }
    };
  }
  if (lower.includes("placement") || lower.includes("career") || lower.includes("salary") || lower.includes("package") || lower.includes("job") || lower.includes("cutoff")) {
    return {
      content: "💼 Placement Intelligence 2024–25:\n• 450+ Offers Extended\n• Average Package: 12.5 LPA\n• Highest Package: 45.0 LPA\n• 85+ Recruiting Partners\nCheck the Career Hub to use the GPA eligibility predictor for dream company cutoffs!",
      action: { label: "Check Placement Cutoffs", path: "/career" }
    };
  }
  if (lower.includes("food") || lower.includes("cafeteria") || lower.includes("dining") || lower.includes("lunch") || lower.includes("dosa") || lower.includes("burger")) {
    return {
      content: "🍽️ Food Court Telemetry: Mayuri, Bistro, UnderBelly, and AB Dakshin are currently serving. Place contactless orders and receive instant pickup tokens (#TK-xxx).",
      action: { label: "Order at Food Court", path: "/food" }
    };
  }
  if (lower.includes("book") || lower.includes("library") || lower.includes("note") || lower.includes("pdf") || lower.includes("pyq") || lower.includes("exam") || lower.includes("study") || lower.includes("unit") || lower.includes("syllabus") || lower.includes("cse") || lower.includes("ece")) {
    return {
      content: "📚 Academic Study Strategy: Start with Unit-1/2 core definitions, practice solved PYQ derivations, and bookmark the subject to your Study Shelf for offline revision. Use the CGPA Engine tab to track target grades.",
      action: { label: "Browse Digital Books", path: "/ebooks" }
    };
  }

  return {
    content: "🎓 Uni-Verse Assistant: I can help you locate campus shuttle timings, faculty cabin allocations, cafeteria food specials, placement eligibility benchmarks, or lecture notes. What would you like to explore?",
    action: { label: "Explore Dashboard Hubs", path: "/" }
  };
};

interface ChatMessage {
  role: "user" | "ai";
  content: string;
  time: string;
  action?: CampusAction;
}

export function AIConcierge() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    readStorageJson<ChatMessage[]>("universe_copilot_chat", [
      {
        role: "ai",
        content: "Hey there! I'm your Uni-Verse campus copilot. Ask me about shuttle arrivals, faculty cabins, cafeteria specials, or placement cutoffs! 🎓",
        time: "Just now",
        action: { label: "Explore Platform Hubs", path: "/" },
      },
    ])
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isThinking, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    writeStorageJson("universe_copilot_chat", messages);
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const dispatchMessageRef = useRef<(q: string) => void>();

  useEffect(() => {
    const handleOpenCopilot = (event: Event) => {
      const customEvent = event as CustomEvent<{ query?: string }>;
      setIsOpen(true);
      if (customEvent.detail?.query) {
        dispatchMessageRef.current?.(customEvent.detail.query);
      }
    };

    window.addEventListener("universe:open-copilot", handleOpenCopilot);
    return () => window.removeEventListener("universe:open-copilot", handleOpenCopilot);
  }, []);

  const dispatchMessage = (queryText: string) => {
    if (!queryText.trim()) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: "user", content: queryText, time: timeStr }]);
    setMessage("");
    setIsThinking(true);

    setTimeout(() => {
      const resp = getSmartCampusResponse(queryText);
      setMessages(prev => [...prev, {
        role: "ai",
        content: resp.content,
        time: timeStr,
        action: resp.action
      }]);
      setIsThinking(false);
    }, 400);
  };

  dispatchMessageRef.current = dispatchMessage;

  const handleSend = () => {
    dispatchMessage(message);
  };

  const handleQuickAction = (action: string) => {
    dispatchMessage(action);
  };

  const handleCopy = (content: string, idx: number) => {
    navigator.clipboard?.writeText(content);
    setCopiedIndex(idx);
    toast({
      title: "Response Copied",
      description: "Copilot response copied to clipboard.",
    });
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  const handleClearChat = () => {
    const defaultMsg: ChatMessage[] = [
      { 
        role: "ai", 
        content: "Conversation cleared. How can I assist you across campus today? 🎓",
        time: "Just now",
        action: { label: "Explore Dashboard Hubs", path: "/" }
      }
    ];
    setMessages(defaultMsg);
    toast({
      title: "Chat Reset",
      description: "Conversation history cleared.",
    });
  };

  return (
    <>
      {/* Sleek Floating Launch Button */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Open Uni-Verse AI Assistant"
        aria-expanded={isOpen}
        title="Ask UniVerse Copilot"
        className={cn(
          "fixed bottom-24 right-4 md:bottom-6 md:right-6 z-50 w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-tr from-primary to-accent text-primary-foreground flex items-center justify-center transition-all duration-300 hover:scale-105 shadow-xl shadow-primary/30 hover:shadow-primary/50 border border-white/20 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          isOpen && "scale-0 opacity-0 pointer-events-none"
        )}
      >
        <Sparkles className="w-5 h-5 text-white" />
      </button>

      {/* Modern Sleek Chat Panel */}
      <div
        role={isOpen ? "dialog" : undefined}
        aria-label="UniVerse Copilot"
        className={cn(
          "fixed bottom-24 right-4 md:bottom-6 md:right-6 z-50 w-[calc(100vw-2rem)] md:w-96 h-[540px] max-h-[75vh] sleek-card overflow-hidden border border-white/10 shadow-2xl flex flex-col transition-all duration-300 transform bg-card/95 backdrop-blur-2xl",
          isOpen ? "scale-100 opacity-100" : "scale-90 opacity-0 pointer-events-none"
        )}
      >
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
        {/* Header */}
        <div className="flex items-center justify-between p-3.5 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary/25 to-accent/20 border border-primary/30 flex items-center justify-center">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-display font-semibold text-xs tracking-tight">UniVerse Copilot</h3>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </div>
              <p className="text-[10px] text-muted-foreground">Active Campus Intelligence</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleClearChat}
              title="Clear conversation"
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 scrollbar-hide">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "flex flex-col animate-fade-in group relative",
                msg.role === "user" ? "items-end" : "items-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm whitespace-pre-line relative",
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm shadow-primary/20 font-medium"
                    : "bg-white/[0.04] border border-white/[0.06] text-foreground rounded-bl-sm"
                )}
              >
                {msg.content}

                {/* Contextual Action Link */}
                {msg.action && (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      navigate(msg.action!.path);
                    }}
                    className="mt-2.5 pt-2 border-t border-white/10 w-full flex items-center justify-between text-[11px] font-semibold text-primary hover:text-primary-foreground hover:bg-primary/20 p-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{msg.action.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 px-1 mt-0.5">
                <span className="text-[9px] text-muted-foreground/60">
                  {msg.time}
                </span>
                {msg.role === "ai" && (
                  <button
                    onClick={() => handleCopy(msg.content, i)}
                    className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground p-0.5 cursor-pointer"
                    title="Copy response"
                  >
                    {copiedIndex === i ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Thinking Indicator */}
          {isThinking && (
            <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-white/[0.03] border border-white/5 w-fit animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }}></span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }}></span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        <div className="px-3 py-2 flex gap-1.5 overflow-x-auto scrollbar-hide border-t border-white/[0.04] bg-white/[0.01]">
          {quickActions.map((action) => (
            <button
              key={action}
              onClick={() => handleQuickAction(action)}
              className="px-2.5 py-1 text-[10px] font-semibold bg-white/[0.03] hover:bg-primary/15 hover:text-primary hover:border-primary/30 border border-white/[0.08] rounded-lg whitespace-nowrap transition-all cursor-pointer"
            >
              {action}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 border-t border-white/[0.08]">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask about shuttle, faculty, cutoffs, dining..."
              className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all text-foreground placeholder:text-muted-foreground/50"
            />
            <button
              onClick={handleSend}
              disabled={!message.trim() || isThinking}
              aria-label="Send message"
              className="w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-primary/25 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
