import { storage } from "../storage";
import { InsertShift } from "@shared/schema";

export class SchedulerService {
  async autoGenerateWeeklySchedule(weekStartDate: Date): Promise<InsertShift[]> {
    const employees = await storage.getAllEmployees();
    const employeesOnly = employees.filter(emp => emp.role === "employee");
    
    const schedules: InsertShift[] = [];
    
    // Generate schedule for 7 days
    for (let day = 0; day < 7; day++) {
      const currentDate = new Date(weekStartDate);
      currentDate.setDate(currentDate.getDate() + day);
      
      // Skip weekends for now (Saturday = 6, Sunday = 0)
      if (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
        continue;
      }
      
      // Check for approved leave requests for this date
      const approvedLeaves = await storage.getPendingLeaveRequests();
      const employeesOnLeave = approvedLeaves
        .filter(leave => 
          leave.status === "approved" && 
          new Date(leave.startDate) <= currentDate && 
          new Date(leave.endDate) >= currentDate
        )
        .map(leave => leave.employeeId);
      
      // Schedule available employees
      const availableEmployees = employeesOnly.filter(emp => 
        !employeesOnLeave.includes(emp.id)
      );
      
      // Simple scheduling logic - assign standard 9-5 shifts
      for (const employee of availableEmployees) {
        const startTime = new Date(currentDate);
        startTime.setHours(9, 0, 0, 0);
        
        const endTime = new Date(currentDate);
        endTime.setHours(17, 0, 0, 0);
        
        // Vary some shifts (remote work, different hours)
        const isRemote = Math.random() > 0.8; // 20% remote
        const location = isRemote ? "remote" : "office";
        
        // Some employees get different shifts
        if (Math.random() > 0.9) { // 10% get different hours
          startTime.setHours(10, 0, 0, 0);
          endTime.setHours(18, 0, 0, 0);
        }
        
        schedules.push({
          employeeId: employee.id,
          startTime,
          endTime,
          location,
          status: "scheduled",
          notes: isRemote ? "Remote work day" : undefined,
        });
      }
    }
    
    return schedules;
  }

  async createSchedules(schedules: InsertShift[]): Promise<void> {
    for (const schedule of schedules) {
      await storage.createShift(schedule);
    }
  }

  async detectScheduleConflicts(employeeId: number, startTime: Date, endTime: Date): Promise<boolean> {
    const existingShifts = await storage.getShiftsByEmployee(employeeId);
    
    return existingShifts.some(shift => {
      const shiftStart = new Date(shift.startTime);
      const shiftEnd = new Date(shift.endTime);
      
      return (
        (startTime >= shiftStart && startTime < shiftEnd) ||
        (endTime > shiftStart && endTime <= shiftEnd) ||
        (startTime <= shiftStart && endTime >= shiftEnd)
      );
    });
  }
}

export const scheduler = new SchedulerService();
