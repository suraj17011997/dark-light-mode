import React from "react";

export const SEVERITY = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-blue-50 text-blue-700 border-blue-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export const STAGE_COLOR = {
  Submission: "bg-slate-100 text-slate-700 border-slate-200",
  "Market Clearance": "bg-violet-50 text-violet-700 border-violet-200",
  Quoting: "bg-sky-50 text-sky-700 border-sky-200",
  Proposal: "bg-cyan-50 text-cyan-700 border-cyan-200",
  Binding: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Issuance: "bg-amber-50 text-amber-700 border-amber-200",
  "Policy Checking": "bg-orange-50 text-orange-700 border-orange-200",
  Released: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export const DECISION_COLOR = {
  "Auto Clear": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Review Required": "bg-amber-50 text-amber-700 border-amber-200",
  Escalate: "bg-orange-50 text-orange-700 border-orange-200",
  "Block Release": "bg-red-50 text-red-700 border-red-200",
};

export function Badge({ children, variant = "neutral", className = "", testid }) {
  const variants = {
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
    severity: SEVERITY[children] || SEVERITY.Low,
    stage: STAGE_COLOR[children] || "bg-slate-100 text-slate-700 border-slate-200",
    decision: DECISION_COLOR[children] || "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span
      data-testid={testid}
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function KpiTile({ label, value, sub, trend, testid }) {
  return (
    <div className="border border-slate-200 bg-white p-5 rounded-md hover:border-slate-400 hover:shadow-sm transition-all" data-testid={testid}>
      <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
        {label}
      </div>
      <div className="font-heading text-4xl font-bold text-slate-900 mt-2 tracking-tight">
        {value}
      </div>
      {sub && <div className="text-xs text-slate-500 mt-1.5">{sub}</div>}
      {trend && (
        <div
          className={`text-xs mt-2 font-semibold ${
            trend.startsWith("+") ? "text-emerald-600" : "text-red-600"
          }`}
        >
          {trend}
        </div>
      )}
    </div>
  );
}

export function SectionTitle({ children, kicker, action }) {
  return (
    <div className="flex items-end justify-between mb-4">
      <div>
        {kicker && (
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-1">
            {kicker}
          </div>
        )}
        <h2 className="font-heading text-xl font-bold text-slate-900 tracking-tight">{children}</h2>
      </div>
      {action}
    </div>
  );
}

export function formatCurrency(n) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n}`;
}
