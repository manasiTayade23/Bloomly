import { apiRequest } from "./queryClient";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  department?: string;
  position?: string;
  role?: "admin" | "employee";
}

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "admin" | "employee";
  department?: string;
  position?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Shift {
  id: number;
  employeeId: number;
  startTime: string;
  endTime: string;
  status: "scheduled" | "in_progress" | "completed" | "missed";
  location: string;
  notes?: string;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: number;
  approvedAt?: string;
  createdAt: string;
}

export interface PerformanceLog {
  id: number;
  employeeId: number;
  date: string;
  hoursWorked: number;
  productivityScore?: number;
  punctualityScore?: number;
  tasksCompleted?: number;
  notes?: string;
}

export interface WorkforceMetrics {
  activeEmployees: number;
  onSiteToday: number;
  remoteToday: number;
  onLeaveToday: number;
  lateCheckIns: number;
}

export interface ChatResponse {
  message: string;
  data?: any;
}

// Auth API
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiRequest("POST", "/api/auth/login", credentials);
    return response.json();
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await apiRequest("POST", "/api/auth/register", data);
    return response.json();
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await apiRequest("GET", "/api/auth/me");
    return response.json();
  },
};

// Employee API
export const employeeApi = {
  getAll: async (): Promise<User[]> => {
    const response = await apiRequest("GET", "/api/employees");
    return response.json();
  },
};

// Shift API
export const shiftApi = {
  create: async (shift: Omit<Shift, "id">): Promise<Shift> => {
    const response = await apiRequest("POST", "/api/shifts", shift);
    return response.json();
  },

  getTodayShifts: async (): Promise<Shift[]> => {
    const response = await apiRequest("GET", "/api/shifts/today");
    return response.json();
  },

  getByEmployee: async (employeeId: number): Promise<Shift[]> => {
    const response = await apiRequest("GET", `/api/shifts/employee/${employeeId}`);
    return response.json();
  },

  getByDateRange: async (startDate: string, endDate: string): Promise<Shift[]> => {
    const response = await apiRequest("GET", `/api/shifts/range?startDate=${startDate}&endDate=${endDate}`);
    return response.json();
  },

  autoGenerate: async (weekStartDate?: string): Promise<{ message: string; count: number }> => {
    const response = await apiRequest("POST", "/api/shifts/auto-generate", { weekStartDate });
    return response.json();
  },
};

// Leave API
export const leaveApi = {
  create: async (leave: Pick<LeaveRequest, "startDate" | "endDate" | "reason">): Promise<LeaveRequest> => {
    const response = await apiRequest("POST", "/api/leave-requests", leave);
    return response.json();
  },

  getPending: async (): Promise<LeaveRequest[]> => {
    const response = await apiRequest("GET", "/api/leave-requests/pending");
    return response.json();
  },

  getByEmployee: async (employeeId: number): Promise<LeaveRequest[]> => {
    const response = await apiRequest("GET", `/api/leave-requests/employee/${employeeId}`);
    return response.json();
  },

  updateStatus: async (id: number, status: "approved" | "rejected"): Promise<LeaveRequest> => {
    const response = await apiRequest("PATCH", `/api/leave-requests/${id}/status`, { status });
    return response.json();
  },
};

// Performance API
export const performanceApi = {
  create: async (log: Omit<PerformanceLog, "id">): Promise<PerformanceLog> => {
    const response = await apiRequest("POST", "/api/performance", log);
    return response.json();
  },

  getByEmployee: async (employeeId: number): Promise<PerformanceLog[]> => {
    const response = await apiRequest("GET", `/api/performance/employee/${employeeId}`);
    return response.json();
  },
};

// Analytics API
export const analyticsApi = {
  getMetrics: async (): Promise<WorkforceMetrics> => {
    const response = await apiRequest("GET", "/api/analytics/metrics");
    return response.json();
  },

  getPerformanceAnalytics: async (startDate?: string, endDate?: string): Promise<any> => {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);
    
    const response = await apiRequest("GET", `/api/analytics/performance?${params.toString()}`);
    return response.json();
  },

  seedData: async (): Promise<any> => {
    const response = await apiRequest("POST", "/api/seed-data");
    return response.json();
  },
};

// Chatbot API
export const chatbotApi = {
  sendMessage: async (message: string): Promise<ChatResponse> => {
    const response = await apiRequest("POST", "/api/chatbot/message", { message });
    return response.json();
  },
};
