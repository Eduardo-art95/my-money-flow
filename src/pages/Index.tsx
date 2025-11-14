import { useState, useEffect } from "react";
import { Wallet, TrendingDown, Package, Sparkles } from "lucide-react";
import ExpenseCard from "@/components/ExpenseCard";
import AddExpenseDialog, { Expense } from "@/components/AddExpenseDialog";
import ExpenseList from "@/components/ExpenseList";
import CategoryBreakdown from "@/components/CategoryBreakdown";

const Index = () => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  const handleAddExpense = (expense: Expense) => {
    setExpenses([...expenses, expense]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  // Cálculos
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const currentMonthExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
  });

  const totalExpenses = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const fixedExpenses = currentMonthExpenses
    .filter(exp => exp.category === "fixed")
    .reduce((sum, exp) => sum + exp.amount, 0);
  const luxuryExpenses = currentMonthExpenses
    .filter(exp => exp.category === "luxury")
    .reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
              Controle Financeiro
            </h1>
            <p className="text-muted-foreground">
              {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <AddExpenseDialog onAdd={handleAddExpense} />
        </div>

        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <ExpenseCard
            title="Total de Gastos"
            amount={totalExpenses}
            icon={Wallet}
            type="expense"
          />
          <ExpenseCard
            title="Gastos Fixos"
            amount={fixedExpenses}
            icon={Package}
            type="fixed"
          />
          <ExpenseCard
            title="Gastos de Luxo"
            amount={luxuryExpenses}
            icon={Sparkles}
            type="luxury"
          />
          <ExpenseCard
            title="Média Diária"
            amount={totalExpenses / new Date().getDate()}
            icon={TrendingDown}
            type="income"
          />
        </div>

        {/* Lista de Gastos e Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ExpenseList expenses={currentMonthExpenses} onDelete={handleDeleteExpense} />
          <CategoryBreakdown expenses={currentMonthExpenses} />
        </div>
      </div>
    </div>
  );
};

export default Index;
