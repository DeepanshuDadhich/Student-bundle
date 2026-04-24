import { NextResponse } from "next/server";
import { updateRow, deleteRow } from "@/lib/sheetdb";
import { CompanyPartial } from "@/lib/types";

export async function PATCH(
  request: Request,
  { params }: { params: { name: string } }
) {
  try {
    const name = decodeURIComponent(params.name);
    if (!name) return NextResponse.json({ error: "Company name is required" }, { status: 400 });
    const body: CompanyPartial = await request.json();
    const result = await updateRow(name, body);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update";
    console.error(`PATCH error:`, message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { name: string } }
) {
  try {
    const name = decodeURIComponent(params.name);
    if (!name) return NextResponse.json({ error: "Company name is required" }, { status: 400 });
    const result = await deleteRow(name);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete";
    console.error(`DELETE error:`, message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
