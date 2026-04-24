"use client";

import useSWR from "swr";
import { Company, CompanyPartial } from "@/lib/types";
import { toast } from "sonner";
import { useCallback } from "react";

const fetcher = (url: string) =>
  fetch(url).then(async (res) => {
    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: "Fetch failed" }));
      throw new Error(body.error || "Failed to load companies");
    }
    return res.json() as Promise<Company[]>;
  });

export function useCompanies() {
  const { data, error, isLoading, mutate } = useSWR<Company[]>(
    "/api/companies", fetcher,
    { revalidateOnFocus: false, dedupingInterval: 5000,
      onError: (err: Error) => { toast.error(err.message || "Failed to load data"); } }
  );

  const updateField = useCallback(async (companyName: string, field: keyof Company, value: string) => {
    const prev = data;
    mutate((cur) => cur?.map((c) => c["Company"] === companyName ? { ...c, [field]: value } : c), false);
    try {
      const res = await fetch(`/api/companies/${encodeURIComponent(companyName)}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value } as CompanyPartial),
      });
      if (!res.ok) { const b = await res.json().catch(() => ({ error: "Save failed" })); throw new Error(b.error); }
      toast.success("Saved");
    } catch (err: unknown) {
      mutate(prev, false);
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  }, [data, mutate]);

  const addCompany = useCallback(async (company: Company) => {
    try {
      const res = await fetch("/api/companies", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(company),
      });
      if (!res.ok) { const b = await res.json().catch(() => ({ error: "Add failed" })); throw new Error(b.error); }
      await mutate();
      toast.success("Company added");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add");
      throw err;
    }
  }, [mutate]);

  const removeCompany = useCallback(async (companyName: string, displayName: string) => {
    const prev = data;
    mutate((cur) => cur?.filter((c) => c["Company"] !== companyName), false);
    try {
      const res = await fetch(`/api/companies/${encodeURIComponent(companyName)}`, { method: "DELETE" });
      if (!res.ok) { const b = await res.json().catch(() => ({ error: "Delete failed" })); throw new Error(b.error); }
      toast.success(`Deleted ${displayName}`);
    } catch (err: unknown) {
      mutate(prev, false);
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  }, [data, mutate]);

  return { companies: data || [], isLoading, isError: !!error, errorMessage: error instanceof Error ? error.message : "", mutate, updateField, addCompany, removeCompany };
}
