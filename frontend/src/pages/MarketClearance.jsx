import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import {
  CheckCircle2,
  XCircle,
  Target,
  Clock,
  Shield,
  TrendingUp,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Send,
  ArrowRight,
} from "lucide-react";

export default function MarketClearance() {
  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [clearance, setClearance] = useState(null);
  const [selectedCarriers, setSelectedCarriers] = useState(new Set());
  const [expanded, setExpanded] = useState(new Set());
  const nav = useNavigate();

  useEffect(() => {
    Promise.all([
      api.policies({ stage: "Market Clearance" }),
      api.policies({ stage: "Submission" }),
    ]).then(([mc, sub]) => {
      const merged = [
        ...mc.map((p) => ({ ...p, _origin: "Market Clearance" })),
        ...sub.map((p) => ({ ...p, _origin: "Submission" })),
      ];
      setSubmissions(merged);
      if (merged.length > 0) setSelected(merged[0]);
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    api.clearance(selected.id).then((data) => {
      if (cancelled) return;
      setSelectedCarriers(new Set());
      setExpanded(new Set());
      setClearance(data);
    });
    return () => { cancelled = true; };
  }, [selected]);

  const toggleCarrier = (id) => {
    setSelectedCarriers((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpand = (id) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const requestQuotes = () => {
    if (selectedCarriers.size === 0) {
      toast.warning("Select at least one cleared carrier to request quotes");
      return;
    }
    toast.success(`Quote request sent to ${selectedCarriers.size} carrier${selectedCarriers.size > 1 ? "s" : ""}`, {
      description: `${selected.insured_name} routed to Quoting Workbench`,
    });
    setTimeout(() => nav("/quoting"), 600);
  };

  const selectAllCleared = () => {
    if (!clearance) return;
    setSelectedCarriers(new Set(clearance.carriers.filter((c) => c.cleared).map((c) => c.carrier.id)));
  };

  if (!selected) {
    return (
      <div className="p-8">
        <h1 className="font-heading text-4xl font-bold tracking-tight">Market Clearance</h1>
        <div className="text-sm text-slate-400 mt-4">No submissions awaiting clearance.</div>
      </div>
    );
  }

  const cleared = clearance?.carriers.filter((c) => c.cleared) || [];
  const notCleared = clearance?.carriers.filter((c) => !c.cleared) || [];

  return (
    <div className="p-8" data-testid="market-clearance-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Carrier Appetite Engine
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Market Clearance</h1>
        <p className="text-sm text-slate-500 mt-2 max-w-3xl">
          Match each submission against the carrier catalog. Select cleared markets to dispatch quote requests in bulk.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Submissions list */}
        <div className="col-span-3 bg-white border border-slate-200 rounded-md overflow-hidden h-fit">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
              Submissions awaiting clearance ({submissions.length})
            </div>
          </div>
          <div className="max-h-[75vh] overflow-y-auto" data-testid="clearance-submission-list">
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
                  <Badge variant="stage">{s.lob}</Badge>
                </div>
                <div className="text-sm font-semibold text-slate-900">{s.insured_name}</div>
                <div className="flex items-center justify-between mt-1 text-xs">
                  <span className="text-slate-500">{s.industry}</span>
                  <span className="font-mono-data font-semibold">{formatCurrency(s.premium)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Clearance Detail */}
        <div className="col-span-9 space-y-4">
          {/* Submission context */}
          <div className="bg-white border border-slate-200 rounded-md p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-heading text-xl font-bold text-slate-900">{selected.insured_name}</div>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                  <span className="font-mono-data">{selected.policy_number}</span>
                  <span>·</span>
                  <span>{selected.industry}</span>
                  <span>·</span>
                  <span>{selected.lob}</span>
                  <span>·</span>
                  <span>Eff {selected.effective_date}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Est. premium</div>
                <div className="font-mono-data text-xl font-bold text-slate-900 mt-0.5">{formatCurrency(selected.premium)}</div>
              </div>
            </div>
          </div>

          {/* Summary bar */}
          {clearance && (
            <div className="bg-white border border-slate-200 rounded-md p-4 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Markets cleared</div>
                  <div className="font-heading text-2xl font-bold text-emerald-600 mt-1">
                    {cleared.length} <span className="text-slate-400 text-sm font-normal">of {clearance.carriers.length}</span>
                  </div>
                </div>
                <div className="border-l border-slate-200 pl-6">
                  <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Selected</div>
                  <div className="font-heading text-2xl font-bold mt-1">
                    {selectedCarriers.size}
                  </div>
                </div>
                <div className="border-l border-slate-200 pl-6">
                  <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Avg SLA</div>
                  <div className="font-heading text-2xl font-bold mt-1">
                    {cleared.length ? Math.round(cleared.reduce((s, c) => s + c.carrier.response_sla_hours, 0) / cleared.length) : 0}h
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={selectAllCleared} className="px-3 py-1.5 text-xs border border-slate-200 rounded-md font-semibold hover:bg-slate-50" data-testid="select-all-cleared">
                  Select all cleared
                </button>
                <button
                  onClick={requestQuotes}
                  className="px-4 py-1.5 text-xs bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800 flex items-center gap-1.5 disabled:opacity-50"
                  disabled={selectedCarriers.size === 0}
                  data-testid="request-quotes-btn"
                >
                  <Send className="w-3 h-3" /> Request quotes ({selectedCarriers.size})
                </button>
              </div>
            </div>
          )}

          {/* Cleared markets */}
          {clearance && (
            <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 bg-emerald-50 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span className="text-sm font-bold text-emerald-900">Cleared markets</span>
                <span className="text-xs text-emerald-700 font-mono-data">({cleared.length})</span>
                <span className="text-xs text-emerald-700">— eligible to quote this risk</span>
              </div>
              {cleared.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-slate-500">
                  No carriers cleared for this risk. Consider repositioning or escalating to specialty markets.
                </div>
              )}
              {cleared.map((r) => (
                <CarrierRow
                  key={r.carrier.id}
                  r={r}
                  selected={selectedCarriers.has(r.carrier.id)}
                  expanded={expanded.has(r.carrier.id)}
                  onToggleSelect={() => toggleCarrier(r.carrier.id)}
                  onToggleExpand={() => toggleExpand(r.carrier.id)}
                />
              ))}
            </div>
          )}

          {/* Not cleared */}
          {clearance && notCleared.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-bold text-slate-700">Out of appetite</span>
                <span className="text-xs text-slate-500 font-mono-data">({notCleared.length})</span>
                <span className="text-xs text-slate-500">— do not match this risk&apos;s profile</span>
              </div>
              {notCleared.map((r) => (
                <CarrierRow
                  key={r.carrier.id}
                  r={r}
                  selected={false}
                  expanded={expanded.has(r.carrier.id)}
                  onToggleSelect={null}
                  onToggleExpand={() => toggleExpand(r.carrier.id)}
                  greyed
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CarrierRow({ r, selected, expanded, onToggleSelect, onToggleExpand, greyed }) {
  const c = r.carrier;
  const failedRules = r.rules.filter((rule) => !rule.pass);
  return (
    <div className={`border-b border-slate-100 last:border-0 ${greyed ? "opacity-70" : ""}`} data-testid={`carrier-row-${c.id}`}>
      <div className="px-4 py-3 grid grid-cols-12 items-center gap-3">
        <div className="col-span-1 flex items-center justify-center">
          {onToggleSelect ? (
            <input
              type="checkbox"
              checked={selected}
              onChange={onToggleSelect}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              data-testid={`carrier-checkbox-${c.id}`}
            />
          ) : (
            <span className="text-[10px] uppercase font-mono-data text-slate-400">N/A</span>
          )}
        </div>
        <div className="col-span-3 flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded ${c.color} text-white text-xs font-bold grid place-items-center flex-shrink-0`}>
            {c.logo_initials}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-sm text-slate-900 truncate">{c.name}</div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
              <span className="font-mono-data font-bold">{c.am_best}</span>
              <span>·</span>
              <span>{c.relationship}</span>
            </div>
          </div>
        </div>
        <div className="col-span-2">
          <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">SLA</div>
          <div className="text-xs font-mono-data text-slate-700 font-semibold mt-0.5 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-400" />
            {c.response_sla_hours}h response
          </div>
        </div>
        <div className="col-span-2">
          <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Commission</div>
          <div className="text-xs font-mono-data text-slate-700 font-semibold mt-0.5">{c.commission_pct}%</div>
        </div>
        <div className="col-span-3 flex items-center gap-2">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Match score</div>
              <div className="text-xs font-mono-data font-bold">{r.score}/100</div>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full ${r.cleared ? "bg-emerald-500" : "bg-slate-400"}`} style={{ width: `${r.score}%` }} />
            </div>
            <div className="text-[10px] text-slate-500 mt-1">{r.passed}/{r.total} rules passed</div>
          </div>
        </div>
        <div className="col-span-1 flex justify-end">
          <button onClick={onToggleExpand} className="p-1.5 hover:bg-slate-100 rounded text-slate-500" data-testid={`expand-${c.id}`}>
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expanded rule detail */}
      {expanded && (
        <div className="px-4 pb-4 grid grid-cols-12 gap-3" data-testid={`carrier-detail-${c.id}`}>
          <div className="col-start-2 col-span-11 bg-slate-50 border border-slate-200 rounded-md p-3">
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-3">
              {r.rules.map((rule) => (
                <div key={rule.name} className="flex items-start gap-2 text-[11px]">
                  {rule.pass ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 mt-0.5 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-3 h-3 text-red-600 mt-0.5 flex-shrink-0" />
                  )}
                  <div>
                    <span className={`font-semibold ${rule.pass ? "text-slate-700" : "text-red-700"}`}>
                      {rule.name}
                    </span>
                    <span className="text-slate-500 ml-1">— {rule.desc}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600">
              <strong className="text-slate-700">Specialty:</strong> {c.specialty_notes}
            </div>
            {failedRules.length > 0 && (
              <div className="mt-2 pt-2 border-t border-slate-200 text-[11px] text-red-700 flex items-start gap-1.5">
                <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                <span>Repositioning hint: address {failedRules.map((f) => f.name.toLowerCase()).join(", ")} to clear this market.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
