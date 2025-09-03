
"use client";

import { useAppData } from "@/contexts/AppDataContext";
import { SummaryCard } from "@/components/app/SummaryCard";
import { RecentTransactionsTable } from "@/components/app/RecentTransactionsTable";
import { ExpenseBreakdownPieChart } from "@/components/app/ExpenseBreakdownPieChart";
import { ExpenseTrendsChart } from "@/components/app/ExpenseTrendsChart"; // Import the new chart
import { DollarSign, TrendingUp, TrendingDown, Wallet, AlertTriangle } from "lucide-react";
import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function DashboardPage() {
  const { transactions, budgets } = useAppData();

  const summary = useMemo(() => {
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    const netBalance = totalIncome - totalExpenses;
    const remainingBudget = budgets.overallBudget - totalExpenses;
    return { totalIncome, totalExpenses, netBalance, remainingBudget };
  }, [transactions, budgets.overallBudget]);

  const budgetProgress = budgets.overallBudget > 0 ? Math.max(0, Math.min(100, (summary.totalExpenses / budgets.overallBudget) * 100)) : 0;
  const budgetStatusColor = budgetProgress > 100 ? "text-destructive" : budgetProgress > 80 ? "text-orange-500" : "text-accent-foreground";


  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard title="Total Income" value={summary.totalIncome} icon={TrendingUp} valueClassName="text-accent-foreground" />
        <SummaryCard title="Total Expenses" value={summary.totalExpenses} icon={TrendingDown} valueClassName="text-destructive" />
        <SummaryCard title="Net Balance" value={summary.netBalance} icon={Wallet} valueClassName={summary.netBalance >= 0 ? "text-accent-foreground" : "text-destructive"} />
        <SummaryCard title="Remaining Budget" value={summary.remainingBudget > 0 ? summary.remainingBudget : 0} icon={DollarSign} valueClassName={summary.remainingBudget >=0 ? budgetStatusColor : "text-destructive"}/>
      </div>

      {budgets.overallBudget > 0 && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Overall Budget Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-muted-foreground">
                Spent: {summary.totalExpenses.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} of {budgets.overallBudget.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
              </span>
              <span className={`text-sm font-semibold ${budgetStatusColor}`}>
                {budgetProgress.toFixed(1)}%
              </span>
            </div>
            <Progress value={budgetProgress} aria-label="Overall budget progress" className={budgetProgress > 100 ? "[&>div]:bg-destructive" : budgetProgress > 80 ? "[&>div]:bg-orange-500" : "[&>div]:bg-accent"} />
            {budgetProgress > 100 && (
              <p className="mt-2 text-sm text-destructive flex items-center"><AlertTriangle className="w-4 h-4 mr-1"/> You've exceeded your overall budget!</p>
            )}
             {budgetProgress > 80 && budgetProgress <= 100 && (
              <p className="mt-2 text-sm text-orange-500 flex items-center"><AlertTriangle className="w-4 h-4 mr-1"/> Nearing overall budget limit.</p>
            )}
          </CardContent>
        </Card>
      )}
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ExpenseBreakdownPieChart />
        <ExpenseTrendsChart /> {/* Add the new chart here */}
      </div>
      <RecentTransactionsTable />
    </div>
  );
}
