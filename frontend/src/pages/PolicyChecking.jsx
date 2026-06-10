import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Bot,
  Sparkles,
  Play,
  ArrowLeft,
  X,
  Loader2,
  ChevronRight,
  Download,
  Layers,
  Search,
  Scale,
  ListChecks,
  ShieldCheck,
  AlertOctagon,
  Wrench,
  Database,
} from "lucide-react";

const AGENTS = {
  "Retrieval Agent": {
    icon: Download,
    role: "Fetches policy artifact package",
    inputs: ["Issued policy PDF", "Source documents"],
    outputs: (n) => [`${n} documents retrieved`],
    color: "bg-sky-50 text-sky-700 border-sky-200",
  },
  "Classification Agent": {
    icon: Layers,
    role: "Classifies document type per artifact",
    inputs: ["4 raw documents"],
    outputs: () => ["Binder", "ACORD 125", "Rating Worksheet", "Declarations"],
    color: "bg-violet-50 text-violet-700 border-violet-200",
  },
  "Extraction Agent": {
    icon: Search,
    role: "Extracts structured fields from documents",
    inputs: ["Classified documents"],
    outputs: () => ["142 fields extracted", "11 domains"],
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  "Source-of-Truth Agent": {
    icon: Scale,
    role: "Determines authoritative source per field",
    inputs: ["Extracted fields", "LOB ruleset"],
    outputs: () => ["142 source-of-truth assignments"],
    color: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  "Validation Agent": {
    icon: ListChecks,
    role: "Compares issued values to source of truth",
    inputs: ["Source-of-truth mappings", "Issued values"],
    outputs: () => ["87 rules executed", "78 pass · 9 fail"],
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  "Compliance Agent": {
    icon: ShieldCheck,
    role: "Verifies state forms and regulatory mandates",
    inputs: ["Issued forms list", "State requirements"],
    outputs: () => ["3 state forms verified", "0 compliance gaps"],
    color: "bg-blue-50 text-blue-700 border-blue-200",
  },
  "Exception Agent": {
    icon: AlertOctagon,
    role: "Groups & prioritizes discrepancies",
    inputs: ["Failed validations"],
    outputs: () => ["9 exceptions ranked"],
    color: "bg-amber-50 text-amber-700 border-amber-200",
  },
  "Resolution Agent": {
    icon: Wrench,
    role: "Suggests remediation per discrepancy",
    inputs: ["Exception package"],
    outputs: () => ["9 remediation paths"],
    color: "bg-orange-50 text-orange-700 border-orange-200",
  },
  "Audit Agent": {
    icon: Database,
    role: "Persists immutable audit record",
    inputs: ["Full agent trace"],
    outputs: () => ["1 audit record written"],
    color: "bg-slate-50 text-slate-700 border-slate-200",
  },
};

function decisionBg(d) {
  if (d === "Auto Clear") return "bg-emerald-50 border-emerald-200 text-emerald-900";
  if (d === "Review Required") return "bg-amber-50 border-amber-200 text-amber-900";
  if (d === "Escalate") return "bg-orange-50 border-orange-200 text-orange-900";
  if (d === "Block Release") return "bg-red-50 border-red-200 text-red-900";
  return "bg-slate-50 border-slate-200 text-slate-700";
}

export default function PolicyChecking() {
  const { id } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("discrepancies");
  const [docTab, setDocTab] = useState("declarations");
  const [running, setRunning] = useState(false);
  const [revealedAgents, setRevealedAgents] = useState(0);
  const [selectedDisc, setSelectedDisc] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [explaining, setExplaining] = useState(false);
  const [severityFilter, setSeverityFilter] = useState("all");

  useEffect(() => {
    if (!id) return;
    api.policy(id).then((d) => {
      setData(d);
      setRevealedAgents(d.agent_log.length);
    });
  }, [id]);

  // If no specific policy, redirect user to pick from list
  if (!id) {
    return <PickPolicy />;
  }

  if (!data) {
    return <div className="p-8 text-slate-400 text-sm">Loading workbench…</div>;
  }

  const { policy, discrepancies, agent_log } = data;
  const openDiscs = discrepancies.filter((d) => d.status === "Open");
  const crit = openDiscs.filter((d) => d.severity === "Critical").length;
  const high = openDiscs.filter((d) => d.severity === "High").length;
  const med = openDiscs.filter((d) => d.severity === "Medium").length;
  const healthScore = Math.max(0, 100 - (crit * 25 + high * 10 + med * 4));
  const counts = {
    Critical: crit,
    High: high,
    Medium: med,
    Low: openDiscs.filter((d) => d.severity === "Low").length,
  };

  const runCheck = async () => {
    setRunning(true);
    setRevealedAgents(0);
    setExplanation(null);
    const result = await api.runCheck(id);
    // Animate agents revealing one by one
    for (let i = 1; i <= result.agent_log.length; i++) {
      await new Promise((r) => setTimeout(r, 420));
      setRevealedAgents(i);
    }
    const fresh = await api.policy(id);
    setData(fresh);
    setRunning(false);
  };

  const explainDiscrepancy = async (disc) => {
    setSelectedDisc(disc);
    setExplanation(null);
    setExplaining(true);
    try {
      const res = await api.explain(id, disc);
      setExplanation(res.explanation);
    } catch (e) {
      setExplanation("Unable to generate explanation. Please try again.");
    } finally {
      setExplaining(false);
    }
  };

  const applyAction = async (action) => {
    if (!selectedDisc) return;
    const labels = {
      accept_policy: "Policy value accepted",
      accept_source: "Source value accepted — correction requested",
      approve: "Exception approved",
      escalate: "Discrepancy escalated to underwriter",
      request_correction: "Correction request sent to carrier",
    };
    await api.exceptionAction(id, selectedDisc.id, action);
    toast.success(labels[action] || "Action recorded");
    const fresh = await api.policy(id);
    setData(fresh);
    setSelectedDisc(null);
  };

  const releasePolicy = async () => {
    await api.decision(id, "release");
    toast.success("Policy released", { description: `${policy.policy_number} delivered to ${policy.broker}.` });
    nav("/release");
  };

  const escalate = async () => {
    await api.decision(id, "escalate");
    toast.warning("Policy escalated", { description: "Routed to senior underwriter for review." });
    const fresh = await api.policy(id);
    setData(fresh);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]" data-testid="policy-checking-page">
      {/* Top header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
        <button onClick={() => nav(-1)} className="p-1.5 hover:bg-slate-100 rounded-md" data-testid="back-btn">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-heading text-lg font-bold text-slate-900">{policy.insured_name}</span>
            <Badge variant="stage">{policy.lob}</Badge>
          </div>
          <div className="text-xs text-slate-500 font-mono-data mt-0.5">
            {policy.policy_number} • {policy.carrier} • Eff {policy.effective_date}
          </div>
        </div>
        <div className="flex-1" />
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Premium</div>
          <div className="font-mono-data font-bold text-slate-900">{formatCurrency(policy.premium)}</div>
        </div>
        <button
          onClick={runCheck}
          disabled={running}
          className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 flex items-center gap-2"
          data-testid="run-check-btn"
        >
          {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          {running ? "Running agents…" : "Re-run AI check"}
        </button>
      </div>

      {/* Decision Banner */}
      <div
        className={`border-b px-6 py-3 flex items-center justify-between ${decisionBg(policy.decision)}`}
        data-testid="decision-banner"
      >
        <div className="flex items-center gap-3">
          {policy.decision === "Auto Clear" ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <AlertTriangle className="w-5 h-5" />
          )}
          <div>
            <div className="text-[10px] uppercase tracking-widest font-semibold opacity-70">
              Decision Engine Outcome
            </div>
            <div className="font-heading text-lg font-bold tracking-tight">
              {policy.decision || "Not yet validated"}
            </div>
          </div>
          <div className="ml-6 flex items-center gap-2">
            <Badge variant="severity" className="bg-white/70">Critical {counts.Critical}</Badge>
            <Badge variant="severity" className="bg-white/70">High {counts.High}</Badge>
            <Badge variant="severity" className="bg-white/70">Medium {counts.Medium}</Badge>
            <Badge variant="severity" className="bg-white/70">Low {counts.Low}</Badge>
            <div className="ml-3 flex items-center gap-1.5 px-2.5 py-1 bg-white/70 rounded-full border border-current">
              <span className="text-[10px] uppercase tracking-widest font-semibold opacity-70">Health</span>
              <span className="font-mono-data text-sm font-bold" data-testid="health-score">{healthScore}/100</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {policy.decision === "Block Release" && (
            <span className="text-[11px] text-red-700 font-semibold mr-2">Critical issues must be resolved before release</span>
          )}
          {policy.decision !== "Block Release" && (
            <button
              onClick={escalate}
              className="px-3 py-1.5 text-xs bg-white border border-current rounded-md font-semibold hover:bg-white/70"
              data-testid="escalate-btn"
            >
              Escalate
            </button>
          )}
          {(policy.decision === "Auto Clear" || policy.decision === "Review Required") && (
            <button
              onClick={releasePolicy}
              className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800"
              data-testid="release-policy-btn"
            >
              {policy.decision === "Auto Clear" ? "Release policy" : "Approve & release"}
            </button>
          )}
        </div>
      </div>

      {/* Split pane */}
      <div className="flex-1 grid grid-cols-12 overflow-hidden">
        {/* Left: Document viewer */}
        <div className="col-span-7 bg-slate-100 border-r border-slate-200 overflow-y-auto flex flex-col" data-testid="document-viewer">
          {/* Document tabs */}
          <div className="border-b border-slate-200 bg-white px-4 sticky top-0 z-10" data-testid="document-tabs">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {DOC_TABS.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => setDocTab(doc.id)}
                  data-testid={`doc-tab-${doc.id}`}
                  className={`px-3 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                    docTab === doc.id ? "border-slate-900 text-slate-900" : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <FileText className="w-3 h-3" />
                  {doc.label}
                  {doc.isSource && (
                    <span className="px-1 py-0.5 text-[9px] font-mono-data bg-emerald-100 text-emerald-700 rounded uppercase tracking-wider">SoT</span>
                  )}
                  {doc.isIssued && (
                    <span className="px-1 py-0.5 text-[9px] font-mono-data bg-amber-100 text-amber-700 rounded uppercase tracking-wider">Issued</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-2 mb-3 text-xs">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="font-semibold text-slate-700 font-mono-data">
                  {DOC_TABS.find((d) => d.id === docTab)?.filename(policy)}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500">{DOC_TABS.find((d) => d.id === docTab)?.subtitle}</span>
              </div>
              <DocumentRenderer
                docId={docTab}
                policy={policy}
                discrepancies={discrepancies}
                highlightField={selectedDisc?.field}
              />
              <div className="text-xs text-slate-500 text-center py-4">
                Page 1 of 14 · Source: {DOC_TABS.find((d) => d.id === docTab)?.source(policy)}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Discrepancies & Agent log */}
        <div className="col-span-5 bg-white overflow-y-auto flex flex-col">
          <div className="border-b border-slate-200 px-5 sticky top-0 bg-white z-10">
            <div className="flex">
              <button
                onClick={() => setTab("discrepancies")}
                className={`px-4 py-3 text-sm font-semibold border-b-2 ${tab === "discrepancies" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-500 hover:text-slate-900"}`}
                data-testid="tab-discrepancies"
              >
                Discrepancies <span className="ml-1 text-xs font-mono-data text-slate-500">({openDiscs.length})</span>
              </button>
              <button
                onClick={() => setTab("agents")}
                className={`px-4 py-3 text-sm font-semibold border-b-2 ${tab === "agents" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-500 hover:text-slate-900"}`}
                data-testid="tab-agents"
              >
                Agent Execution{" "}
                <span className="ml-1 text-xs font-mono-data text-slate-500">
                  {running ? `(${revealedAgents}/${agent_log.length})` : `(${agent_log.length})`}
                </span>
              </button>
            </div>
          </div>

          {tab === "discrepancies" && (
            <div className="p-5">
              {/* Severity filter chips */}
              <div className="flex flex-wrap items-center gap-1.5 mb-3" data-testid="severity-filter">
                {["all", "Critical", "High", "Medium", "Low", "Resolved"].map((sev) => {
                  const count = sev === "all"
                    ? discrepancies.length
                    : sev === "Resolved"
                    ? discrepancies.filter((d) => d.status === "Resolved").length
                    : discrepancies.filter((d) => d.severity === sev && d.status === "Open").length;
                  if (count === 0 && sev !== "all") return null;
                  return (
                    <button
                      key={sev}
                      onClick={() => setSeverityFilter(sev)}
                      data-testid={`sev-filter-${sev}`}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border ${
                        severityFilter === sev
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {sev === "all" ? "All" : sev}
                      <span className={`ml-1.5 font-mono-data ${severityFilter === sev ? "opacity-70" : "text-slate-400"}`}>{count}</span>
                    </button>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-500 mb-3 italic">
                Click any discrepancy to see AI analysis + 5 reviewer actions.
              </div>
              <div className="space-y-2" data-testid="discrepancies-list">
              {discrepancies
                .filter((d) => {
                  if (severityFilter === "all") return true;
                  if (severityFilter === "Resolved") return d.status === "Resolved";
                  return d.severity === severityFilter && d.status === "Open";
                })
                .map((d) => (
                <button
                  key={d.id}
                  onClick={() => explainDiscrepancy(d)}
                  className={`w-full text-left border rounded-md p-2.5 hover:border-slate-900 hover:shadow-sm transition-all group ${
                    d.status === "Resolved" ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 bg-white"
                  }`}
                  data-testid={`disc-${d.id}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-slate-900">{d.field}</div>
                      <div className="text-xs text-slate-500 font-mono-data mt-0.5">{d.domain} • {d.id}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="severity">{d.severity}</Badge>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-900 transition-colors" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="border border-slate-200 rounded p-2 bg-slate-50">
                      <div className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold">Source of Truth</div>
                      <div className="text-xs font-mono-data text-slate-900 mt-0.5">{d.source_of_truth}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{d.source_doc}</div>
                    </div>
                    <div className={`border rounded p-2 ${d.status === "Open" ? "bg-red-50 border-red-200" : "bg-emerald-50 border-emerald-200"}`}>
                      <div className="text-[9px] uppercase tracking-widest font-semibold text-slate-600">Issued Policy</div>
                      <div className={`text-xs font-mono-data mt-0.5 ${d.status === "Open" ? "text-red-800 font-bold" : "text-emerald-800"}`}>
                        {d.issued_value}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{d.issued_doc}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 italic">{d.note}</div>
                </button>
              ))}
              {discrepancies.length === 0 && (
                <div className="text-sm text-slate-400 text-center py-8">No discrepancies detected.</div>
              )}
              </div>
            </div>
          )}

          {tab === "agents" && (
            <div className="p-5" data-testid="agent-timeline">
              <div className="relative pl-7">
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-200" />
                {agent_log.slice(0, revealedAgents).map((evt, idx) => {
                  const meta = AGENTS[evt.agent] || { icon: Bot, role: evt.message, inputs: [], outputs: () => [], color: "bg-slate-50 text-slate-700 border-slate-200" };
                  const Icon = meta.icon;
                  const isActive = idx === revealedAgents - 1 && running;
                  const outputs = meta.outputs(4); // doc count for retrieval
                  return (
                    <div key={evt.id} className="relative mb-3">
                      <div className={`absolute -left-7 top-3 w-6 h-6 rounded-full grid place-items-center border-2 border-white ${isActive ? "bg-emerald-500 agent-active" : "bg-slate-900"}`}>
                        <Icon className="w-3 h-3 text-white" />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-md p-3 hover:border-slate-300 transition-colors">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono-data text-slate-400">Step {idx + 1}</span>
                            <span className="text-sm font-semibold text-slate-900">{evt.agent}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-emerald-700 font-semibold inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Complete
                            </span>
                            <span className="text-[10px] font-mono-data text-slate-500">{(evt.duration_ms / 1000).toFixed(1)}s</span>
                          </div>
                        </div>
                        <div className="text-xs text-slate-600 mb-2">{meta.role}</div>
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                          <div>
                            <div className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold mb-1">Input</div>
                            <div className="flex flex-wrap gap-1">
                              {meta.inputs.map((i) => (
                                <span key={i} className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">
                                  {i}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold mb-1">Output</div>
                            <div className="flex flex-wrap gap-1">
                              {outputs.map((o) => (
                                <span key={o} className={`font-mono-data text-[10px] px-1.5 py-0.5 rounded border ${meta.color}`}>
                                  {o}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {running && revealedAgents < agent_log.length && (
                  <div className="relative pl-1">
                    <div className="absolute -left-7 top-2 w-6 h-6 rounded-full bg-slate-300 agent-active" />
                    <div className="text-xs text-slate-500 italic py-2">Working on next agent…</div>
                  </div>
                )}
                {!running && (
                  <div className="mt-2 px-3 py-2 bg-slate-900 text-slate-100 rounded-md text-[11px] flex items-center justify-between">
                    <span className="font-semibold">Pipeline complete</span>
                    <span className="font-mono-data opacity-80">
                      Total {(agent_log.reduce((s, e) => s + e.duration_ms, 0) / 1000).toFixed(1)}s
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Explanation drawer */}
      {selectedDisc && (
        <DiscrepancyDrawer
          policy={policy}
          disc={selectedDisc}
          explaining={explaining}
          explanation={explanation}
          onClose={() => setSelectedDisc(null)}
          onAction={applyAction}
        />
      )}
    </div>
  );
}

const MD_COMPONENTS = {
  h1: ({ children }) => <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-slate-900 mt-3 mb-1.5">{children}</h3>,
  h2: ({ children }) => <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-slate-900 mt-4 mb-1.5">{children}</h3>,
  h3: ({ children }) => <h4 className="font-heading text-[11px] uppercase tracking-widest text-slate-500 font-bold mt-4 mb-1.5">{children}</h4>,
  p: ({ children }) => <p className="mb-2.5">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
  ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 mb-2.5">{children}</ul>,
  li: ({ children }) => <li className="text-sm">{children}</li>,
};

function DiscrepancyDrawer({ policy, disc, explaining, explanation, onClose, onAction }) {
  const [overrideValue, setOverrideValue] = React.useState(disc.issued_value);
  return (
    <div className="fixed inset-y-0 right-0 w-[520px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col" data-testid="ai-explain-drawer">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
            <span>{disc.domain}</span>
            <span className="text-slate-300">·</span>
            <span className="font-mono-data">{disc.id}</span>
            <Badge variant="severity">{disc.severity}</Badge>
          </div>
          <div className="font-heading text-lg font-bold mt-1 truncate">{disc.field}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{policy.policy_number} · {policy.insured_name}</div>
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-md ml-2 flex-shrink-0" data-testid="close-drawer-btn">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {/* Field comparison */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
            Discrepancy detail
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white border border-slate-200 rounded-md p-2.5">
              <div className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold">Source of Truth</div>
              <div className="text-sm font-mono-data text-slate-900 font-semibold mt-1">{disc.source_of_truth}</div>
              <div className="text-[10px] text-slate-400 mt-1">{disc.source_doc}</div>
            </div>
            <div className={`border rounded-md p-2.5 ${disc.status === "Open" ? "bg-red-50 border-red-200" : "bg-emerald-50 border-emerald-200"}`}>
              <div className="text-[9px] uppercase tracking-widest font-semibold text-slate-600">Issued Policy</div>
              <div className={`text-sm font-mono-data font-bold mt-1 ${disc.status === "Open" ? "text-red-800" : "text-emerald-800"}`}>
                {disc.issued_value}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">{disc.issued_doc}</div>
            </div>
          </div>
          <div className="text-[11px] text-slate-600 mt-2 italic">Note: {disc.note}</div>
        </div>

        {/* Override field — quick correction */}
        {disc.status === "Open" && (
          <div className="px-5 py-4 border-b border-slate-200" data-testid="override-block">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
              Quick correction
            </div>
            <label className="text-[11px] text-slate-600 block mb-1.5">
              Override issued value — apply this when requesting carrier correction:
            </label>
            <div className="flex items-center gap-2">
              <input
                value={overrideValue}
                onChange={(e) => setOverrideValue(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-sm border border-slate-300 rounded-md font-mono-data focus:outline-none focus:border-slate-900"
                data-testid="override-input"
              />
              <button
                onClick={() => {
                  toast.success("Correction value saved", { description: `${disc.field} updated to ${overrideValue}` });
                }}
                className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800"
                data-testid="apply-override-btn"
              >
                Save
              </button>
              <button
                onClick={() => setOverrideValue(disc.source_of_truth)}
                className="px-2 py-1.5 text-[11px] text-slate-600 hover:text-slate-900 font-semibold"
                data-testid="use-source-btn"
              >
                Use source
              </button>
            </div>
          </div>
        )}

        {/* AI Analysis */}
        <div className="px-5 py-4">
          <div className="flex items-center gap-2 mb-3">
            <Bot className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
              AI Analyst · Claude Sonnet
            </span>
          </div>
          {explaining && (
            <div className="flex items-center gap-2 text-sm text-slate-500" data-testid="explaining-loader">
              <Loader2 className="w-4 h-4 animate-spin" /> Analyzing discrepancy and policy context…
            </div>
          )}
          {!explaining && explanation && (
            <div className="markdown-body text-sm text-slate-700 leading-relaxed" data-testid="ai-explanation">
              <ReactMarkdown components={MD_COMPONENTS}>
                {explanation}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {/* Footer actions */}
      <div className="border-t border-slate-200 p-4 bg-slate-50">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Reviewer actions
        </div>
        <div className="grid grid-cols-2 gap-2" data-testid="reviewer-actions">
          <button onClick={() => onAction("accept_policy")} className="px-2.5 py-1.5 text-[11px] border border-slate-200 bg-white rounded-md font-semibold hover:bg-slate-100" data-testid="action-accept-policy">
            Accept Policy Value
          </button>
          <button onClick={() => onAction("accept_source")} className="px-2.5 py-1.5 text-[11px] border border-slate-200 bg-white rounded-md font-semibold hover:bg-slate-100" data-testid="action-accept-source">
            Accept Source Value
          </button>
          <button onClick={() => onAction("approve")} className="px-2.5 py-1.5 text-[11px] bg-emerald-600 text-white rounded-md font-semibold hover:bg-emerald-700" data-testid="action-approve">
            Approve Exception
          </button>
          <button onClick={() => onAction("escalate")} className="px-2.5 py-1.5 text-[11px] bg-amber-600 text-white rounded-md font-semibold hover:bg-amber-700" data-testid="action-escalate">
            Escalate
          </button>
          <button onClick={() => onAction("request_correction")} className="col-span-2 px-2.5 py-1.5 text-[11px] bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800" data-testid="action-request-correction">
            Request Correction from Carrier
          </button>
        </div>
      </div>
    </div>
  );
}

function DataRow({ k, v, flag }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-slate-100 last:border-0">
      <span className="text-xs text-slate-500">{k}</span>
      <span className={`text-xs font-mono-data text-slate-900 ${flag ? "bg-red-50 px-2 -mr-2 rounded text-red-800 font-bold" : ""}`}>
        {v}
        {flag && <span className="ml-2 text-[9px] uppercase tracking-widest text-red-700">{flag}</span>}
      </span>
    </div>
  );
}

function FormattedMarkdown() { return null; } // deprecated — replaced by ReactMarkdown

const DOC_TABS = [
  {
    id: "declarations",
    label: "Declarations",
    isIssued: true,
    filename: (p) => `DECLARATIONS_${p.policy_number}.pdf`,
    subtitle: "Issued Policy",
    source: (p) => `${p.carrier} Policy Issuance System`,
  },
  {
    id: "binder",
    label: "Binder",
    isSource: true,
    filename: (p) => `BINDER_${p.binder_id || p.policy_number}.pdf`,
    subtitle: "Underwriter Approved Binder",
    source: () => "Underwriting · Binder Repository",
  },
  {
    id: "acord",
    label: "ACORD 125",
    isSource: true,
    filename: (p) => `ACORD_125_${p.submission_id}.pdf`,
    subtitle: "Commercial Insurance Application",
    source: () => "Broker submission package",
  },
  {
    id: "rating",
    label: "Rating Worksheet",
    isSource: true,
    filename: (p) => `RATING_${p.policy_number}.xlsx`,
    subtitle: "Premium Components",
    source: (p) => `${p.carrier} Rating Engine`,
  },
  {
    id: "memo",
    label: "Underwriter Memo",
    isSource: true,
    filename: (p) => `MEMO_${p.submission_id}.docx`,
    subtitle: "Underwriting Notes",
    source: (p) => p.underwriter.name,
  },
];

function highlightClass(field, highlightField) {
  if (!highlightField) return "";
  return field.toLowerCase().includes(highlightField.toLowerCase().split(" ")[0])
    ? "bg-amber-100 -mx-2 px-2 ring-2 ring-amber-300 rounded"
    : "";
}

function DocumentRenderer({ docId, policy, discrepancies, highlightField }) {
  if (docId === "declarations") {
    return (
      <div className="doc-paper p-10 mb-2 rounded-sm">
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="font-heading text-xs uppercase tracking-widest text-slate-500">{policy.carrier}</div>
          <div className="font-heading text-2xl font-black text-slate-900 mt-1">COMMON POLICY DECLARATIONS</div>
        </div>
        <DataRow k="Policy Number" v={policy.policy_number} />
        <DataRow k="Named Insured" v={policy.insured_name} />
        <DataRow k="Mailing Address" v={policy.address} />
        <DataRow k="FEIN" v={policy.fein} />
        <DataRow k="Policy Period" v={`${policy.effective_date} to ${policy.expiration_date}`} />
        <DataRow k="Line of Business" v={policy.lob} />
        <DataRow k="Producer" v={policy.broker} />

        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">Coverage Summary</div>
          {discrepancies.slice(0, 5).map((d) => (
            <div key={d.id} className={highlightClass(d.field, highlightField)}>
              <DataRow k={d.field} v={d.issued_value} flag={d.status === "Open" ? d.severity : null} />
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">Total Premium</div>
          <div className="font-mono-data text-3xl font-bold">{formatCurrency(policy.premium)}</div>
        </div>
      </div>
    );
  }

  if (docId === "binder") {
    return (
      <div className="doc-paper p-10 mb-2 rounded-sm border-l-4 border-l-emerald-500">
        <div className="border-b-2 border-emerald-700 pb-3 mb-4 flex items-center justify-between">
          <div>
            <div className="font-heading text-xs uppercase tracking-widest text-emerald-700">Source of Truth</div>
            <div className="font-heading text-2xl font-black text-slate-900 mt-1">INSURANCE BINDER</div>
          </div>
          <div className="text-xs font-mono-data text-slate-500">{policy.binder_id || `BND-${policy.id.slice(-4)}`}</div>
        </div>
        <DataRow k="Insured" v={policy.insured_name} />
        <DataRow k="Effective Date" v={policy.effective_date} />
        <DataRow k="Expiration Date" v={policy.expiration_date} />
        <DataRow k="Carrier" v={policy.carrier} />
        <DataRow k="LOB" v={policy.lob} />

        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-2">Approved Coverage Terms</div>
          {discrepancies.slice(0, 5).map((d) => (
            <div key={d.id} className={highlightClass(d.field, highlightField)}>
              <DataRow k={d.field} v={d.source_of_truth} />
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-600 italic">
          Signed by underwriter: {policy.underwriter.name} · This binder constitutes binding authorization pending final policy issuance.
        </div>
      </div>
    );
  }

  if (docId === "acord") {
    return (
      <div className="doc-paper p-10 mb-2 rounded-sm">
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="font-heading text-xs uppercase tracking-widest text-slate-500">ACORD 125 (2016/03)</div>
          <div className="font-heading text-xl font-black text-slate-900 mt-1">COMMERCIAL INSURANCE APPLICATION</div>
        </div>
        <DataRow k="Applicant Name" v={policy.insured_name} />
        <DataRow k="FEIN" v={policy.fein} />
        <DataRow k="Mailing Address" v={policy.address} />
        <DataRow k="Industry" v={policy.industry} />
        <DataRow k="Producer Name" v={policy.broker} />
        <DataRow k="Submission #" v={policy.submission_id} />
        <DataRow k="Requested Effective Date" v={policy.effective_date} />
        <DataRow k="Years in Business" v="14 years" />
        <DataRow k="# of Employees" v="142" />
        <DataRow k="Annual Revenue" v={formatCurrency(policy.premium * 80)} />
      </div>
    );
  }

  if (docId === "rating") {
    return (
      <div className="doc-paper p-10 mb-2 rounded-sm">
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="font-heading text-xs uppercase tracking-widest text-slate-500">{policy.carrier} · Rating Engine</div>
          <div className="font-heading text-xl font-black text-slate-900 mt-1">RATING WORKSHEET</div>
        </div>
        <DataRow k="Base Manual Premium" v={formatCurrency(Math.round(policy.premium * 0.88))} />
        <DataRow k="Class Code Adjustment" v={`+${formatCurrency(Math.round(policy.premium * 0.06))}`} />
        <DataRow k="Experience Modifier" v="0.95" />
        <DataRow k="Schedule Credit" v="-3.0%" />
        <DataRow k="Terrorism (TRIA)" v={formatCurrency(Math.round(policy.premium * 0.02))} />
        <DataRow k="State Surcharges" v={formatCurrency(Math.round(policy.premium * 0.015))} />
        <DataRow k="Broker Commission" v={`${policy.broker === "Aon Risk Services" ? 12 : policy.broker === "Marsh McLennan" ? 13 : 10}%`} />
        <div className="mt-4 pt-3 border-t-2 border-slate-900">
          <DataRow k="Total Calculated Premium" v={formatCurrency(policy.premium)} />
        </div>
      </div>
    );
  }

  if (docId === "memo") {
    return (
      <div className="doc-paper p-10 mb-2 rounded-sm">
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="font-heading text-xs uppercase tracking-widest text-slate-500">Internal Memorandum</div>
          <div className="font-heading text-xl font-black text-slate-900 mt-1">UNDERWRITER NOTES</div>
        </div>
        <DataRow k="From" v={policy.underwriter.name} />
        <DataRow k="Submission" v={policy.submission_id} />
        <DataRow k="Date" v={new Date(policy.updated_at).toLocaleDateString()} />
        <div className="mt-6 text-sm text-slate-700 leading-relaxed space-y-3">
          <p>
            <strong>Account overview:</strong> {policy.insured_name} ({policy.industry}) is a stable {policy.lob} risk
            with acceptable loss history and standard exposures. Recommended for quote with the carrier&apos;s preferred rate tier.
          </p>
          <p>
            <strong>Special conditions:</strong> Approved with waiver of subrogation endorsement and additional insured schedule
            attached per broker request. TRIA election confirmed.
          </p>
          {discrepancies.slice(0, 3).map((d) => (
            <p key={d.id} className={highlightClass(d.field, highlightField)}>
              <strong>{d.field}:</strong> Source-of-truth value is <span className="font-mono-data">{d.source_of_truth}</span>. {d.note}
            </p>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

function PickPolicy() {
  const [policies, setPolicies] = useState([]);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    api.policies({ stage: "Policy Checking" }).then((data) => {
      if (data.length === 0) {
        setFallback(true);
        api.policies().then(setPolicies);
      } else {
        setPolicies(data);
      }
    });
  }, []);
  return (
    <div className="p-8" data-testid="pick-policy-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">Workbench</div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Policy Checking Workbench</h1>
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          AI agents validate issued policies against source-of-truth documents.{" "}
          {fallback
            ? "No policies are currently in the Policy Checking stage — showing all policies so you can run a check on any."
            : "Select a policy below to open the workbench."}
        </p>
      </div>
      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="pick-policy-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Policy #</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Insured</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">LOB</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Carrier</th>
              <th className="text-right text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Premium</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Decision</th>
              <th className="text-right text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {policies.map((p) => (
              <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`pick-policy-${p.id}`}>
                <td className="px-4 py-3 font-mono-data text-sm text-slate-900">{p.policy_number}</td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{p.insured_name}</td>
                <td className="px-4 py-3"><Badge variant="stage">{p.lob}</Badge></td>
                <td className="px-4 py-3 text-sm text-slate-600">{p.carrier}</td>
                <td className="px-4 py-3 text-right font-mono-data text-sm font-semibold text-slate-900">{formatCurrency(p.premium)}</td>
                <td className="px-4 py-3">{p.decision ? <Badge variant="decision">{p.decision}</Badge> : <span className="text-xs text-slate-400">—</span>}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/checking/${p.id}`} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800" data-testid={`open-workbench-${p.id}`}>
                    Open <ArrowLeft className="w-3 h-3 rotate-180" />
                  </Link>
                </td>
              </tr>
            ))}
            {policies.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">No policies.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
