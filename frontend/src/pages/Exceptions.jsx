import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Badge } from "../components/atoms";
import { AlertTriangle, ArrowUpRight } from "lucide-react";

export default function Exceptions() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.exceptions().then(setItems);
  }, []);

  const filtered = filter === "all" ? items : items.filter((i) => i.severity === filter);
  const tabs = ["all", "Critical", "High", "Medium", "Low"];

  return (
    <div className="p-8" data-testid="exceptions-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Exception Center
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Open exceptions</h1>
        <p className="text-sm text-slate-500 mt-2">
          {items.length} discrepancies awaiting processor review across all books.
        </p>
      </div>

      <div className="flex items-center gap-2 mb-4">
        {tabs.map((t) => {
          const count = t === "all" ? items.length : items.filter((i) => i.severity === t).length;
          return (
            <button
              key={t}
              onClick={() => setFilter(t)}
              data-testid={`filter-tab-${t}`}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border ${
                filter === t
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t === "all" ? "All" : t}
              <span className={`ml-2 font-mono-data ${filter === t ? "opacity-70" : "text-slate-400"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Severity</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Field</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Domain</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Policy</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Source vs Issued</th>
              <th className="text-right text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e, idx) => (
              <tr key={`${e.policy_id}-${e.id}-${idx}`} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`exception-row-${idx}`}>
                <td className="px-4 py-3"><Badge variant="severity">{e.severity}</Badge></td>
                <td className="px-4 py-3 text-sm font-semibold text-slate-900">{e.field}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{e.domain}</td>
                <td className="px-4 py-3">
                  <div className="text-sm font-medium">{e.insured_name}</div>
                  <div className="text-xs text-slate-500 font-mono-data">{e.policy_id} • {e.lob}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-xs"><span className="text-slate-500">SOT:</span> <span className="font-mono-data">{e.source_of_truth}</span></div>
                  <div className="text-xs"><span className="text-slate-500">Issued:</span> <span className="font-mono-data text-red-700 font-bold">{e.issued_value}</span></div>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/checking/${e.policy_id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-slate-700" data-testid={`review-link-${idx}`}>
                    Review <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <AlertTriangle className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                  <div className="text-sm text-slate-400">No exceptions in this view.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
