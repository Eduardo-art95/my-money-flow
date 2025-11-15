import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AddExpenseDialogProps {
  onAdd: (expense: Expense) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultCategory?: "fixed" | "luxury";
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: "fixed" | "luxury";
  subcategory: string;
  date: string;
  isRecurring?: boolean;
}

const AddExpenseDialog = ({ onAdd, open: controlledOpen, onOpenChange, defaultCategory = "fixed" }: AddExpenseDialogProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<"fixed" | "luxury">(defaultCategory);
  const [subcategory, setSubcategory] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const { toast } = useToast();

  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  useEffect(() => {
    setCategory(defaultCategory);
  }, [defaultCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!description || !amount || !subcategory) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos",
        variant: "destructive",
      });
      return;
    }

    const newExpense: Expense = {
      id: Date.now().toString(),
      description,
      amount: parseFloat(amount),
      category,
      subcategory,
      date: new Date().toISOString(),
      isRecurring: category === "fixed" ? isRecurring : false,
    };

    onAdd(newExpense);
    
    toast({
      title: "Gasto adicionado!",
      description: `${description} - ${parseFloat(amount).toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}`,
    });

    // Reset form
    setDescription("");
    setAmount("");
    setSubcategory("");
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
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              placeholder="Ex: Conta de luz"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="amount">Valor</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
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
                <SelectItem value="luxury">Gastos de Luxo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subcategory">Subcategoria</Label>
            <Input
              id="subcategory"
              placeholder="Ex: Moradia, Alimentação, Lazer..."
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
            />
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
