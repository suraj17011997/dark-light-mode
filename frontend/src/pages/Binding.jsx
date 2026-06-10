import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { ShieldCheck, FileSignature, Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function Binding() {
  const [items, setItems] = useState([]);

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
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          Confirm coverage with the carrier, generate the underwriter-approved binder, and dispatch policy issuance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" data-testid="binding-list">
        {items.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-md p-5" data-testid={`binding-card-${p.id}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span className="font-mono-data text-xs text-slate-500">{p.binder_id || p.policy_number}</span>
              </div>
              <Badge variant="stage">{p.stage}</Badge>
            </div>

            <div className="font-heading text-lg font-bold text-slate-900">{p.insured_name}</div>
            <div className="text-xs text-slate-500 mt-1">{p.lob} • {p.carrier}</div>

            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Premium</div>
                <div className="font-mono-data text-sm font-bold mt-0.5">{formatCurrency(p.premium)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Effective</div>
                <div className="font-mono-data text-xs mt-0.5">{p.effective_date}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Underwriter</div>
                <div className="text-xs mt-0.5">{p.underwriter.name}</div>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="w-3 h-3" /> TRIA elected • State forms attached
              </div>
              <div className="flex gap-2">
                <button className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-md hover:bg-slate-50 font-semibold" data-testid={`view-binder-${p.id}`}>
                  <FileSignature className="w-3 h-3 inline mr-1" /> Binder
                </button>
                <Link to={`/checking/${p.id}`} className="px-2.5 py-1.5 text-xs bg-slate-900 text-white rounded-md hover:bg-slate-800 font-semibold inline-flex items-center gap-1" data-testid={`send-checking-${p.id}`}>
                  Send to Checking <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="col-span-2 text-center py-12 text-sm text-slate-400">
            No policies in binding.
          </div>
        )}
      </div>
    </div>
  );
}
