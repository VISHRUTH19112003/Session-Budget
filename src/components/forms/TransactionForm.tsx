
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod"; // Added this line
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAppData } from "@/contexts/AppDataContext";
import type { Transaction, TransactionType } from "@/lib/types";
import { useEffect, useState, useCallback } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Loader2, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { suggestTransactionCategory } from "@/ai/flows/suggest-transaction-category"; // AI function

const formSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  type: z.enum(["income", "expense"]),
  categoryId: z.string().min(1, "Category is required"),
  date: z.date({ required_error: "Date is required."}),
});

type TransactionFormValues = z.infer<typeof formSchema>;

interface TransactionFormProps {
  transaction?: Transaction;
  onSuccess: () => void;
}

export function TransactionForm({ transaction, onSuccess }: TransactionFormProps) {
  const { categories, addTransaction, editTransaction, getCategoryNameById } = useAppData();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuggestingCategory, setIsSuggestingCategory] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState<{ id: string, name: string} | null>(null);


  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: transaction
      ? {
          ...transaction,
          amount: Math.abs(transaction.amount), // ensure positive for form
          date: new Date(transaction.date),
        }
      : {
          description: "",
          amount: 0,
          type: "expense" as TransactionType,
          categoryId: "",
          date: new Date(),
        },
  });

  const transactionDescription = form.watch("description");

  const handleCategorySuggestion = useCallback(async () => {
    if (!transactionDescription || transactionDescription.length < 3) {
      setSuggestedCategory(null);
      return;
    }
    setIsSuggestingCategory(true);
    try {
      const existingCategoriesForAI = categories.map(c => c.name);
      const result = await suggestTransactionCategory({
        transactionDescription,
        existingCategories: existingCategoriesForAI,
      });
      if (result.shouldSurface && result.suggestedCategory) {
        const matchedCategory = categories.find(c => c.name === result.suggestedCategory);
        if (matchedCategory) {
          setSuggestedCategory({ id: matchedCategory.id, name: matchedCategory.name });
        } else if (result.suggestedCategory.toLowerCase() === "miscellaneous") {
           const miscCategory = categories.find(c => c.name.toLowerCase() === "miscellaneous");
           if (miscCategory) setSuggestedCategory({id: miscCategory.id, name: miscCategory.name});
        } else {
          setSuggestedCategory(null); // Suggestion is for a non-existent category (other than misc)
        }
      } else {
        setSuggestedCategory(null);
      }
    } catch (error) {
      console.error("Error suggesting category:", error);
      setSuggestedCategory(null);
    } finally {
      setIsSuggestingCategory(false);
    }
  }, [transactionDescription, categories]);
  
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (transaction?.id) return; // Don't auto-suggest for existing transactions
      handleCategorySuggestion();
    }, 500); // Debounce AI call
    return () => clearTimeout(debounceTimer);
  }, [transactionDescription, handleCategorySuggestion, transaction?.id]);


  const onSubmit = (values: TransactionFormValues) => {
    setIsSubmitting(true);
    const transactionData = {
      ...values,
      date: values.date.toISOString(),
      amount: values.type === "income" ? values.amount : values.amount, // Amount is already positive
    };

    if (transaction) {
      editTransaction({ ...transactionData, id: transaction.id });
      toast({ title: "Success", description: "Transaction updated." });
    } else {
      addTransaction(transactionData);
      toast({ title: "Success", description: "Transaction added." });
    }
    setIsSubmitting(false);
    onSuccess();
  };
  
  const handleAcceptSuggestion = () => {
    if (suggestedCategory) {
      form.setValue("categoryId", suggestedCategory.id);
      setSuggestedCategory(null); // Clear suggestion after accepting
      toast({ title: "Suggestion Applied", description: `Category set to "${suggestedCategory.name}".` });
    }
  };


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Groceries, Salary" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="0.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Type</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex space-x-4"
                >
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="income" />
                    </FormControl>
                    <FormLabel className="font-normal">Income</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="expense" />
                    </FormControl>
                    <FormLabel className="font-normal">Expense</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {isSuggestingCategory && (
          <div className="flex items-center text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Suggesting category...
          </div>
        )}

        {suggestedCategory && !isSuggestingCategory && (
          <div className="p-3 bg-primary/10 rounded-md border border-primary/30 flex items-center justify-between">
            <div className="flex items-center">
              <Lightbulb className="h-5 w-5 mr-2 text-primary" />
              <p className="text-sm">
                AI Suggestion: <span className="font-semibold">{suggestedCategory.name}</span>
              </p>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={handleAcceptSuggestion}>
              Accept
            </Button>
          </div>
        )}


        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {transaction ? "Update" : "Add"} Transaction
        </Button>
      </form>
    </Form>
  );
}
