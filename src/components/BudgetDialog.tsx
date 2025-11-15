import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const budgetSchema = z.object({
  budget: z.number()
    .positive("O orçamento deve ser maior que zero")
    .max(1000000, "Valor muito elevado")
    .refine((val) => Number.isFinite(val), "Valor inválido"),
}).or(z.object({
  budget: z.null(),
}));

interface BudgetDialogProps {
  currentBudget: number | null;
  onSaveBudget: (budget: number | null) => void;
}

const BudgetDialog = ({ currentBudget, onSaveBudget }: BudgetDialogProps) => {
  const [open, setOpen] = useState(false);
  const [budget, setBudget] = useState(currentBudget?.toString() || "");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const budgetValue = budget ? parseFloat(budget) : null;
    
    // Validação com Zod
    const validation = budgetSchema.safeParse({ budget: budgetValue });

    if (!validation.success) {
      const errorMessage = validation.error.errors[0]?.message || "Orçamento inválido";
      toast({
        title: "Erro de Validação",
        description: errorMessage,
        variant: "destructive",
      });
      return;
    }

    onSaveBudget(budgetValue);
    
    toast({
      title: budgetValue ? "Orçamento definido!" : "Orçamento removido!",
      description: budgetValue 
        ? `Orçamento de ${budgetValue.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })} definido para gastos extras`
        : "Orçamento de gastos extras removido",
    });

    setOpen(false);
  };

  const handleRemoveBudget = () => {
    setBudget("");
    onSaveBudget(null);
    toast({
      title: "Orçamento removido!",
      description: "O orçamento de gastos extras foi removido",
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings className="h-4 w-4" />
          Orçamento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Definir Orçamento de Gastos Extras</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="budget">Orçamento Mensal</Label>
            <Input
              id="budget"
              type="number"
              step="0.01"
              min="0.01"
              max="1000000"
              placeholder="0,00"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              Deixe vazio para remover o orçamento
            </p>
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              Salvar
            </Button>
            {currentBudget && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleRemoveBudget}
              >
                Remover
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BudgetDialog;
