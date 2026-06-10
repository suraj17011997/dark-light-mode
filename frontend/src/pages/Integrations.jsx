import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { CheckCircle2, Plug, ChevronRight } from "lucide-react";

export default function Integrations() {
  const [items, setItems] = useState([]);
  const [matrix, setMatrix] = useState([]);
  const [model, setModel] = useState(null);

  useEffect(() => {
    api.integrations().then(setItems);
    api.decisionMatrix().then(setMatrix);
    api.operatingModel().then(setModel);
  }, []);

  return (
    <div className="p-8" data-testid="integrations-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Platform Architecture
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">
          Integrations & Decision Engine
        </h1>
        <p className="text-sm text-slate-500 mt-2 max-w-3xl">
          Connected systems, decision matrix used by the platform to dispose of policies, and operating model contrast.
        </p>
      </div>

      {/* Integrations */}
      <div className="bg-white border border-slate-200 rounded-md p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Plug className="w-4 h-4 text-slate-500" />
          <h2 className="font-heading text-lg font-bold text-slate-900">Connected systems</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-testid="integrations-grid">
          {items.map((i) => (
            <div key={i.category} className="border border-slate-200 rounded-md p-4" data-testid={`integration-${i.category.replace(/\s+/g, '-')}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">{i.category}</div>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> {i.status}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {i.systems.map((s) => (
                  <span key={s} className="font-mono-data text-[11px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded">{s}</span>
                ))}
              </div>
              <div className="text-xs text-slate-500">{i.description}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Decision Matrix */}
      <div className="bg-white border border-slate-200 rounded-md p-6 mb-6">
        <h2 className="font-heading text-lg font-bold text-slate-900 mb-4">Decision Engine Matrix</h2>
        <table className="w-full" data-testid="decision-matrix">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Critical Issues</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">High Issues</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Compliance Issues</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Outcome</th>
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, idx) => (
              <tr key={idx} className="border-b border-slate-100" data-testid={`matrix-row-${idx}`}>
                <td className="px-4 py-3 font-mono-data text-sm">{row.critical}</td>
                <td className="px-4 py-3 font-mono-data text-sm">{row.high}</td>
                <td className="px-4 py-3 font-mono-data text-sm">{row.compliance}</td>
                <td className="px-4 py-3"><OutcomeBadge value={row.outcome} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Operating Model */}
      {model && (
        <div className="bg-white border border-slate-200 rounded-md p-6">
          <h2 className="font-heading text-lg font-bold text-slate-900 mb-1">Target Operating Model</h2>
          <p className="text-sm text-slate-500 mb-5 italic">&ldquo;{model.principle}&rdquo;</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="operating-model">
            <div className="border border-slate-200 rounded-md p-5">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">Current State</div>
              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-700 mb-2">Processor responsibilities</div>
                <ul className="space-y-1.5">
                  {model.current.processor.map((p, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                      <ChevronRight className="w-3 h-3 text-slate-400 mt-0.5 flex-shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border border-slate-900 rounded-md p-5 bg-slate-50 relative">
              <div className="absolute -top-2.5 left-5 px-2 py-0.5 bg-slate-900 text-white text-[10px] uppercase tracking-widest font-semibold rounded">
                With APEX
              </div>
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">Future State</div>
              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-700 mb-2">Processor responsibilities</div>
                <ul className="space-y-1.5">
                  {model.future.processor.map((p, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                      <ChevronRight className="w-3 h-3 text-emerald-600 mt-0.5 flex-shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <div className="text-xs font-semibold text-slate-700 mb-2">Platform handles</div>
                <ul className="space-y-1.5">
                  {model.future.platform.map((p, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                      <ChevronRight className="w-3 h-3 text-slate-900 mt-0.5 flex-shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OutcomeBadge({ value }) {
  const colors = {
    "Auto Clear": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Review Required": "bg-amber-50 text-amber-700 border-amber-200",
    "Block Release": "bg-red-50 text-red-700 border-red-200",
  };
  return <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${colors[value] || "bg-slate-100 text-slate-700"}`}>{value}</span>;
}
