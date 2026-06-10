import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import { Inbox, ArrowUpDown } from "lucide-react";

function acordForms(lob) {
  const forms = ["ACORD 125"];
  if (lob === "CGL") forms.push("ACORD 126");
  if (lob === "Commercial Auto") forms.push("ACORD 127");
  if (lob === "Workers Comp") forms.push("ACORD 130");
  forms.push("Loss Runs");
  return forms;
}

export default function Submissions() {
  const [items, setItems] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    api.policies({ stage: "Submission" }).then(setItems);
  }, []);

  return (
    <div className="p-8" data-testid="submissions-page">
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">Inbox</div>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900">Submission & Intake</h1>
        <p className="text-sm text-slate-500 mt-2">
          {items.length} ACORD submissions in the intake queue awaiting triage and market clearance.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <table className="w-full" data-testid="submissions-table">
          <thead>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              <Th>Submission #</Th>
              <Th>Insured</Th>
              <Th>Industry</Th>
              <Th>LOB</Th>
              <Th>ACORD Forms</Th>
              <Th>Broker</Th>
              <Th className="text-right">
                <span className="inline-flex items-center gap-1">Est. Premium <ArrowUpDown className="w-3 h-3" /></span>
              </Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr
                key={s.id}
                onClick={() => nav(`/policies/${s.id}`)}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                data-testid={`submission-row-${s.id}`}
              >
                <td className="px-4 py-3 font-mono-data text-sm text-slate-900">
                  <div className="flex items-center gap-2">
                    <Inbox className="w-3.5 h-3.5 text-slate-400" />
                    {s.submission_id}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{s.insured_name}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{s.industry}</td>
                <td className="px-4 py-3"><Badge variant="stage">{s.lob}</Badge></td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {acordForms(s.lob).map((f) => (
                      <span key={f} className="font-mono-data text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded">{f}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{s.broker}</td>
                <td className="px-4 py-3 text-right font-mono-data text-sm font-semibold text-slate-900">{formatCurrency(s.premium)}</td>
                <td className="px-4 py-3"><Badge variant="stage">{s.stage}</Badge></td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-400">No submissions in the inbox.</td></tr>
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
