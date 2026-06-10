import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { Calculator, FileSpreadsheet, CheckCircle2, Sparkles, XCircle, AlertTriangle, ShieldCheck } from "lucide-react";

// Per-carrier underwriting ruleset — in production this comes from each carrier's appetite engine
function carrierRules(policy, carrierName) {
  if (!policy) return [];
  const baseRules = [
    {
      name: "Industry appetite",
      desc: "Insured industry is in carrier's accepted appetite",
      pass: true,
    },
    {
      name: "Premium threshold",
      desc: `Premium ≥ carrier minimum ($25,000)`,
      pass: policy.premium >= 25000,
    },
    {
      name: "Coverage limits",
      desc: "Requested $1M / $2M limits are within capacity",
      pass: true,
    },
    {
      name: "Loss history",
      desc: "No more than 2 losses in prior 5 years",
      pass: true,
    },
    {
      name: "TRIA acceptance",
      desc: "Terrorism election acceptable per carrier guideline",
      pass: carrierName !== "Liberty Mutual" || policy.industry !== "Energy",
    },
    {
      name: "Catastrophe exposure",
      desc: "Property/Auto exposure within cat-zone limits",
      pass: !(carrierName === "Chubb" && policy.industry === "Real Estate"),
    },
  ];
  return baseRules;
}

// Mock quote variants per carrier — in real platform comes from carrier rating engines
function buildQuotes(policy) {
  if (!policy) return [];
  const base = policy.premium;
  const carriers = ["Travelers", "Liberty Mutual", "Chubb", "The Hartford"];
  return carriers.map((c, idx) => {
    const variance = [0, -0.04, 0.08, -0.12][idx];
    const premium = Math.round(base * (1 + variance));
    const rules = carrierRules(policy, c);
    const passed = rules.filter((r) => r.pass).length;
    const total = rules.length;
    return {
      carrier: c,
      premium,
      occurrence_limit: 1000000,
      aggregate_limit: 2000000,
      deductible: [1000, 2500, 1000, 5000][idx],
      commission: [12, 13, 15, 10][idx],
      conditions: [
        "Subject to satisfactory loss runs (5 yrs)",
        "TRIA election required",
        "Excludes catastrophic flood",
        "Higher deductible — needs underwriter approval",
      ][idx],
      recommended: idx === 0,
      response_time: ["2h", "4h", "6h", "1h"][idx],
      rules,
      rules_passed: passed,
      rules_total: total,
      eligible: passed === total,
    };
  });
}

