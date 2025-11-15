import { useState, useEffect } from "react";
import AddExpenseDialog, { Expense } from "@/components/AddExpenseDialog";
import EditExpenseDialog from "@/components/EditExpenseDialog";
import ExpenseList from "@/components/ExpenseList";
import InteractivePieChart from "@/components/InteractivePieChart";
import MonthlySummary from "@/components/MonthlySummary";
import YearlySummary from "@/components/YearlySummary";
import BudgetDialog from "@/components/BudgetDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const saved = localStorage.getItem('expenses');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      // Validar estrutura básica dos dados
      if (Array.isArray(parsed)) {
        return parsed.filter(exp => 
          exp && 
          typeof exp.id === 'string' && 
          typeof exp.amount === 'number' && 
          exp.amount > 0 &&
          typeof exp.category === 'string' &&
          typeof exp.subcategory === 'string' &&
          typeof exp.date === 'string'
        );
      }
      return [];
    } catch (error) {
      console.error('Erro ao carregar gastos do localStorage:', error);
      return [];
    }
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [preSelectedCategory, setPreSelectedCategory] = useState<"fixed" | "luxury">("fixed");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [extrasBudget, setExtrasBudget] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem('extrasBudget');
      if (!saved) return null;
      const parsed = parseFloat(saved);
      return parsed > 0 && Number.isFinite(parsed) ? parsed : null;
    } catch (error) {
      console.error('Erro ao carregar orçamento do localStorage:', error);
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('expenses', JSON.stringify(expenses));
    } catch (error) {
      console.error('Erro ao salvar gastos no localStorage:', error);
    }
  }, [expenses]);

  useEffect(() => {
    try {
      if (extrasBudget !== null && extrasBudget > 0 && Number.isFinite(extrasBudget)) {
        localStorage.setItem('extrasBudget', extrasBudget.toString());
      } else {
        localStorage.removeItem('extrasBudget');
      }
    } catch (error) {
      console.error('Erro ao salvar orçamento no localStorage:', error);
    }
  }, [extrasBudget]);

  // Adicionar gastos recorrentes automaticamente no início do mês
  useEffect(() => {
    const lastCheck = localStorage.getItem('lastRecurringCheck');
    const today = new Date();
    const currentMonthYear = `${today.getFullYear()}-${today.getMonth()}`;

    if (lastCheck !== currentMonthYear) {
      const recurringExpenses = expenses.filter(exp => exp.isRecurring);
      const newRecurringExpenses = recurringExpenses.map(exp => ({
        ...exp,
        id: `${Date.now()}-${Math.random()}`,
        date: new Date().toISOString(),
      }));

      if (newRecurringExpenses.length > 0) {
        setExpenses([...expenses, ...newRecurringExpenses]);
      }
      
      localStorage.setItem('lastRecurringCheck', currentMonthYear);
    }
  }, []);

  const handleAddExpense = (expense: Expense) => {
    setExpenses([...expenses, expense]);
    setDialogOpen(false);
  };

  const handleOpenDialog = (category: "fixed" | "luxury") => {
    setPreSelectedCategory(category);
    setDialogOpen(true);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setEditDialogOpen(true);
  };

  const handleUpdateExpense = (updatedExpense: Expense) => {
    setExpenses(expenses.map(exp => 
      exp.id === updatedExpense.id ? updatedExpense : exp
    ));
  };

  const handleSaveBudget = (budget: number | null) => {
    setExtrasBudget(budget);
  };

  const handleExportCSV = () => {
    try {
      // Criar cabeçalhos CSV
      const headers = ['Data', 'Categoria', 'Subcategoria', 'Valor', 'Recorrente'];
      
      // Converter expenses para linhas CSV
      const rows = expenses.map(exp => [
        new Date(exp.date).toLocaleDateString('pt-PT'),
        exp.category === 'fixed' ? 'Fixo' : 'Extra',
        exp.subcategory,
        exp.amount.toFixed(2),
        exp.isRecurring ? 'Sim' : 'Não'
      ]);
      
      // Criar conteúdo CSV
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      // Criar blob e fazer download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      const fileName = `gastos_${new Date().toISOString().split('T')[0]}.csv`;
      
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Dados exportados com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar CSV:', error);
      toast.error('Erro ao exportar dados');
    }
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
              {new Date().toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleExportCSV}
              disabled={expenses.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
            <BudgetDialog 
              currentBudget={extrasBudget}
              onSaveBudget={handleSaveBudget}
            />
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="monthly">Mensal</TabsTrigger>
            <TabsTrigger value="yearly">Anual</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <InteractivePieChart 
                expenses={currentMonthExpenses} 
                onAddExpense={handleOpenDialog}
                extrasBudget={extrasBudget}
              />
              <ExpenseList expenses={currentMonthExpenses} onDelete={handleDeleteExpense} onEdit={handleEditExpense} />
            </div>
          </TabsContent>

          <TabsContent value="monthly">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MonthlySummary expenses={expenses} />
              <ExpenseList expenses={currentMonthExpenses} onDelete={handleDeleteExpense} onEdit={handleEditExpense} />
            </div>
          </TabsContent>

          <TabsContent value="yearly">
            <YearlySummary expenses={expenses} />
          </TabsContent>
        </Tabs>

        <AddExpenseDialog 
          onAdd={handleAddExpense} 
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          defaultCategory={preSelectedCategory}
        />
        
        <EditExpenseDialog
          expense={editingExpense}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          onEdit={handleUpdateExpense}
        />
      </div>
    </div>
  );
};

export default Index;
