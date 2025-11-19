import { z } from "zod";
export const transactionFormSchema = z.object({
  type: z.enum(["income", "expense"], {
    required_error: "Please select a transaction type.",
  }),
  amount: z.coerce
    .number({
      required_error: "Please enter an amount.",
      invalid_type_error: "Please enter a valid number.",
    })
    .positive({ message: "Amount must be positive." })
    .min(0.01, { message: "Amount must be greater than 0." }),
  description: z.string().min(2, {
    message: "Description must be at least 2 characters.",
  }),
  date: z.date({
    required_error: "A date is required.",
  }),
  category: z.string().min(1, {
    message: "Please select a category.",
  }),
});
export type TransactionFormValues = z.infer<typeof transactionFormSchema>;