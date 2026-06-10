import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Badge } from "../components/atoms";
import { Search } from "lucide-react";

const LOBS = ["CGL", "Commercial Auto", "Commercial Property", "Workers Comp"];

const LOGIC_COLOR = {
  "Exact Match": "bg-slate-100 text-slate-700",
  "Limit Match": "bg-indigo-50 text-indigo-700",
  "Form Match": "bg-violet-50 text-violet-700",
  "Schedule Match": "bg-sky-50 text-sky-700",
  "Exposure Match": "bg-cyan-50 text-cyan-700",
  "Presence Check": "bg-amber-50 text-amber-700",
  "Financial Match": "bg-emerald-50 text-emerald-700",
  "Completeness Check": "bg-blue-50 text-blue-700",
  "Value Match": "bg-pink-50 text-pink-700",
  "Coverage Match": "bg-purple-50 text-purple-700",
  "Deductible Match": "bg-orange-50 text-orange-700",
  "Rating Match": "bg-teal-50 text-teal-700",
};

export default function ValidationRules() {
  const [activeLob, setActiveLob] = useState("CGL");
  const [data, setData] = useState({});
  const [q, setQ] = useState("");

  useEffect(() => {
    api.validationRules().then((res) => setData(res.by_lob || {}));
  }, []);

  const rows = (data[activeLob] || []).filter((r) =>
    !q ||
    r.domain.toLowerCase().includes(q.toLowerCase()) ||
    r.fields.join(" ").toLowerCase().includes(q.toLowerCase()) ||
    r.source_of_truth.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="p-8" data-testid="validation-rules-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Knowledge Base
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">
          Validation Rules Library
        </h1>
        <p className="text-sm text-slate-500 mt-2 max-w-3xl">
          Complete validation domain matrix per line of business — fields, source-of-truth document, and validation logic applied by the Validation Agent.
        </p>
      </div>

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {LOBS.map((lob) => (
          <button
            key={lob}
            onClick={() => setActiveLob(lob)}
            data-testid={`rules-lob-${lob.replace(/\s+/g, '-')}`}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border ${
              activeLob === lob ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {lob}
            <span className="ml-2 font-mono-data opacity-60">{(data[lob] || []).length}</span>
          </button>
        ))}
        <div className="flex-1" />
        <div className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-md bg-white">
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search domain, field, source…"
            className="text-xs outline-none w-64 bg-transparent"
            data-testid="rules-search"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="rules-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3 w-48">Validation Domain</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Fields</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3 w-72">Source of Truth</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3 w-48">Validation Logic</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50" data-testid={`rule-row-${idx}`}>
                <td className="px-4 py-3 text-sm font-semibold text-slate-900">{r.domain}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {r.fields.map((f) => (
                      <span key={f} className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">
                        {f}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-700 italic">{r.source_of_truth}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${LOGIC_COLOR[r.validation_logic] || "bg-slate-100 text-slate-700"}`}>
                    {r.validation_logic}
                  </span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-12 text-center text-sm text-slate-400">No rules match the search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
