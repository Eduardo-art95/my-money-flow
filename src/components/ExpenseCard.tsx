import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExpenseCardProps {
  title: string;
  amount: number;
  icon: LucideIcon;
  type: "income" | "expense" | "fixed" | "luxury";
  percentage?: number;
}

const ExpenseCard = ({ title, amount, icon: Icon, type, percentage }: ExpenseCardProps) => {
  const getTypeStyles = () => {
    switch (type) {
      case "income":
        return "bg-gradient-primary text-income-foreground";
      case "expense":
        return "bg-gradient-expense text-expense-foreground";
      case "fixed":
        return "bg-gradient-to-br from-muted to-muted/80 text-foreground";
      case "luxury":
        return "bg-gradient-to-br from-secondary to-secondary/60 text-foreground";
    }
  };

  return (
    <Card className={cn(
      "p-6 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1",
      getTypeStyles()
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium opacity-90 mb-1">{title}</p>
          <p className="text-3xl font-bold">
            {amount.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
          </p>
          {percentage !== undefined && (
            <p className="text-sm opacity-80 mt-2">
              {percentage > 0 ? '+' : ''}{percentage.toFixed(1)}% vs mês anterior
            </p>
          )}
        </div>
        <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
};

export default ExpenseCard;
