import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";

interface GroupCardProps {
  group: {
    id: string;
    name: string;
    icon: string;
    memberCount: number;
    userBalance: number;
  };
}

export default function GroupCard({ group }: GroupCardProps) {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    setLocation(`/groups/${group.id}`);
  };

  const getBalanceColor = (balance: number) => {
    if (balance > 0) return "text-green-600 bg-green-50";
    if (balance < 0) return "text-red-500 bg-red-50";
    return "text-muted-foreground bg-muted";
  };

  return (
    <Card 
      className="hover:shadow-lg transition-all duration-200 cursor-pointer transform hover:scale-[1.02]"
      onClick={handleClick}
      data-testid={`card-group-${group.id}`}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mr-3">
              <span className="text-xl">{group.icon}</span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground" data-testid={`text-group-name-${group.id}`}>
                {group.name}
              </h3>
              <p className="text-sm text-muted-foreground" data-testid={`text-member-count-${group.id}`}>
                {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Your balance</div>
            <div 
              className={`font-semibold rounded-lg px-2 py-1 text-sm ${getBalanceColor(group.userBalance)}`}
              data-testid={`text-balance-${group.id}`}
            >
              {group.userBalance >= 0 ? '+' : ''}${group.userBalance.toFixed(2)}
            </div>
          </div>
        </div>
        
        {/* Mock member avatars - in production, these would be real member data */}
        <div className="flex -space-x-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-medium text-primary-foreground border-2 border-card">
            JD
          </div>
          <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-xs font-medium text-white border-2 border-card">
            SM
          </div>
          {group.memberCount > 2 && (
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-xs font-medium text-white border-2 border-card">
              AB
            </div>
          )}
          {group.memberCount > 3 && (
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-xs font-medium text-white border-2 border-card">
              +{group.memberCount - 3}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
