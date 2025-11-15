import { PieChart, Pie, Cell, ResponsiveContainer, Sector, Label } from "recharts";
import { useState } from "react";
import type { Expense } from "./AddExpenseDialog";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Plus } from "lucide-react";

interface InteractivePieChartProps {
  expenses: Expense[];
  onAddExpense: (category: "fixed" | "luxury") => void;
  extrasBudget: number | null;
}

const COLORS = {
  fixed: "hsl(var(--fixed))",
  luxury: "hsl(var(--luxury))",
};

const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-6))",
  "hsl(var(--chart-7))",
  "hsl(var(--chart-8))",
];

const InteractivePieChart = ({ expenses, onAddExpense, extrasBudget }: InteractivePieChartProps) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<"fixed" | "luxury" | null>(null);

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const fixedTotal = expenses.filter(e => e.category === "fixed").reduce((sum, exp) => sum + exp.amount, 0);
  const luxuryTotal = expenses.filter(e => e.category === "luxury").reduce((sum, exp) => sum + exp.amount, 0);
  
  const isOverBudget = extrasBudget !== null && luxuryTotal > extrasBudget;

  const mainData = [
    { name: "Gastos Regulares", value: fixedTotal || 1, category: "fixed" as const },
    { name: "Gastos Extras", value: luxuryTotal || 1, category: "luxury" as const },
  ];

  const getSubcategoryData = (category: "fixed" | "luxury") => {
    const categoryExpenses = expenses.filter(e => e.category === category);
    const subcategories = categoryExpenses.reduce((acc, expense) => {
      if (!acc[expense.subcategory]) {
        acc[expense.subcategory] = 0;
      }
      acc[expense.subcategory] += expense.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(subcategories).map(([name, value]) => ({
      name,
      value,
      category,
    }));
  };

  const displayData = selectedCategory ? getSubcategoryData(selectedCategory) : mainData;

  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 10}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
      </g>
    );
  };

  const renderCustomLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, name, value } = props;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const percentage = ((value / currentTotal) * 100).toFixed(1);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        className="text-sm font-semibold"
        style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}
      >
        <tspan x={x} dy="0">{name}</tspan>
        <tspan x={x} dy="1.2em">{percentage}%</tspan>
      </text>
    );
  };

  const handlePieClick = (entry: any, index: number) => {
    if (!selectedCategory) {
      setSelectedCategory(entry.category);
      setActiveIndex(null);
    }
  };

  const handleBack = () => {
    setSelectedCategory(null);
    setActiveIndex(null);
  };

  const currentTotal = selectedCategory
    ? (selectedCategory === "fixed" ? fixedTotal : luxuryTotal)
    : totalExpenses;

  return (
    <Card className="p-6 shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">
          {selectedCategory 
            ? (selectedCategory === "fixed" ? "Gastos Regulares" : "Gastos Extras")
            : "Visão Geral"}
        </h2>
        {selectedCategory && (
          <div className="flex gap-2">
            <Button onClick={handleBack} variant="outline" size="sm">
              Voltar
            </Button>
            <Button 
              onClick={() => onAddExpense(selectedCategory)} 
              size="sm"
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Adicionar
            </Button>
          </div>
        )}
      </div>

      <div className="relative">
        <ResponsiveContainer width="100%" height={600}>
          <PieChart>
            <Pie
              data={displayData}
              cx="50%"
              cy="50%"
              innerRadius={120}
              outerRadius={220}
              dataKey="value"
              onClick={handlePieClick}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              activeIndex={activeIndex ?? undefined}
              activeShape={renderActiveShape}
              style={{ cursor: selectedCategory ? "default" : "pointer" }}
              label={renderCustomLabel}
              labelLine={false}
            >
            {displayData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={selectedCategory ? CHART_COLORS[index % CHART_COLORS.length] : COLORS[entry.category as keyof typeof COLORS]}
              />
            ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div key={selectedCategory || "total"} className="text-center animate-scale-in">
            <p className="text-sm text-muted-foreground mb-1">Total</p>
            <p className={`text-3xl font-bold ${selectedCategory === "luxury" && isOverBudget ? "text-destructive" : ""}`}>
              {currentTotal.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
            </p>
            {selectedCategory === "luxury" && extrasBudget !== null && (
              <div className="mt-2">
                <p className="text-xs text-muted-foreground">Orçamento</p>
                <p className={`text-sm font-semibold ${isOverBudget ? "text-destructive" : "text-muted-foreground"}`}>
                  {extrasBudget.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {displayData.map((entry, index) => (
          <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-3">
              <div 
                className="w-4 h-4 rounded-full" 
                style={{ 
                  backgroundColor: selectedCategory 
                    ? CHART_COLORS[index % CHART_COLORS.length]
                    : COLORS[entry.category as keyof typeof COLORS]
                }}
              />
              <span className="font-medium">{entry.name}</span>
            </div>
            <div className="text-right">
              <p className={`font-semibold ${!selectedCategory && entry.category === "luxury" && isOverBudget ? "text-destructive" : ""}`}>
                {entry.value.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
              </p>
              {totalExpenses > 0 && (
                <p className="text-xs text-muted-foreground">
                  {((entry.value / totalExpenses) * 100).toFixed(1)}%
                </p>
              )}
              {!selectedCategory && entry.category === "luxury" && extrasBudget !== null && (
                <p className={`text-xs ${isOverBudget ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
                  {isOverBudget ? "Acima do orçamento!" : `${((entry.value / extrasBudget) * 100).toFixed(0)}% do orçamento`}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default InteractivePieChart;
