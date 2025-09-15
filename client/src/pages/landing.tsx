import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4">
              <span className="text-2xl">🧾</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Welcome to SplitEase</h1>
            <p className="text-muted-foreground">Split bills and manage expenses with your friends</p>
          </div>

          <div className="space-y-4">
            <Button 
              className="w-full" 
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-login"
            >
              Sign In to Continue
            </Button>
          </div>

          <div className="mt-8 space-y-4 text-center text-sm text-muted-foreground">
            <div className="flex items-center justify-center space-x-6">
              <div className="flex items-center">
                <span className="text-lg mr-2">👥</span>
                <span>Create Groups</span>
              </div>
              <div className="flex items-center">
                <span className="text-lg mr-2">💰</span>
                <span>Split Expenses</span>
              </div>
              <div className="flex items-center">
                <span className="text-lg mr-2">📊</span>
                <span>Track Balances</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
