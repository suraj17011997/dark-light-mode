import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../lib/api";
import { Badge, formatCurrency } from "../components/atoms";
import {
  Inbox,
  Mail,
  Paperclip,
  Upload,
  X,
  Star,
  Sparkles,
  Send,
  Cloud,
  Code,
  ArrowRight,
  FileText,
  Reply,
  Forward,
  Trash2,
  CheckCircle2,
} from "lucide-react";

const BROKER_DETAILS = {
  "Aon Risk Services": { email: "submissions@aon.com", initials: "AR", color: "bg-violet-500" },
  "Marsh McLennan": { email: "newsubmission@marshmma.com", initials: "MM", color: "bg-indigo-500" },
  "Lockton Companies": { email: "submissions@lockton.com", initials: "LC", color: "bg-cyan-500" },
};

function acordForms(lob) {
  const forms = [{ name: "ACORD_125.pdf", size: "284 KB" }];
  if (lob === "CGL") forms.push({ name: "ACORD_126.pdf", size: "198 KB" });
  if (lob === "Commercial Auto") forms.push({ name: "ACORD_127.pdf", size: "212 KB" });
  if (lob === "Workers Comp") forms.push({ name: "ACORD_130.pdf", size: "245 KB" });
  forms.push({ name: "Loss_Runs_5yr.pdf", size: "1.2 MB" });
  forms.push({ name: "Schedule_of_Operations.xlsx", size: "76 KB" });
  return forms;
}

function emailBody(s) {
  const broker = BROKER_DETAILS[s.broker] || { email: "unknown@broker.com" };
  return `Hi underwriting team,

Please find attached a new submission for **${s.insured_name}** — a ${s.industry} risk requesting ${s.lob} coverage effective ${s.effective_date}.

Key details:
- Submission reference: ${s.submission_id}
- Mailing address: ${s.address}
- FEIN: ${s.fein}
- Requested effective date: ${s.effective_date}
- Estimated premium: ${formatCurrency(s.premium)}

Loss history is favorable (5-year loss runs attached). Insured is interested in a market quote within 5 business days.

Please let me know if you need anything additional.

Best regards,
Account Executive, ${s.broker}
${broker.email}`;
}

