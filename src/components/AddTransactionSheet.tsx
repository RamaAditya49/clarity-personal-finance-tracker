import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  TransactionForm,
  TransactionFormValues,
} from "@/components/TransactionForm";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { useState } from "react";
interface AddTransactionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}
export function AddTransactionSheet({
  isOpen,
  onClose,
  onSuccess,
}: AddTransactionSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleSubmit = async (values: TransactionFormValues) => {
    setIsSubmitting(true);
    try {
      const transactionData = {
        ...values,
        amount: Math.round(values.amount * 100), // Convert to cents
        date: values.date.toISOString(),
      };
      await api("/api/transactions", {
        method: "POST",
        body: JSON.stringify(transactionData),
      });
      toast.success("Transaction added successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Failed to add transaction:", error);
      toast.error("Failed to add transaction. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="space-y-4">
        <SheetHeader>
          <SheetTitle>Add New Transaction</SheetTitle>
          <SheetDescription>
            Enter the details of your new income or expense.
          </SheetDescription>
        </SheetHeader>
        <TransactionForm
          onSubmit={handleSubmit}
          onCancel={onClose}
          isSubmitting={isSubmitting}
        />
      </SheetContent>
    </Sheet>
  );
}