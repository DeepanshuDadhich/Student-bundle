"use client";

import { useState } from "react";
import { Company } from "@/lib/types";
import { Input } from "@/components/ui/input";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (company: Company) => Promise<void>;
  nextSno: number;
}

const CREDIT_TYPES = ["Cloud Compute","AI/ML Platform","Database & Analytics","DevTools & Security","Productivity & Collaboration","Payments & Fintech","Learning & Education","Other"];
const LIKELIHOODS = ["Very High","High","Medium","Low","TBD"];

export function AddCompanyModal({ open, onClose, onSubmit }: Props) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ company:"", creditType:CREDIT_TYPES[0], program:"", creditValue:"", likelihood:LIKELIHOODS[0], poc:"", contact:"", status:"", dollarValue:"" });

  if (!open) return null;
  const set = (f: string, v: string) => setForm((p) => ({ ...p, [f]: v }));
  const lbl = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";
  const sel = "w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company.trim()) return;
    setSaving(true);
    try {
      await onSubmit({
        "Credit Type": form.creditType, Company: form.company.trim(),
        "Existing Program": form.program, "Typical Credit Value": form.creditValue,
        "Likelihood of Institutional Partnership": form.likelihood,
        "PoC from Polaris": form.poc, "Contact Person": form.contact,
        Status: form.status, "$ Value": form.dollarValue,
      });
      onClose();
      setForm({ company:"", creditType:CREDIT_TYPES[0], program:"", creditValue:"", likelihood:LIKELIHOODS[0], poc:"", contact:"", status:"", dollarValue:"" });
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Add Company</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className={lbl}>Company Name <span className="text-red-500">*</span></label><Input value={form.company} onChange={(e) => set("company", e.target.value)} required /></div>
            <div><label className={lbl}>Credit Type</label><select className={sel} value={form.creditType} onChange={(e) => set("creditType", e.target.value)}>{CREDIT_TYPES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className={lbl}>Existing Program</label><Input value={form.program} onChange={(e) => set("program", e.target.value)} placeholder="e.g. AWS Activate" /></div>
            <div><label className={lbl}>Typical Credit Value</label><Input value={form.creditValue} onChange={(e) => set("creditValue", e.target.value)} placeholder="e.g. $5k – $100k+" /></div>
            <div><label className={lbl}>Likelihood</label><select className={sel} value={form.likelihood} onChange={(e) => set("likelihood", e.target.value)}>{LIKELIHOODS.map((l) => <option key={l}>{l}</option>)}</select></div>
            <div><label className={lbl}>$ Value</label><Input value={form.dollarValue} onChange={(e) => set("dollarValue", e.target.value)} placeholder="e.g. 100000" /></div>
            <div><label className={lbl}>PoC from Polaris</label><Input value={form.poc} onChange={(e) => set("poc", e.target.value)} /></div>
            <div><label className={lbl}>Contact Person</label><Input value={form.contact} onChange={(e) => set("contact", e.target.value)} /></div>
            <div className="md:col-span-2"><label className={lbl}>Status</label><select className={sel} value={form.status} onChange={(e) => set("status", e.target.value)}><option value="">— None —</option><option>Not Started</option><option>FC Done</option><option>In Conversation</option><option>Proposal Sent</option><option>Docs Shared</option><option>Signed</option><option>Declined</option><option>On Hold</option></select></div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50">{saving ? "Adding..." : "Add Company"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
