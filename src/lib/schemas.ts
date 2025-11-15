import { z } from "zod";

/**
 * Zod schema for validating a single Expense object
 * Ensures all required fields are present and valid
 */
export const ExpenseSchema = z.object({
  id: z.string().min(1, "ID é obrigatório"),
  amount: z
    .number()
    .positive("O valor deve ser maior que zero")
    .max(1000000, "Valor muito elevado")
    .refine((val) => Number.isFinite(val), "Valor inválido"),
  category: z.enum(["fixed", "luxury"], {
    errorMap: () => ({ message: "Categoria deve ser 'fixed' ou 'luxury'" }),
  }),
  subcategory: z
    .string()
    .trim()
    .min(1, "Subcategoria é obrigatória")
    .max(100, "Subcategoria deve ter no máximo 100 caracteres"),
  date: z.string().refine((val) => {
    // Validate ISO date string
    const date = new Date(val);
    return !isNaN(date.getTime());
  }, "Data inválida"),
  isRecurring: z.boolean().optional(),
});

/**
 * Zod schema for validating an array of Expenses
 * Filters out invalid entries and returns only valid expenses
 */
export const ExpensesArraySchema = z.array(ExpenseSchema);

/**
 * TypeScript type inferred from the Zod schema
 * Use this type instead of manually defining the Expense interface
 */
export type Expense = z.infer<typeof ExpenseSchema>;

/**
 * Validates and sanitizes expenses data from localStorage
 * Returns only valid expenses, filtering out any corrupted entries
 *
 * @param data - Raw data from localStorage (unknown type)
 * @returns Array of valid Expense objects
 */
export function validateExpenses(data: unknown): Expense[] {
  try {
    // First check if it's an array
    if (!Array.isArray(data)) {
      console.warn("Expenses data is not an array");
      return [];
    }

    // Parse with Zod, this will throw if validation fails
    const result = ExpensesArraySchema.safeParse(data);

    if (result.success) {
      return result.data;
    }

    // If validation fails, try to salvage valid entries
    console.warn("Some expenses failed validation:", result.error);

    const validExpenses: Expense[] = [];
    data.forEach((item, index) => {
      const itemResult = ExpenseSchema.safeParse(item);
      if (itemResult.success) {
        validExpenses.push(itemResult.data);
      } else {
        console.warn(`Expense at index ${index} is invalid:`, itemResult.error);
      }
    });

    return validExpenses;
  } catch (error) {
    console.error("Error validating expenses:", error);
    return [];
  }
}

/**
 * Schema for validating budget values
 */
export const BudgetSchema = z
  .number()
  .positive("Orçamento deve ser maior que zero")
  .max(1000000, "Orçamento muito elevado")
  .refine((val) => Number.isFinite(val), "Orçamento inválido");

/**
 * Validates budget value
 * @param value - Raw budget value
 * @returns Valid budget number or null if invalid
 */
export function validateBudget(value: unknown): number | null {
  try {
    const result = BudgetSchema.safeParse(value);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
