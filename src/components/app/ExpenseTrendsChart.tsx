
"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAppData } from "@/contexts/AppDataContext";
import { useMemo } from "react";
import { format, parseISO } from "date-fns";

interface MonthlyExpense {
  monthYear: string; // For sorting, e.g., "2023-07"
  name: string; // For display, e.g., "Jul 2023"
  totalExpenses: number;
}

export function ExpenseTrendsChart() {
  const { transactions } = useAppData();

  const monthlyExpenseData = useMemo(() => {
    const expensesByMonth: Record<string, number> = {};

    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        try {
          const date = parseISO(t.date);
          const monthYearKey = format(date, "yyyy-MM"); // Key for sorting and aggregation
          expensesByMonth[monthYearKey] = (expensesByMonth[monthYearKey] || 0) + t.amount;
        } catch (error) {
          console.error("Invalid date format for transaction:", t.id, t.date, error);
        }
      });

    return Object.entries(expensesByMonth)
      .map(([monthYear, totalExpenses]) => {
        // Create a date from yyyy-MM to ensure correct month display
        const [year, month] = monthYear.split("-");
        const dateForFormatting = new Date(parseInt(year), parseInt(month) - 1, 1);
        return {
          monthYear, // Original key for sorting
          name: format(dateForFormatting, "MMM yyyy"), // Display name
          totalExpenses,
        };
      })
      .sort((a, b) => a.monthYear.localeCompare(b.monthYear)); // Sort chronologically
  }, [transactions]);

  if (monthlyExpenseData.length === 0) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Monthly Expense Trends</CardTitle>
          <CardDescription>Your spending patterns over time</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[300px]">
          <p className="text-muted-foreground">No expense data available to display trends.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Monthly Expense Trends</CardTitle>
        <CardDescription>Your spending patterns over time</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyExpenseData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
            <Tooltip
              formatter={(value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
              cursor={{ fill: "hsl(var(--muted))" }}
              contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "var(--radius)"}}
            />
            <Legend wrapperStyle={{fontSize: "12px"}}/>
            <Bar dataKey="totalExpenses" fill="hsl(var(--chart-1))" name="Total Expenses" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
