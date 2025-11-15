import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Expense } from "./AddExpenseDialog";

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  onEdit: (expense: Expense) => void;
}

const ExpenseList = ({ expenses, onDelete, onEdit }: ExpenseListProps) => {
  const sortedExpenses = [...expenses].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <Card className="p-6 shadow-md">
      <h2 className="text-2xl font-bold mb-4">Transações Recentes</h2>
      <div className="space-y-3">
        {sortedExpenses.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            Nenhum gasto registrado ainda. Adicione seu primeiro gasto!
          </p>
        ) : (
          sortedExpenses.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium">{expense.subcategory}</p>
                  <Badge 
                    variant={expense.category === "fixed" ? "secondary" : "outline"}
                    className="text-xs"
                  >
                    {expense.category === "fixed" ? "Fixo" : "Extra"}
                  </Badge>
                  {expense.isRecurring && (
                    <Badge variant="outline" className="text-xs">
                      Recorrente
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {new Date(expense.date).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-lg font-semibold text-expense">
                  {expense.amount.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(expense)}
                  className="hover:bg-primary/10 hover:text-primary"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(expense.id)}
                  className="hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

export default ExpenseList;
