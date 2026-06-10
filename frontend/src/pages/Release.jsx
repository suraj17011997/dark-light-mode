import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { CheckCircle2, Download, Archive } from "lucide-react";

export default function Release() {
  const [items, setItems] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    api.policies({ stage: "Released" }).then(setItems);
  }, []);

  return (
    <div className="p-8" data-testid="release-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Policy Release & Delivery
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Released Policies</h1>
        <p className="text-sm text-slate-500 mt-2">
          {items.length} policies delivered with audit record and customer dispatch confirmation.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="release-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <Th>Policy #</Th>
              <Th>Insured</Th>
              <Th>LOB</Th>
              <Th>Carrier</Th>
              <Th className="text-right">Premium</Th>
              <Th>Decision</Th>
              <Th>Audit Record</Th>
              <Th>Released</Th>
              <Th className="text-right">Package</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr
                key={p.id}
                onClick={() => nav(`/policies/${p.id}`)}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                data-testid={`release-row-${p.id}`}
              >
                <td className="px-4 py-3 font-mono-data text-sm text-slate-900">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    {p.policy_number}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{p.insured_name}</td>
                <td className="px-4 py-3"><Badge variant="stage">{p.lob}</Badge></td>
                <td className="px-4 py-3 text-sm text-slate-600">{p.carrier}</td>
                <td className="px-4 py-3 text-right font-mono-data text-sm font-semibold text-slate-900">{formatCurrency(p.premium)}</td>
                <td className="px-4 py-3">{p.decision ? <Badge variant="decision">{p.decision}</Badge> : <Badge variant="decision">Auto Clear</Badge>}</td>
                <td className="px-4 py-3 font-mono-data text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Archive className="w-3 h-3 text-slate-400" />
                    AUD-{p.id.slice(-4)}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{new Date(p.updated_at).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => toast.success(`Package downloaded`, { description: `${p.policy_number} • ${p.insured_name}` })}
                    className="inline-flex items-center gap-1 text-xs text-slate-700 hover:text-slate-900 font-semibold"
                    data-testid={`download-${p.id}`}
                  >
                    <Download className="w-3 h-3" /> Download
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={9} className="px-4 py-12 text-center text-sm text-slate-400">No released policies yet.</td></tr>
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