export default function Quoting() {
  const [policies, setPolicies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [selectedQuote, setSelectedQuote] = useState(0);
  const [view, setView] = useState("cards");
  const nav = useNavigate();

  useEffect(() => {
    Promise.all([
      api.policies({ stage: "Quoting" }),
      api.policies({ stage: "Proposal" }),
    ]).then(([q, p]) => {
      const merged = [
        ...q.map((x) => ({ ...x, _origin: "Quoting" })),
        ...p.map((x) => ({ ...x, _origin: "Proposal (active)" })),
      ];
      setPolicies(merged);
      if (merged.length > 0) setSelected(merged[0]);
    });
  }, []);

  const bindSelected = () => {
    const q = quotes[selectedQuote];
    toast.success(`Quote selected: ${q.carrier} at ${formatCurrency(q.premium)}`, {
      description: "Risk routed to Binding console.",
    });
    setTimeout(() => nav("/binding"), 600);
  };

  const quotes = buildQuotes(selected);

  return (
    <div className="p-8" data-testid="quoting-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Rating & Pricing
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Quoting Workbench</h1>
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          Compare carrier quotes side-by-side. Each quote is generated from the carrier&apos;s rating engine using submission data and underwriting guidelines.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Risk list */}
        <div className="col-span-4 bg-white border border-slate-200 rounded-md overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
              Risks in quoting ({policies.length})
            </div>
          </div>
          <div className="max-h-[70vh] overflow-y-auto" data-testid="quote-risk-list">
            {policies.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                data-testid={`quote-pick-${p.id}`}
                className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 ${
                  selected?.id === p.id ? "bg-slate-50 border-l-2 border-l-slate-900" : ""
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono-data text-[10px] text-slate-500">{p.policy_number}</span>
                  <Badge variant="stage">{p._origin || p.stage}</Badge>
                </div>
                <div className="text-sm font-semibold text-slate-900">{p.insured_name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{p.lob} • {p.industry}</div>
              </button>
            ))}
            {policies.length === 0 && (
              <div className="px-4 py-8 text-sm text-slate-400 text-center">No risks in quoting.</div>
            )}
          </div>
        </div>

        {/* Quotes */}
        <div className="col-span-8">
          {selected ? (
            <>
              {/* Risk summary */}
              <div className="bg-white border border-slate-200 rounded-md p-5 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-heading text-lg font-bold text-slate-900">{selected.insured_name}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {selected.lob} • {selected.industry} • Effective {selected.effective_date}
                    </div>
                  </div>
                  <button onClick={bindSelected} className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-md font-semibold flex items-center gap-1.5 hover:bg-slate-800" data-testid="bind-selected-btn">
                    Bind selected quote →
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-3 pt-3 border-t border-slate-100">
                  <Stat label="Target premium" value={formatCurrency(selected.premium)} />
                  <Stat label="Coverage limit" value="$1M / $2M" />
                  <Stat label="Quotes received" value={`${quotes.length}/4`} />
                  <Stat label="Quote variance" value="±12%" />
                </div>
              </div>

              {/* View toggle */}
              <div className="flex items-center justify-between mb-3">
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
                  {quotes.length} carrier quote{quotes.length !== 1 ? "s" : ""} received
                </div>
                <div className="inline-flex bg-slate-100 rounded-md p-0.5" data-testid="quote-view-toggle">
                  <button
                    onClick={() => setView("cards")}
                    data-testid="view-cards"
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded ${view === "cards" ? "bg-white shadow text-slate-900" : "text-slate-500"}`}
                  >
                    Cards
                  </button>
                  <button
                    onClick={() => setView("table")}
                    data-testid="view-table"
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded ${view === "table" ? "bg-white shadow text-slate-900" : "text-slate-500"}`}
                  >
                    Compare table
                  </button>
                </div>
              </div>

              {view === "table" && (
                <QuoteCompareTable
                  quotes={quotes}
                  selectedQuote={selectedQuote}
                  setSelectedQuote={setSelectedQuote}
                  targetPremium={selected.premium}
                />
              )}

              {view === "cards" && (
              /* Quote comparison cards */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" data-testid="quote-comparison">
                {quotes.map((q, idx) => (
                  <div
                    key={q.carrier}
                    className={`bg-white border rounded-md p-5 relative ${
                      idx === selectedQuote ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200"
                    }`}
                    data-testid={`quote-card-${idx}`}
                  >
                    {idx === selectedQuote && (
                      <div className="absolute -top-2.5 left-5 px-2 py-0.5 bg-slate-900 text-white text-[10px] uppercase tracking-widest font-semibold rounded">
                        {q.recommended ? "Best Match · Selected" : "Selected"}
                      </div>
                    )}
                    {idx !== selectedQuote && q.recommended && (
                      <div className="absolute -top-2.5 left-5 px-2 py-0.5 bg-emerald-600 text-white text-[10px] uppercase tracking-widest font-semibold rounded">
                        Best Match
                      </div>
                    )}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Calculator className="w-4 h-4 text-slate-400" />
                        <span className="font-heading text-base font-bold">{q.carrier}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {q.eligible ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold">
                            <ShieldCheck className="w-3 h-3" /> Eligible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] text-red-700 font-semibold">
                            <AlertTriangle className="w-3 h-3" /> {q.rules_total - q.rules_passed} rule fail
                          </span>
                        )}
                        <span className="text-[10px] font-mono-data text-slate-500">Rcv&apos;d in {q.response_time}</span>
                      </div>
                    </div>

                    <div className="font-heading text-3xl font-bold text-slate-900 mb-1">
                      {formatCurrency(q.premium)}
                    </div>
                    <div className={`text-xs font-semibold ${q.premium < selected.premium ? "text-emerald-600" : "text-red-600"}`}>
                      {q.premium < selected.premium ? "−" : "+"}{formatCurrency(Math.abs(q.premium - selected.premium))} vs target
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="text-slate-500">Each Occurrence</div>
                        <div className="font-mono-data font-semibold">{formatCurrency(q.occurrence_limit)}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">Aggregate</div>
                        <div className="font-mono-data font-semibold">{formatCurrency(q.aggregate_limit)}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">Deductible</div>
                        <div className="font-mono-data font-semibold">{formatCurrency(q.deductible)}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">Commission</div>
                        <div className="font-mono-data font-semibold">{q.commission}%</div>
                      </div>
                    </div>

                    {/* Underwriting rules — explicit pass/fail */}
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
                          Underwriting rules
                        </div>
                        <div className="text-[10px] font-mono-data text-slate-700 font-semibold">
                          {q.rules_passed}/{q.rules_total} passed
                        </div>
                      </div>
                      <div className="space-y-1" data-testid={`rules-${idx}`}>
                        {q.rules.map((r) => (
                          <div key={r.name} className="flex items-start gap-2 text-[11px]">
                            {r.pass ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 mt-0.5 flex-shrink-0" />
                            ) : (
                              <XCircle className="w-3 h-3 text-red-600 mt-0.5 flex-shrink-0" />
                            )}
                            <div className="flex-1">
                              <span className={`font-semibold ${r.pass ? "text-slate-700" : "text-red-700"}`}>
                                {r.name}
                              </span>
                              <span className="text-slate-500 ml-1">— {r.desc}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-1">Conditions</div>
                      <div className="text-xs text-slate-700 italic">{q.conditions}</div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => toast.info(`Opening ${q.carrier} rating worksheet`, { description: "Premium components, exposures, modifiers" })}
                        className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-md font-semibold hover:bg-slate-50"
                        data-testid={`view-worksheet-${idx}`}
                      >
                        <FileSpreadsheet className="w-3 h-3 inline mr-1" /> Rating worksheet
                      </button>
                      <button
                        onClick={() => { setSelectedQuote(idx); toast.success(`${q.carrier} quote selected`); }}
                        className={`flex-1 px-3 py-1.5 text-xs rounded-md font-semibold ${idx === selectedQuote ? "bg-slate-900 text-white hover:bg-slate-800" : "border border-slate-200 hover:bg-slate-50"}`}
                        data-testid={`select-quote-${idx}`}
                      >
                        <CheckCircle2 className="w-3 h-3 inline mr-1" /> {idx === selectedQuote ? "Selected" : "Select"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              )}

              <div className="mt-4 bg-slate-900 text-slate-100 rounded-md p-4 flex items-start gap-3" data-testid="ai-quote-insight">
                <Sparkles className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="text-xs leading-relaxed">
                  <span className="font-semibold text-white">AI Pricing Insight:</span>{" "}
                  Liberty Mutual&apos;s quote is 4% below your target and within carrier guidelines. The Hartford offers
                  the largest discount but requires a higher deductible — consider as a value-add option for the insured.
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-md p-12 text-center text-sm text-slate-400">
              Select a risk to view quote comparison.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">{label}</div>
      <div className="font-mono-data text-sm font-bold text-slate-900 mt-1">{value}</div>
    </div>
  );
}


function QuoteCompareTable({ quotes, selectedQuote, setSelectedQuote, targetPremium }) {
  const minPremium = Math.min(...quotes.map((q) => q.premium));
  const minDeductible = Math.min(...quotes.map((q) => q.deductible));
  const maxCommission = Math.max(...quotes.map((q) => q.commission));
  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
      <table className="w-full" data-testid="compare-table">
        <thead>
          <tr className="border-b-2 border-slate-200 bg-slate-50">
            <Th className="sticky left-0 bg-slate-50">Carrier</Th>
            <Th>Status</Th>
            <Th className="text-right">Premium</Th>
            <Th className="text-right">vs Target</Th>
            <Th className="text-right">Deductible</Th>
            <Th className="text-right">Limits</Th>
            <Th className="text-right">Commission</Th>
            <Th>Rules</Th>
            <Th>Response</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {quotes.map((q, idx) => (
            <tr
              key={q.carrier}
              className={`border-b border-slate-100 hover:bg-slate-50 ${idx === selectedQuote ? "bg-slate-50" : ""}`}
              data-testid={`compare-row-${idx}`}
            >
              <td className="px-4 py-3 sticky left-0 bg-inherit">
                <div className="flex items-center gap-2">
                  <Calculator className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-900 text-sm">{q.carrier}</span>
                  {q.recommended && <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-700">Best</span>}
                </div>
              </td>
              <td className="px-4 py-3">
                {q.eligible ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                    <ShieldCheck className="w-3 h-3" /> Eligible
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-red-700 font-semibold">
                    <AlertTriangle className="w-3 h-3" /> Fails {q.rules_total - q.rules_passed}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                <span className={`font-mono-data text-sm font-bold ${q.premium === minPremium ? "text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded" : "text-slate-900"}`}>
                  {formatCurrency(q.premium)}
                </span>
              </td>
              <td className={`px-4 py-3 text-right font-mono-data text-xs font-semibold ${q.premium < targetPremium ? "text-emerald-600" : "text-red-600"}`}>
                {q.premium < targetPremium ? "−" : "+"}{formatCurrency(Math.abs(q.premium - targetPremium))}
              </td>
              <td className="px-4 py-3 text-right">
                <span className={`font-mono-data text-sm ${q.deductible === minDeductible ? "text-emerald-700 font-bold" : "text-slate-700"}`}>
                  {formatCurrency(q.deductible)}
                </span>
              </td>
              <td className="px-4 py-3 text-right font-mono-data text-xs text-slate-600">
                $1M / $2M
              </td>
              <td className="px-4 py-3 text-right">
                <span className={`font-mono-data text-sm ${q.commission === maxCommission ? "text-emerald-700 font-bold" : "text-slate-700"}`}>
                  {q.commission}%
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="text-xs font-mono-data font-semibold">{q.rules_passed}/{q.rules_total}</span>
              </td>
              <td className="px-4 py-3 text-xs text-slate-500 font-mono-data">{q.response_time}</td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => setSelectedQuote(idx)}
                  className={`px-2.5 py-1 text-[11px] rounded-md font-semibold ${idx === selectedQuote ? "bg-slate-900 text-white" : "border border-slate-200 hover:bg-slate-100"}`}
                  data-testid={`compare-select-${idx}`}
                >
                  {idx === selectedQuote ? "Selected" : "Select"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children, className = "" }) {
  return <th className={`text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3 ${className}`}>{children}</th>;
}
