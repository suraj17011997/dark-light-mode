import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { Inbox, ArrowRight } from "lucide-react";

export default function Submissions() {
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    api.policies({ stage: "Submission" }).then(setSubmissions);
  }, []);

  return (
    <div className="p-8" data-testid="submissions-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">Inbox</div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">New submissions</h1>
        <p className="text-sm text-slate-500 mt-2">
          {submissions.length} new ACORD submissions awaiting market clearance and triage.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {submissions.map((s) => (
          <div key={s.id} className="bg-white border border-slate-200 rounded-md p-5 hover:border-slate-400" data-testid={`submission-card-${s.id}`}>
            <div className="flex items-start justify-between mb-3">
              <Inbox className="w-4 h-4 text-slate-400" />
              <Badge variant="stage">{s.lob}</Badge>
            </div>
            <div className="font-heading text-lg font-bold text-slate-900">{s.insured_name}</div>
            <div className="text-xs text-slate-500 mt-1">{s.industry} • {s.broker}</div>

            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Submission</div>
                <div className="font-mono-data text-slate-900 mt-0.5">{s.submission_id}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Est. Premium</div>
                <div className="font-mono-data text-slate-900 mt-0.5 font-bold">{formatCurrency(s.premium)}</div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-1.5">ACORD forms received</div>
              <div className="flex flex-wrap gap-1">
                <span className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">ACORD 125</span>
                {(s.lob === "CGL") && <span className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">ACORD 126</span>}
                {(s.lob === "Commercial Auto") && <span className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">ACORD 127</span>}
                {(s.lob === "Workers Comp") && <span className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">ACORD 130</span>}
                <span className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">Loss Runs</span>
                <span className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">Prior Policy</span>
              </div>
            </div>

            <Link to={`/policies/${s.id}`} className="mt-4 flex items-center justify-center gap-1.5 w-full px-3 py-2 bg-slate-900 text-white rounded-md text-xs font-semibold hover:bg-slate-800" data-testid={`open-submission-${s.id}`}>
              Open submission <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        ))}
        {submissions.length === 0 && (
          <div className="col-span-3 text-center py-12 text-sm text-slate-400">
            No submissions in the inbox.
          </div>
        )}
      </div>
    </div>
  );
}
