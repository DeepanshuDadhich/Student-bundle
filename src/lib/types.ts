export type Company = {
  "Credit Type": string;
  "Company": string;
  "Existing Program": string;
  "Typical Credit Value": string;
  "Likelihood of Institutional Partnership": string;
  "PoC from Polaris": string;
  "Contact Person": string;
  "Status": string;
  "$ Value": string;
};

export type CompanyPartial = Partial<Company>;

export const EDITABLE_SELECT_FIELDS: Record<string, string[]> = {
  "Status": [
    "Not Started", "FC Done", "In Conversation", "Proposal Sent",
    "Docs Shared", "Signed", "Declined", "On Hold",
  ],
  "Likelihood of Institutional Partnership": [
    "Very High", "High", "Medium", "Low", "TBD",
  ],
};

export const EDITABLE_TEXT_FIELDS = [
  "PoC from Polaris", "Contact Person", "$ Value",
];

export const EDITABLE_DATE_FIELDS: string[] = [];

export const DISPLAY_COLUMNS: (keyof Company)[] = [
  "Company", "Credit Type", "Existing Program", "Typical Credit Value",
  "Likelihood of Institutional Partnership", "PoC from Polaris",
  "Contact Person", "Status", "$ Value",
];

export function parseUsdValue(raw: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[₹$,\s]/g, "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}
