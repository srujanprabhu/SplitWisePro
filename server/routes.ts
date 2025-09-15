import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertGroupSchema, insertExpenseSchema, insertExpenseSplitSchema } from "@shared/schema";
import { z } from "zod";

const createGroupWithMembersSchema = insertGroupSchema.omit({
  createdBy: true,
}).extend({
  members: z.array(z.object({
    name: z.string().min(1),
    email: z.string().email(),
  })).optional(),
});

const createExpenseWithSplitsSchema = insertExpenseSchema.extend({
  splits: z.array(z.object({
    userId: z.string(),
    amount: z.string(),
  })),
  splitType: z.enum(['equal', 'custom']),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Group routes
  app.get('/api/groups', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const groups = await storage.getGroupsByUserId(userId);
      res.json(groups);
    } catch (error) {
      console.error("Error fetching groups:", error);
      res.status(500).json({ message: "Failed to fetch groups" });
    }
  });

  app.post('/api/groups', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = createGroupWithMembersSchema.parse(req.body);
      
      const group = await storage.createGroup({
        name: validatedData.name,
        icon: validatedData.icon,
        createdBy: userId,
      });

      // Add members if provided
      if (validatedData.members && validatedData.members.length > 0) {
        for (const member of validatedData.members) {
          // For demo purposes, we'll create a simple user record
          // In production, you'd want proper user invitation flow
          const memberUser = await storage.upsertUser({
            id: `temp_${Date.now()}_${Math.random()}`,
            email: member.email,
            firstName: member.name,
          });
          
          await storage.addGroupMember({
            groupId: group.id,
            userId: memberUser.id,
          });
        }
      }

      res.json(group);
    } catch (error) {
      console.error("Error creating group:", error);
      res.status(500).json({ message: "Failed to create group" });
    }
  });

  app.get('/api/groups/:id', isAuthenticated, async (req: any, res) => {
    try {
      const groupId = req.params.id;
      const group = await storage.getGroupById(groupId);
      
      if (!group) {
        return res.status(404).json({ message: "Group not found" });
      }

      const members = await storage.getGroupMembers(groupId);
      const expenses = await storage.getExpensesByGroupId(groupId);
      const balances = await storage.getGroupBalances(groupId);

      res.json({
        group,
        members,
        expenses,
        balances,
      });
    } catch (error) {
      console.error("Error fetching group details:", error);
      res.status(500).json({ message: "Failed to fetch group details" });
    }
  });

  // Expense routes
  app.post('/api/groups/:id/expenses', isAuthenticated, async (req: any, res) => {
    try {
      const groupId = req.params.id;
      const userId = req.user.claims.sub;
      const validatedData = createExpenseWithSplitsSchema.parse(req.body);

      const expense = await storage.createExpense({
        groupId,
        amount: validatedData.amount,
        description: validatedData.description,
        paidBy: validatedData.paidBy,
      });

      // Handle splits
      if (validatedData.splitType === 'equal') {
        // Equal split among all members
        const members = await storage.getGroupMembers(groupId);
        const splitAmount = parseFloat(validatedData.amount) / members.length;
        
        for (const member of members) {
          await storage.addExpenseSplit({
            expenseId: expense.id,
            userId: member.userId,
            amount: splitAmount.toFixed(2),
            settled: false,
          });
        }
      } else {
        // Custom split
        for (const split of validatedData.splits) {
          await storage.addExpenseSplit({
            expenseId: expense.id,
            userId: split.userId,
            amount: split.amount,
            settled: false,
          });
        }
      }

      res.json(expense);
    } catch (error) {
      console.error("Error creating expense:", error);
      res.status(500).json({ message: "Failed to create expense" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
