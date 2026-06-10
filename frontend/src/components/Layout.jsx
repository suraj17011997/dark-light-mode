import React from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LayoutDashboard,
  GitBranch,
  FileSearch,
  ShieldAlert,
  Files,
  Inbox,
  Settings,
  Bell,
  Search,
  ChevronRight,
  Target,
  Calculator,
  ShieldCheck,
  FileSignature,
  Layers,
  Send,
  BookOpen,
  FileText,
  Plug,
  Building2,
} from "lucide-react";

const navSections = [
  {
    label: "Overview",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard, testid: "nav-dashboard" },
      { to: "/pipeline", label: "Lifecycle Pipeline", icon: GitBranch, testid: "nav-pipeline" },
      { to: "/policies", label: "Policies", icon: Files, testid: "nav-policies" },
    ],
  },
  {
    label: "Lifecycle Workbenches",
    items: [
      { to: "/submissions", label: "Submission & Intake", icon: Inbox, testid: "nav-submissions" },
      { to: "/market-clearance", label: "Market Clearance", icon: Target, testid: "nav-market-clearance" },
      { to: "/quoting", label: "Quoting & Rating", icon: Calculator, testid: "nav-quoting" },
      { to: "/proposal", label: "Proposal", icon: FileSignature, testid: "nav-proposal" },
      { to: "/binding", label: "Binding", icon: ShieldCheck, testid: "nav-binding" },
      { to: "/issuance", label: "Policy Issuance", icon: Layers, testid: "nav-issuance" },
      { to: "/checking", label: "Policy Checking", icon: FileSearch, testid: "nav-checking" },
      { to: "/release", label: "Release & Delivery", icon: Send, testid: "nav-release" },
    ],
  },
  {
    label: "Operations",
    items: [
      { to: "/exceptions", label: "Exceptions", icon: ShieldAlert, testid: "nav-exceptions" },
      { to: "/reports", label: "Reports & Audit", icon: FileText, testid: "nav-reports" },
    ],
  },
  {
    label: "Configuration",
    items: [
      { to: "/carriers", label: "Carriers", icon: Building2, testid: "nav-carriers" },
      { to: "/validation-rules", label: "Validation Rules", icon: BookOpen, testid: "nav-validation-rules" },
      { to: "/integrations", label: "Integrations", icon: Plug, testid: "nav-integrations" },
    ],
  },
];

const Crumbs = () => {
  const loc = useLocation();
  const parts = loc.pathname.split("/").filter(Boolean);
  return (
    <div className="flex items-center gap-1.5 text-xs text-slate-500" data-testid="breadcrumbs">
      <span className="text-slate-400">APEX</span>
      <ChevronRight className="w-3 h-3 text-slate-300" />
      <span className="text-slate-700 font-medium">
        {parts.length ? parts[0].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Dashboard"}
      </span>
      {parts.length > 1 && <ChevronRight className="w-3 h-3 text-slate-300" />}
      {parts.length > 1 && (
        <span className="font-mono-data text-slate-700">{parts.slice(1).join(" / ")}</span>
      )}
    </div>
  );
};

export default function Layout() {
  const nav = useNavigate();
  const handleSearch = (e) => {
    if (e.key === "Enter" && e.target.value.trim()) {
      nav(`/policies?q=${encodeURIComponent(e.target.value.trim())}`);
      e.target.value = "";
    }
  };
  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 text-slate-300 flex flex-col fixed inset-y-0 left-0 z-40" data-testid="sidebar">
        <div className="px-5 py-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-white text-slate-950 grid place-items-center font-heading font-black text-sm">
              AX
            </div>
            <div>
              <div className="font-heading font-bold text-white text-sm tracking-tight">APEX UNDERWRITING</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest">Policy Operations Platform</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
          {navSections.map((section) => (
            <div key={section.label}>
              <div className="text-[10px] uppercase tracking-widest text-slate-500 px-3 py-1.5 font-semibold">
                {section.label}
              </div>
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    data-testid={item.testid}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                        isActive
                          ? "bg-slate-800 text-white"
                          : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="font-medium">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-3 py-3 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-slate-900">
            <div className="w-8 h-8 rounded-full bg-slate-700 grid place-items-center text-white text-xs font-semibold">
              SC
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white">Sarah Chen</div>
              <div className="text-[10px] text-slate-500">Senior Underwriter</div>
            </div>
            <Settings className="w-4 h-4 text-slate-500" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 sticky top-0 z-30">
          <Crumbs />
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-md text-xs text-slate-500 w-72">
              <Search className="w-3.5 h-3.5" />
              <input
                placeholder="Search policies, insureds, exceptions..."
                className="bg-transparent outline-none flex-1 text-slate-700 placeholder:text-slate-400"
                onKeyDown={handleSearch}
                data-testid="global-search"
              />
              <kbd className="text-[10px] bg-white border border-slate-200 px-1.5 rounded">⏎</kbd>
            </div>
            <button
              onClick={() => toast.info("3 new exceptions, 2 escalations awaiting review", { description: "Notification center coming soon" })}
              className="p-2 hover:bg-slate-100 rounded-md relative"
              data-testid="notifications-btn"
            >
              <Bell className="w-4 h-4 text-slate-600" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
            </button>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
