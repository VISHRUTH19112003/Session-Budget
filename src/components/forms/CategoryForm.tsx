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
import { useAppData } from "@/contexts/AppDataContext";
import type { Category } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";


const formSchema = z.object({
  name: z.string().min(1, "Category name is required"),
});

type CategoryFormValues = z.infer<typeof formSchema>;

interface CategoryFormProps {
  category?: Category;
  onSuccess: () => void;
}

export function CategoryForm({ category, onSuccess }: CategoryFormProps) {
  const { categories, addCategory, editCategory } = useAppData();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: category || { name: "" },
  });

  const onSubmit = (values: CategoryFormValues) => {
    setIsSubmitting(true);
    const existingCategory = categories.find(c => c.name.toLowerCase() === values.name.toLowerCase() && c.id !== category?.id);
    if (existingCategory) {
      form.setError("name", { message: "This category name already exists." });
      setIsSubmitting(false);
      return;
    }

    if (category) {
      editCategory({ ...values, id: category.id });
      toast({ title: "Success", description: "Category updated." });
    } else {
      addCategory(values);
      toast({ title: "Success", description: "Category added." });
    }
    setIsSubmitting(false);
    onSuccess();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Groceries" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {category ? "Update" : "Add"} Category
        </Button>
      </form>
    </Form>
  );
}
