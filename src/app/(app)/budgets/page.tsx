"use client";

import { BudgetForm } from "@/components/forms/BudgetForm";
import { CategoryBudgetProgressList } from "@/components/app/CategoryBudgetProgressList";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function BudgetsPage() {
  return (
    <ScrollArea className="h-[calc(100vh-theme(spacing.24))]">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-1">
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Set Your Budgets</h2>
          <BudgetForm />
        </div>
        <div className="space-y-6">
           <h2 className="text-2xl font-semibold">Budget Progress</h2>
          <CategoryBudgetProgressList />
        </div>
      </div>
    </ScrollArea>
  );
}
