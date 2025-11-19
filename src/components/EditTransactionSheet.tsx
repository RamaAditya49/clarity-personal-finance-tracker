import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionFormValues } from "@/lib/validators";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { useState } from "react";
import { Transaction, Category } from "@shared/types";
interface EditTransactionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Transaction | null;
  categories: {
    income: Category[];
    expense: Category[];
  };
}
export function EditTransactionSheet({
  isOpen,
  onClose,
  onSuccess,
  initialData,
  categories,
}: EditTransactionSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleSubmit = async (values: TransactionFormValues) => {
    setIsSubmitting(true);
    try {
      const transactionData = {
        ...values,
        amount: Math.round(values.amount * 100), // Convert to cents
        date: values.date.toISOString(),
      };
      if (initialData) {
        // Update existing transaction
        await api(`/api/transactions/${initialData.id}`, {
          method: "PUT",
          body: JSON.stringify(transactionData),
        });
        toast.success("Transaction updated successfully!");
      } else {
        // Create new transaction
        await api("/api/transactions", {
          method: "POST",
          body: JSON.stringify(transactionData),
        });
        toast.success("Transaction added successfully!");
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Failed to save transaction:", error);
      toast.error("Failed to save transaction. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const formInitialData = initialData
    ? {
        ...initialData,
        amount: initialData.amount / 100,
        date: new Date(initialData.date),
      }
    : undefined;
  const isEditing = !!initialData;
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="space-y-4 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>
            {isEditing ? "Edit Transaction" : "Add New Transaction"}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Update the details of your transaction."
              : "Enter the details of your new income or expense."}
          </SheetDescription>
        </SheetHeader>
        <TransactionForm
          onSubmit={handleSubmit}
          onCancel={onClose}
          isSubmitting={isSubmitting}
          initialData={formInitialData}
          categories={categories}
        />
      </SheetContent>
    </Sheet>
  );
}