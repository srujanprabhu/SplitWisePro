import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import GroupCard from "@/components/ui/group-card";
import CreateGroupModal from "@/components/modals/create-group-modal";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Dashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const { data: groups = [], isLoading: groupsLoading } = useQuery({
    queryKey: ['/api/groups'],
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

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const getDisplayName = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "User";
    return `${firstName || ""} ${lastName || ""}`.trim();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40 backdrop-blur-md bg-card/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">🧾</span>
                  <span className="text-xl font-bold text-foreground">SplitEase</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button className="flex items-center text-muted-foreground hover:text-foreground transition-colors">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mr-2">
                    <span className="text-sm font-medium text-primary-foreground">
                      {getInitials((user as any)?.firstName, (user as any)?.lastName)}
                    </span>
                  </div>
                  <span className="hidden sm:block">{getDisplayName((user as any)?.firstName, (user as any)?.lastName)}</span>
                </button>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                data-testid="button-logout"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Your Groups</h1>
          <p className="text-muted-foreground">Manage your shared expenses and split bills easily</p>
        </div>

        {/* Groups Grid */}
        {groupsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-xl border border-border p-6 animate-pulse">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-muted mr-3"></div>
                    <div>
                      <div className="h-4 bg-muted rounded w-24 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-16"></div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="h-3 bg-muted rounded w-16 mb-1"></div>
                    <div className="h-4 bg-muted rounded w-12"></div>
                  </div>
                </div>
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((j) => (
                    <div key={j} className="w-8 h-8 rounded-full bg-muted border-2 border-card"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : Array.isArray(groups) && groups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {groups.map((group: any) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-6">
              <span className="text-xl">👥</span>
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No groups yet</h3>
            <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
              Create your first group to start splitting expenses with friends
            </p>
            <Button onClick={() => setShowCreateGroup(true)} data-testid="button-create-first-group">
              Create Your First Group
            </Button>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      {Array.isArray(groups) && groups.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            size="lg"
            className="w-16 h-16 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 animate-bounce"
            onClick={() => setShowCreateGroup(true)}
            data-testid="button-create-group-fab"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      )}

      {/* Create Group Modal */}
      <CreateGroupModal 
        open={showCreateGroup} 
        onOpenChange={setShowCreateGroup}
      />
    </div>
  );
}
