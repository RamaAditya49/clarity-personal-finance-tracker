import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { SummaryCards } from "@/components/SummaryCards";
import { TransactionList } from "@/components/TransactionList";
import { CashflowChart } from "@/components/CashflowChart";
import { AddTransactionSheet } from "@/components/AddTransactionSheet";
import { api } from "@/lib/api-client";
import { Transaction } from "@shared/types";
import { Toaster, toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
export function HomePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api<Transaction[]>("/api/transactions");
      setTransactions(data);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
      toast.error("Failed to load transactions.");
    } finally {
      setIsLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);
  const handleDeleteTransaction = async (id: string) => {
    try {
      await api(`/api/transactions/${id}`, { method: "DELETE" });
      toast.success("Transaction deleted successfully!");
      fetchTransactions(); // Refetch after delete
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      toast.error("Failed to delete transaction.");
    }
  };
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                Clarity
              </h1>
              <p className="text-lg text-muted-foreground">
                Your personal finance dashboard.
              </p>
            </div>
            <Button
              size="lg"
              onClick={() => setIsSheetOpen(true)}
              className="flex items-center gap-2 transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <PlusCircle className="h-5 w-5" />
              Add Transaction
            </Button>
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
                <CashflowChart transactions={transactions} />
                <TransactionList
                  transactions={transactions}
                  onDelete={handleDeleteTransaction}
                />
              </>
            )}
          </main>
        </div>
      </div>
      <AddTransactionSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onSuccess={fetchTransactions}
      />
      <Toaster richColors position="top-right" />
      <footer className="py-6 text-center text-muted-foreground/80">
        <p>Built with ❤��� at Cloudflare</p>
      </footer>
    </div>
  );
}