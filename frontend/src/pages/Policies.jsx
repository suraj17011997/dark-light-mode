import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Filter, ArrowUpDown } from "lucide-react";

export default function Policies() {
  const [policies, setPolicies] = useState([]);
  const [stages, setStages] = useState([]);
  const [lobs, setLobs] = useState([]);
  const [params, setParams] = useSearchParams();
  const filters = {
    stage: params.get("stage") || "",
    lob: params.get("lob") || "",
    q: params.get("q") || "",
  };
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };
  const nav = useNavigate();

  useEffect(() => {
    api.meta().then((m) => {
      setStages(m.stages);
      setLobs(m.lobs);
    });
  }, []);

  useEffect(() => {
    const apiParams = {};
    if (filters.stage) apiParams.stage = filters.stage;
    if (filters.lob) apiParams.lob = filters.lob;
    if (filters.q) apiParams.q = filters.q;
    api.policies(apiParams).then(setPolicies);
  }, [filters.stage, filters.lob, filters.q]);

  return (
    <div className="p-8" data-testid="policies-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Book of business
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Policies</h1>
        <p className="text-sm text-slate-500 mt-2">
          {policies.length} policies in current view
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-md p-4 mb-4 flex items-center gap-3 flex-wrap" data-testid="policies-filters">
        <Filter className="w-4 h-4 text-slate-500" />
        <input
          placeholder="Search insured or policy #"
          value={filters.q}
          onChange={(e) => setFilter("q", e.target.value)}
          className="px-3 py-1.5 text-sm border border-slate-200 rounded-md outline-none focus:border-slate-400 w-72"
          data-testid="filter-search"
        />
        <select
          value={filters.stage}
          onChange={(e) => setFilter("stage", e.target.value)}
          className="px-3 py-1.5 text-sm border border-slate-200 rounded-md outline-none bg-white"
          data-testid="filter-stage"
        >
          <option value="">All stages</option>
          {stages.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={filters.lob}
          onChange={(e) => setFilter("lob", e.target.value)}
          className="px-3 py-1.5 text-sm border border-slate-200 rounded-md outline-none bg-white"
          data-testid="filter-lob"
        >
          <option value="">All lines</option>
          {lobs.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        {(filters.q || filters.stage || filters.lob) && (
          <button
            onClick={() => setParams({}, { replace: true })}
            className="text-xs text-slate-600 hover:text-slate-900 underline"
            data-testid="filter-clear"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="policies-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Policy #</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Insured</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">LOB</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Stage</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Carrier</th>
              <th className="text-right text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">
                <span className="inline-flex items-center gap-1">Premium <ArrowUpDown className="w-3 h-3" /></span>
              </th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Underwriter</th>
              <th className="text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3">Decision</th>
            </tr>
          </thead>
          <tbody>
            {policies.map((p) => (
              <tr
                key={p.id}
                onClick={() => nav(`/policies/${p.id}`)}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                data-testid={`policy-row-${p.id}`}
              >
                <td className="px-4 py-3 font-mono-data text-sm text-slate-900">{p.policy_number}</td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{p.insured_name}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{p.lob}</td>
                <td className="px-4 py-3"><Badge variant="stage">{p.stage}</Badge></td>
                <td className="px-4 py-3 text-sm text-slate-600">{p.carrier}</td>
                <td className="px-4 py-3 text-sm text-right font-mono-data font-semibold text-slate-900">{formatCurrency(p.premium)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-200 grid place-items-center text-[10px] font-semibold text-slate-700">
                      {p.underwriter.initials}
                    </div>
                    <span className="text-xs text-slate-600">{p.underwriter.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">{p.decision ? <Badge variant="decision">{p.decision}</Badge> : <span className="text-xs text-slate-400">—</span>}</td>
              </tr>
            ))}
            {policies.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-400">
                  No policies match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
