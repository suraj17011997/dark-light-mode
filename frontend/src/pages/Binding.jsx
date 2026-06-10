import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { ShieldCheck, FileSignature, ArrowRight } from "lucide-react";

export default function Binding() {
  const [items, setItems] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    Promise.all([
      api.policies({ stage: "Binding" }),
      api.policies({ stage: "Issuance" }),
    ]).then(([b, i]) => setItems([...b, ...i]));
  }, []);

  return (
    <div className="p-8" data-testid="binding-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Binding & Issuance
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Binding Console</h1>
        <p className="text-sm text-slate-500 mt-2">
          {items.length} risks ready for underwriter-approved binder generation and policy dispatch.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="binding-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <Th>Binder #</Th>
              <Th>Insured</Th>
              <Th>LOB</Th>
              <Th>Carrier</Th>
              <Th className="text-right">Premium</Th>
              <Th>Effective</Th>
              <Th>Underwriter</Th>
              <Th>Compliance</Th>
              <Th>Stage</Th>
              <Th className="text-right">Action</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr
                key={p.id}
                onClick={() => nav(`/policies/${p.id}`)}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                data-testid={`binding-row-${p.id}`}
              >
                <td className="px-4 py-3 font-mono-data text-sm text-slate-900">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                    {p.binder_id || p.policy_number}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{p.insured_name}</td>
                <td className="px-4 py-3"><Badge variant="stage">{p.lob}</Badge></td>
                <td className="px-4 py-3 text-sm text-slate-600">{p.carrier}</td>
                <td className="px-4 py-3 text-right font-mono-data text-sm font-semibold text-slate-900">{formatCurrency(p.premium)}</td>
                <td className="px-4 py-3 font-mono-data text-xs text-slate-600">{p.effective_date}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-slate-200 grid place-items-center text-[9px] font-semibold text-slate-700">
                      {p.underwriter.initials}
                    </div>
                    <span className="text-xs text-slate-600">{p.underwriter.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-[11px] text-emerald-700 font-semibold">TRIA + State forms ✓</td>
                <td className="px-4 py-3"><Badge variant="stage">{p.stage}</Badge></td>
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => toast.info(`Opening binder ${p.binder_id || p.policy_number}`, { description: `${p.carrier} • ${p.insured_name}` })}
                      className="text-xs text-slate-600 hover:text-slate-900 font-semibold"
                      data-testid={`binder-${p.id}`}
                    >
                      <FileSignature className="w-3 h-3 inline" /> Binder
                    </button>
                    <Link to={`/checking/${p.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline" data-testid={`send-checking-${p.id}`}>
                      Send to Checking <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={10} className="px-4 py-12 text-center text-sm text-slate-400">No policies in binding.</td></tr>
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
