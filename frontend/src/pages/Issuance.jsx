import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { Layers, Send, FileText, CheckCircle2, Clock } from "lucide-react";

export default function Issuance() {
  const [items, setItems] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    api.policies({ stage: "Issuance" }).then(setItems);
  }, []);

  return (
    <div className="p-8" data-testid="issuance-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Policy Issuance
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Issuance Queue</h1>
        <p className="text-sm text-slate-500 mt-2">
          {items.length} policies generating declaration pages, forms, and endorsements for handoff to Policy Checking.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="issuance-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <Th>Policy #</Th>
              <Th>Insured</Th>
              <Th>LOB</Th>
              <Th>Carrier</Th>
              <Th>Declarations</Th>
              <Th>Forms</Th>
              <Th>Endorsements</Th>
              <Th>Carrier Pkg</Th>
              <Th className="text-right">Premium</Th>
              <Th className="text-right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr
                key={p.id}
                onClick={() => nav(`/policies/${p.id}`)}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                data-testid={`issuance-row-${p.id}`}
              >
                <td className="px-4 py-3 font-mono-data text-sm text-slate-900">
                  <div className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-slate-400" />
                    {p.policy_number}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{p.insured_name}</td>
                <td className="px-4 py-3"><Badge variant="stage">{p.lob}</Badge></td>
                <td className="px-4 py-3 text-sm text-slate-600">{p.carrier}</td>
                <td className="px-4 py-3"><ArtifactPill status="ready" label="Ready" /></td>
                <td className="px-4 py-3"><ArtifactPill status="ready" label="Ready" /></td>
                <td className="px-4 py-3"><ArtifactPill status="ready" label="Ready" /></td>
                <td className="px-4 py-3"><ArtifactPill status="pending" label="Generating" /></td>
                <td className="px-4 py-3 text-right font-mono-data text-sm font-semibold text-slate-900">{formatCurrency(p.premium)}</td>
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => nav(`/checking/${p.id}`)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800"
                    data-testid={`send-to-checking-${p.id}`}
                  >
                    <Send className="w-3 h-3" /> To Checking
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={10} className="px-4 py-12 text-center text-sm text-slate-400">No policies in issuance queue.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ArtifactPill({ status, label }) {
  const Icon = status === "ready" ? CheckCircle2 : Clock;
  const color = status === "ready" ? "text-emerald-700" : "text-amber-700";
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${color}`}>
      <Icon className="w-3 h-3" /> {label}
    </span>
  );
}

function Th({ children, className = "" }) {
  return <th className={`text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3 ${className}`}>{children}</th>;
}
