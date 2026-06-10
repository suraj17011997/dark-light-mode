import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { Mail, FileCheck, Archive, CheckCircle2 } from "lucide-react";

export default function Release() {
  const [items, setItems] = useState([]);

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
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          Final policy packages delivered to insureds with full audit record. Each release includes resolved exceptions and signed validation report.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" data-testid="release-list">
        {items.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-md p-5" data-testid={`release-card-${p.id}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="font-mono-data text-xs text-slate-500">{p.policy_number}</span>
              </div>
              <Badge variant="decision">{p.decision || "Auto Clear"}</Badge>
            </div>

            <div className="font-heading text-lg font-bold text-slate-900">{p.insured_name}</div>
            <div className="text-xs text-slate-500 mt-1">{p.carrier} • {p.lob} • {formatCurrency(p.premium)}</div>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
              <DeliveryStep icon={FileCheck} label="Final quality review" done />
              <DeliveryStep icon={CheckCircle2} label="Exceptions closed" done />
              <DeliveryStep icon={Mail} label="Customer delivery" done sub={`Sent to ${p.broker} for distribution`} />
              <DeliveryStep icon={Archive} label="Audit record archived" done sub={`Record ID: AUD-${p.id.slice(-4)}`} />
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Released {new Date(p.updated_at).toLocaleDateString()}</span>
              <a href="#" className="font-semibold text-slate-700 hover:text-slate-900">Download package →</a>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="col-span-2 text-center py-12 text-sm text-slate-400">
            No released policies yet.
          </div>
        )}
      </div>
    </div>
  );
}

function DeliveryStep({ icon: Icon, label, sub, done }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className={`w-5 h-5 rounded-full grid place-items-center flex-shrink-0 mt-0.5 ${done ? "bg-emerald-500 text-white" : "bg-slate-100"}`}>
        <Icon className="w-3 h-3" />
      </div>
      <div>
        <div className="text-xs font-semibold text-slate-700">{label}</div>
        {sub && <div className="text-[10px] text-slate-500 font-mono-data">{sub}</div>}
      </div>
    </div>
  );
}
