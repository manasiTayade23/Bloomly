import { storage } from "./storage";
import { hashPassword } from "./middleware/auth";
import type { InsertUser, InsertShift, InsertLeaveRequest, InsertPerformanceLog } from "@shared/schema";

export async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");

    // Create sample users
    const adminPassword = await hashPassword("admin123");
    const employeePassword = await hashPassword("employee123");

    const users: InsertUser[] = [
      {
        username: "admin",
        email: "admin@smartworkforce.ai",
        password: adminPassword,
        firstName: "John",
        lastName: "Administrator",
        role: "admin",
        department: "Management",
        position: "System Administrator",
        isActive: true,
      },
      {
        username: "emma.wilson",
        email: "emma.wilson@company.com",
        password: employeePassword,
        firstName: "Emma",
        lastName: "Wilson",
        role: "employee",
        department: "Engineering",
        position: "Senior Software Engineer",
        isActive: true,
      },
      {
        username: "marcus.chen",
        email: "marcus.chen@company.com",
        password: employeePassword,
        firstName: "Marcus",
        lastName: "Chen",
        role: "employee",
        department: "Engineering",
        position: "Frontend Developer",
        isActive: true,
      },
      {
        username: "sarah.johnson",
        email: "sarah.johnson@company.com",
        password: employeePassword,
        firstName: "Sarah",
        lastName: "Johnson",
        role: "employee",
        department: "Sales",
        position: "Sales Manager",
        isActive: true,
      },
      {
        username: "david.kim",
        email: "david.kim@company.com",
        password: employeePassword,
        firstName: "David",
        lastName: "Kim",
        role: "employee",
        department: "Marketing",
        position: "Marketing Specialist",
        isActive: true,
      },
      {
        username: "lisa.park",
        email: "lisa.park@company.com",
        password: employeePassword,
        firstName: "Lisa",
        lastName: "Park",
        role: "employee",
        department: "Finance",
        position: "Financial Analyst",
        isActive: true,
      },
      {
        username: "michael.brown",
        email: "michael.brown@company.com",
        password: employeePassword,
        firstName: "Michael",
        lastName: "Brown",
        role: "employee",
        department: "HR",
        position: "HR Specialist",
        isActive: true,
      },
      {
        username: "jennifer.davis",
        email: "jennifer.davis@company.com",
        password: employeePassword,
        firstName: "Jennifer",
        lastName: "Davis",
        role: "employee",
        department: "Engineering",
        position: "Backend Developer",
        isActive: true,
      }
    ];

    console.log("Creating users...");
    const createdUsers = [];
    for (const userData of users) {
      try {
        const existingUser = await storage.getUserByUsername(userData.username);
        if (!existingUser) {
          const user = await storage.createUser(userData);
          createdUsers.push(user);
          console.log(`✓ Created user: ${user.firstName} ${user.lastName}`);
        } else {
          createdUsers.push(existingUser);
          console.log(`- User already exists: ${existingUser.firstName} ${existingUser.lastName}`);
        }
      } catch (error) {
        console.error(`Failed to create user ${userData.username}:`, error);
      }
    }

    // Create shifts for the current week
    console.log("Creating shifts...");
    const employees = createdUsers.filter(user => user.role === "employee");
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday

    const shifts: InsertShift[] = [];
    
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const shiftDate = new Date(startOfWeek);
      shiftDate.setDate(startOfWeek.getDate() + dayOffset);
      
      // Skip weekends for most employees
      if (shiftDate.getDay() === 0 || shiftDate.getDay() === 6) {
        continue;
      }

      for (const employee of employees) {
        // Some employees get days off randomly
        if (Math.random() > 0.85) continue;

        const startHour = Math.random() > 0.8 ? 10 : 9; // 20% start at 10am
        const endHour = startHour + 8; // 8-hour shifts
        
        const startTime = new Date(shiftDate);
        startTime.setHours(startHour, 0, 0, 0);
        
        const endTime = new Date(shiftDate);
        endTime.setHours(endHour, 0, 0, 0);

        const isRemote = Math.random() > 0.7; // 30% remote work

        shifts.push({
          employeeId: employee.id,
          startTime,
          endTime,
          location: isRemote ? "remote" : "office",
          status: dayOffset < today.getDay() ? "completed" : "scheduled",
          notes: isRemote ? "Remote work day" : undefined,
        });
      }
    }

    for (const shiftData of shifts) {
      try {
        await storage.createShift(shiftData);
      } catch (error) {
        // Ignore duplicate shift errors
      }
    }
    console.log(`✓ Created ${shifts.length} shifts`);

    // Create sample leave requests
    console.log("Creating leave requests...");
    const leaveRequests: InsertLeaveRequest[] = [
      {
        employeeId: employees[0]?.id || 2,
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Next week
        endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
        reason: "Family vacation",
        status: "pending",
      },
      {
        employeeId: employees[1]?.id || 3,
        startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Two weeks
        endDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
        reason: "Medical appointment",
        status: "pending",
      },
      {
        employeeId: employees[2]?.id || 4,
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last week
        endDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        reason: "Personal time",
        status: "approved",
      },
    ];

    for (const leaveData of leaveRequests) {
      try {
        await storage.createLeaveRequest(leaveData);
      } catch (error) {
        // Ignore errors for existing data
      }
    }
    console.log(`✓ Created ${leaveRequests.length} leave requests`);

    // Create performance logs
    console.log("Creating performance logs...");
    const performanceLogs: InsertPerformanceLog[] = [];
    
    for (const employee of employees) {
      // Create logs for the past 30 days
      for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
        const logDate = new Date();
        logDate.setDate(logDate.getDate() - dayOffset);
        
        // Skip weekends
        if (logDate.getDay() === 0 || logDate.getDay() === 6) continue;

        const baseProductivity = 80 + Math.random() * 20; // 80-100%
        const basePunctuality = 85 + Math.random() * 15; // 85-100%
        
        performanceLogs.push({
          employeeId: employee.id,
          date: logDate,
          hoursWorked: Math.floor(7 + Math.random() * 2), // 7-9 hours
          productivityScore: Math.floor(baseProductivity),
          punctualityScore: Math.floor(basePunctuality),
          tasksCompleted: Math.floor(3 + Math.random() * 5), // 3-8 tasks
          notes: Math.random() > 0.8 ? "Excellent performance today" : undefined,
        });
      }
    }

    for (const logData of performanceLogs) {
      try {
        await storage.createPerformanceLog(logData);
      } catch (error) {
        // Ignore duplicate errors
      }
    }
    console.log(`✓ Created ${performanceLogs.length} performance logs`);

    console.log("🎉 Database seeding completed successfully!");
    
    return {
      users: createdUsers.length,
      shifts: shifts.length,
      leaveRequests: leaveRequests.length,
      performanceLogs: performanceLogs.length,
    };
  } catch (error) {
    console.error("❌ Database seeding failed:", error);
    throw error;
  }
}