export default function Submissions() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    api.policies({ stage: "Submission" }).then((data) => {
      setItems(data);
      if (data.length) setSelected(data[0]);
    });
  }, []);

  const broker = selected && (BROKER_DETAILS[selected.broker] || { email: "unknown@broker.com", initials: "?", color: "bg-slate-500" });

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]" data-testid="submissions-page">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
            Inbox · Submissions
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Submission & Intake
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowUpload(true)}
            className="px-3 py-2 bg-slate-900 text-white text-sm rounded-md font-semibold hover:bg-slate-800 flex items-center gap-1.5"
            data-testid="upload-submission-btn"
          >
            <Upload className="w-3.5 h-3.5" /> Upload submission
          </button>
        </div>
      </div>

      {/* Split: Mail list + Preview */}
      <div className="flex-1 grid grid-cols-12 overflow-hidden">
        {/* Mail list */}
        <div className="col-span-4 border-r border-slate-200 bg-white overflow-y-auto" data-testid="mail-list">
          <div className="px-3 py-2 border-b border-slate-100 text-[10px] uppercase tracking-widest text-slate-500 font-semibold flex items-center gap-2">
            <Inbox className="w-3 h-3" />
            All submissions ({items.length})
          </div>
          {items.map((s) => {
            const b = BROKER_DETAILS[s.broker] || { initials: "?", color: "bg-slate-500" };
            const isActive = selected?.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSelected(s)}
                data-testid={`mail-item-${s.id}`}
                className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 flex gap-3 ${isActive ? "bg-slate-50 border-l-2 border-l-slate-900" : "border-l-2 border-l-transparent"}`}
              >
                <div className={`w-9 h-9 rounded-full ${b.color} text-white text-xs font-bold grid place-items-center flex-shrink-0`}>
                  {b.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold text-slate-900 truncate">{s.broker}</span>
                    <span className="text-[10px] text-slate-400 font-mono-data ml-2 flex-shrink-0">{new Date(s.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                  </div>
                  <div className="text-xs text-slate-700 font-medium truncate">New submission · {s.insured_name}</div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {s.industry} · {s.lob} · {formatCurrency(s.premium)} est. premium
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge variant="stage" className="text-[9px]">{s.lob}</Badge>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                      <Paperclip className="w-2.5 h-2.5" />
                      {acordForms(s.lob).length}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
          {items.length === 0 && (
            <div className="px-4 py-12 text-center text-sm text-slate-400">Inbox is empty.</div>
          )}
        </div>

        {/* Mail preview */}
        <div className="col-span-8 overflow-y-auto bg-slate-50" data-testid="mail-preview">
          {selected ? (
            <div className="max-w-3xl mx-auto p-6">
              {/* Header */}
              <div className="bg-white border border-slate-200 rounded-md p-6 mb-4">
                <div className="flex items-start gap-3 mb-4">
                  <div className={`w-11 h-11 rounded-full ${broker.color} text-white text-sm font-bold grid place-items-center flex-shrink-0`}>
                    {broker.initials}
                  </div>
                  <div className="flex-1">
                    <div className="font-heading text-lg font-bold text-slate-900">
                      New submission — {selected.insured_name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      From <span className="font-semibold text-slate-700">{selected.broker}</span> &lt;{broker.email}&gt;
                    </div>
                    <div className="text-xs text-slate-500">
                      To <span className="text-slate-700">underwriting@apex.com</span> · {new Date(selected.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toast.info("Replied to broker")} className="p-2 hover:bg-slate-100 rounded-md" title="Reply" data-testid="mail-reply">
                      <Reply className="w-4 h-4 text-slate-600" />
                    </button>
                    <button onClick={() => toast.info("Forwarded to underwriter")} className="p-2 hover:bg-slate-100 rounded-md" title="Forward" data-testid="mail-forward">
                      <Forward className="w-4 h-4 text-slate-600" />
                    </button>
                    <button onClick={() => toast.info("Marked as starred")} className="p-2 hover:bg-slate-100 rounded-md" title="Star">
                      <Star className="w-4 h-4 text-slate-600" />
                    </button>
                    <button onClick={() => toast.info("Submission archived")} className="p-2 hover:bg-slate-100 rounded-md" title="Archive">
                      <Trash2 className="w-4 h-4 text-slate-600" />
                    </button>
                  </div>
                </div>

                {/* Body */}
                <div className="border-t border-slate-100 pt-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {emailBody(selected).split("\n").map((line, i) => (
                    <p key={i} className="mb-2" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900">$1</strong>') }} />
                  ))}
                </div>

                {/* Attachments */}
                <div className="border-t border-slate-100 mt-4 pt-4">
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-2">
                    <Paperclip className="w-3 h-3" />
                    {acordForms(selected.lob).length} attachments
                  </div>
                  <div className="grid grid-cols-2 gap-2" data-testid="attachments">
                    {acordForms(selected.lob).map((a) => (
                      <button
                        key={a.name}
                        onClick={() => toast.info(`Opening ${a.name}`)}
                        className="flex items-center gap-2 border border-slate-200 rounded-md px-3 py-2 hover:bg-slate-50 text-left"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-mono-data text-slate-900 truncate">{a.name}</div>
                          <div className="text-[10px] text-slate-500">{a.size}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Extracted summary */}
              <div className="bg-white border border-slate-200 rounded-md p-6 mb-4" data-testid="ai-extracted">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span className="font-heading text-sm font-bold text-slate-900">AI-extracted submission data</span>
                  <span className="text-[10px] font-mono-data text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded uppercase tracking-wider">Auto-parsed</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field k="Submission #" v={selected.submission_id} />
                  <Field k="Insured" v={selected.insured_name} />
                  <Field k="FEIN" v={selected.fein} />
                  <Field k="Industry" v={selected.industry} />
                  <Field k="Mailing address" v={selected.address} />
                  <Field k="Line of business" v={selected.lob} />
                  <Field k="Effective" v={selected.effective_date} />
                  <Field k="Expiration" v={selected.expiration_date} />
                  <Field k="Est. premium" v={formatCurrency(selected.premium)} mono />
                  <Field k="Broker" v={selected.broker} />
                </div>
              </div>

              {/* CTA */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    toast.success("Submission created", { description: `${selected.insured_name} sent to market clearance.` });
                    setTimeout(() => nav(`/market-clearance`), 600);
                  }}
                  className="flex-1 px-4 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-md hover:bg-slate-800 flex items-center justify-center gap-2"
                  data-testid="create-submission-btn"
                >
                  <CheckCircle2 className="w-4 h-4" /> Create submission & route to clearance
                </button>
                <button
                  onClick={() => nav(`/policies/${selected.id}`)}
                  className="px-4 py-2.5 border border-slate-200 bg-white text-sm font-semibold rounded-md hover:bg-slate-50"
                  data-testid="view-policy-btn"
                >
                  View record
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-24 text-sm text-slate-400">Select an email from the inbox.</div>
          )}
        </div>
      </div>

      {/* Upload modal */}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}

function Field({ k, v, mono }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">{k}</div>
      <div className={`text-sm text-slate-900 mt-0.5 font-medium ${mono ? "font-mono-data font-bold" : ""}`}>{v}</div>
    </div>
  );
}

function UploadModal({ onClose }) {
  const [drag, setDrag] = useState(false);
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 grid place-items-center p-4" data-testid="upload-modal">
      <div className="bg-white rounded-md shadow-2xl w-full max-w-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
              Submission intake
            </div>
            <h2 className="font-heading text-xl font-bold text-slate-900 mt-1">New submission</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-md" data-testid="close-upload-modal">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">
            Channels
          </div>
          <div className="grid grid-cols-3 gap-2 mb-5">
            <Channel icon={Mail} label="Email forward" desc="submissions@apex.com" testid="channel-email" />
            <Channel icon={Cloud} label="Drag & drop" desc="ACORD PDF · DOCX · XLSX" active testid="channel-drop" />
            <Channel icon={Code} label="Broker API" desc="POST /v1/submissions" testid="channel-api" />
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              toast.success("Files received · AI extraction starting…", { description: "ACORD 125 + Loss Runs + Schedule" });
              setTimeout(onClose, 800);
            }}
            className={`border-2 border-dashed rounded-md p-10 text-center transition-colors ${drag ? "border-slate-900 bg-slate-50" : "border-slate-300"}`}
            data-testid="drop-zone"
          >
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <div className="text-sm font-semibold text-slate-900">Drag ACORD forms & loss runs here</div>
            <div className="text-xs text-slate-500 mt-1">Or click below to browse</div>
            <button
              onClick={() => {
                toast.success("Files received · AI extraction starting…");
                setTimeout(onClose, 800);
              }}
              className="mt-4 px-3 py-1.5 text-xs bg-slate-900 text-white rounded-md font-semibold hover:bg-slate-800"
              data-testid="browse-files-btn"
            >
              Browse files
            </button>
          </div>

          <div className="mt-5 bg-slate-50 border border-slate-200 rounded-md p-3 text-xs text-slate-600 flex items-start gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <strong className="text-slate-900">What happens next:</strong>{" "}
              AI agents extract insured details from ACORD forms, normalize loss data, score against carrier appetite, and route to the underwriter queue. Typical processing: under 2 minutes.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Channel({ icon: Icon, label, desc, active, testid }) {
  return (
    <div
      data-testid={testid}
      className={`border rounded-md p-3 text-center ${active ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700"}`}
    >
      <Icon className={`w-4 h-4 mx-auto mb-1.5 ${active ? "text-white" : "text-slate-500"}`} />
      <div className="text-xs font-semibold">{label}</div>
      <div className={`text-[10px] font-mono-data mt-0.5 ${active ? "text-slate-300" : "text-slate-500"}`}>{desc}</div>
    </div>
  );
}
