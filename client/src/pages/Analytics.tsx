import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Clock, 
  Target, 
  Award,
  Download,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon
} from "lucide-react";
import { analyticsApi, employeeApi, shiftApi, performanceApi } from "@/lib/api";
import { useState } from "react";

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("7d");

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/analytics/metrics"],
    queryFn: () => analyticsApi.getMetrics(),
  });

  const { data: employees } = useQuery({
    queryKey: ["/api/employees"],
    queryFn: () => employeeApi.getAll(),
  });

  const { data: todayShifts } = useQuery({
    queryKey: ["/api/shifts/today"],
    queryFn: () => shiftApi.getTodayShifts(),
  });

  // Sample analytics data for charts
  const weeklyPerformanceData = [
    { day: "Mon", productivity: 85, attendance: 95, satisfaction: 4.2 },
    { day: "Tue", productivity: 89, attendance: 97, satisfaction: 4.3 },
    { day: "Wed", productivity: 92, attendance: 94, satisfaction: 4.1 },
    { day: "Thu", productivity: 88, attendance: 98, satisfaction: 4.4 },
    { day: "Fri", productivity: 95, attendance: 96, satisfaction: 4.5 },
    { day: "Sat", productivity: 91, attendance: 93, satisfaction: 4.2 },
    { day: "Sun", productivity: 87, attendance: 95, satisfaction: 4.0 },
  ];

  const departmentData = [
    { department: "Engineering", employees: 45, productivity: 92 },
    { department: "Sales", employees: 28, productivity: 88 },
    { department: "Marketing", employees: 22, productivity: 90 },
    { department: "HR", employees: 12, productivity: 85 },
    { department: "Finance", employees: 18, productivity: 87 },
  ];

  const workLocationData = [
    { name: "Office", value: metrics?.onSiteToday || 0, fill: "hsl(var(--primary))" },
    { name: "Remote", value: metrics?.remoteToday || 0, fill: "hsl(var(--chart-2))" },
    { name: "Hybrid", value: 15, fill: "hsl(var(--chart-3))" },
  ];

  const monthlyTrendsData = [
    { month: "Jan", hours: 3200, performance: 85, leaves: 12 },
    { month: "Feb", hours: 3100, performance: 87, leaves: 8 },
    { month: "Mar", hours: 3300, performance: 89, leaves: 15 },
    { month: "Apr", hours: 3250, performance: 91, leaves: 10 },
    { month: "May", hours: 3400, performance: 93, leaves: 18 },
    { month: "Jun", hours: 3350, performance: 92, leaves: 22 },
  ];

  const topPerformersData = [
    { name: "Emma Wilson", score: 96, department: "Engineering" },
    { name: "Marcus Chen", score: 94, department: "Engineering" },
    { name: "Sarah Johnson", score: 93, department: "Sales" },
    { name: "David Kim", score: 91, department: "Marketing" },
    { name: "Lisa Park", score: 90, department: "Finance" },
  ];

  if (metricsLoading) {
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
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Comprehensive workforce insights and performance metrics
          </p>
        </div>
        <div className="flex space-x-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 3 months</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overall Productivity</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">94.2%</p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +5.2% vs last week
                </p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <Target className="text-blue-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Attendance Rate</p>
                <p className="text-3xl font-bold text-green-600 mt-1">97.8%</p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +2.1% vs last week
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <Users className="text-green-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg. Weekly Hours</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">42.5</p>
                <p className="text-sm text-red-600 mt-1 flex items-center">
                  <TrendingDown className="w-4 h-4 mr-1" />
                  -1.3% vs last week
                </p>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg">
                <Clock className="text-purple-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Employee Satisfaction</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">4.3</p>
                <p className="text-sm text-green-600 mt-1 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +0.2 vs last month
                </p>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg">
                <Award className="text-orange-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList>
          <TabsTrigger value="performance" className="flex items-center">
            <BarChart3 className="w-4 h-4 mr-2" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="attendance" className="flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            Attendance
          </TabsTrigger>
          <TabsTrigger value="departments" className="flex items-center">
            <PieChartIcon className="w-4 h-4 mr-2" />
            Departments
          </TabsTrigger>
          <TabsTrigger value="trends" className="flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            Trends
          </TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Performance Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Weekly Performance Metrics</CardTitle>
                <CardDescription>
                  Productivity, attendance, and satisfaction trends
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyPerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="productivity"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        name="Productivity %"
                      />
                      <Line
                        type="monotone"
                        dataKey="attendance"
                        stroke="hsl(var(--chart-2))"
                        strokeWidth={2}
                        name="Attendance %"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Top Performers */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
                <CardDescription>
                  Highest performing employees this week
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPerformersData.map((performer, index) => (
                    <div key={performer.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-yellow-500' : 
                          index === 1 ? 'bg-gray-400' : 
                          index === 2 ? 'bg-orange-500' : 'bg-blue-500'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{performer.name}</p>
                          <p className="text-sm text-gray-500">{performer.department}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        {performer.score}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Work Location Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Work Location Distribution</CardTitle>
                <CardDescription>
                  Current distribution of work locations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={workLocationData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {workLocationData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Daily Attendance Trends */}
            <Card>
              <CardHeader>
                <CardTitle>Daily Attendance Trends</CardTitle>
                <CardDescription>
                  Attendance patterns throughout the week
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyPerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="attendance"
                        stroke="hsl(var(--chart-2))"
                        fill="hsl(var(--chart-2))"
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Department Performance</CardTitle>
                <CardDescription>
                  Performance metrics by department
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departmentData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="department" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="productivity" fill="hsl(var(--primary))" name="Productivity %" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Department Size */}
            <Card>
              <CardHeader>
                <CardTitle>Department Size</CardTitle>
                <CardDescription>
                  Number of employees by department
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departmentData.map((dept) => (
                    <div key={dept.department} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{dept.department}</p>
                        <p className="text-sm text-gray-500">{dept.productivity}% avg performance</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{dept.employees}</p>
                        <p className="text-sm text-gray-500">employees</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
              <CardDescription>
                Long-term trends in hours worked, performance, and leave requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrendsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="hours" fill="hsl(var(--chart-1))" name="Total Hours" />
                    <Line yAxisId="right" type="monotone" dataKey="performance" stroke="hsl(var(--chart-2))" name="Performance %" />
                    <Line yAxisId="right" type="monotone" dataKey="leaves" stroke="hsl(var(--chart-3))" name="Leave Requests" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
