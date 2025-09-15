import { Card, CardContent } from "@/components/ui/card";
import { Users, Calculator } from "lucide-react";

interface ExpenseItemProps {
  expense: {
    id: string;
    amount: string;
    description: string;
    createdAt: string;
    paidByUser: {
      id: string;
      firstName?: string;
      lastName?: string;
    };
  };
  members: any[];
}

export default function ExpenseItem({ expense, members }: ExpenseItemProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getPaidByName = () => {
    const { firstName, lastName } = expense.paidByUser;
    return `${firstName || ''} ${lastName || ''}`.trim() || 'Unknown';
  };

  const splitAmount = parseFloat(expense.amount) / members.length;

  return (
    <Card className="hover:shadow-md transition-all duration-200" data-testid={`expense-item-${expense.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-foreground" data-testid={`text-expense-description-${expense.id}`}>
              {expense.description}
            </h3>
            <p className="text-sm text-muted-foreground" data-testid={`text-expense-date-${expense.id}`}>
              {formatDate(expense.createdAt)}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-foreground" data-testid={`text-expense-amount-${expense.id}`}>
              ${parseFloat(expense.amount).toFixed(2)}
            </div>
            <div className="text-sm text-muted-foreground">
              Paid by <span className="font-medium" data-testid={`text-expense-paidby-${expense.id}`}>
                {getPaidByName()}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center text-muted-foreground">
            <Users className="w-4 h-4 mr-1" />
            Split equally among {members.length} people
          </div>
          <div className="font-medium text-primary" data-testid={`text-expense-split-${expense.id}`}>
            Your share: ${splitAmount.toFixed(2)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
