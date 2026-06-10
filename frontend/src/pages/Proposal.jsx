import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { FileSignature, CheckCircle2, ArrowRight } from "lucide-react";

export default function Proposal() {
  const [items, setItems] = useState([]);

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
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          Coverage proposals awaiting customer review, coverage selection, and binding authorization signature.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" data-testid="proposal-list">
        {items.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-md p-5" data-testid={`proposal-card-${p.id}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-slate-400" />
                <span className="font-mono-data text-xs text-slate-500">{p.policy_number}</span>
              </div>
              <Badge variant="stage">{p.stage}</Badge>
            </div>

            <div className="font-heading text-lg font-bold text-slate-900">{p.insured_name}</div>
            <div className="text-xs text-slate-500 mt-1">{p.lob} • {p.carrier}</div>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Proposed premium</span>
                <span className="font-mono-data font-bold text-slate-900">{formatCurrency(p.premium)}</span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1">
                <span className="text-slate-500">Coverage period</span>
                <span className="font-mono-data text-slate-700">{p.effective_date} → {p.expiration_date}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">Customer status</div>
              <div className="flex items-center gap-2">
                <Step done label="Quote delivered" />
                <Step done label="Coverage reviewed" />
                <Step pending label="Awaiting signature" />
              </div>
            </div>

            <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
              <button className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-md font-semibold hover:bg-slate-50" data-testid={`send-reminder-${p.id}`}>
                Send reminder
              </button>
              <Link to={`/binding`} className="flex-1 px-3 py-1.5 text-xs bg-slate-900 text-white rounded-md hover:bg-slate-800 font-semibold flex items-center justify-center gap-1" data-testid={`record-acceptance-${p.id}`}>
                Record acceptance <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="col-span-2 text-center py-12 text-sm text-slate-400">
            No proposals pending acceptance.
          </div>
        )}
      </div>
    </div>
  );
}

function Step({ label, done, pending }) {
  return (
    <div className="flex-1 flex items-center gap-1.5">
      <div className={`w-4 h-4 rounded-full grid place-items-center ${done ? "bg-emerald-500" : pending ? "bg-amber-100 border border-amber-300" : "bg-slate-100"}`}>
        {done && <CheckCircle2 className="w-3 h-3 text-white" />}
      </div>
      <span className={`text-[10px] ${done ? "text-emerald-700 font-semibold" : pending ? "text-amber-700 font-semibold" : "text-slate-400"}`}>{label}</span>
    </div>
  );
}
