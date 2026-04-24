"use client";

import { useState, useMemo, useCallback } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { ArrowUpDown, Download, Plus, Trash2, AlertTriangle } from "lucide-react";
import { useCompanies } from "@/hooks/use-companies";
import { Company, DISPLAY_COLUMNS, EDITABLE_SELECT_FIELDS, EDITABLE_TEXT_FIELDS, parseUsdValue } from "@/lib/types";
import { AddCompanyModal } from "@/components/add-company-modal";

function fmt(v: number) { if (v >= 1e6) return `$${(v/1e6).toFixed(2)}M`; if (v >= 1e3) return `$${(v/1e3).toFixed(0)}K`; return `$${v}`; }

const likelihoodColor = (l: string) => ({ "Very High":"bg-green-100 text-green-800 border-green-200", "High":"bg-blue-100 text-blue-800 border-blue-200", "Medium":"bg-amber-100 text-amber-800 border-amber-200", "Low":"bg-red-100 text-red-800 border-red-200" }[l] || "bg-gray-100 text-gray-700 border-gray-200");
const statusColor = (s: string) => { if (s==="Signed") return "bg-green-100 text-green-800 border-green-200"; if (s==="In Conversation"||s==="Proposal Sent") return "bg-blue-100 text-blue-800 border-blue-200"; if (s==="Declined") return "bg-red-100 text-red-800 border-red-200"; return "bg-gray-100 text-gray-700 border-gray-200"; };

const EDITABLE_SET = new Set([...Object.keys(EDITABLE_SELECT_FIELDS), ...EDITABLE_TEXT_FIELDS]);

function EditableCell({ company, field, onSave }: { company: Company; field: keyof Company; onSave: (name: string, field: keyof Company, value: string) => void }) {
  const value = company[field] || "";
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const commit = useCallback(() => { setEditing(false); if (draft !== value) onSave(company["Company"], field, draft); }, [draft, value, company, field, onSave]);
  if (!editing) return <div onClick={() => { setDraft(value); setEditing(true); }} className="cursor-pointer min-h-[24px] px-1 py-0.5 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors text-sm" title="Click to edit">{value || <span className="text-gray-400 italic">—</span>}</div>;
  if (EDITABLE_SELECT_FIELDS[field]) return <select autoFocus className="w-full text-sm border border-indigo-300 rounded px-1 py-0.5 bg-white dark:bg-gray-900 outline-none" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key==="Enter") commit(); if (e.key==="Escape") setEditing(false); }}><option value="">—</option>{EDITABLE_SELECT_FIELDS[field].map((o) => <option key={o}>{o}</option>)}</select>;
  return <input type="text" autoFocus className="w-full text-sm border border-indigo-300 rounded px-1 py-0.5 bg-white dark:bg-gray-900 outline-none" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key==="Enter") commit(); if (e.key==="Escape") setEditing(false); }} />;
}

function SkeletonRows({ count }: { count: number }) {
  return <>{Array.from({ length: count }).map((_, i) => <TableRow key={i}>{DISPLAY_COLUMNS.map((_, j) => <TableCell key={j}><div className="h-4 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" /></TableCell>)}<TableCell><div className="h-4 w-6 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" /></TableCell></TableRow>)}</>;
}

