import { Company, CompanyPartial } from "./types";

const BASE = process.env.SHEETDB_API_URL;

if (!BASE) {
  throw new Error("SHEETDB_API_URL environment variable is not set");
}

async function sheetFetch(path: string, options?: RequestInit): Promise<Response> {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "Unknown error");
    throw new Error(`SheetDB error (${res.status}) ${options?.method || "GET"} ${path}: ${text}`);
  }
  return res;
}

export async function getAll(): Promise<Company[]> {
  const res = await sheetFetch("/");
  return res.json();
}

export async function addRow(data: Company): Promise<{ created: number }> {
  const res = await sheetFetch("/", {
    method: "POST",
    body: JSON.stringify({ data: [data] }),
  });
  return res.json();
}

export async function updateRow(companyName: string, data: CompanyPartial): Promise<{ updated: number }> {
  const res = await sheetFetch(`/Company/${encodeURIComponent(companyName)}`, {
    method: "PATCH",
    body: JSON.stringify({ data }),
  });
  return res.json();
}

export async function deleteRow(companyName: string): Promise<{ deleted: number }> {
  const res = await sheetFetch(`/Company/${encodeURIComponent(companyName)}`, {
    method: "DELETE",
  });
  return res.json();
}
