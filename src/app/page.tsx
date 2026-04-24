"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import { ArrowUpDown, Download } from "lucide-react";

type Company = {
  id: number;
  name: string;
  category: string;
  tier: "Anchor" | "Core" | "Supporting" | "Extended";
  credits: string;
  usdValue: number;
  leadType: "Hot" | "Warm" | "TBD" | "";
  dealStage: "Ready to Use" | "Needs Outreach" | "In Progress" | "Closed - Won";
  poc: string;
  outreachStatus: string;
  appLink?: string;
  notes?: string;
};

const SEED_COMPANIES: Company[] = [
  { id: 1, name: "AWS", category: "Cloud & Infra", tier: "Anchor", credits: "Up to $100,000", usdValue: 100000, leadType: "Hot", dealStage: "Needs Outreach", poc: "Arkodyuti Saha", outreachStatus: "" },
  { id: 2, name: "Google Cloud", category: "Cloud & Infra", tier: "Anchor", credits: "Up to $350,000", usdValue: 350000, leadType: "TBD", dealStage: "Needs Outreach", poc: "Farish", outreachStatus: "" },
  { id: 3, name: "Microsoft Azure", category: "Cloud & Infra", tier: "Anchor", credits: "Up to $150,000", usdValue: 150000, leadType: "Hot", dealStage: "Needs Outreach", poc: "Vivek", outreachStatus: "" },
  { id: 4, name: "Oracle Cloud", category: "Cloud & Infra", tier: "Core", credits: "$500,000", usdValue: 500000, leadType: "Hot", dealStage: "Needs Outreach", poc: "", outreachStatus: "" },
  { id: 5, name: "DigitalOcean", category: "Cloud & Infra", tier: "Anchor", credits: "Up to $100,000", usdValue: 100000, leadType: "Hot", dealStage: "Needs Outreach", poc: "Haimantika", outreachStatus: "" },
  { id: 6, name: "Vultr", category: "Cloud & Infra", tier: "Anchor", credits: "$100,000", usdValue: 100000, leadType: "Hot", dealStage: "Needs Outreach", poc: "Mirdul", outreachStatus: "" },
  { id: 7, name: "Databricks", category: "Data & Analytics", tier: "Anchor", credits: "Up to $50,000", usdValue: 50000, leadType: "Hot", dealStage: "Needs Outreach", poc: "Prashant Sharma", outreachStatus: "" },
  { id: 8, name: "Pinecone", category: "Data & Analytics", tier: "Extended", credits: "$100,000", usdValue: 100000, leadType: "TBD", dealStage: "Ready to Use", poc: "", outreachStatus: "" },
  { id: 9, name: "Anthropic", category: "AI & ML", tier: "Supporting", credits: "$25,000", usdValue: 25000, leadType: "TBD", dealStage: "Needs Outreach", poc: "", outreachStatus: "" },
  { id: 10, name: "OpenAI", category: "AI & ML", tier: "Supporting", credits: "$2,500", usdValue: 2500, leadType: "TBD", dealStage: "Needs Outreach", poc: "", outreachStatus: "" },
  { id: 11, name: "Stripe", category: "Payments", tier: "Extended", credits: "$50K+ perks", usdValue: 50000, leadType: "TBD", dealStage: "Ready to Use", poc: "", outreachStatus: "" },
  { id: 12, name: "Brex", category: "Payments", tier: "Extended", credits: "$500K+", usdValue: 500000, leadType: "TBD", dealStage: "Ready to Use", poc: "", outreachStatus: "" },
  { id: 13, name: "GitHub", category: "DevTools", tier: "Anchor", credits: "$200+ value", usdValue: 200, leadType: "TBD", dealStage: "Ready to Use", poc: "", outreachStatus: "" },
  { id: 14, name: "IBM Cloud", category: "Cloud & Infra", tier: "Anchor", credits: "$120,000", usdValue: 120000, leadType: "Warm", dealStage: "Needs Outreach", poc: "", outreachStatus: "" },
];

const TOP_ANCHORS_DATA = [
  { name: "Oracle Cloud", value: 500000 },
  { name: "Google Cloud", value: 350000 },
  { name: "Microsoft Azure", value: 150000 },
  { name: "IBM Cloud", value: 120000 },
  { name: "AWS", value: 100000 },
  { name: "DigitalOcean", value: 100000 },
  { name: "Vultr", value: 100000 },
  { name: "Databricks", value: 50000 },
];

