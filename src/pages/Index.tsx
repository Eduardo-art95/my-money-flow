import { useState, useEffect, useMemo, useRef } from "react";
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
import { secureGetItem, secureSetItem, secureRemoveItem } from "@/lib/secureStorage";
import { validateExpenses, validateBudget } from "@/lib/schemas";
import { debounce } from "@/lib/utils";

const Index = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [preSelectedCategory, setPreSelectedCategory] = useState<"fixed" | "luxury">("fixed");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [extrasBudget, setExtrasBudget] = useState<number | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Load encrypted data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load expenses with encryption and validation
        const savedExpenses = await secureGetItem<unknown>('expenses');
        if (savedExpenses) {
          const validatedExpenses = validateExpenses(savedExpenses);
          setExpenses(validatedExpenses);
        }

        // Load budget with encryption and validation
        const savedBudget = await secureGetItem<number>('extrasBudget');
        if (savedBudget !== null) {
          const validatedBudget = validateBudget(savedBudget);
          setExtrasBudget(validatedBudget);
        }
      } catch (error) {
        console.error('Erro ao carregar dados do localStorage:', error);
        toast.error('Erro ao carregar dados salvos');
      } finally {
        setIsInitialLoad(false);
      }
    };

    loadData();
  }, []);

  // Create debounced save function for expenses (memoized to prevent recreation)
  const debouncedSaveExpenses = useMemo(
    () =>
      debounce(async (expensesToSave: Expense[]) => {
        try {
          await secureSetItem('expenses', expensesToSave);
        } catch (error) {
          console.error('Erro ao salvar gastos no localStorage:', error);
          toast.error('Erro ao salvar gastos');
        }
      }, 500),
    []
  );

  // Save expenses with debouncing and encryption
  useEffect(() => {
    if (!isInitialLoad) {
      debouncedSaveExpenses(expenses);
    }
  }, [expenses, isInitialLoad, debouncedSaveExpenses]);

  // Create debounced save function for budget (memoized to prevent recreation)
  const debouncedSaveBudget = useMemo(
    () =>
      debounce(async (budgetToSave: number | null) => {
        try {
          if (budgetToSave !== null && budgetToSave > 0 && Number.isFinite(budgetToSave)) {
            await secureSetItem('extrasBudget', budgetToSave);
          } else {
            secureRemoveItem('extrasBudget');
          }
        } catch (error) {
          console.error('Erro ao salvar orçamento no localStorage:', error);
          toast.error('Erro ao salvar orçamento');
        }
      }, 500),
    []
  );

  // Save budget with debouncing and encryption
  useEffect(() => {
    if (!isInitialLoad) {
      debouncedSaveBudget(extrasBudget);
    }
  }, [extrasBudget, isInitialLoad, debouncedSaveBudget]);

  // Adicionar gastos recorrentes automaticamente no início do mês
  useEffect(() => {
    const checkAndAddRecurring = () => {
      try {
        const lastCheck = localStorage.getItem('lastRecurringCheck');
        const today = new Date();
        const currentMonthYear = `${today.getFullYear()}-${today.getMonth()}`;

        if (lastCheck !== currentMonthYear) {
          const recurringExpenses = expenses.filter(exp => exp.isRecurring);
          
          if (recurringExpenses.length > 0) {
            const newRecurringExpenses = recurringExpenses.map(exp => ({
              ...exp,
              id: crypto.randomUUID(),
              date: new Date().toISOString(),
            }));

            setExpenses(prevExpenses => [...prevExpenses, ...newRecurringExpenses]);
            localStorage.setItem('lastRecurringCheck', currentMonthYear);
          }
        }
      } catch (error) {
        console.error('Erro ao processar gastos recorrentes:', error);
      }
    };

    checkAndAddRecurring();
  }, [expenses]);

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
      
      // Função para escapar valores CSV corretamente
      const escapeCSV = (value: string | number): string => {
        const strValue = String(value);
        // Escapar aspas duplas duplicando-as e envolver em aspas se contém vírgula, aspas ou quebra de linha
        if (strValue.includes('"') || strValue.includes(',') || strValue.includes('\n')) {
          return `"${strValue.replace(/"/g, '""')}"`;
        }
        return strValue;
      };
      
      // Converter expenses para linhas CSV
      const rows = expenses.map(exp => [
        escapeCSV(new Date(exp.date).toLocaleDateString('pt-PT')),
        escapeCSV(exp.category === 'fixed' ? 'Fixo' : 'Extra'),
        escapeCSV(exp.subcategory),
        escapeCSV(exp.amount.toFixed(2)),
        escapeCSV(exp.isRecurring ? 'Sim' : 'Não')
      ]);
      
      // Criar conteúdo CSV
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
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
