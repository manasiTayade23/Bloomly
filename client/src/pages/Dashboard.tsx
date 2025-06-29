import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Users, 
  Bot, 
  AlertTriangle, 
  TrendingUp, 
  Download, 
  Wand2,
  Clock,
  MapPin,
  Calendar,
  Database
} from "lucide-react";
import { analyticsApi, shiftApi, leaveApi, employeeApi } from "@/lib/api";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/analytics/metrics"],
    queryFn: () => analyticsApi.getMetrics(),
  });

  const { data: todayShifts, isLoading: shiftsLoading } = useQuery({
    queryKey: ["/api/shifts/today"],
    queryFn: () => shiftApi.getTodayShifts(),
  });

  const { data: pendingLeaves, isLoading: leavesLoading } = useQuery({
    queryKey: ["/api/leave-requests/pending"],
    queryFn: () => leaveApi.getPending(),
  });

  const { data: employees } = useQuery({
    queryKey: ["/api/employees"],
    queryFn: () => employeeApi.getAll(),
  });

  const autoGenerateMutation = useMutation({
    mutationFn: () => shiftApi.autoGenerate(),
    onSuccess: (data) => {
      toast({
        title: "Schedule Generated",
        description: `Successfully created ${data.count} shifts for the week.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shifts"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate schedule. Please try again.",
        variant: "destructive",
      });
    },
  });

  const seedDataMutation = useMutation({
    mutationFn: () => analyticsApi.seedData(),
    onSuccess: (data) => {
      toast({
        title: "Database Seeded",
        description: `Created ${data.users} users, ${data.shifts} shifts, ${data.leaveRequests} leave requests, and ${data.performanceLogs} performance logs.`,
      });
      queryClient.invalidateQueries();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to seed database. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Get performance data for chart
  const getWeeklyPerformanceData = () => {
    if (!todayShifts || !employees) return [];
    
    const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
    
    return weekDays.map((day, index) => {
      const dayDate = new Date(startOfWeek);
      dayDate.setDate(startOfWeek.getDate() + index);
      
      const dayShifts = todayShifts.filter(shift => {
        const shiftDate = new Date(shift.startTime);
        return shiftDate.toDateString() === dayDate.toDateString();
      });
      
      const totalEmployees = employees.filter(emp => emp.role === "employee").length;
      const attendance = totalEmployees > 0 ? (dayShifts.length / totalEmployees) * 100 : 0;
      const productivity = 85 + Math.random() * 15; // Base productivity with variation
      
      return {
        day,
        productivity: Math.round(productivity),
        attendance: Math.round(attendance),
      };
    });
  };

  const chartData = getWeeklyPerformanceData();

  const getEmployeeName = (employeeId: number) => {
    const employee = employees?.find(emp => emp.id === employeeId);
    return employee ? `${employee.firstName} ${employee.lastName}` : "Unknown";
  };

  const getShiftStatus = (location: string) => {
    switch (location) {
      case "office":
        return { label: "On-Site", className: "bg-blue-100 text-blue-800" };
      case "remote":
        return { label: "Remote", className: "bg-green-100 text-green-800" };
      default:
        return { label: "Hybrid", className: "bg-purple-100 text-purple-800" };
    }
  };

  if (metricsLoading || shiftsLoading || leavesLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="px-6 py-8">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back! Here's what's happening with your workforce today.
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
          <Button 
            onClick={() => seedDataMutation.mutate()}
            disabled={seedDataMutation.isPending}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Database className="w-4 h-4" />
            {seedDataMutation.isPending ? "Seeding..." : "Seed Data"}
          </Button>
          <Button 
            onClick={() => autoGenerateMutation.mutate()}
            disabled={autoGenerateMutation.isPending}
            className="flex items-center gap-2"
          >
            <Wand2 className="w-4 h-4" />
            {autoGenerateMutation.isPending ? "Generating..." : "Auto-Schedule"}
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Employees</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {metrics?.activeEmployees || 0}
                </p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +12% this month
                </p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <Users className="text-blue-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Automation Score</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">94%</p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +8% efficiency gain
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <Bot className="text-green-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {pendingLeaves?.length || 0}
                </p>
                <p className="text-sm text-orange-600 mt-1 flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {pendingLeaves?.filter(leave => {
                    const daysDiff = Math.ceil((new Date(leave.startDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                    return daysDiff <= 3;
                  }).length || 0} urgent
                </p>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg">
                <AlertTriangle className="text-orange-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Performance</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">87.5</p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +2.3 this week
                </p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <TrendingUp className="text-blue-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Smart Scheduling Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>AI-Powered Schedule</CardTitle>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm">View All</Button>
                  <Button 
                    size="sm"
                    onClick={() => autoGenerateMutation.mutate()}
                    disabled={autoGenerateMutation.isPending}
                  >
                    <Wand2 className="w-4 h-4 mr-1" />
                    Auto-Generate
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead className="text-center">Time</TableHead>
                      <TableHead className="text-center">Location</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {todayShifts?.slice(0, 5).map((shift) => {
                      const statusInfo = getShiftStatus(shift.location);
                      return (
                        <TableRow key={shift.id}>
                          <TableCell>
                            <div className="flex items-center">
                              <Avatar className="w-8 h-8 mr-3">
                                <AvatarFallback>
                                  {getEmployeeName(shift.employeeId).split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-gray-900">
                                  {getEmployeeName(shift.employeeId)}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {employees?.find(emp => emp.id === shift.employeeId)?.position}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="text-sm">
                              {new Date(shift.startTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true
                              })} - {new Date(shift.endTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true
                              })}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center">
                              <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                              <span className="text-sm capitalize">{shift.location}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={statusInfo.className}>
                              {statusInfo.label}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Performance Analytics */}
          <Card>
            <CardHeader>
              <CardTitle>Workforce Analytics</CardTitle>
              <CardDescription>Real-time performance insights and trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 mb-4">
                <PerformanceChart data={chartData} />
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-blue-600">92%</p>
                  <p className="text-sm text-gray-600">Productivity</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">97%</p>
                  <p className="text-sm text-gray-600">Attendance</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-600">4.2</p>
                  <p className="text-sm text-gray-600">Satisfaction</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {/* Pending Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Pending Actions</CardTitle>
              <CardDescription>Items requiring your attention</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingLeaves?.slice(0, 3).map((leave) => (
                <div key={leave.id} className="flex items-start space-x-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="bg-orange-100 p-2 rounded-lg">
                    <Calendar className="w-4 h-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      Leave Request - {getEmployeeName(leave.employeeId)}
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{leave.reason}</p>
                  </div>
                </div>
              ))}
              {(!pendingLeaves || pendingLeaves.length === 0) && (
                <p className="text-sm text-gray-500 text-center py-4">
                  No pending actions at the moment.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Today's Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Employees On-Site</span>
                <span className="text-sm font-semibold text-gray-900">
                  {metrics?.onSiteToday || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Remote Workers</span>
                <span className="text-sm font-semibold text-gray-900">
                  {metrics?.remoteToday || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">On Leave</span>
                <span className="text-sm font-semibold text-gray-900">
                  {metrics?.onLeaveToday || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Late Check-ins</span>
                <span className="text-sm font-semibold text-red-600">
                  {metrics?.lateCheckIns || 0}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
