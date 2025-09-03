import type { AppData, Transaction, Category, Budget } from "./types";

function convertToCSV(data: any[]): string {
  if (data.length === 0) return "";
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => JSON.stringify(row[header] ?? '')).join(',')
    ),
  ];
  return csvRows.join('\n');
}

export function exportDataToCSV(appData: AppData) {
  const { transactions, categories, budgets } = appData;

  const transactionCSV = transactions.length > 0 ? convertToCSV(transactions.map(t => ({
    ...t,
    date: new Date(t.date).toLocaleDateString() // Format date for readability
  }))) : "No transactions";
  const categoriesCSV = categories.length > 0 ? convertToCSV(categories) : "No categories";
  
  // For budgets, we might want a more structured CSV
  const overallBudgetData = [{ budget_type: "Overall", amount: budgets.overallBudget }];
  const categoryBudgetsData = Object.entries(budgets.categoryBudgets).map(([categoryId, amount]) => {
    const categoryName = categories.find(c => c.id === categoryId)?.name || categoryId;
    return { budget_type: "Category", category_name: categoryName, amount };
  });
  const budgetsCSV = convertToCSV([...overallBudgetData, ...categoryBudgetsData]);

  const combinedCSV = `TRANSACTIONS\n${transactionCSV}\n\nCATEGORIES\n${categoriesCSV}\n\nBUDGETS\n${budgetsCSV}`;

  const blob = new Blob([combinedCSV], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `SessionBudget_Data_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
