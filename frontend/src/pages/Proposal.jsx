import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { FileSignature, CheckCircle2, Clock } from "lucide-react";

export default function Proposal() {
  const [items, setItems] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    api.policies({ stage: "Proposal" }).then(setItems);
  }, []);

  return (
    <div className="p-8" data-testid="proposal-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Proposal & Customer Acceptance
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Proposals</h1>
        <p className="text-sm text-slate-500 mt-2">
          {items.length} coverage proposals awaiting customer review and binding authorization signature.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="proposal-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <Th>Policy #</Th>
              <Th>Insured</Th>
              <Th>LOB</Th>
              <Th>Carrier</Th>
              <Th className="text-right">Premium</Th>
              <Th>Coverage Period</Th>
              <Th>Customer Status</Th>
              <Th className="text-right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr
                key={p.id}
                onClick={() => nav(`/policies/${p.id}`)}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                data-testid={`proposal-row-${p.id}`}
              >
                <td className="px-4 py-3 font-mono-data text-sm text-slate-900">
                  <div className="flex items-center gap-2">
                    <FileSignature className="w-3.5 h-3.5 text-slate-400" />
                    {p.policy_number}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{p.insured_name}</td>
                <td className="px-4 py-3"><Badge variant="stage">{p.lob}</Badge></td>
                <td className="px-4 py-3 text-sm text-slate-600">{p.carrier}</td>
                <td className="px-4 py-3 text-right font-mono-data text-sm font-semibold text-slate-900">{formatCurrency(p.premium)}</td>
                <td className="px-4 py-3 text-xs font-mono-data text-slate-600">{p.effective_date} → {p.expiration_date}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold"><CheckCircle2 className="w-3 h-3" />Delivered</span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-semibold"><Clock className="w-3 h-3" />Signature</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => {
                      toast.success(`Customer acceptance recorded`, { description: `${p.insured_name} sent to Binding console.` });
                      setTimeout(() => nav("/binding"), 600);
                    }}
                    className="text-xs font-semibold text-slate-900 hover:underline"
                    data-testid={`record-acceptance-${p.id}`}
                  >
                    Record acceptance →
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-400">No proposals pending.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children, className = "" }) {
  return <th className={`text-left text-[10px] uppercase tracking-widest text-slate-500 font-semibold px-4 py-3 ${className}`}>{children}</th>;
}
