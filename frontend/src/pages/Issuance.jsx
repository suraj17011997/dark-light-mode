import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { FileText, Layers, Send, ArrowRight } from "lucide-react";

export default function Issuance() {
  const [items, setItems] = useState([]);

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
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          Generate declaration pages, attach policy forms and endorsements, and finalize premium for handoff to Policy Checking.
        </p>
      </div>

      <div className="space-y-3" data-testid="issuance-list">
        {items.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-md p-5" data-testid={`issuance-row-${p.id}`}>
            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-3">
                <div className="font-mono-data text-[10px] text-slate-500">{p.policy_number}</div>
                <div className="font-heading text-base font-bold text-slate-900 mt-0.5">{p.insured_name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{p.carrier} • {p.lob}</div>
              </div>

              <div className="col-span-6 grid grid-cols-4 gap-3">
                <Artifact icon={FileText} label="Declarations" status="ready" />
                <Artifact icon={Layers} label="Policy Forms" status="ready" />
                <Artifact icon={Layers} label="Endorsements" status="ready" />
                <Artifact icon={FileText} label="Carrier Package" status="generating" />
              </div>

              <div className="col-span-2 text-right">
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Final premium</div>
                <div className="font-mono-data font-bold text-slate-900 mt-0.5">{formatCurrency(p.premium)}</div>
              </div>

              <div className="col-span-1 flex justify-end">
                <Link to={`/checking/${p.id}`} className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-md hover:bg-slate-800 font-semibold flex items-center gap-1" data-testid={`send-to-checking-${p.id}`}>
                  <Send className="w-3 h-3" /> Check
                </Link>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="text-center py-12 text-sm text-slate-400">
            No policies in issuance queue.
          </div>
        )}
      </div>
    </div>
  );
}

function Artifact({ icon: Icon, label, status }) {
  const color = status === "ready" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700";
  return (
    <div className={`border rounded-md p-2 ${color}`}>
      <div className="flex items-center gap-1.5">
        <Icon className="w-3 h-3" />
        <span className="text-[10px] font-semibold uppercase tracking-wide truncate">{label}</span>
      </div>
      <div className="text-[10px] mt-0.5 capitalize opacity-75">{status}</div>
    </div>
  );
}
