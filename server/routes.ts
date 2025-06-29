import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, requireAdmin, hashPassword, comparePassword, generateToken, type AuthenticatedRequest } from "./middleware/auth";
import { aiChatbot } from "./services/aiChatbot";
import { scheduler } from "./services/scheduler";
import { 
  loginSchema, insertUserSchema, insertShiftSchema, 
  insertLeaveRequestSchema, insertPerformanceLogSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const token = generateToken({
        id: user.id,
        username: user.username,
        role: user.role,
      });
      
      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          department: user.department,
          position: user.position,
        },
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }
      
      // Hash password
      const hashedPassword = await hashPassword(userData.password);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      const token = generateToken({
        id: user.id,
        username: user.username,
        role: user.role,
      });
      
      res.status(201).json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          department: user.department,
          position: user.position,
        },
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  // Get current user
  app.get("/api/auth/me", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department,
        position: user.position,
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Employee routes
  app.get("/api/employees", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const employees = await storage.getAllEmployees();
      res.json(employees.map(emp => ({
        id: emp.id,
        username: emp.username,
        email: emp.email,
        firstName: emp.firstName,
        lastName: emp.lastName,
        role: emp.role,
        department: emp.department,
        position: emp.position,
        isActive: emp.isActive,
      })));
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Shift routes
  app.post("/api/shifts", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const shiftData = insertShiftSchema.parse(req.body);
      const shift = await storage.createShift(shiftData);
      res.status(201).json(shift);
    } catch (error) {
      res.status(400).json({ message: "Invalid shift data" });
    }
  });

  app.get("/api/shifts/today", authenticateToken, async (req, res) => {
    try {
      const shifts = await storage.getTodayShifts();
      res.json(shifts);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/shifts/employee/:id", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const employeeId = parseInt(req.params.id);
      
      // Employees can only view their own shifts, admins can view any
      if (req.user!.role !== "admin" && req.user!.id !== employeeId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const shifts = await storage.getShiftsByEmployee(employeeId);
      res.json(shifts);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/shifts/range", authenticateToken, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ message: "Start date and end date are required" });
      }
      
      const shifts = await storage.getShiftsByDateRange(
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(shifts);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Auto-scheduling
  app.post("/api/shifts/auto-generate", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { weekStartDate } = req.body;
      const startDate = weekStartDate ? new Date(weekStartDate) : new Date();
      
      const schedules = await scheduler.autoGenerateWeeklySchedule(startDate);
      await scheduler.createSchedules(schedules);
      
      res.json({ message: "Schedule generated successfully", count: schedules.length });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate schedule" });
    }
  });

  // Leave request routes
  app.post("/api/leave-requests", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const leaveData = insertLeaveRequestSchema.parse({
        ...req.body,
        employeeId: req.user!.id,
      });
      
      const leaveRequest = await storage.createLeaveRequest(leaveData);
      res.status(201).json(leaveRequest);
    } catch (error) {
      res.status(400).json({ message: "Invalid leave request data" });
    }
  });

  app.get("/api/leave-requests/pending", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const pendingLeaves = await storage.getPendingLeaveRequests();
      res.json(pendingLeaves);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/leave-requests/employee/:id", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const employeeId = parseInt(req.params.id);
      
      // Employees can only view their own leave requests
      if (req.user!.role !== "admin" && req.user!.id !== employeeId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const leaves = await storage.getLeaveRequestsByEmployee(employeeId);
      res.json(leaves);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/leave-requests/:id/status", authenticateToken, requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const leaveId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const updatedLeave = await storage.updateLeaveRequestStatus(leaveId, status, req.user!.id);
      if (!updatedLeave) {
        return res.status(404).json({ message: "Leave request not found" });
      }
      
      res.json(updatedLeave);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Performance routes
  app.post("/api/performance", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const performanceData = insertPerformanceLogSchema.parse(req.body);
      const log = await storage.createPerformanceLog(performanceData);
      res.status(201).json(log);
    } catch (error) {
      res.status(400).json({ message: "Invalid performance data" });
    }
  });

  app.get("/api/performance/employee/:id", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const employeeId = parseInt(req.params.id);
      
      // Employees can only view their own performance
      if (req.user!.role !== "admin" && req.user!.id !== employeeId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const logs = await storage.getPerformanceLogsByEmployee(employeeId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Analytics routes
  app.get("/api/analytics/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = await storage.getWorkforceMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/analytics/performance", authenticateToken, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const end = endDate ? new Date(endDate as string) : new Date();
      
      const performanceLogs = await storage.getPerformanceLogsByDateRange(start, end);
      const employees = await storage.getAllEmployees();
      
      // Calculate aggregate metrics
      const totalLogs = performanceLogs.length;
      const avgProductivity = totalLogs > 0 
        ? performanceLogs.reduce((sum, log) => sum + (log.productivityScore || 0), 0) / totalLogs 
        : 0;
      const avgPunctuality = totalLogs > 0
        ? performanceLogs.reduce((sum, log) => sum + (log.punctualityScore || 0), 0) / totalLogs
        : 0;
      const totalHours = performanceLogs.reduce((sum, log) => sum + log.hoursWorked, 0);
      
      // Department breakdown
      const departmentMetrics = employees.reduce((acc, emp) => {
        if (emp.role === "employee" && emp.department) {
          const empLogs = performanceLogs.filter(log => log.employeeId === emp.id);
          if (empLogs.length > 0) {
            const avgProd = empLogs.reduce((sum, log) => sum + (log.productivityScore || 0), 0) / empLogs.length;
            
            if (!acc[emp.department]) {
              acc[emp.department] = { employees: 0, productivity: 0, hours: 0 };
            }
            acc[emp.department].employees++;
            acc[emp.department].productivity += avgProd;
            acc[emp.department].hours += empLogs.reduce((sum, log) => sum + log.hoursWorked, 0);
          }
        }
        return acc;
      }, {} as Record<string, { employees: number; productivity: number; hours: number }>);
      
      Object.keys(departmentMetrics).forEach(dept => {
        if (departmentMetrics[dept].employees > 0) {
          departmentMetrics[dept].productivity = departmentMetrics[dept].productivity / departmentMetrics[dept].employees;
        }
      });
      
      res.json({
        summary: {
          totalLogs,
          avgProductivity: Math.round(avgProductivity),
          avgPunctuality: Math.round(avgPunctuality),
          totalHours,
        },
        departments: Object.entries(departmentMetrics).map(([department, data]) => ({
          department,
          employees: data.employees,
          productivity: Math.round(data.productivity),
          hours: data.hours,
        })),
        dailyTrends: performanceLogs.reduce((acc, log) => {
          const date = log.date.toISOString().split('T')[0];
          if (!acc[date]) {
            acc[date] = { logs: 0, productivity: 0, hours: 0 };
          }
          acc[date].logs++;
          acc[date].productivity += log.productivityScore || 0;
          acc[date].hours += log.hoursWorked;
          return acc;
        }, {} as Record<string, { logs: number; productivity: number; hours: number }>),
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Chatbot routes
  app.post("/api/chatbot/message", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }
      
      const response = await aiChatbot.processCommand(message, req.user!.id);
      res.json(response);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Seed data route (development only)
  app.post("/api/seed-data", authenticateToken, requireAdmin, async (req, res) => {
    try {
      if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({ message: "Seed data only available in development" });
      }
      
      const { seedDatabase } = await import("./seedData");
      const result = await seedDatabase();
      res.json({ message: "Database seeded successfully", ...result });
    } catch (error) {
      res.status(500).json({ message: "Failed to seed database" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
