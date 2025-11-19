import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Budget, Transaction } from "@shared/types";
import { formatCurrency } from "@/lib/utils";
import { useMemo } from "react";
import { format, isSameMonth } from "date-fns";
interface BudgetTrackerProps {
  budgets: Budget[];
  transactions: Transaction[];
}
export function BudgetTracker({ budgets, transactions }: BudgetTrackerProps) {
  const currentMonth = format(new Date(), "yyyy-MM");
  const monthlyBudgets = useMemo(() => {
    const currentMonthBudgets = budgets.filter(
      (b) => b.month === currentMonth
    );
    const currentMonthExpenses = transactions.filter(
      (t) =>
        t.type === "expense" && isSameMonth(new Date(t.date), new Date())
    );
    return currentMonthBudgets.map((budget) => {
      const spent = currentMonthExpenses
        .filter((t) => t.category === budget.categoryName)
        .reduce((sum, t) => sum + t.amount, 0);
      const progress = (spent / budget.amount) * 100;
      return {
        ...budget,
        spent,
        progress: Math.min(progress, 100), // Cap at 100%
      };
    });
  }, [budgets, transactions, currentMonth]);
  if (monthlyBudgets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Monthly Budgets</CardTitle>
          <CardDescription>
            Track your spending against your set budgets for this month.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            No budgets set for this month. Click "Set Budgets" to get started.
          </p>
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Budgets</CardTitle>
        <CardDescription>
          Your spending progress for {format(new Date(), "MMMM yyyy")}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {monthlyBudgets.map((budget) => (
          <div key={budget.id} className="space-y-2">
            <div className="flex justify-between items-baseline">
              <p className="font-medium">{budget.categoryName}</p>
              <p className="text-sm text-muted-foreground">
                <span
                  className={`font-semibold ${
                    budget.spent > budget.amount
                      ? "text-destructive"
                      : "text-foreground"
                  }`}
                >
                  {formatCurrency(budget.spent)}
                </span>{" "}
                / {formatCurrency(budget.amount)}
              </p>
            </div>
            <Progress value={budget.progress} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}