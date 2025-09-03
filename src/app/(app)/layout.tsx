"use client";

import type { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { SidebarNav } from "@/components/app/SidebarNav";
import { AppHeader } from "@/components/app/AppHeader";
import { usePathname } from "next/navigation";
import { useAppData } from "@/contexts/AppDataContext";
import { Loader2 } from "lucide-react";

// Function to get page title based on pathname
const getPageTitle = (pathname: string): string => {
  if (pathname.startsWith("/dashboard")) return "Dashboard";
  if (pathname.startsWith("/transactions")) return "Transactions";
  if (pathname.startsWith("/categories")) return "Categories";
  if (pathname.startsWith("/budgets")) return "Budgets";
  if (pathname.startsWith("/settings")) return "Settings";
  return "SessionBudget";
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);
  const { isInitialized } = useAppData();

  if (!isInitialized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        <SidebarNav />
        <div className="flex flex-1 flex-col">
          <AppHeader title={pageTitle} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
