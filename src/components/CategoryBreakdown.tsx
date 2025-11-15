import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Expense } from "./AddExpenseDialog";

interface CategoryBreakdownProps {
  expenses: Expense[];
}

const CategoryBreakdown = ({ expenses }: CategoryBreakdownProps) => {
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  
  const subcategories = expenses.reduce((acc, expense) => {
    const key = `${expense.category}-${expense.subcategory}`;
    if (!acc[key]) {
      acc[key] = {
        name: expense.subcategory,
        category: expense.category,
        total: 0,
      };
    }
    acc[key].total += expense.amount;
    return acc;
  }, {} as Record<string, { name: string; category: "fixed" | "luxury"; total: number }>);

  const sortedCategories = Object.values(subcategories).sort((a, b) => b.total - a.total);

  return (
    <Card className="p-6 shadow-md">
      <h2 className="text-2xl font-bold mb-4">Distribuição por Subcategoria</h2>
      <div className="space-y-4">
        {sortedCategories.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            Adicione gastos para ver a distribuição por categoria
          </p>
        ) : (
          sortedCategories.map((cat, index) => {
            const percentage = totalExpenses > 0 ? (cat.total / totalExpenses) * 100 : 0;
            return (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{cat.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({cat.category === "fixed" ? "Fixo" : "Extra"})
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {cat.total.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                    </p>
                    <p className="text-xs text-muted-foreground">{percentage.toFixed(1)}%</p>
                  </div>
                </div>
                <Progress 
                  value={percentage} 
                  className="h-2"
                />
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
};

export default CategoryBreakdown;
