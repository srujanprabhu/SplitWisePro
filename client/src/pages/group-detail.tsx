import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus } from "lucide-react";
import ExpenseItem from "@/components/ui/expense-item";
import BalanceItem from "@/components/ui/balance-item";
import AddExpenseModal from "@/components/modals/add-expense-modal";
import { isUnauthorizedError } from "@/lib/authUtils";

type GroupDetailResponse = {
  group: { id: string; name: string; icon: string };
  members: Array<{ id?: string; userId: string; user: { id: string; firstName?: string; lastName?: string } }>;
  expenses: any[];
  balances: Array<{ userId: string; balance: number }>;
};

export default function GroupDetail({ params }: { params: { id: string } }) {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [showAddExpense, setShowAddExpense] = useState(false);
  const queryClient = useQueryClient();

  const { data: groupData, isLoading: groupLoading } = useQuery<GroupDetailResponse>({
    queryKey: ['/api/groups', params.id],
    enabled: isAuthenticated,
  });

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (groupLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="animate-pulse">
          <div className="h-16 bg-card border-b border-border"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-card rounded-xl border border-border p-6">
                    <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <div className="bg-card rounded-xl border border-border p-6">
                  <div className="h-8 bg-muted rounded w-1/2 mb-4"></div>
                  <div className="h-12 bg-muted rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!groupData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Group not found</h2>
          <Button onClick={() => setLocation("/")} data-testid="button-back-to-dashboard">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const { group, members, expenses, balances } = groupData;

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const userBalance = balances?.find((b: any) => b.userId === (user as any)?.id)?.balance || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40 backdrop-blur-md bg-card/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="mr-4"
                onClick={() => setLocation("/")}
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                  <span className="text-lg">{group.icon}</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground" data-testid="text-group-name">
                    {group.name}
                  </h1>
                  <p className="text-sm text-muted-foreground" data-testid="text-member-count">
                    {members.length} {members.length === 1 ? 'member' : 'members'}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-2">
                {members.slice(0, 4).map((member: any) => (
                  <div
                    key={member.id}
                    className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-medium text-primary-foreground border-2 border-card"
                    title={`${member.user.firstName || ''} ${member.user.lastName || ''}`.trim()}
                  >
                    {getInitials(member.user.firstName, member.user.lastName)}
                  </div>
                ))}
                {members.length > 4 && (
                  <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-xs font-medium text-white border-2 border-card">
                    +{members.length - 4}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Expenses Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Recent Expenses</h2>
              <Button onClick={() => setShowAddExpense(true)} data-testid="button-add-expense">
                <Plus className="w-4 h-4 mr-2" />
                Add Expense
              </Button>
            </div>

            <div className="space-y-4">
              {expenses && expenses.length > 0 ? (
                expenses.map((expense: any) => (
                  <ExpenseItem key={expense.id} expense={expense} members={members} />
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
                    <span className="text-xl">💸</span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">No expenses yet</h3>
                  <p className="text-muted-foreground mb-4">Start adding expenses to track your shared costs</p>
                  <Button onClick={() => setShowAddExpense(true)} data-testid="button-add-first-expense">
                    Add First Expense
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Balances Column */}
          <div className="lg:col-span-1">
            <h2 className="text-2xl font-bold text-foreground mb-6">Balances</h2>
            
            {/* Your Overall Balance */}
            <div className="bg-card rounded-xl border border-border p-6 mb-6">
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">Your total balance</div>
                <div 
                  className={`text-3xl font-bold ${
                    userBalance > 0 ? 'text-green-600' : userBalance < 0 ? 'text-red-500' : 'text-muted-foreground'
                  }`}
                  data-testid="text-user-balance"
                >
                  {userBalance >= 0 ? '+' : ''}${Math.abs(userBalance).toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {userBalance > 0 ? 'You are owed' : userBalance < 0 ? 'You owe' : 'All settled up'}
                </div>
              </div>
            </div>

            {/* Individual Balances */}
            <div className="space-y-4">
              {balances && balances.length > 0 ? (
                balances
                  .filter((balance: any) => balance.userId !== (user as any)?.id && balance.balance !== 0)
                  .map((balance: any) => (
                    <BalanceItem key={balance.userId} balance={balance} currentUserId={(user as any)?.id} />
                  ))
              ) : (
                <div className="text-center py-8">
                  <div className="text-muted-foreground">All balanced!</div>
                </div>
              )}
            </div>

            {/* Settle Up Button */}
            <div className="mt-6">
              <Button variant="outline" className="w-full" data-testid="button-settle-up">
                <span className="mr-2">🤝</span>Settle Up
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Add Expense Modal */}
      <AddExpenseModal 
        open={showAddExpense} 
        onOpenChange={setShowAddExpense}
        groupId={params.id}
        members={members}
      />
    </div>
  );
}
