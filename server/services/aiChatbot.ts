interface ChatResponse {
  message: string;
  data?: any;
}

export class AIChatbotService {
  private commands: Map<string, (params?: any) => Promise<ChatResponse>> = new Map();

  constructor() {
    this.initializeCommands();
  }

  private initializeCommands() {
    this.commands.set("show today's schedule", this.getTodaySchedule);
    this.commands.set("show schedule", this.getTodaySchedule);
    this.commands.set("today's schedule", this.getTodaySchedule);
    
    this.commands.set("show pending leaves", this.getPendingLeaves);
    this.commands.set("pending leaves", this.getPendingLeaves);
    this.commands.set("leave requests", this.getPendingLeaves);
    
    this.commands.set("generate weekly report", this.generateWeeklyReport);
    this.commands.set("weekly report", this.generateWeeklyReport);
    
    this.commands.set("show performance metrics", this.getPerformanceMetrics);
    this.commands.set("performance metrics", this.getPerformanceMetrics);
    this.commands.set("metrics", this.getPerformanceMetrics);
  }

  async processCommand(input: string, userId: number): Promise<ChatResponse> {
    const normalizedInput = input.toLowerCase().trim();
    
    // Check for approval commands
    if (normalizedInput.includes("approve leave")) {
      return this.handleLeaveApproval(input);
    }

    // Check for direct commands
    for (const [command, handler] of this.commands) {
      if (normalizedInput.includes(command)) {
        return await handler.call(this);
      }
    }

    // Default response for unrecognized commands
    return {
      message: `I understand you're asking about: "${input}". I can help you with:
      
📅 Schedule management ("show today's schedule")
🏖️ Leave requests ("show pending leaves", "approve leave for [name]")
📊 Reports ("generate weekly report")
📈 Performance metrics ("show performance metrics")

Try asking me about any of these topics!`
    };
  }

  private async getTodaySchedule(): Promise<ChatResponse> {
    const { storage } = await import("../storage");
    const shifts = await storage.getTodayShifts();
    const metrics = await storage.getWorkforceMetrics();
    
    if (shifts.length === 0) {
      return {
        message: "No shifts scheduled for today.",
        data: { shifts: [], metrics }
      };
    }

    return {
      message: `Today's schedule: ${shifts.length} shifts scheduled. ${metrics.onSiteToday} employees on-site, ${metrics.remoteToday} remote workers.`,
      data: { shifts, metrics }
    };
  }

  private async getPendingLeaves(): Promise<ChatResponse> {
    const { storage } = await import("../storage");
    const pendingLeaves = await storage.getPendingLeaveRequests();
    
    if (pendingLeaves.length === 0) {
      return {
        message: "No pending leave requests at the moment.",
        data: { leaves: [] }
      };
    }

    return {
      message: `You have ${pendingLeaves.length} pending leave request${pendingLeaves.length > 1 ? 's' : ''} requiring approval.`,
      data: { leaves: pendingLeaves }
    };
  }

  private async generateWeeklyReport(): Promise<ChatResponse> {
    const { storage } = await import("../storage");
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const shifts = await storage.getShiftsByDateRange(startDate, endDate);
    const performanceLogs = await storage.getPerformanceLogsByDateRange(startDate, endDate);
    
    const totalHours = performanceLogs.reduce((sum, log) => sum + log.hoursWorked, 0);
    const avgProductivity = performanceLogs.length > 0 
      ? performanceLogs.reduce((sum, log) => sum + (log.productivityScore || 0), 0) / performanceLogs.length
      : 0;

    return {
      message: `Weekly report generated! Total shifts: ${shifts.length}, Total hours: ${totalHours}, Average productivity: ${avgProductivity.toFixed(1)}%.`,
      data: { shifts, performanceLogs, totalHours, avgProductivity }
    };
  }

  private async getPerformanceMetrics(): Promise<ChatResponse> {
    const { storage } = await import("../storage");
    const metrics = await storage.getWorkforceMetrics();
    
    return {
      message: `Current workforce metrics: ${metrics.activeEmployees} active employees, ${metrics.onSiteToday} on-site today, ${metrics.remoteToday} working remotely.`,
      data: metrics
    };
  }

  private async handleLeaveApproval(input: string): Promise<ChatResponse> {
    // Extract employee name from the command
    const nameMatch = input.match(/approve leave for (.+)/i);
    if (!nameMatch) {
      return {
        message: "Please specify the employee name. Example: 'Approve leave for John Doe'"
      };
    }

    // In a real implementation, you would:
    // 1. Find the employee by name
    // 2. Find their pending leave request
    // 3. Approve it
    // For now, return a helpful message

    return {
      message: `I understand you want to approve leave for ${nameMatch[1]}. Please use the Leave Management section to complete this action, as it requires proper verification.`
    };
  }
}

export const aiChatbot = new AIChatbotService();
