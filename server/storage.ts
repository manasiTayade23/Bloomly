import { 
  users, shifts, leaveRequests, performanceLogs, chatCommands,
  type User, type InsertUser, type Shift, type InsertShift,
  type LeaveRequest, type InsertLeaveRequest, type PerformanceLog, 
  type InsertPerformanceLog, type ChatCommand, type InsertChatCommand
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllEmployees(): Promise<User[]>;
  updateUser(id: number, data: Partial<InsertUser>): Promise<User | undefined>;

  // Shift management
  createShift(shift: InsertShift): Promise<Shift>;
  getShiftsByEmployee(employeeId: number): Promise<Shift[]>;
  getShiftsByDateRange(startDate: Date, endDate: Date): Promise<Shift[]>;
  updateShift(id: number, data: Partial<InsertShift>): Promise<Shift | undefined>;
  deleteShift(id: number): Promise<boolean>;
  getTodayShifts(): Promise<Shift[]>;

  // Leave management
  createLeaveRequest(leave: InsertLeaveRequest): Promise<LeaveRequest>;
  getLeaveRequestsByEmployee(employeeId: number): Promise<LeaveRequest[]>;
  getPendingLeaveRequests(): Promise<LeaveRequest[]>;
  updateLeaveRequestStatus(id: number, status: "approved" | "rejected", approvedBy: number): Promise<LeaveRequest | undefined>;
  getLeaveRequestById(id: number): Promise<LeaveRequest | undefined>;

  // Performance tracking
  createPerformanceLog(log: InsertPerformanceLog): Promise<PerformanceLog>;
  getPerformanceLogsByEmployee(employeeId: number): Promise<PerformanceLog[]>;
  getPerformanceLogsByDateRange(startDate: Date, endDate: Date): Promise<PerformanceLog[]>;

  // Chat commands
  getChatCommands(): Promise<ChatCommand[]>;
  createChatCommand(command: InsertChatCommand): Promise<ChatCommand>;

  // Analytics
  getWorkforceMetrics(): Promise<{
    activeEmployees: number;
    onSiteToday: number;
    remoteToday: number;
    onLeaveToday: number;
    lateCheckIns: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllEmployees(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.isActive, true));
  }

  async updateUser(id: number, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  async createShift(shift: InsertShift): Promise<Shift> {
    const [newShift] = await db.insert(shifts).values(shift).returning();
    return newShift;
  }

  async getShiftsByEmployee(employeeId: number): Promise<Shift[]> {
    return await db.select().from(shifts).where(eq(shifts.employeeId, employeeId)).orderBy(desc(shifts.startTime));
  }

  async getShiftsByDateRange(startDate: Date, endDate: Date): Promise<Shift[]> {
    return await db.select().from(shifts)
      .where(and(gte(shifts.startTime, startDate), lte(shifts.startTime, endDate)))
      .orderBy(shifts.startTime);
  }

  async updateShift(id: number, data: Partial<InsertShift>): Promise<Shift | undefined> {
    const [shift] = await db.update(shifts).set(data).where(eq(shifts.id, id)).returning();
    return shift || undefined;
  }

  async deleteShift(id: number): Promise<boolean> {
    const result = await db.delete(shifts).where(eq(shifts.id, id));
    return result.rowCount > 0;
  }

  async getTodayShifts(): Promise<Shift[]> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    return await db.select().from(shifts)
      .where(and(gte(shifts.startTime, startOfDay), lte(shifts.startTime, endOfDay)))
      .orderBy(shifts.startTime);
  }

  async createLeaveRequest(leave: InsertLeaveRequest): Promise<LeaveRequest> {
    const [newLeave] = await db.insert(leaveRequests).values(leave).returning();
    return newLeave;
  }

  async getLeaveRequestsByEmployee(employeeId: number): Promise<LeaveRequest[]> {
    return await db.select().from(leaveRequests)
      .where(eq(leaveRequests.employeeId, employeeId))
      .orderBy(desc(leaveRequests.createdAt));
  }

  async getPendingLeaveRequests(): Promise<LeaveRequest[]> {
    return await db.select().from(leaveRequests)
      .where(eq(leaveRequests.status, "pending"))
      .orderBy(leaveRequests.createdAt);
  }

  async updateLeaveRequestStatus(id: number, status: "approved" | "rejected", approvedBy: number): Promise<LeaveRequest | undefined> {
    const [leave] = await db.update(leaveRequests)
      .set({ status, approvedBy, approvedAt: new Date() })
      .where(eq(leaveRequests.id, id))
      .returning();
    return leave || undefined;
  }

  async getLeaveRequestById(id: number): Promise<LeaveRequest | undefined> {
    const [leave] = await db.select().from(leaveRequests).where(eq(leaveRequests.id, id));
    return leave || undefined;
  }

  async createPerformanceLog(log: InsertPerformanceLog): Promise<PerformanceLog> {
    const [newLog] = await db.insert(performanceLogs).values(log).returning();
    return newLog;
  }

  async getPerformanceLogsByEmployee(employeeId: number): Promise<PerformanceLog[]> {
    return await db.select().from(performanceLogs)
      .where(eq(performanceLogs.employeeId, employeeId))
      .orderBy(desc(performanceLogs.date));
  }

  async getPerformanceLogsByDateRange(startDate: Date, endDate: Date): Promise<PerformanceLog[]> {
    return await db.select().from(performanceLogs)
      .where(and(gte(performanceLogs.date, startDate), lte(performanceLogs.date, endDate)))
      .orderBy(performanceLogs.date);
  }

  async getChatCommands(): Promise<ChatCommand[]> {
    return await db.select().from(chatCommands).where(eq(chatCommands.isActive, true));
  }

  async createChatCommand(command: InsertChatCommand): Promise<ChatCommand> {
    const [newCommand] = await db.insert(chatCommands).values(command).returning();
    return newCommand;
  }

  async getWorkforceMetrics(): Promise<{
    activeEmployees: number;
    onSiteToday: number;
    remoteToday: number;
    onLeaveToday: number;
    lateCheckIns: number;
  }> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const [activeEmployeesResult] = await db.select({ count: sql<number>`count(*)` })
      .from(users)
      .where(and(eq(users.isActive, true), eq(users.role, "employee")));

    const todayShifts = await db.select().from(shifts)
      .where(and(gte(shifts.startTime, startOfDay), lte(shifts.startTime, endOfDay)));

    const onSiteToday = todayShifts.filter(shift => shift.location === "office").length;
    const remoteToday = todayShifts.filter(shift => shift.location === "remote").length;

    const todayLeaves = await db.select().from(leaveRequests)
      .where(and(
        eq(leaveRequests.status, "approved"),
        lte(leaveRequests.startDate, today),
        gte(leaveRequests.endDate, today)
      ));

    return {
      activeEmployees: activeEmployeesResult.count,
      onSiteToday,
      remoteToday,
      onLeaveToday: todayLeaves.length,
      lateCheckIns: 0, // This would require clock-in data
    };
  }
}

export const storage = new DatabaseStorage();
