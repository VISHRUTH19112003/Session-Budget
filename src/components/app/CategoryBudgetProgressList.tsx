"use client";

import { useAppData } from "@/contexts/AppDataContext";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export function CategoryBudgetProgressList() {
  const { transactions, categories, budgets } = useAppData();

  const categoryExpenses: Record<string, number> = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      categoryExpenses[t.categoryId] = (categoryExpenses[t.categoryId] || 0) + t.amount;
    });

  const relevantCategories = categories.filter(category => budgets.categoryBudgets[category.id] !== undefined && budgets.categoryBudgets[category.id] > 0);

  if (relevantCategories.length === 0) {
    return (
       <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Category Budget Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No category budgets set. Go to the Budgets page to set them up.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
       <CardHeader>
        <CardTitle>Category Budget Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
      {relevantCategories.map((category) => {
        const budgetAmount = budgets.categoryBudgets[category.id] || 0;
        const spentAmount = categoryExpenses[category.id] || 0;
        const progress = budgetAmount > 0 ? Math.max(0, Math.min(100, (spentAmount / budgetAmount) * 100)) : 0;
        const budgetStatusColor = progress > 100 ? "text-destructive" : progress > 80 ? "text-orange-500" : "text-accent-foreground";


        return (
          <div key={category.id} className="p-3 border rounded-md">
            <div className="flex justify-between items-center mb-1">
              <h4 className="font-medium">{category.name}</h4>
              <span className={`text-sm font-semibold ${budgetStatusColor}`}>
                 {progress.toFixed(1)}%
              </span>
            </div>
            <Progress value={progress} aria-label={`${category.name} budget progress`} className={progress > 100 ? "[&>div]:bg-destructive" : progress > 80 ? "[&>div]:bg-orange-500" : "[&>div]:bg-accent"}/>
            <p className="text-xs text-muted-foreground mt-1">
              Spent: {spentAmount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} of {budgetAmount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
            </p>
            {progress > 100 && (
              <p className="mt-1 text-xs text-destructive flex items-center"><AlertTriangle className="w-3 h-3 mr-1"/> Budget exceeded!</p>
            )}
            {progress > 80 && progress <= 100 && (
              <p className="mt-1 text-xs text-orange-500 flex items-center"><AlertTriangle className="w-3 h-3 mr-1"/> Nearing budget limit.</p>
            )}
          </div>
        );
      })}
      </CardContent>
    </Card>
  );
}
