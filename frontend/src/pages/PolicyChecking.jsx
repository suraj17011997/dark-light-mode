import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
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
} from "lucide-react";

const AGENT_ICONS = {
  "Retrieval Agent": "📥",
  "Classification Agent": "🗂",
  "Extraction Agent": "🔎",
  "Source-of-Truth Agent": "⚖️",
  "Validation Agent": "✅",
  "Compliance Agent": "🛡",
  "Exception Agent": "⚠️",
  "Resolution Agent": "🔧",
  "Audit Agent": "📚",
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
  const [running, setRunning] = useState(false);
  const [revealedAgents, setRevealedAgents] = useState(0);
  const [selectedDisc, setSelectedDisc] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [explaining, setExplaining] = useState(false);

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
        <div className="col-span-7 bg-slate-100 border-r border-slate-200 overflow-y-auto p-6" data-testid="document-viewer">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-semibold text-slate-700">DECLARATIONS_{policy.policy_number}.pdf</span>
              <span className="text-xs text-slate-400">• Issued Policy</span>
            </div>

            <div className="doc-paper p-10 mb-6 rounded-sm">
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
                {discrepancies.slice(0, 4).map((d) => (
                  <DataRow key={d.id} k={d.field} v={d.issued_value} flag={d.status === "Open" ? d.severity : null} />
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200">
                <div className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">Total Premium</div>
                <div className="font-mono-data text-3xl font-bold">{formatCurrency(policy.premium)}</div>
              </div>
            </div>

            <div className="text-xs text-slate-500 text-center pb-6">
              Page 1 of 14 • Source: {policy.carrier} Policy Issuance System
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
              <div className="text-[11px] text-slate-500 mb-3 italic">
                Click any discrepancy below to see AI-generated analysis, regulatory risk, and 5 reviewer actions.
              </div>
              <div className="space-y-3" data-testid="discrepancies-list">
              {discrepancies.map((d) => (
                <button
                  key={d.id}
                  onClick={() => explainDiscrepancy(d)}
                  className={`w-full text-left border rounded-md p-3 hover:border-slate-900 hover:shadow-sm transition-all group ${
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
              <div className="relative pl-6">
                <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-200" />
                {agent_log.slice(0, revealedAgents).map((evt, idx) => (
                  <div key={evt.id} className="relative mb-4">
                    <div className={`absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border-2 border-white grid place-items-center ${idx === revealedAgents - 1 && running ? "bg-emerald-500 agent-active" : "bg-slate-900"}`} />
                    <div className="bg-white border border-slate-200 rounded-md p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{AGENT_ICONS[evt.agent] || "🤖"}</span>
                          <span className="text-sm font-semibold text-slate-900">{evt.agent}</span>
                        </div>
                        <span className="text-[10px] font-mono-data text-slate-500">{evt.duration_ms}ms</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">{evt.message}</div>
                    </div>
                  </div>
                ))}
                {running && revealedAgents < agent_log.length && (
                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border-2 border-white bg-slate-300 agent-active" />
                    <div className="text-xs text-slate-500 italic">Working…</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Explanation drawer */}
      {selectedDisc && (
        <div className="fixed inset-y-0 right-0 w-[480px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col" data-testid="ai-explain-drawer">
          <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Bot className="w-3.5 h-3.5" /> AI Analyst — Claude Sonnet
              </div>
              <div className="font-heading text-base font-bold mt-1">{selectedDisc.field}</div>
            </div>
            <button onClick={() => setSelectedDisc(null)} className="p-1.5 hover:bg-slate-100 rounded-md" data-testid="close-drawer-btn">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            {explaining && (
              <div className="flex items-center gap-2 text-sm text-slate-500" data-testid="explaining-loader">
                <Loader2 className="w-4 h-4 animate-spin" /> Analyzing discrepancy and policy context…
              </div>
            )}
            {!explaining && explanation && (
              <div className="prose prose-sm max-w-none text-slate-700" data-testid="ai-explanation">
                <FormattedMarkdown text={explanation} />
              </div>
            )}
          </div>
          <div className="border-t border-slate-200 p-4 bg-slate-50">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
              Reviewer actions
            </div>
            <div className="grid grid-cols-2 gap-2" data-testid="reviewer-actions">
              <button onClick={() => applyAction("accept_policy")} className="px-2.5 py-1.5 text-[11px] border border-slate-200 rounded-md font-semibold hover:bg-white" data-testid="action-accept-policy">
                Accept Policy Value
              </button>
              <button onClick={() => applyAction("accept_source")} className="px-2.5 py-1.5 text-[11px] border border-slate-200 rounded-md font-semibold hover:bg-white" data-testid="action-accept-source">
                Accept Source Value
              </button>
              <button onClick={() => applyAction("approve")} className="px-2.5 py-1.5 text-[11px] bg-emerald-600 text-white rounded-md font-semibold hover:bg-emerald-700" data-testid="action-approve">
                Approve Exception
              </button>
              <button onClick={() => applyAction("escalate")} className="px-2.5 py-1.5 text-[11px] bg-amber-600 text-white rounded-md font-semibold hover:bg-amber-700" data-testid="action-escalate">
                Escalate
              </button>
              <button onClick={() => applyAction("request_correction")} className="col-span-2 px-2.5 py-1.5 text-[11px] bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800" data-testid="action-request-correction">
                Request Correction
              </button>
            </div>
          </div>
        </div>
      )}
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

function FormattedMarkdown({ text }) {
  // Minimal markdown renderer for headers & paragraphs
  const blocks = text.split(/\n\n+/);
  return (
    <div className="space-y-3">
      {blocks.map((b, i) => {
        const hdr = b.match(/^###\s+(.*)/);
        if (hdr) {
          return <h3 key={i} className="font-heading text-sm font-bold uppercase tracking-wide text-slate-900 mt-3">{hdr[1]}</h3>;
        }
        return <p key={i} className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{b}</p>;
      })}
    </div>
  );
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
