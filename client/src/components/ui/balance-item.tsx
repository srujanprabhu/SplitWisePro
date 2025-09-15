import { Card, CardContent } from "@/components/ui/card";

interface BalanceItemProps {
  balance: {
    userId: string;
    user: {
      firstName?: string;
      lastName?: string;
    };
    balance: number;
  };
  currentUserId?: string;
}

export default function BalanceItem({ balance, currentUserId }: BalanceItemProps) {
  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const getDisplayName = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "Unknown User";
    return `${firstName || ""} ${lastName || ""}`.trim();
  };

  const isOwed = balance.balance < 0; // If negative, current user owes this person
  const displayBalance = Math.abs(balance.balance);

  return (
    <Card data-testid={`balance-item-${balance.userId}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center mr-3">
              <span className="text-sm font-medium text-primary-foreground">
                {getInitials(balance.user.firstName, balance.user.lastName)}
              </span>
            </div>
            <div>
              <div className="font-medium text-foreground" data-testid={`text-balance-name-${balance.userId}`}>
                {getDisplayName(balance.user.firstName, balance.user.lastName)}
              </div>
              <div className="text-xs text-muted-foreground">
                {isOwed ? "you owe" : "owes you"}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div 
              className={`font-semibold ${isOwed ? 'text-red-500' : 'text-green-600'}`}
              data-testid={`text-balance-amount-${balance.userId}`}
            >
              ${displayBalance.toFixed(2)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
