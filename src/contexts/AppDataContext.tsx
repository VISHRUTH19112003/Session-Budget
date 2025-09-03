"use client";

import type { ReactNode } from "react";
import React, { createContext, useContext, useEffect, useState } from "react";
import type { Transaction, Category, Budget, AppData, TransactionType } from "@/lib/types";
import { DEFAULT_CATEGORIES, DEFAULT_BUDGETS } from "@/lib/types";

interface AppDataContextType extends AppData {
  isInitialized: boolean;
  addTransaction: (transaction: Omit<Transaction, "id" | "date">) => void;
  editTransaction: (transaction: Transaction) => void;
  deleteTransaction: (id: string) => void;
  addCategory: (category: Omit<Category, "id">) => void;
  editCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  setOverallBudget: (amount: number) => void;
  setCategoryBudget: (categoryId: string, amount: number) => void;
  getCategoryNameById: (id: string) => string;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

const SESSION_STORAGE_KEY = "sessionBudgetAppData";

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [budgets, setBudgets] = useState<Budget>(DEFAULT_BUDGETS);

  useEffect(() => {
    try {
      const storedData = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (storedData) {
        const parsedData: AppData = JSON.parse(storedData);
        setTransactions(parsedData.transactions || []);
        setCategories(parsedData.categories || DEFAULT_CATEGORIES);
        setBudgets(parsedData.budgets || DEFAULT_BUDGETS);
      } else {
        // Initialize with defaults if nothing in session storage
        setCategories(DEFAULT_CATEGORIES);
        setBudgets(DEFAULT_BUDGETS);
      }
    } catch (error) {
      console.error("Failed to load data from session storage:", error);
      // Fallback to defaults
      setCategories(DEFAULT_CATEGORIES);
      setBudgets(DEFAULT_BUDGETS);
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      try {
        const appData: AppData = { transactions, categories, budgets };
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(appData));
      } catch (error) {
        console.error("Failed to save data to session storage:", error);
      }
    }
  }, [transactions, categories, budgets, isInitialized]);

  const addTransaction = (transaction: Omit<Transaction, "id" | "date">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `trans-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const editTransaction = (updatedTransaction: Transaction) => {
    setTransactions(prev =>
      prev.map(t => (t.id === updatedTransaction.id ? updatedTransaction : t))
    );
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addCategory = (category: Omit<Category, "id">) => {
    const newCategory: Category = {
      ...category,
      id: `cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setCategories(prev => [...prev, newCategory]);
  };

  const editCategory = (updatedCategory: Category) => {
    setCategories(prev =>
      prev.map(c => (c.id === updatedCategory.id ? updatedCategory : c))
    );
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    // Also remove associated category budgets
    setBudgets(prev => {
      const newCategoryBudgets = { ...prev.categoryBudgets };
      delete newCategoryBudgets[id];
      return { ...prev, categoryBudgets: newCategoryBudgets };
    });
    // Optionally, re-categorize transactions or set to 'Miscellaneous'
    // For simplicity, we'll leave transactions as is, they might point to a non-existent category name
  };
  
  const setOverallBudget = (amount: number) => {
    setBudgets(prev => ({ ...prev, overallBudget: amount }));
  };

  const setCategoryBudget = (categoryId: string, amount: number) => {
    setBudgets(prev => ({
      ...prev,
      categoryBudgets: {
        ...prev.categoryBudgets,
        [categoryId]: amount,
      },
    }));
  };

  const getCategoryNameById = (id: string): string => {
    const category = categories.find(c => c.id === id);
    return category ? category.name : "Uncategorized";
  }

  return (
    <AppDataContext.Provider
      value={{
        isInitialized,
        transactions,
        categories,
        budgets,
        addTransaction,
        editTransaction,
        deleteTransaction,
        addCategory,
        editCategory,
        deleteCategory,
        setOverallBudget,
        setCategoryBudget,
        getCategoryNameById,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error("useAppData must be used within an AppDataProvider");
  }
  return context;
}
