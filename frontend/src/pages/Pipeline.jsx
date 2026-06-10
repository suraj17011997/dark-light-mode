import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { Link } from "react-router-dom";

export default function Pipeline() {
  const [pipeline, setPipeline] = useState([]);

  useEffect(() => {
    api.pipeline().then(setPipeline);
  }, []);

  return (
    <div className="p-8" data-testid="pipeline-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
          Policy Lifecycle
        </div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">
          Lifecycle Pipeline
        </h1>
        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          Drag-free Kanban view of all policies moving through the eight stages of the underwriting lifecycle.
        </p>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar" data-testid="pipeline-board">
        {pipeline.map((col) => (
          <div key={col.stage} className="w-72 flex-shrink-0">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <Badge variant="stage">{col.stage}</Badge>
              </div>
              <span className="text-xs font-mono-data text-slate-500">{col.count}</span>
            </div>
            <div className="space-y-2 min-h-[100px]">
              {col.policies.map((p) => (
                <Link
                  to={`/policies/${p.id}`}
                  key={p.id}
                  data-testid={`pipeline-card-${p.id}`}
                  className="block bg-white border border-slate-200 rounded-md p-3 hover:border-slate-400 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="text-[10px] font-mono-data text-slate-500">{p.policy_number}</div>
                    <Badge variant="neutral" className="text-[9px]">{p.lob}</Badge>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 leading-tight mb-2">
                    {p.insured_name}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">{p.carrier}</span>
                    <span className="font-mono-data font-semibold text-slate-900">
                      {formatCurrency(p.premium)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100">
                    <div className="w-5 h-5 rounded-full bg-slate-200 grid place-items-center text-[9px] font-semibold text-slate-700">
                      {p.underwriter.initials}
                    </div>
                    <span className="text-[10px] text-slate-500">{p.underwriter.name}</span>
                  </div>
                </Link>
              ))}
              {col.count === 0 && (
                <div className="text-xs text-slate-400 italic py-4 px-2 text-center border border-dashed border-slate-200 rounded-md">
                  No policies
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
