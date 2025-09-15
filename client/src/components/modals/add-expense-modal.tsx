import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

interface AddExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: Array<{
    userId: string;
    user: {
      id: string;
      firstName?: string;
      lastName?: string;
    };
  }>;
}

export default function AddExpenseModal({ open, onOpenChange, groupId, members }: AddExpenseModalProps) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitType, setSplitType] = useState("equal");
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addExpenseMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", `/api/groups/${groupId}/expenses`, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Expense added successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId] });
      onOpenChange(false);
      resetForm();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to add expense. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setPaidBy("");
    setSplitType("equal");
    setCustomSplits({});
  };

  const getDisplayName = (user: any) => {
    if (!user.firstName && !user.lastName) return "Unknown User";
    return `${user.firstName || ""} ${user.lastName || ""}`.trim();
  };

  const handleCustomSplitChange = (userId: string, value: string) => {
    setCustomSplits(prev => ({
      ...prev,
      [userId]: value
    }));
  };

  const getCustomSplitTotal = () => {
    return Object.values(customSplits).reduce((total, value) => {
      return total + (parseFloat(value) || 0);
    }, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount.trim() || !description.trim() || !paidBy) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const expenseAmount = parseFloat(amount);
    if (isNaN(expenseAmount) || expenseAmount <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount.",
        variant: "destructive",
      });
      return;
    }

    let splits: Array<{ userId: string; amount: string }> = [];

    if (splitType === "equal") {
      const splitAmount = expenseAmount / members.length;
      splits = members.map(member => ({
        userId: member.userId,
        amount: splitAmount.toFixed(2)
      }));
    } else {
      const customTotal = getCustomSplitTotal();
      if (Math.abs(customTotal - expenseAmount) > 0.01) {
        toast({
          title: "Error",
          description: `Custom splits must equal the total amount. Current total: $${customTotal.toFixed(2)}`,
          variant: "destructive",
        });
        return;
      }
      
      splits = members.map(member => ({
        userId: member.userId,
        amount: customSplits[member.userId] || "0"
      })).filter(split => parseFloat(split.amount) > 0);
    }

    addExpenseMutation.mutate({
      amount: amount,
      description: description.trim(),
      paidBy,
      splitType,
      splits,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid="modal-add-expense">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount */}
          <div>
            <Label htmlFor="expense-amount">Amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-muted-foreground">$</span>
              <Input
                id="expense-amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8"
                placeholder="0.00"
                data-testid="input-expense-amount"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="expense-description">Description</Label>
            <Input
              id="expense-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was this expense for?"
              data-testid="input-expense-description"
            />
          </div>

          {/* Who Paid */}
          <div>
            <Label htmlFor="paid-by">Paid by</Label>
            <Select value={paidBy} onValueChange={setPaidBy}>
              <SelectTrigger data-testid="select-paid-by">
                <SelectValue placeholder="Select who paid" />
              </SelectTrigger>
              <SelectContent>
                {members.map((member) => (
                  <SelectItem key={member.userId} value={member.userId}>
                    {getDisplayName(member.user)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Split Options */}
          <div>
            <Label className="mb-3 block">How to split</Label>
            <RadioGroup value={splitType} onValueChange={setSplitType}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="equal" id="equal" />
                <Label htmlFor="equal">Split equally</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom">Custom split</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Custom Split Section */}
          {splitType === "custom" && (
            <div className="space-y-3">
              <Label>Custom amounts for each person</Label>
              {members.map((member) => (
                <div key={member.userId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-foreground">{getDisplayName(member.user)}</span>
                  <div className="flex items-center">
                    <span className="text-muted-foreground mr-2">$</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={customSplits[member.userId] || ""}
                      onChange={(e) => handleCustomSplitChange(member.userId, e.target.value)}
                      className="w-20 text-center"
                      placeholder="0.00"
                      data-testid={`input-custom-split-${member.userId}`}
                    />
                  </div>
                </div>
              ))}
              <div className="text-sm text-muted-foreground text-center">
                Total: ${getCustomSplitTotal().toFixed(2)}
                {amount && Math.abs(getCustomSplitTotal() - parseFloat(amount)) > 0.01 && (
                  <span className="text-red-500 ml-2">
                    (Expected: ${parseFloat(amount || "0").toFixed(2)})
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={addExpenseMutation.isPending}
            data-testid="button-add-expense-submit"
          >
            {addExpenseMutation.isPending ? "Adding..." : "Add Expense"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
