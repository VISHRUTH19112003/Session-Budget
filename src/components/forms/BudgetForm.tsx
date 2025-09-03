"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAppData } from "@/contexts/AppDataContext";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react"; // Combined useEffect import
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const overallBudgetSchema = z.object({
  overallBudget: z.coerce.number().min(0, "Overall budget must be non-negative"),
});

type OverallBudgetFormValues = z.infer<typeof overallBudgetSchema>;

const categoryBudgetSchema = z.object({
  categoryId: z.string(),
  amount: z.coerce.number().min(0, "Budget must be non-negative"),
});

type CategoryBudgetFormValues = z.infer<typeof categoryBudgetSchema>;


export function BudgetForm() {
  const { budgets, categories, setOverallBudget, setCategoryBudget } = useAppData();
  const { toast } = useToast();
  const [isOverallSubmitting, setIsOverallSubmitting] = useState(false);
  const [isCategorySubmitting, setIsCategorySubmitting] = useState<Record<string, boolean>>({});

  const overallBudgetForm = useForm<OverallBudgetFormValues>({
    resolver: zodResolver(overallBudgetSchema),
    defaultValues: { overallBudget: budgets.overallBudget || 0 },
  });
  
  // Need to use an effect to update defaultValues if budgets.overallBudget changes after initial mount
  // This can happen if data loads from sessionStorage after initial render
  useEffect(() => { // Changed from useState to useEffect
    overallBudgetForm.reset({ overallBudget: budgets.overallBudget || 0 });
  }, [budgets.overallBudget, overallBudgetForm])

  const onOverallSubmit = (values: OverallBudgetFormValues) => {
    setIsOverallSubmitting(true);
    setOverallBudget(values.overallBudget);
    toast({ title: "Success", description: "Overall budget updated." });
    setIsOverallSubmitting(false);
  };
  
  const categoryBudgetForms = categories.map(category => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const form = useForm<CategoryBudgetFormValues>({
      resolver: zodResolver(categoryBudgetSchema),
      defaultValues: { 
        categoryId: category.id, 
        amount: budgets.categoryBudgets[category.id] || 0 
      },
    });
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => { // Keep form in sync if budget data changes
      form.reset({ categoryId: category.id, amount: budgets.categoryBudgets[category.id] || 0 });
    }, [budgets.categoryBudgets, category.id, form]);
    return { category, form };
  });


  const onCategorySubmit = (categoryId: string, values: CategoryBudgetFormValues) => {
    setIsCategorySubmitting(prev => ({ ...prev, [categoryId]: true }));
    setCategoryBudget(categoryId, values.amount);
    const categoryName = categories.find(c=>c.id===categoryId)?.name || "Category";
    toast({ title: "Success", description: `Budget for ${categoryName} updated.` });
    setIsCategorySubmitting(prev => ({ ...prev, [categoryId]: false }));
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Overall Budget</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...overallBudgetForm}>
            <form onSubmit={overallBudgetForm.handleSubmit(onOverallSubmit)} className="space-y-4">
              <FormField
                control={overallBudgetForm.control}
                name="overallBudget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Set Your Total Monthly Budget</FormLabel>
                    <FormControl>
                      <Input type="number" step="1" placeholder="e.g., 2000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isOverallSubmitting}>
                {isOverallSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Set Overall Budget
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Category Budgets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {categories.length === 0 && <p className="text-muted-foreground">Add categories to set specific budgets.</p>}
          {categoryBudgetForms.map(({ category, form }) => (
            <Form {...form} key={category.id}>
              <form 
                onSubmit={form.handleSubmit((values) => onCategorySubmit(category.id, values))} 
                className="space-y-3 p-4 border rounded-md bg-card"
              >
                <h3 className="font-medium">{category.name}</h3>
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Budget for {category.name}</FormLabel>
                      <FormControl>
                         <Input type="number" step="1" placeholder="e.g., 500" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <Button type="submit" size="sm" variant="outline" disabled={isCategorySubmitting[category.id]}>
                  {isCategorySubmitting[category.id] && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Set Budget for {category.name}
                </Button>
              </form>
            </Form>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
