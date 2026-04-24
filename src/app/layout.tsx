import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Building2, GitBranch, CalendarDays } from "lucide-react";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Polaris School of Technology - Student Bundle Credits Tracker",
  description: "Track $1,000,000 USD in SaaS credits from partner companies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable)}>
      <body className="antialiased bg-gray-50 dark:bg-gray-950 flex h-screen overflow-hidden">
        {/* Sidebar Nav */}
        <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex-shrink-0 flex flex-col">
          <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-800">
            <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">
              Polaris Credits
            </span>
          </div>
          <nav className="flex-1 py-6 px-4 space-y-1">
            <a href="#" className="flex items-center px-3 py-2 text-sm font-medium rounded-md bg-indigo-50 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400">
              <LayoutDashboard className="mr-3 h-5 w-5" />
              Dashboard
            </a>
            <a href="#" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <Building2 className="mr-3 h-5 w-5 text-gray-400" />
              Companies
            </a>
            <a href="#" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <GitBranch className="mr-3 h-5 w-5 text-gray-400" />
              Pipeline
            </a>
            <a href="#" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <CalendarDays className="mr-3 h-5 w-5 text-gray-400" />
              Follow-up Calendar
            </a>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Header */}
          <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 flex-shrink-0">
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              Student Bundle Credits Tracker
            </h1>
            <div className="flex items-center">
              <div className="bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300 px-4 py-1.5 rounded-full text-sm font-semibold flex items-center space-x-2 border border-indigo-200 dark:border-indigo-800">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
                <span>Goal: $1M Credits</span>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
          <Toaster position="bottom-right" richColors closeButton />
        </div>
      </body>
    </html>
  );
}
