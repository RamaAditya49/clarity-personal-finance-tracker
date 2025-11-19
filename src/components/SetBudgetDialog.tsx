import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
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
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { budgetFormSchema, BudgetFormValues } from "@/lib/validators";
import { Category, Budget } from "@shared/types";
interface SetBudgetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  expenseCategories: Category[];
  budgets: Budget[];
}
export function SetBudgetDialog({
  isOpen,
  onClose,
  onSuccess,
  expenseCategories,
  budgets,
}: SetBudgetDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: {
      categoryId: "",
      amount: undefined,
    },
  });
  const selectedCategoryId = form.watch("categoryId");
  const currentBudget = useMemo(() => {
    return budgets.find((b) => b.categoryId === selectedCategoryId);
  }, [selectedCategoryId, budgets]);
  // Update amount field when category changes
  useState(() => {
    form.setValue("amount", currentBudget ? currentBudget.amount / 100 : undefined);
  });
  const handleSubmit = async (values: BudgetFormValues) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...values,
        amount: Math.round(values.amount * 100), // Convert to cents
      };
      await api("/api/budgets", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      toast.success("Budget saved successfully!");
      onSuccess();
      onClose();
      form.reset();
    } catch (error) {
      toast.error("Failed to save budget.");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Monthly Budget</DialogTitle>
          <DialogDescription>
            Set a budget for an expense category for the current month.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 py-4">
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      const budget = budgets.find(b => b.categoryId === value);
                      form.setValue("amount", budget ? budget.amount / 100 : undefined);
                    }}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an expense category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {expenseCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Budget Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">
                        $
                      </span>
                      <Input
                        type="number"
                        placeholder="0.00"
                        step="0.01"
                        {...field}
                        className="pl-7"
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === "" ? undefined : parseFloat(value));
                        }}
                        value={field.value ?? ""}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Budget"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}