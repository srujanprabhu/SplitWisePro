import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus, X } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

interface CreateGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ICONS = [
  "🏖️", "🏠", "🍕", "🎉", "✈️", "🎯",
  "🎸", "⚽", "🎬", "📚", "🌮", "🎨",
  "🚗", "🎭", "🎪", "🎮", "🏋️", "🎳",
  "🎺", "🎻", "🎤", "🎧", "📱", "💻"
];

interface Member {
  name: string;
  email: string;
}

export default function CreateGroupModal({ open, onOpenChange }: CreateGroupModalProps) {
  const [name, setName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("🏖️");
  const [members, setMembers] = useState<Member[]>([{ name: "", email: "" }]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createGroupMutation = useMutation({
    mutationFn: async (data: { name: string; icon: string; members: Member[] }) => {
      return await apiRequest("POST", "/api/groups", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Group created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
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
        description: "Failed to create group. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setName("");
    setSelectedIcon("🏖️");
    setMembers([{ name: "", email: "" }]);
  };

  const addMember = () => {
    setMembers([...members, { name: "", email: "" }]);
  };

  const removeMember = (index: number) => {
    if (members.length > 1) {
      setMembers(members.filter((_, i) => i !== index));
    }
  };

  const updateMember = (index: number, field: keyof Member, value: string) => {
    const updated = [...members];
    updated[index][field] = value;
    setMembers(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a group name.",
        variant: "destructive",
      });
      return;
    }

    // Filter out empty members
    const validMembers = members.filter(m => m.name.trim() && m.email.trim());

    createGroupMutation.mutate({
      name: name.trim(),
      icon: selectedIcon,
      members: validMembers,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid="modal-create-group">
        <DialogHeader>
          <DialogTitle>Create New Group</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Group Name */}
          <div>
            <Label htmlFor="group-name">Group Name</Label>
            <Input
              id="group-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Weekend Trip, Roommates, Office Lunch"
              data-testid="input-group-name"
            />
          </div>

          {/* Icon Picker */}
          <div>
            <Label className="mb-3 block">Choose an Icon</Label>
            <div className="grid grid-cols-6 gap-3">
              {ICONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  className={`w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center hover:bg-blue-200 transition-colors text-xl ${
                    selectedIcon === icon ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedIcon(icon)}
                  data-testid={`button-icon-${icon}`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Add Members */}
          <div>
            <Label className="mb-3 block">Add Friends</Label>
            <div className="space-y-3">
              {members.map((member, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={member.name}
                    onChange={(e) => updateMember(index, 'name', e.target.value)}
                    placeholder="Name"
                    className="flex-1"
                    data-testid={`input-member-name-${index}`}
                  />
                  <Input
                    type="email"
                    value={member.email}
                    onChange={(e) => updateMember(index, 'email', e.target.value)}
                    placeholder="Email"
                    className="flex-1"
                    data-testid={`input-member-email-${index}`}
                  />
                  {members.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeMember(index)}
                      className="px-3"
                      data-testid={`button-remove-member-${index}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={addMember}
              className="mt-3 text-primary"
              data-testid="button-add-member"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Another Friend
            </Button>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={createGroupMutation.isPending}
            data-testid="button-create-group-submit"
          >
            {createGroupMutation.isPending ? "Creating..." : "Create Group"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
