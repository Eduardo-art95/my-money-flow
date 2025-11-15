import { Card } from "./ui/card";
import type { Expense } from "./AddExpenseDialog";
import { Calendar } from "lucide-react";

interface MonthlySummaryProps {
  expenses: Expense[];
}

const MonthlySummary = ({ expenses }: MonthlySummaryProps) => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
  });

  const totalMonth = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const fixedMonth = monthlyExpenses.filter(e => e.category === "fixed").reduce((sum, exp) => sum + exp.amount, 0);
  const luxuryMonth = monthlyExpenses.filter(e => e.category === "luxury").reduce((sum, exp) => sum + exp.amount, 0);

  const subcategories = monthlyExpenses.reduce((acc, expense) => {
    if (!acc[expense.subcategory]) {
      acc[expense.subcategory] = 0;
    }
    acc[expense.subcategory] += expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const topCategories = Object.entries(subcategories)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <Card className="p-6 shadow-md">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-bold">Resumo do Mês</h2>
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-lg bg-gradient-primary/10">
          <p className="text-sm text-muted-foreground mb-1">Total de Gastos</p>
          <p className="text-3xl font-bold">
            {totalMonth.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground mb-1">Gastos Regulares</p>
            <p className="text-xl font-semibold text-fixed">
              {fixedMonth.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground mb-1">Gastos Extras</p>
            <p className="text-xl font-semibold text-primary">
              {luxuryMonth.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
            </p>
          </div>
        </div>

        {topCategories.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Top 5 Categorias</h3>
            <div className="space-y-2">
              {topCategories.map(([category, amount]) => (
                <div key={category} className="flex justify-between items-center p-2 rounded bg-muted/20">
                  <span className="text-sm">{category}</span>
                  <span className="font-medium">
                    {amount.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default MonthlySummary;
