import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { z } from "zod";
import type { Expense } from "./AddExpenseDialog";

const expenseSchema = z.object({
  subcategory: z.string()
    .trim()
    .min(1, "A subcategoria é obrigatória")
    .max(100, "Subcategoria muito longa"),
  amount: z.number()
    .positive("O valor deve ser positivo")
    .finite("O valor deve ser um número válido")
    .max(1000000, "Valor muito alto"),
  category: z.enum(["fixed", "luxury"]),
  date: z.string().min(1, "A data é obrigatória"),
});

interface EditExpenseDialogProps {
  expense: Expense | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (expense: Expense) => void;
}

const EditExpenseDialog = ({ expense, open, onOpenChange, onEdit }: EditExpenseDialogProps) => {
  const [subcategory, setSubcategory] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<"fixed" | "luxury">("fixed");
  const [date, setDate] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);

  useEffect(() => {
    if (expense) {
      setSubcategory(expense.subcategory);
      setAmount(expense.amount.toString());
      setCategory(expense.category);
      setDate(new Date(expense.date).toISOString().split('T')[0]);
      setIsRecurring(expense.isRecurring || false);
    }
  }, [expense]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!expense) return;

    try {
      const parsedAmount = parseFloat(amount);
      
      if (!parsedAmount || parsedAmount <= 0 || !Number.isFinite(parsedAmount)) {
        toast.error("Por favor, insira um valor válido");
        return;
      }

      const validatedData = expenseSchema.parse({
        subcategory: subcategory.trim(),
        amount: parsedAmount,
        category,
        date,
      });

      const updatedExpense: Expense = {
        ...expense,
        subcategory: validatedData.subcategory,
        amount: validatedData.amount,
        category: validatedData.category,
        date: new Date(validatedData.date).toISOString(),
        isRecurring: category === "fixed" ? isRecurring : false,
      };

      onEdit(updatedExpense);
      toast.success("Gasto atualizado com sucesso!");
      onOpenChange(false);
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error("Erro ao atualizar gasto");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Gasto</DialogTitle>
          <DialogDescription>
            Atualize os detalhes do gasto
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-subcategory">Subcategoria</Label>
            <Input
              id="edit-subcategory"
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              placeholder="Ex: Netflix, Luz, etc."
              maxLength={100}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-amount">Valor (€)</Label>
            <Input
              id="edit-amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min="0.01"
              max="1000000"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-date">Data</Label>
            <Input
              id="edit-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-category">Categoria</Label>
            <Select value={category} onValueChange={(value: "fixed" | "luxury") => setCategory(value)}>
              <SelectTrigger id="edit-category">
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fixed">Fixo</SelectItem>
                <SelectItem value="luxury">Extra</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {category === "fixed" && (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-recurring"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-4 h-4 rounded border-border"
              />
              <Label htmlFor="edit-recurring" className="cursor-pointer">
                Gasto recorrente (repetir mensalmente)
              </Label>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" className="flex-1">
              Atualizar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditExpenseDialog;
