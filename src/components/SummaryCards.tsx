import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { Transaction } from "@shared/types";
import { formatCurrency } from "@/lib/utils";
import { useMemo } from "react";
import { subMonths, isAfter } from "date-fns";
interface SummaryCardsProps {
  transactions: Transaction[];
}
export function SummaryCards({ transactions }: SummaryCardsProps) {
  const summary = useMemo(() => {
    const oneMonthAgo = subMonths(new Date(), 1);
    return transactions.reduce(
      (acc, t) => {
        const isRecent = isAfter(new Date(t.date), oneMonthAgo);
        if (t.type === "income") {
          acc.totalBalance += t.amount;
          if (isRecent) acc.monthlyIncome += t.amount;
        } else {
          acc.totalBalance -= t.amount;
          if (isRecent) acc.monthlyExpenses += t.amount;
        }
        return acc;
      },
      { totalBalance: 0, monthlyIncome: 0, monthlyExpenses: 0 }
    );
  }, [transactions]);
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="transition-all duration-200 ease-in-out hover:shadow-md hover:-translate-y-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(summary.totalBalance)}
          </div>
          <p className="text-xs text-muted-foreground">
            Your current financial worth
          </p>
        </CardContent>
      </Card>
      <Card className="transition-all duration-200 ease-in-out hover:shadow-md hover:-translate-y-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Income (Last 30d)
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-500">
            {formatCurrency(summary.monthlyIncome)}
          </div>
          <p className="text-xs text-muted-foreground">
            Total earnings in the last month
          </p>
        </CardContent>
      </Card>
      <Card className="transition-all duration-200 ease-in-out hover:shadow-md hover:-translate-y-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Expenses (Last 30d)
          </CardTitle>
          <TrendingDown className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-500">
            {formatCurrency(summary.monthlyExpenses)}
          </div>
          <p className="text-xs text-muted-foreground">
            Total spending in the last month
          </p>
        </CardContent>
      </Card>
    </div>
  );
}