export default function DashboardPage() {
  const { companies, isLoading, isError, errorMessage, updateField, addCompany, removeCompany } = useCompanies();
  const [search, setSearch] = useState(""); const [creditTypeF, setCreditTypeF] = useState("All"); const [likelihoodF, setLikelihoodF] = useState("All"); const [statusF, setStatusF] = useState("All");
  const [sortField, setSortField] = useState<"Company"|"$ Value">("Company"); const [sortDesc, setSortDesc] = useState(false);
  const [modalOpen, setModalOpen] = useState(false); const [deleteTarget, setDeleteTarget] = useState<Company|null>(null);

  const stats = useMemo(() => ({ total: companies.length, veryHigh: companies.filter(c => c["Likelihood of Institutional Partnership"]==="Very High").length, high: companies.filter(c => c["Likelihood of Institutional Partnership"]==="High").length, signed: companies.filter(c => c.Status==="Signed").length, totalValue: companies.reduce((s,c) => s+parseUsdValue(c["$ Value"]),0), withStatus: companies.filter(c => c.Status && c.Status!=="Not Started").length }), [companies]);

  const creditTypes = useMemo(() => Array.from(new Set(companies.map(c => c["Credit Type"]).filter(Boolean))).sort(), [companies]);
  const statuses = useMemo(() => Array.from(new Set(companies.map(c => c.Status).filter(Boolean))).sort(), [companies]);

  const filtered = useMemo(() => companies.filter(c => {
    if (creditTypeF!=="All" && c["Credit Type"]!==creditTypeF) return false;
    if (likelihoodF!=="All" && c["Likelihood of Institutional Partnership"]!==likelihoodF) return false;
    if (statusF!=="All" && c.Status!==statusF) return false;
    if (search && !c.Company.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a,b) => { const cmp = sortField==="Company" ? a.Company.localeCompare(b.Company) : parseUsdValue(a["$ Value"])-parseUsdValue(b["$ Value"]); return sortDesc ? -cmp : cmp; }), [companies, creditTypeF, likelihoodF, statusF, search, sortField, sortDesc]);

  const filteredTotal = filtered.reduce((s,c) => s+parseUsdValue(c["$ Value"]),0);
  const handleSort = (f: "Company"|"$ Value") => { if (sortField===f) setSortDesc(!sortDesc); else { setSortField(f); setSortDesc(true); } };

  const topPartners = useMemo(() => [...companies].filter(c => parseUsdValue(c["$ Value"])>0).sort((a,b) => parseUsdValue(b["$ Value"])-parseUsdValue(a["$ Value"])).slice(0,8).map(c => ({ name: c.Company, value: parseUsdValue(c["$ Value"]) })), [companies]);
  const catCounts = useMemo(() => { const m: Record<string,number> = {}; companies.forEach(c => { const k=c["Credit Type"]||"Other"; m[k]=(m[k]||0)+1; }); return Object.entries(m).map(([name,count]) => ({name,count})).sort((a,b) => b.count-a.count); }, [companies]);

  const exportCSV = () => { const h=DISPLAY_COLUMNS; const rows=filtered.map(c => h.map(k => `"${(c[k]||"").replace(/"/g,'""')}"`).join(",")); const csv=[h.join(","),...rows].join("\n"); const blob=new Blob([csv],{type:"text/csv"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="polaris-credits.csv"; a.click(); URL.revokeObjectURL(url); };
  const confirmDelete = () => { if (!deleteTarget) return; removeCompany(deleteTarget.Company, deleteTarget.Company); setDeleteTarget(null); };
  const onSave = useCallback((name: string, field: keyof Company, value: string) => { updateField(name, field, value); }, [updateField]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {isError && <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm font-medium"><AlertTriangle className="w-4 h-4" />Sync unavailable — changes will not save. {errorMessage && `(${errorMessage})`}</div>}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {[{ l:"Total Companies",v:stats.total,c:"" },{ l:"Very High",v:stats.veryHigh,c:"text-green-600" },{ l:"High",v:stats.high,c:"text-blue-600" },{ l:"Signed",v:stats.signed,c:"text-indigo-600" },{ l:"In Progress",v:stats.withStatus,c:"text-amber-600" },{ l:"Total $ Value",v:fmt(stats.totalValue),c:"text-blue-600" }].map(k => (
          <Card key={k.l} className="shadow-none border-gray-200"><CardHeader className="pb-2"><CardDescription className="font-medium text-gray-500 text-xs">{k.l}</CardDescription><CardTitle className={`text-2xl font-bold ${k.c||"text-gray-900 dark:text-white"}`}>{isLoading ? <div className="h-7 w-16 bg-gray-200 rounded animate-pulse" /> : k.v}</CardTitle></CardHeader></Card>
        ))}
      </div>

      {/* Progress */}
      <Card className="shadow-none border-gray-200"><CardHeader className="pb-3"><div className="flex justify-between items-center mb-1"><CardTitle className="text-lg font-semibold">Progress toward $1M goal</CardTitle><span className="font-semibold text-indigo-600">{isLoading ? "…" : fmt(stats.totalValue)}</span></div><Progress value={Math.min((stats.totalValue/1e6)*100,100)} className="h-4 bg-gray-100 [&>div]:bg-indigo-500" /></CardHeader></Card>

      {/* Charts */}
      {!isLoading && companies.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {topPartners.length > 0 && <Card className="shadow-none border-gray-200 flex flex-col"><CardHeader><CardTitle className="text-lg font-semibold">Top Partners ($ Value)</CardTitle></CardHeader><div className="px-6 pb-6 min-h-[300px]"><ResponsiveContainer width="100%" height={300}><BarChart data={topPartners} layout="vertical" margin={{left:30,right:20}}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" /><XAxis type="number" tickFormatter={v => fmt(v)} /><YAxis dataKey="name" type="category" width={120} tick={{fontSize:12}} /><RechartsTooltip formatter={v => fmt(Number(v))} cursor={{fill:"rgba(0,0,0,0.04)"}} /><Bar dataKey="value" fill="#3b82f6" radius={[0,4,4,0]} barSize={20} /></BarChart></ResponsiveContainer></div></Card>}
          <Card className="shadow-none border-gray-200 flex flex-col"><CardHeader><CardTitle className="text-lg font-semibold">Companies by Credit Type</CardTitle></CardHeader><div className="px-6 pb-6 min-h-[300px]"><ResponsiveContainer width="100%" height={300}><BarChart data={catCounts} layout="vertical" margin={{left:30,right:20}}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" /><XAxis type="number" /><YAxis dataKey="name" type="category" width={140} tick={{fontSize:12}} /><RechartsTooltip cursor={{fill:"rgba(0,0,0,0.04)"}} /><Bar dataKey="count" fill="#6366f1" radius={[0,4,4,0]} barSize={20} /></BarChart></ResponsiveContainer></div></Card>
        </div>
      )}

      {/* Table */}
      <Card className="shadow-none border-gray-200 overflow-hidden">
        <CardHeader className="bg-gray-50/50 border-b border-gray-200 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">Company Directory <Badge variant="secondary" className="ml-2 font-mono">{filtered.length}</Badge></CardTitle>
            <div className="flex gap-2">
              <button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"><Plus className="w-4 h-4" /> Add Company</button>
              <button onClick={exportCSV} className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 bg-white border border-gray-200 rounded-md hover:bg-gray-50"><Download className="w-4 h-4" /> CSV</button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
            <input className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Search companies…" value={search} onChange={e => setSearch(e.target.value)} />
            <select className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm" value={creditTypeF} onChange={e => setCreditTypeF(e.target.value)}><option value="All">All Credit Types</option>{creditTypes.map(c => <option key={c}>{c}</option>)}</select>
            <select className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm" value={likelihoodF} onChange={e => setLikelihoodF(e.target.value)}><option value="All">All Likelihoods</option><option>Very High</option><option>High</option><option>Medium</option><option>Low</option></select>
            <select className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm" value={statusF} onChange={e => setStatusF(e.target.value)}><option value="All">All Statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow className="bg-gray-50 hover:bg-gray-50">
              {DISPLAY_COLUMNS.map(col => <TableHead key={col} className={`whitespace-nowrap text-xs ${(col==="Company"||col==="$ Value")?"cursor-pointer hover:text-gray-900":""}`} onClick={() => { if (col==="Company"||col==="$ Value") handleSort(col); }}><div className="flex items-center gap-1">{col}{(col==="Company"||col==="$ Value") && <ArrowUpDown className="w-3 h-3" />}</div></TableHead>)}
              <TableHead className="w-10" />
            </TableRow></TableHeader>
            <TableBody>
              {isLoading ? <SkeletonRows count={10} /> : filtered.length === 0 ? <TableRow><TableCell colSpan={DISPLAY_COLUMNS.length+1} className="h-32 text-center text-gray-500">No companies found.</TableCell></TableRow> :
              filtered.map((c,i) => (
                <TableRow key={`${c.Company}-${i}`} className="hover:bg-gray-50/50 transition-colors">
                  {DISPLAY_COLUMNS.map(col => {
                    if (col==="Likelihood of Institutional Partnership") { if (EDITABLE_SET.has(col)) return <TableCell key={col}><EditableCell company={c} field={col} onSave={onSave} /></TableCell>; return <TableCell key={col}>{c[col] ? <Badge variant="outline" className={likelihoodColor(c[col])}>{c[col]}</Badge> : <span className="text-gray-400">—</span>}</TableCell>; }
                    if (col==="Status") { if (EDITABLE_SET.has(col)) return <TableCell key={col}><EditableCell company={c} field={col} onSave={onSave} /></TableCell>; return <TableCell key={col}>{c[col] ? <Badge variant="outline" className={statusColor(c[col])}>{c[col]}</Badge> : <span className="text-gray-400">—</span>}</TableCell>; }
                    if (EDITABLE_SET.has(col)) return <TableCell key={col}><EditableCell company={c} field={col} onSave={onSave} /></TableCell>;
                    return <TableCell key={col} className="text-sm whitespace-nowrap">{c[col] || <span className="text-gray-400">—</span>}</TableCell>;
                  })}
                  <TableCell><button onClick={() => setDeleteTarget(c)} className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-red-50"><Trash2 className="w-4 h-4" /></button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {!isLoading && filtered.length > 0 && <div className="bg-gray-50 border-t border-gray-200 p-4 flex justify-between items-center"><span className="text-sm font-medium text-gray-500">Total $ value in view</span><span className="text-lg font-bold text-gray-900">{fmt(filteredTotal)}</span></div>}
      </Card>

      <AddCompanyModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={addCompany} nextSno={companies.length+1} />

      {deleteTarget && <div className="fixed inset-0 z-50 flex items-center justify-center"><div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} /><div className="relative bg-white rounded-xl border border-gray-200 shadow-xl p-6 max-w-sm mx-4"><h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Company</h3><p className="text-sm text-gray-600 mb-6">Delete <strong>{deleteTarget.Company}</strong> from the Google Sheet?</p><div className="flex justify-end gap-3"><button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">Cancel</button><button onClick={confirmDelete} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Delete</button></div></div></div>}
    </div>
  );
}
