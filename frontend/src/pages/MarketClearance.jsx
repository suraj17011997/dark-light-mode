import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { CheckCircle2, XCircle, Building2, ChevronRight, Target } from "lucide-react";

// Mock carrier appetite — in real platform this comes from carrier appetite engine
const CARRIER_APPETITE = [
  { carrier: "Travelers", industries: ["Transportation", "Manufacturing", "Construction", "Retail", "Distribution"], min_premium: 10000, response_time: "2h" },
  { carrier: "Liberty Mutual", industries: ["Manufacturing", "Healthcare", "Hospitality", "Real Estate"], min_premium: 25000, response_time: "4h" },
  { carrier: "Chubb", industries: ["Technology", "Healthcare", "Engineering", "Energy", "Real Estate"], min_premium: 35000, response_time: "6h" },
  { carrier: "The Hartford", industries: ["F&B", "Services", "Trades", "Education", "Retail"], min_premium: 5000, response_time: "1h" },
  { carrier: "Zurich North America", industries: ["Energy", "Manufacturing", "Engineering", "Construction"], min_premium: 50000, response_time: "8h" },
  { carrier: "AIG", industries: ["Technology", "Healthcare", "Hospitality", "Distribution"], min_premium: 40000, response_time: "12h" },
  { carrier: "CNA", industries: ["Construction", "Manufacturing", "Trades", "Transportation"], min_premium: 15000, response_time: "3h" },
  { carrier: "Nationwide", industries: ["Retail", "F&B", "Services", "Hospitality"], min_premium: 8000, response_time: "2h" },
];

function matchScore(carrier, policy) {
  let score = 0;
  if (carrier.industries.includes(policy.industry)) score += 60;
  if (policy.premium >= carrier.min_premium) score += 30;
  if (policy.lob === "CGL" || policy.lob === "Commercial Property") score += 10;
  return Math.min(score, 100);
}

export default function MarketClearance() {
  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const nav = useNavigate();

  useEffect(() => {
    // Show submissions in Market Clearance stage primarily, but also Submission for triage
    Promise.all([
      api.policies({ stage: "Market Clearance" }),
      api.policies({ stage: "Submission" }),
    ]).then(([mc, sub]) => {
      const merged = [
        ...mc.map((p) => ({ ...p, _origin: "Market Clearance" })),
        ...sub.map((p) => ({ ...p, _origin: "Submission (triage)" })),
      ];
      setSubmissions(merged);
      if (merged.length > 0) setSelected(merged[0]);
    });
  }, []);

  const proceedToQuote = () => {
    toast.success(`${selected.insured_name} sent to Quoting`, {
      description: `${CARRIER_APPETITE.filter((c) => matchScore(c, selected) >= 70).length} carriers cleared. Routing for quote requests.`,
    });
    setTimeout(() => nav("/quoting"), 600);
  };

  return (
    <div className="p-8" data-testid="market-clearance-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Carrier Appetite Engine
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Market Clearance</h1>
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          Match new submissions against carrier appetite, line of business, and premium thresholds to build the cleared market list.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Submission list */}
        <div className="col-span-4 bg-white border border-slate-200 rounded-md overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
              Submissions awaiting clearance ({submissions.length})
            </div>
          </div>
          <div className="max-h-[70vh] overflow-y-auto" data-testid="clearance-submission-list">
            {submissions.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelected(s)}
                data-testid={`clearance-pick-${s.id}`}
                className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 ${
                  selected?.id === s.id ? "bg-slate-50 border-l-2 border-l-slate-900" : ""
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono-data text-[10px] text-slate-500">{s.policy_number}</span>
                  <Badge variant="stage">{s._origin || s.stage}</Badge>
                </div>
                <div className="text-sm font-semibold text-slate-900">{s.insured_name}</div>
                <div className="flex items-center justify-between mt-1 text-xs">
                  <span className="text-slate-500">{s.industry} • {s.lob}</span>
                  <span className="font-mono-data font-semibold">{formatCurrency(s.premium)}</span>
                </div>
              </button>
            ))}
            {submissions.length === 0 && (
              <div className="px-4 py-8 text-sm text-slate-400 text-center">No submissions.</div>
            )}
          </div>
        </div>

        {/* Carrier match */}
        <div className="col-span-8">
          {selected ? (
            <>
              <div className="bg-white border border-slate-200 rounded-md p-5 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-heading text-lg font-bold text-slate-900">{selected.insured_name}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {selected.industry} • {selected.lob} • Est. premium {formatCurrency(selected.premium)}
                    </div>
                  </div>
                  <button onClick={proceedToQuote} className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800" data-testid="proceed-to-quote-btn">
                    Proceed to Quote →
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-md p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
                    Carrier appetite match
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Target className="w-3.5 h-3.5" /> Auto-scored by appetite engine
                  </div>
                </div>
                <div className="space-y-2" data-testid="carrier-match-list">
                  {CARRIER_APPETITE.map((c) => {
                    const score = matchScore(c, selected);
                    const isMatch = score >= 70;
                    return (
                      <div key={c.carrier} className="grid grid-cols-12 items-center gap-3 border border-slate-100 rounded-md px-3 py-2.5">
                        <div className="col-span-3 flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-slate-400" />
                          <span className="text-sm font-semibold text-slate-900">{c.carrier}</span>
                        </div>
                        <div className="col-span-4 text-xs text-slate-500 truncate">
                          {c.industries.join(", ")}
                        </div>
                        <div className="col-span-2 text-xs">
                          <div className="text-slate-500">Min premium</div>
                          <div className="font-mono-data text-slate-900 font-semibold">{formatCurrency(c.min_premium)}</div>
                        </div>
                        <div className="col-span-2 flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full ${isMatch ? "bg-emerald-500" : "bg-slate-300"}`} style={{ width: `${score}%` }} />
                          </div>
                          <span className="text-xs font-mono-data font-semibold w-8 text-right">{score}</span>
                        </div>
                        <div className="col-span-1 flex justify-end">
                          {isMatch ? (
                            <Badge variant="severity">Resolved</Badge>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400"><XCircle className="w-3 h-3" />Pass</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{CARRIER_APPETITE.filter(c => matchScore(c, selected) >= 70).length} of {CARRIER_APPETITE.length} carriers cleared</span>
                  <span className="font-mono-data">SLA window: ~4h average response</span>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-md p-12 text-center text-sm text-slate-400">
              Select a submission to view carrier appetite match.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
