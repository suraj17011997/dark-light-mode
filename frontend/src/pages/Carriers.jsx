import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { Clock, Shield, TrendingUp, Award, X, Building2 } from "lucide-react";

export default function Carriers() {
  const [carriers, setCarriers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.carriers().then(setCarriers);
  }, []);

  const filtered = filter === "all" ? carriers : carriers.filter((c) => c.relationship === filter);

  return (
    <div className="p-8" data-testid="carriers-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Carrier Catalog
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Carriers</h1>
        <p className="text-sm text-slate-500 mt-2 max-w-3xl">
          {carriers.length} carriers connected. Appetite rules, response SLAs, and book performance — used by the Market Clearance engine.
        </p>
      </div>

      <div className="flex items-center gap-2 mb-4">
        {["all", "Active", "Probation", "Suspended"].map((f) => {
          const count = f === "all" ? carriers.length : carriers.filter((c) => c.relationship === f).length;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              data-testid={`carrier-filter-${f}`}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border ${
                filter === f ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {f === "all" ? "All" : f}
              <span className={`ml-1.5 font-mono-data ${filter === f ? "opacity-70" : "text-slate-400"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="carriers-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <Th>Carrier</Th>
              <Th>AM Best</Th>
              <Th>Lines</Th>
              <Th>Appetite</Th>
              <Th className="text-right">Min Premium</Th>
              <Th className="text-right">SLA</Th>
              <Th className="text-right">Comm.</Th>
              <Th className="text-right">YTD Bound</Th>
              <Th className="text-right">Loss Ratio</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id}
                onClick={() => setSelected(c)}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                data-testid={`carrier-row-${c.id}`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded ${c.color} text-white text-xs font-bold grid place-items-center`}>
                      {c.logo_initials}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{c.name}</div>
                      <div className="text-[10px] text-slate-500">Est. {c.established}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3"><span className="font-mono-data text-xs font-bold text-slate-900">{c.am_best}</span></td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {c.lobs.map((l) => (
                      <span key={l} className="text-[9px] font-mono-data px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">{l}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-[11px] text-slate-700 truncate max-w-[200px]">
                    {c.industries.slice(0, 3).join(", ")}
                    {c.industries.length > 3 && <span className="text-slate-400"> +{c.industries.length - 3}</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-mono-data text-xs text-slate-700">{formatCurrency(c.min_premium)}</td>
                <td className="px-4 py-3 text-right font-mono-data text-xs text-slate-700">{c.response_sla_hours}h</td>
                <td className="px-4 py-3 text-right font-mono-data text-xs text-slate-700">{c.commission_pct}%</td>
                <td className="px-4 py-3 text-right font-mono-data text-xs font-semibold text-slate-900">{c.ytd_bound}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`font-mono-data text-xs font-semibold ${c.loss_ratio > 0.75 ? "text-red-600" : c.loss_ratio > 0.65 ? "text-amber-600" : "text-emerald-600"}`}>
                    {(c.loss_ratio * 100).toFixed(0)}%
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    c.relationship === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                    c.relationship === "Probation" ? "bg-amber-50 text-amber-700 border-amber-200" :
                    "bg-red-50 text-red-700 border-red-200"
                  }`}>
                    {c.relationship}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && <CarrierDrawer carrier={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function CarrierDrawer({ carrier, onClose }) {
  return (
    <div className="fixed inset-y-0 right-0 w-[480px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col" data-testid="carrier-drawer">
      <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded ${carrier.color} text-white text-sm font-bold grid place-items-center`}>
            {carrier.logo_initials}
          </div>
          <div>
            <div className="font-heading text-lg font-bold text-slate-900">{carrier.name}</div>
            <div className="text-xs text-slate-500">Established {carrier.established} · AM Best {carrier.am_best}</div>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-md" data-testid="close-carrier-drawer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <KpiSmall icon={Clock} label="Response SLA" value={`${carrier.response_sla_hours}h`} />
          <KpiSmall icon={TrendingUp} label="YTD Bound" value={carrier.ytd_bound} />
          <KpiSmall icon={Shield} label="Loss Ratio" value={`${(carrier.loss_ratio * 100).toFixed(0)}%`} />
        </div>

        <Section title="Lines of Business">
          <div className="flex flex-wrap gap-1.5">
            {carrier.lobs.map((l) => <Badge key={l} variant="stage">{l}</Badge>)}
          </div>
        </Section>

        <Section title="Industry Appetite">
          <div className="flex flex-wrap gap-1.5">
            {carrier.industries.map((i) => (
              <span key={i} className="text-xs font-mono-data px-2 py-1 bg-slate-100 text-slate-700 rounded">{i}</span>
            ))}
          </div>
        </Section>

        <Section title="Premium Range">
          <div className="text-sm font-mono-data text-slate-900">
            {formatCurrency(carrier.min_premium)} <span className="text-slate-400">—</span> {formatCurrency(carrier.max_premium)}
          </div>
        </Section>

        <Section title="States Covered">
          <div className="text-xs text-slate-700">{carrier.states.join(", ")}</div>
        </Section>

        <Section title="Commission">
          <div className="text-sm font-mono-data font-bold text-slate-900">{carrier.commission_pct}%</div>
        </Section>

        <Section title="Notes">
          <div className="text-xs text-slate-600 italic leading-relaxed">{carrier.specialty_notes}</div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">{title}</div>
      {children}
    </div>
  );
}

function KpiSmall({ icon: Icon, label, value }) {
  return (
    <div className="border border-slate-200 rounded-md p-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Icon className="w-3 h-3 text-slate-400" />
        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold">{label}</span>
      </div>
      <div className="font-heading text-xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

function Th({ children, className = "" }) {
  return <th className={`text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3 ${className}`}>{children}</th>;
}
