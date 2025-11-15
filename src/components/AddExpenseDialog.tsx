import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const expenseSchema = z.object({
  subcategory: z.string()
    .trim()
    .min(1, "Subcategoria é obrigatória")
    .max(100, "Subcategoria deve ter no máximo 100 caracteres"),
  amount: z.number()
    .positive("O valor deve ser maior que zero")
    .max(1000000, "Valor muito elevado")
    .refine((val) => Number.isFinite(val), "Valor inválido"),
  category: z.enum(["fixed", "luxury"]),
});

interface AddExpenseDialogProps {
  onAdd: (expense: Expense) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultCategory?: "fixed" | "luxury";
}

export interface Expense {
  id: string;
  amount: number;
  category: "fixed" | "luxury";
  subcategory: string;
  date: string;
  isRecurring?: boolean;
}

const AddExpenseDialog = ({ onAdd, open: controlledOpen, onOpenChange, defaultCategory = "fixed" }: AddExpenseDialogProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [subcategory, setSubcategory] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<"fixed" | "luxury">(defaultCategory);
  const [isRecurring, setIsRecurring] = useState(false);
  const { toast } = useToast();

  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  useEffect(() => {
    setCategory(defaultCategory);
  }, [defaultCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação com Zod
    const parsedAmount = parseFloat(amount);
    
    const validation = expenseSchema.safeParse({
      subcategory: subcategory.trim(),
      amount: parsedAmount,
      category,
    });

    if (!validation.success) {
      const errorMessage = validation.error.errors[0]?.message || "Dados inválidos";
      toast({
        title: "Erro de Validação",
        description: errorMessage,
        variant: "destructive",
      });
      return;
    }

    const newExpense: Expense = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      amount: validation.data.amount,
      category: validation.data.category,
      subcategory: validation.data.subcategory,
      date: new Date().toISOString(),
      isRecurring: category === "fixed" ? isRecurring : false,
    };

    onAdd(newExpense);
    
    toast({
      title: "Gasto adicionado!",
      description: `${validation.data.subcategory} - ${validation.data.amount.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}`,
    });

    // Reset form
    setSubcategory("");
    setAmount("");
    setIsRecurring(false);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-primary hover:opacity-90 transition-opacity shadow-md">
          <Plus className="h-4 w-4" />
          Adicionar Gasto
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Gasto</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="subcategory">Subcategoria</Label>
            <Input
              id="subcategory"
              placeholder="Ex: Conta de luz, Supermercado, etc"
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Valor</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              max="1000000"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Categoria</Label>
            <Select value={category} onValueChange={(value: "fixed" | "luxury") => setCategory(value)}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fixed">Gastos Fixos</SelectItem>
                <SelectItem value="luxury">Gastos Extras</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {category === "fixed" && (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="recurring"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-4 h-4 rounded border-border"
              />
              <Label htmlFor="recurring" className="text-sm cursor-pointer">
                Gasto recorrente (adicionar automaticamente todos os meses)
              </Label>
            </div>
          )}

          <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90">
            Adicionar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddExpenseDialog;
