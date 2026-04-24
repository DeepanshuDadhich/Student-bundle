import { NextResponse } from "next/server";
import { getAll, addRow } from "@/lib/sheetdb";
import { Company } from "@/lib/types";

export async function GET() {
  try {
    const data = await getAll();
    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch companies";
    console.error("GET /api/companies error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body: Company = await request.json();
    if (!body["Company"]) {
      return NextResponse.json({ error: "Company name is required" }, { status: 400 });
    }
    const result = await addRow(body);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to add company";
    console.error("POST /api/companies error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
