import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Badge, KpiTile, SectionTitle, formatCurrency } from "../components/atoms";
import { TrendingUp, ArrowUpRight, Activity } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const SEVERITY_BAR = {
  Critical: "bg-red-500",
  High: "bg-orange-500",
  Medium: "bg-amber-500",
  Low: "bg-blue-500",
};

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [pipeline, setPipeline] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    api.kpis().then(setKpis);
    api.pipeline().then(setPipeline);
  }, []);

  if (!kpis) {
    return (
      <div className="p-8 text-slate-400 text-sm" data-testid="dashboard-loading">
        Loading operations data…
      </div>
    );
  }

  const sevTotal = Object.values(kpis.severity_counts).reduce((a, b) => a + b, 0);
  const maxPipeline = Math.max(...pipeline.map((p) => p.count), 1);

  return (
    <div className="p-8" data-testid="dashboard-page">
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
            Operations Center / Q1 2026
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900" data-testid="page-title">
            Underwriting Operations
          </h1>
          <p className="text-sm text-slate-500 mt-2 max-w-2xl">
            Real-time view of policy lifecycle health, AI-driven exceptions, and processor throughput across all books.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toast.success("Report queued", { description: "Q1 2026 operations report will arrive in your inbox shortly." })}
            className="px-3 py-2 text-sm bg-white border border-slate-200 hover:bg-slate-50 rounded-md font-medium"
            data-testid="export-report-btn"
          >
            Export report
          </button>
          <Link to="/checking" className="px-3 py-2 text-sm bg-slate-900 text-white hover:bg-slate-800 rounded-md font-medium flex items-center gap-1.5" data-testid="open-workbench-btn">
            Open Workbench <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <button onClick={() => nav("/policies")} className="text-left" data-testid="kpi-link-policies">
          <KpiTile testid="kpi-total-policies" label="Active policies" value={kpis.total_policies} sub="Across CGL, Auto, Property, WC" trend="+4 this week" />
        </button>
        <button onClick={() => nav("/release")} className="text-left" data-testid="kpi-link-premium">
          <KpiTile testid="kpi-premium" label="Premium written YTD" value={formatCurrency(kpis.premium_written)} sub="Bound + Issued + Released" trend="+12.4% vs Q4" />
        </button>
        <button onClick={() => nav("/checking")} className="text-left" data-testid="kpi-link-autoclear">
          <KpiTile testid="kpi-auto-clear" label="Auto-clear rate" value={`${kpis.auto_clear_rate}%`} sub="Policies passing without review" trend="+3.1pp" />
        </button>
        <button onClick={() => nav("/pipeline")} className="text-left" data-testid="kpi-link-cycle">
          <KpiTile testid="kpi-cycle" label="Avg cycle time" value={`${kpis.avg_cycle_days}d`} sub="Submission → Release" trend="-0.8d" />
        </button>
      </div>

      {/* Pipeline + Severity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-md p-6">
          <SectionTitle kicker="Workflow distribution" action={<Link to="/pipeline" className="text-xs text-slate-600 hover:text-slate-900 font-medium" data-testid="view-pipeline-link">View pipeline →</Link>}>
            Policies by lifecycle stage
          </SectionTitle>
          <div className="space-y-3" data-testid="pipeline-distribution">
            {pipeline.map((s) => (
              <button
                key={s.stage}
                onClick={() => nav(`/policies?stage=${encodeURIComponent(s.stage)}`)}
                className="w-full flex items-center gap-4 text-left hover:bg-slate-50 -mx-2 px-2 py-1 rounded transition-colors"
                data-testid={`pipeline-stage-${s.stage.replace(/\s+/g, '-')}`}
              >
                <div className="w-36 text-sm text-slate-700 font-medium">{s.stage}</div>
                <div className="flex-1 h-7 bg-slate-50 rounded-sm relative overflow-hidden">
                  <div
                    className="h-full bg-slate-900 transition-all"
                    style={{ width: `${(s.count / maxPipeline) * 100}%` }}
                  />
                </div>
                <div className="w-10 text-right font-mono-data text-sm font-semibold text-slate-900">
                  {s.count}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-6">
          <SectionTitle kicker="Exception health">Discrepancies by severity</SectionTitle>
          <div className="space-y-4" data-testid="severity-breakdown">
            {Object.entries(kpis.severity_counts).map(([sev, count]) => (
              <div key={sev}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="severity">{sev}</Badge>
                  </div>
                  <div className="font-mono-data text-sm font-semibold">{count}</div>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${SEVERITY_BAR[sev]}`}
                    style={{ width: `${sevTotal ? (count / sevTotal) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Decision engine */}
      <div className="bg-white border border-slate-200 rounded-md p-6 mb-8">
        <SectionTitle kicker="Policy checking" action={<div className="flex items-center gap-1.5 text-xs text-emerald-700"><Activity className="w-3.5 h-3.5" />Agents online</div>}>
          Decision engine outcomes
        </SectionTitle>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="decision-outcomes">
          {[
            { label: "Auto Clear", value: kpis.auto_clear, color: "bg-emerald-500" },
            { label: "Review Required", value: kpis.review_required, color: "bg-amber-500" },
            { label: "Escalate", value: kpis.escalated, color: "bg-orange-500" },
            { label: "Block Release", value: kpis.blocked, color: "bg-red-500" },
          ].map((d) => (
            <div key={d.label} className="border border-slate-100 rounded-md p-4 relative overflow-hidden">
              <div className={`absolute top-0 left-0 w-full h-1 ${d.color}`} />
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mt-1">
                {d.label}
              </div>
              <div className="font-heading text-3xl font-bold mt-1 text-slate-900">{d.value}</div>
              <div className="text-[11px] text-slate-500 mt-1">policies</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent activity placeholder */}
      <div className="bg-white border border-slate-200 rounded-md p-6">
        <SectionTitle kicker="Activity">Recent agent runs</SectionTitle>
        <div className="text-sm text-slate-500" data-testid="recent-activity">
          AI agents validated <span className="font-mono-data font-semibold text-slate-900">{kpis.total_policies}</span> policies this period.
          Open the Workbench to inspect specific discrepancies.
        </div>
      </div>
    </div>
  );
}
