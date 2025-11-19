import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Transaction } from "@shared/types";
import { useMemo } from "react";
import { format, subDays, eachDayOfInterval } from "date-fns";
import { formatCurrency } from "@/lib/utils";
interface CashflowChartProps {
  transactions: Transaction[];
}
export function CashflowChart({ transactions }: CashflowChartProps) {
  const data = useMemo(() => {
    const thirtyDaysAgo = subDays(new Date(), 29);
    const dateRange = eachDayOfInterval({
      start: thirtyDaysAgo,
      end: new Date(),
    });
    const dailyData = dateRange.map((date) => ({
      date: format(date, "MMM d"),
      income: 0,
      expense: 0,
    }));
    transactions.forEach((t) => {
      const transactionDate = new Date(t.date);
      if (transactionDate >= thirtyDaysAgo) {
        const dateKey = format(transactionDate, "MMM d");
        const dayData = dailyData.find((d) => d.date === dateKey);
        if (dayData) {
          if (t.type === "income") {
            dayData.income += t.amount / 100;
          } else {
            dayData.expense += t.amount / 100;
          }
        }
      }
    });
    return dailyData;
  }, [transactions]);
  return (
    <Card className="mt-8 transition-all duration-200 ease-in-out hover:shadow-md">
      <CardHeader>
        <CardTitle>Cash Flow</CardTitle>
        <CardDescription>
          Income vs. Expenses for the last 30 days.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip
              formatter={(value: number) => formatCurrency(value * 100)}
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
              }}
            />
            <Legend />
            <Bar
              dataKey="income"
              fill="rgb(16 185 129)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="expense"
              fill="rgb(239 68 68)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}