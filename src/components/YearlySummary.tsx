import { Card } from "./ui/card";
import type { Expense } from "./AddExpenseDialog";
import { TrendingUp } from "lucide-react";

interface YearlySummaryProps {
  expenses: Expense[];
}

const YearlySummary = ({ expenses }: YearlySummaryProps) => {
  const currentYear = new Date().getFullYear();

  const yearlyExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate.getFullYear() === currentYear;
  });

  const totalYear = yearlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const subcategories = yearlyExpenses.reduce((acc, expense) => {
    if (!acc[expense.subcategory]) {
      acc[expense.subcategory] = 0;
    }
    acc[expense.subcategory] += expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const sortedCategories = Object.entries(subcategories)
    .sort(([, a], [, b]) => b - a);

  return (
    <Card className="p-6 shadow-md">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-bold">Resumo Anual {currentYear}</h2>
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-lg bg-gradient-primary/10">
          <p className="text-sm text-muted-foreground mb-1">Total do Ano</p>
          <p className="text-3xl font-bold">
            {totalYear.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
          </p>
        </div>

        {sortedCategories.length > 0 ? (
          <div>
            <h3 className="font-semibold mb-3">Gastos por Subcategoria</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {sortedCategories.map(([category, amount]) => (
                <div key={category} className="flex justify-between items-center p-3 rounded-lg bg-muted/30">
                  <span className="font-medium">{category}</span>
                  <div className="text-right">
                    <p className="font-semibold">
                      {amount.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {((amount / totalYear) * 100).toFixed(1)}% do total
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            Nenhum gasto registrado este ano
          </p>
        )}
      </div>
    </Card>
  );
};

export default YearlySummary;