const CATEGORY_COUNTS_DATA = [
  { name: "Data & Analytics", count: 31 },
  { name: "Productivity", count: 31 },
  { name: "DevTools", count: 19 },
  { name: "AI & ML", count: 18 },
  { name: "Cloud & Infra", count: 15 },
  { name: "Payments", count: 10 },
  { name: "Ecosystem", count: 7 },
  { name: "Learning", count: 7 },
  { name: "Other", count: 6 },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function DashboardPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [tierFilter, setTierFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");
  const [leadFilter, setLeadFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [sortField, setSortField] = useState<"name" | "usdValue">("usdValue");
  const [sortDesc, setSortDesc] = useState(true);

  // Dynamic category list from data + mocked
  const categories = useMemo(() => {
    const cats = new Set(SEED_COMPANIES.map((c) => c.category));
    CATEGORY_COUNTS_DATA.forEach((c) => cats.add(c.name));
    return Array.from(cats).sort();
  }, []);

  const filteredCompanies = useMemo(() => {
    return SEED_COMPANIES.filter((c) => {
      if (tierFilter !== "All" && c.tier !== tierFilter) return false;
      if (stageFilter !== "All" && c.dealStage !== stageFilter) return false;
      if (leadFilter !== "All" && c.leadType !== leadFilter) return false;
      if (categoryFilter !== "All" && c.category !== categoryFilter) return false;
      if (
        searchTerm &&
        !c.name.toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === "name") {
        comparison = a.name.localeCompare(b.name);
      } else {
        comparison = a.usdValue - b.usdValue;
      }
      return sortDesc ? -comparison : comparison;
    });
  }, [searchTerm, tierFilter, stageFilter, leadFilter, categoryFilter, sortField, sortDesc]);

  const totalFilteredValue = filteredCompanies.reduce(
    (sum, c) => sum + c.usdValue,
    0
  );

  const handleSort = (field: "name" | "usdValue") => {
    if (sortField === field) {
      setSortDesc(!sortDesc);
    } else {
      setSortField(field);
      setSortDesc(true);
    }
  };

  const exportCSV = () => {
    const headers = [
      "Company",
      "Category",
      "Tier",
      "Credits/Offer",
      "Est. USD Value",
      "Lead Type",
      "Deal Stage",
      "POC",
      "Outreach Status",
    ];
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        headers.join(","),
        ...filteredCompanies.map((c) =>
          [
            `"${c.name}"`,
            `"${c.category}"`,
            `"${c.tier}"`,
            `"${c.credits}"`,
            c.usdValue,
            `"${c.leadType}"`,
            `"${c.dealStage}"`,
            `"${c.poc}"`,
            `"${c.outreachStatus}"`,
          ].join(",")
        ),
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "polaris-credits-tracker.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "Anchor":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800";
      case "Core":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800";
      case "Supporting":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800";
      case "Extended":
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700";
    }
  };

  const getLeadColor = (lead: string) => {
    switch (lead) {
      case "Hot":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800";
      case "Warm":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800";
      case "TBD":
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700";
    }
  };

  const getStageColor = (stage: string) => {
    if (stage === "Ready to Use") {
      return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800";
    }
    if (stage === "Needs Outreach") {
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800";
    }
    return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800";
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* 1. KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="shadow-none border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardDescription className="font-medium text-gray-500">Target</CardDescription>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
              $1,000,000
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="shadow-none border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardDescription className="font-medium text-gray-500">Max Potential</CardDescription>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
              $4,050,000
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="shadow-none border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardDescription className="font-medium text-gray-500">Companies Tracked</CardDescription>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
              145
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="shadow-none border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardDescription className="font-medium text-gray-500">Ready to Use</CardDescription>
            <CardTitle className="text-2xl font-bold text-green-600 dark:text-green-500">
              96
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="shadow-none border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-2">
            <CardDescription className="font-medium text-gray-500">Needs Outreach</CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-500">
              49
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* 2. Progress Bar */}
      <Card className="shadow-none border-gray-200 dark:border-gray-800">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center mb-1">
            <CardTitle className="text-lg font-semibold">Progress toward $1M goal</CardTitle>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">100%+</span>
          </div>
          <Progress value={100} className="h-4 bg-gray-100 dark:bg-gray-800 [&>div]:bg-indigo-500" />
          <div className="flex flex-wrap gap-4 pt-3 text-sm font-medium text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-blue-500"></div>Cloud $1.47M</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-indigo-500"></div>AI $135K</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-purple-500"></div>Data $955K</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-gray-400"></div>Other $1.5M</div>
          </div>
        </CardHeader>
      </Card>

      {/* 3. Two Charts side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-none border-gray-200 dark:border-gray-800 flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Top 8 Anchor Partners (USD Value)</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={TOP_ANCHORS_DATA}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.2} />
                <XAxis type="number" tickFormatter={(v) => `$${v / 1000}K`} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                <RechartsTooltip 
                  formatter={(value) => formatCurrency(Number(value))}
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-none border-gray-200 dark:border-gray-800 flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Companies by Category</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={CATEGORY_COUNTS_DATA}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.2} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* 4. Priority Companies Snippet */}
      <div className="pt-4 pb-2">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">High Priority Outreach</h2>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {SEED_COMPANIES.filter(c => c.tier === "Anchor" || c.leadType === "Hot").sort((a,b) => b.usdValue - a.usdValue).slice(0, 5).map(c => (
            <div key={c.id} className="min-w-[250px] p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col gap-1">
              <div className="flex justify-between items-start">
                <span className="font-semibold text-gray-900 dark:text-white">{c.name}</span>
                <Badge variant="outline" className={getTierColor(c.tier)}>{c.tier}</Badge>
              </div>
              <span className="text-sm text-gray-500 font-medium">{formatCurrency(c.usdValue)}</span>
              <div className="mt-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                POC: <span className="text-gray-900 dark:text-white">{c.poc || "Unknown"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Filterable Company Table */}
      <Card className="shadow-none border-gray-200 dark:border-gray-800 overflow-hidden">
        <CardHeader className="bg-gray-50/50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              Company Directory
              <Badge variant="secondary" className="ml-2 font-mono">{filteredCompanies.length}</Badge>
            </CardTitle>
            <button 
              onClick={exportCSV}
              className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4">
            <Input 
              placeholder="Search companies..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white dark:bg-gray-950"
            />
            
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="bg-white dark:bg-gray-950">
                <SelectValue placeholder="Tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Tiers</SelectItem>
                <SelectItem value="Anchor">Anchor</SelectItem>
                <SelectItem value="Core">Core</SelectItem>
                <SelectItem value="Supporting">Supporting</SelectItem>
                <SelectItem value="Extended">Extended</SelectItem>
              </SelectContent>
            </Select>

            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="bg-white dark:bg-gray-950">
                <SelectValue placeholder="Deal Stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Stages</SelectItem>
                <SelectItem value="Ready to Use">Ready to Use</SelectItem>
                <SelectItem value="Needs Outreach">Needs Outreach</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Closed - Won">Closed - Won</SelectItem>
              </SelectContent>
            </Select>

            <Select value={leadFilter} onValueChange={setLeadFilter}>
              <SelectTrigger className="bg-white dark:bg-gray-950">
                <SelectValue placeholder="Lead Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Leads</SelectItem>
                <SelectItem value="Hot">Hot</SelectItem>
                <SelectItem value="Warm">Warm</SelectItem>
                <SelectItem value="TBD">TBD</SelectItem>
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="bg-white dark:bg-gray-950">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-50 dark:hover:bg-gray-900/50">
                <TableHead className="w-12 text-center">#</TableHead>
                <TableHead 
                  className="font-semibold cursor-pointer hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                  onClick={() => handleSort("name")}
                >
                  <div className="flex items-center gap-1">
                    Company <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Credits / Offer</TableHead>
                <TableHead 
                  className="text-right font-semibold cursor-pointer hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                  onClick={() => handleSort("usdValue")}
                >
                  <div className="flex items-center justify-end gap-1">
                    Est. USD Value <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead>Lead Type</TableHead>
                <TableHead>Deal Stage</TableHead>
                <TableHead>POC</TableHead>
                <TableHead>Outreach</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCompanies.map((company, index) => (
                <TableRow key={company.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors border-gray-100 dark:border-gray-800">
                  <TableCell className="text-center text-gray-400 font-mono text-xs">{index + 1}</TableCell>
                  <TableCell className="font-medium text-gray-900 dark:text-white">{company.name}</TableCell>
                  <TableCell className="text-gray-600 dark:text-gray-300 text-sm">{company.category}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`font-medium ${getTierColor(company.tier)}`}>
                      {company.tier}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-700 dark:text-gray-300 font-medium text-sm">{company.credits}</TableCell>
                  <TableCell className="text-right font-mono text-sm text-gray-900 dark:text-white">
                    {formatCurrency(company.usdValue)}
                  </TableCell>
                  <TableCell>
                    {company.leadType ? (
                      <Badge variant="outline" className={getLeadColor(company.leadType)}>
                        {company.leadType}
                      </Badge>
                    ) : (
                      <span className="text-gray-400 text-xs">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStageColor(company.dealStage)}>
                      {company.dealStage}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600 dark:text-gray-400">
                    {company.poc || <span className="italic text-gray-400">Unassigned</span>}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600 dark:text-gray-400">
                    {company.outreachStatus || <span className="italic text-gray-400">-</span>}
                  </TableCell>
                </TableRow>
              ))}
              
              {filteredCompanies.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="h-32 text-center text-gray-500">
                    No companies found matching your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Total Row */}
        {filteredCompanies.length > 0 && (
          <div className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 p-4 flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Total value in view
            </span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {formatCurrency(totalFilteredValue)}
            </span>
          </div>
        )}
      </Card>
    </div>
  );
}
