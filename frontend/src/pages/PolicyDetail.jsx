import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { ArrowRight, Building2, Calendar, FileText, User } from "lucide-react";

const STAGES = [
  "Submission",
  "Market Clearance",
  "Quoting",
  "Proposal",
  "Binding",
  "Issuance",
  "Policy Checking",
  "Released",
];

export default function PolicyDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const nav = useNavigate();

  useEffect(() => {
    api.policy(id).then(setData);
  }, [id]);

  if (!data) return <div className="p-8 text-slate-400 text-sm">Loading policy…</div>;
  const { policy, discrepancies } = data;
  const currentStageIdx = STAGES.indexOf(policy.stage);

  return (
    <div className="p-8" data-testid="policy-detail-page">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono-data text-xs text-slate-500">{policy.policy_number}</span>
            <Badge variant="stage">{policy.stage}</Badge>
            {policy.decision && <Badge variant="decision">{policy.decision}</Badge>}
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">
            {policy.insured_name}
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            {policy.industry} • {policy.lob} • {policy.carrier}
          </p>
        </div>
        <Link
          to={`/checking/${policy.id}`}
          className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm font-semibold hover:bg-slate-800 flex items-center gap-2"
          data-testid="open-workbench-from-detail"
        >
          Open Checking Workbench <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Lifecycle timeline */}
      <div className="bg-white border border-slate-200 rounded-md p-6 mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-4">
          Lifecycle progression
        </div>
        <div className="flex items-start">
          {STAGES.map((stage, idx) => (
            <React.Fragment key={stage}>
              <button
                onClick={() => nav(`/policies?stage=${encodeURIComponent(stage)}`)}
                className="flex flex-col items-center min-w-[90px] group"
                data-testid={`timeline-stage-${idx}`}
              >
                <div
                  className={`w-8 h-8 rounded-full grid place-items-center text-[11px] font-bold border-2 transition-all ${
                    idx < currentStageIdx
                      ? "bg-slate-900 border-slate-900 text-white"
                      : idx === currentStageIdx
                      ? "bg-emerald-500 border-emerald-500 text-white ring-4 ring-emerald-100"
                      : "bg-white border-slate-300 text-slate-400 group-hover:border-slate-500"
                  }`}
                >
                  {idx < currentStageIdx ? "✓" : idx + 1}
                </div>
                <div
                  className={`text-[11px] text-center mt-2 font-semibold leading-tight px-1 ${
                    idx === currentStageIdx ? "text-emerald-700" : idx < currentStageIdx ? "text-slate-700" : "text-slate-400"
                  }`}
                >
                  {stage}
                </div>
              </button>
              {idx < STAGES.length - 1 && (
                <div className={`flex-1 h-0.5 mt-4 mx-1 ${idx < currentStageIdx ? "bg-slate-900" : "bg-slate-200"}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-md p-6">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-4">
            Policy metadata
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field icon={Building2} k="Carrier" v={policy.carrier} />
            <Field icon={User} k="Underwriter" v={policy.underwriter.name} />
            <Field icon={FileText} k="Broker / Producer" v={policy.broker} />
            <Field icon={FileText} k="FEIN" v={policy.fein} />
            <Field icon={Calendar} k="Effective" v={policy.effective_date} />
            <Field icon={Calendar} k="Expiration" v={policy.expiration_date} />
            <Field icon={Building2} k="Mailing Address" v={policy.address} />
            <Field icon={FileText} k="Submission ID" v={policy.submission_id} />
          </div>

          <div className="mt-8">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">
              Top discrepancies
            </div>
            <div className="space-y-2" data-testid="top-discrepancies">
              {discrepancies.slice(0, 4).map((d) => (
                <button
                  key={d.id}
                  onClick={() => nav(`/checking/${policy.id}`)}
                  className="w-full text-left flex items-center justify-between border border-slate-200 rounded-md p-3 hover:border-slate-900 hover:bg-slate-50 transition-all"
                  data-testid={`top-disc-${d.id}`}
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{d.field}</div>
                    <div className="text-xs text-slate-500">{d.domain} • {d.note}</div>
                  </div>
                  <Badge variant="severity">{d.severity}</Badge>
                </button>
              ))}
              {discrepancies.length === 0 && (
                <div className="text-sm text-slate-400 italic">No discrepancies yet.</div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-6">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
              Total Premium
            </div>
            <div className="font-heading text-3xl font-bold">{formatCurrency(policy.premium)}</div>
            <div className="text-xs text-slate-500 mt-1">Annual</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-md p-6">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">
              Documents
            </div>
            <div className="space-y-2">
              {["ACORD 125 Application", "Loss Runs", "Underwriter Memo", "Binder", "Declarations Page"].map((d, i) => (
                <button
                  key={i}
                  onClick={() => toast.info(`Opening ${d}`, { description: `Document viewer for ${policy.policy_number}` })}
                  className="w-full flex items-center gap-2 text-sm text-slate-700 hover:text-slate-900 hover:bg-slate-50 -mx-2 px-2 py-1 rounded transition-colors text-left"
                  data-testid={`doc-${i}`}
                >
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>{d}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, k, v }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="w-4 h-4 text-slate-400 mt-0.5" />
      <div>
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">{k}</div>
        <div className="text-sm text-slate-900 font-medium mt-0.5">{v}</div>
      </div>
    </div>
  );
}
