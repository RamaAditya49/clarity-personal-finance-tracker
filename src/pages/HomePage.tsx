import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle, Settings, Target } from "lucide-react";
import { SummaryCards } from "@/components/SummaryCards";
import { TransactionList } from "@/components/TransactionList";
import { CashflowChart } from "@/components/CashflowChart";
import { EditTransactionSheet } from "@/components/EditTransactionSheet";
import { api } from "@/lib/api-client";
import { Transaction, Category, Budget } from "@shared/types";
import { Toaster, toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TransactionFilters,
  Filters,
} from "@/components/TransactionFilters";
import { isWithinInterval } from "date-fns";
import { CategoryBreakdownChart } from "@/components/CategoryBreakdownChart";
import { Link } from "react-router-dom";
import { BudgetTracker } from "@/components/BudgetTracker";
import { SetBudgetDialog } from "@/components/SetBudgetDialog";
export function HomePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isBudgetDialogOpen, setIsBudgetDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [filters, setFilters] = useState<Filters>({
    type: "all",
    category: "all",
    dateRange: undefined,
  });
  const fetchData = useCallback(async () => {
    if (isLoading) { // Only set loading on the very first fetch
      try {
        const [transactionsData, categoriesData, budgetsData] = await Promise.all([
          api<Transaction[]>("/api/transactions"),
          api<Category[]>("/api/categories"),
          api<Budget[]>("/api/budgets"),
        ]);
        setTransactions(transactionsData);
        setCategories(categoriesData);
        setBudgets(budgetsData);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error("Failed to load data. Please refresh the page.");
      } finally {
        setIsLoading(false);
      }
    } else { // For subsequent fetches, don't show skeleton
      try {
        const [transactionsData, categoriesData, budgetsData] = await Promise.all([
          api<Transaction[]>("/api/transactions"),
          api<Category[]>("/api/categories"),
          api<Budget[]>("/api/budgets"),
        ]);
        setTransactions(transactionsData);
        setCategories(categoriesData);
        setBudgets(budgetsData);
      } catch (error) {
        console.error("Failed to refetch data:", error);
        toast.error("Failed to refresh data.");
      }
    }
  }, [isLoading]);
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  const handleDeleteTransaction = async (id: string) => {
    try {
      await api(`/api/transactions/${id}`, { method: "DELETE" });
      toast.success("Transaction deleted successfully!");
      fetchData();
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      toast.error("Failed to delete transaction.");
    }
  };
  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsSheetOpen(true);
  };
  const handleAddTransaction = () => {
    setEditingTransaction(null);
    setIsSheetOpen(true);
  };
  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setEditingTransaction(null);
  };
  const categorizedCategories = useMemo(() => {
    return categories.reduce(
      (acc, category) => {
        if (category.type === "income") {
          acc.income.push(category);
        } else {
          acc.expense.push(category);
        }
        return acc;
      },
      { income: [] as Category[], expense: [] as Category[] }
    );
  }, [categories]);
  const allCategories = useMemo(() => {
    const categoryNames = new Set(transactions.map((t) => t.category));
    return Array.from(categoryNames).sort();
  }, [transactions]);
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const typeMatch = filters.type === "all" || t.type === filters.type;
      const categoryMatch =
        filters.category === "all" || t.category === filters.category;
      const dateMatch =
        !filters.dateRange?.from ||
        isWithinInterval(new Date(t.date), {
          start: filters.dateRange.from,
          end: filters.dateRange.to || new Date(),
        });
      return typeMatch && categoryMatch && dateMatch;
    });
  }, [transactions, filters]);
  const isFiltered =
    filters.type !== "all" ||
    filters.category !== "all" ||
    !!filters.dateRange;
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                Clarity
              </h1>
              <p className="text-lg text-muted-foreground">
                Your personal finance dashboard.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link to="/categories" className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Manage Categories
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto" onClick={() => setIsBudgetDialogOpen(true)}>
                <Target className="h-5 w-5 mr-2" />
                Set Budgets
              </Button>
              <Button
                size="lg"
                onClick={handleAddTransaction}
                className="flex items-center gap-2 transition-transform duration-200 hover:scale-105 active:scale-95 w-full sm:w-auto"
              >
                <PlusCircle className="h-5 w-5" />
                Add Transaction
              </Button>
            </div>
          </header>
          <main className="space-y-8">
            {isLoading ? (
              <div className="space-y-8">
                <div className="grid gap-4 md:grid-cols-3">
                  <Skeleton className="h-32" />
                  <Skeleton className="h-32" />
                  <Skeleton className="h-32" />
                </div>
                <Skeleton className="h-96" />
                <Skeleton className="h-64" />
              </div>
            ) : (
              <>
                <SummaryCards transactions={transactions} />
                <TransactionFilters
                  filters={filters}
                  onFilterChange={setFilters}
                  allCategories={allCategories}
                />
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                  <div className="lg:col-span-3">
                    <CashflowChart transactions={filteredTransactions} />
                  </div>
                  <div className="lg:col-span-2">
                    <CategoryBreakdownChart
                      transactions={filteredTransactions}
                    />
                  </div>
                </div>
                <BudgetTracker budgets={budgets} transactions={transactions} />
                <TransactionList
                  transactions={filteredTransactions}
                  onDelete={handleDeleteTransaction}
                  onEdit={handleEditTransaction}
                  isFiltered={isFiltered}
                />
              </>
            )}
          </main>
        </div>
      </div>
      <EditTransactionSheet
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        onSuccess={fetchData}
        initialData={editingTransaction}
        categories={categorizedCategories}
      />
      <SetBudgetDialog
        isOpen={isBudgetDialogOpen}
        onClose={() => setIsBudgetDialogOpen(false)}
        onSuccess={fetchData}
        expenseCategories={categorizedCategories.expense}
        budgets={budgets}
      />
      <Toaster richColors position="top-right" />
      <footer className="py-6 text-center text-muted-foreground/80">
        <p>Built with ❤️ at Cloudflare</p>
      </footer>
    </div>
  );
}