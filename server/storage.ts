import {
  users,
  groups,
  groupMembers,
  expenses,
  expenseSplits,
  type User,
  type UpsertUser,
  type Group,
  type InsertGroup,
  type GroupMember,
  type InsertGroupMember,
  type Expense,
  type InsertExpense,
  type ExpenseSplit,
  type InsertExpenseSplit,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Group operations
  createGroup(group: InsertGroup): Promise<Group>;
  getGroupsByUserId(userId: string): Promise<(Group & { memberCount: number; userBalance: number })[]>;
  getGroupById(groupId: string): Promise<Group | undefined>;
  addGroupMember(member: InsertGroupMember): Promise<GroupMember>;
  getGroupMembers(groupId: string): Promise<(GroupMember & { user: User })[]>;
  
  // Expense operations
  createExpense(expense: InsertExpense): Promise<Expense>;
  addExpenseSplit(split: InsertExpenseSplit): Promise<ExpenseSplit>;
  getExpensesByGroupId(groupId: string): Promise<(Expense & { paidByUser: User })[]>;
  
  // Balance operations
  getUserBalanceInGroup(userId: string, groupId: string): Promise<number>;
  getGroupBalances(groupId: string): Promise<{ userId: string; user: User; balance: number }[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Group operations
  async createGroup(group: InsertGroup): Promise<Group> {
    const [newGroup] = await db.insert(groups).values(group).returning();
    // Add creator as a member
    await this.addGroupMember({
      groupId: newGroup.id,
      userId: group.createdBy,
    });
    return newGroup;
  }

  async getGroupsByUserId(userId: string): Promise<(Group & { memberCount: number; userBalance: number })[]> {
    const userGroups = await db
      .select({
        id: groups.id,
        name: groups.name,
        icon: groups.icon,
        createdBy: groups.createdBy,
        createdAt: groups.createdAt,
        memberCount: sql<number>`(SELECT COUNT(*) FROM ${groupMembers} gm2 WHERE gm2.group_id = ${groups.id})`,
      })
      .from(groups)
      .innerJoin(groupMembers, eq(groups.id, groupMembers.groupId))
      .where(eq(groupMembers.userId, userId))
      .groupBy(groups.id, groups.name, groups.icon, groups.createdBy, groups.createdAt);

    // Get balances for each group
    const groupsWithBalances = await Promise.all(
      userGroups.map(async (group) => {
        const balance = await this.getUserBalanceInGroup(userId, group.id);
        return { ...group, userBalance: balance };
      })
    );

    return groupsWithBalances;
  }

  async getGroupById(groupId: string): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, groupId));
    return group;
  }

  async addGroupMember(member: InsertGroupMember): Promise<GroupMember> {
    const [newMember] = await db.insert(groupMembers).values(member).returning();
    return newMember;
  }

  async getGroupMembers(groupId: string): Promise<(GroupMember & { user: User })[]> {
    return await db
      .select({
        id: groupMembers.id,
        groupId: groupMembers.groupId,
        userId: groupMembers.userId,
        joinedAt: groupMembers.joinedAt,
        user: users,
      })
      .from(groupMembers)
      .innerJoin(users, eq(groupMembers.userId, users.id))
      .where(eq(groupMembers.groupId, groupId));
  }

  // Expense operations
  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  async addExpenseSplit(split: InsertExpenseSplit): Promise<ExpenseSplit> {
    const [newSplit] = await db.insert(expenseSplits).values(split).returning();
    return newSplit;
  }

  async getExpensesByGroupId(groupId: string): Promise<(Expense & { paidByUser: User })[]> {
    return await db
      .select({
        id: expenses.id,
        groupId: expenses.groupId,
        amount: expenses.amount,
        description: expenses.description,
        paidBy: expenses.paidBy,
        createdAt: expenses.createdAt,
        paidByUser: users,
      })
      .from(expenses)
      .innerJoin(users, eq(expenses.paidBy, users.id))
      .where(eq(expenses.groupId, groupId))
      .orderBy(desc(expenses.createdAt));
  }

  // Balance operations
  async getUserBalanceInGroup(userId: string, groupId: string): Promise<number> {
    // Calculate what user is owed (expenses they paid minus their splits)
    const [paidTotal] = await db
      .select({
        total: sql<string>`COALESCE(SUM(${expenses.amount}), 0)`,
      })
      .from(expenses)
      .where(and(eq(expenses.groupId, groupId), eq(expenses.paidBy, userId)));

    const [owedTotal] = await db
      .select({
        total: sql<string>`COALESCE(SUM(${expenseSplits.amount}), 0)`,
      })
      .from(expenseSplits)
      .innerJoin(expenses, eq(expenseSplits.expenseId, expenses.id))
      .where(and(eq(expenses.groupId, groupId), eq(expenseSplits.userId, userId)));

    const paid = parseFloat(paidTotal.total || "0");
    const owed = parseFloat(owedTotal.total || "0");
    
    return paid - owed;
  }

  async getGroupBalances(groupId: string): Promise<{ userId: string; user: User; balance: number }[]> {
    const members = await this.getGroupMembers(groupId);
    
    const balances = await Promise.all(
      members.map(async (member) => {
        const balance = await this.getUserBalanceInGroup(member.userId, groupId);
        return {
          userId: member.userId,
          user: member.user,
          balance,
        };
      })
    );

    return balances;
  }
}

export const storage = new DatabaseStorage();
