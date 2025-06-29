import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  CalendarDays, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Search,
  Filter,
  Calendar,
  AlertTriangle,
  Users
} from "lucide-react";
import { leaveApi, employeeApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function LeaveManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  const { data: pendingLeaves, isLoading: pendingLoading } = useQuery({
    queryKey: ["/api/leave-requests/pending"],
    queryFn: () => leaveApi.getPending(),
  });

  const { data: employees } = useQuery({
    queryKey: ["/api/employees"],
    queryFn: () => employeeApi.getAll(),
  });

  // Get all leave requests for all employees (admin view)
  const { data: allLeaves, isLoading: allLeavesLoading } = useQuery({
    queryKey: ["/api/leave-requests/all"],
    queryFn: async () => {
      if (!employees) return [];
      const allLeaveRequests = await Promise.all(
        employees.map(emp => leaveApi.getByEmployee(emp.id))
      );
      return allLeaveRequests.flat().sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    enabled: !!employees,
  });

  const approveLeave = useMutation({
    mutationFn: (id: number) => leaveApi.updateStatus(id, "approved"),
    onSuccess: (data) => {
      toast({
        title: "Leave Approved",
        description: `Leave request has been approved successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/leave-requests"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve leave request.",
        variant: "destructive",
      });
    },
  });

  const rejectLeave = useMutation({
    mutationFn: (id: number) => leaveApi.updateStatus(id, "rejected"),
    onSuccess: (data) => {
      toast({
        title: "Leave Rejected",
        description: `Leave request has been rejected.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/leave-requests"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reject leave request.",
        variant: "destructive",
      });
    },
  });

  const getEmployeeName = (employeeId: number) => {
    const employee = employees?.find(emp => emp.id === employeeId);
    return employee ? `${employee.firstName} ${employee.lastName}` : "Unknown";
  };

  const getEmployeeInfo = (employeeId: number) => {
    const employee = employees?.find(emp => emp.id === employeeId);
    return employee || null;
  };

  const getLeaveStatus = (status: string) => {
    switch (status) {
      case "approved":
        return { 
          label: "Approved", 
          className: "bg-green-100 text-green-800",
          icon: CheckCircle 
        };
      case "rejected":
        return { 
          label: "Rejected", 
          className: "bg-red-100 text-red-800",
          icon: XCircle 
        };
      default:
        return { 
          label: "Pending", 
          className: "bg-yellow-100 text-yellow-800",
          icon: Clock 
        };
    }
  };

  const calculateLeaveDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const isUrgent = (startDate: string) => {
    const start = new Date(startDate);
    const now = new Date();
    const diffDays = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 3;
  };

  const filteredLeaves = allLeaves?.filter(leave => {
    const employee = getEmployeeInfo(leave.employeeId);
    const matchesSearch = employee ? 
      `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.reason.toLowerCase().includes(searchTerm.toLowerCase()) : true;
    
    const matchesStatus = statusFilter === "all" || leave.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  if (pendingLoading || allLeavesLoading) {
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
          <h1 className="text-3xl font-bold text-gray-900">Leave Management</h1>
          <p className="text-gray-600 mt-1">
            Manage employee leave requests and approvals
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Badge variant="outline" className="bg-orange-50 border-orange-200">
            {pendingLeaves?.length || 0} Pending Approvals
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">
                  {pendingLeaves?.length || 0}
                </p>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg">
                <Clock className="text-orange-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Urgent Requests</p>
                <p className="text-3xl font-bold text-red-600 mt-1">
                  {pendingLeaves?.filter(leave => isUrgent(leave.startDate)).length || 0}
                </p>
              </div>
              <div className="bg-red-50 p-3 rounded-lg">
                <AlertTriangle className="text-red-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">
                  {allLeaves?.filter(leave => {
                    const leaveDate = new Date(leave.createdAt);
                    const now = new Date();
                    return leaveDate.getMonth() === now.getMonth() && 
                           leaveDate.getFullYear() === now.getFullYear();
                  }).length || 0}
                </p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <Calendar className="text-blue-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Employees</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {employees?.filter(emp => emp.role === "employee").length || 0}
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <Users className="text-green-600 w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList>
          <TabsTrigger value="pending">Pending Approvals</TabsTrigger>
          <TabsTrigger value="all">All Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Leave Requests</CardTitle>
              <CardDescription>
                Review and approve or reject employee leave requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingLeaves && pendingLeaves.length > 0 ? (
                <div className="space-y-4">
                  {pendingLeaves.map((leave) => {
                    const employee = getEmployeeInfo(leave.employeeId);
                    const statusInfo = getLeaveStatus(leave.status);
                    const leaveDays = calculateLeaveDays(leave.startDate, leave.endDate);
                    const urgent = isUrgent(leave.startDate);
                    
                    return (
                      <div key={leave.id} className={`p-6 rounded-lg border-2 ${urgent ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <Avatar className="w-12 h-12">
                              <AvatarFallback>
                                {employee ? `${employee.firstName[0]}${employee.lastName[0]}` : "UK"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {getEmployeeName(leave.employeeId)}
                                </h3>
                                {urgent && (
                                  <Badge className="bg-red-100 text-red-800">
                                    Urgent
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">
                                {employee?.position} • {employee?.department}
                              </p>
                              <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="font-medium text-gray-700">Dates:</span>
                                  <p className="text-gray-600">
                                    {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                  </p>
                                </div>
                                <div>
                                  <span className="font-medium text-gray-700">Duration:</span>
                                  <p className="text-gray-600">{leaveDays} day{leaveDays > 1 ? 's' : ''}</p>
                                </div>
                              </div>
                              <div className="mt-2">
                                <span className="font-medium text-gray-700">Reason:</span>
                                <p className="text-gray-600 mt-1">{leave.reason}</p>
                              </div>
                              <div className="mt-2">
                                <span className="text-xs text-gray-500">
                                  Requested on {new Date(leave.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              onClick={() => approveLeave.mutate(leave.id)}
                              disabled={approveLeave.isPending || rejectLeave.isPending}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => rejectLeave.mutate(leave.id)}
                              disabled={approveLeave.isPending || rejectLeave.isPending}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CalendarDays className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No pending requests</h3>
                  <p className="text-gray-600">All leave requests have been processed.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search by employee name or reason..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="w-48">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* All Leave Requests Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Leave Requests</CardTitle>
              <CardDescription>
                Complete history of all employee leave requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Leave Dates</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Requested</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLeaves.map((leave) => {
                      const employee = getEmployeeInfo(leave.employeeId);
                      const statusInfo = getLeaveStatus(leave.status);
                      const leaveDays = calculateLeaveDays(leave.startDate, leave.endDate);
                      const StatusIcon = statusInfo.icon;
                      
                      return (
                        <TableRow key={leave.id}>
                          <TableCell>
                            <div className="flex items-center">
                              <Avatar className="w-8 h-8 mr-3">
                                <AvatarFallback>
                                  {employee ? `${employee.firstName[0]}${employee.lastName[0]}` : "UK"}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-gray-900">
                                  {getEmployeeName(leave.employeeId)}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {employee?.position}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>{new Date(leave.startDate).toLocaleDateString()}</p>
                              <p className="text-gray-500">to {new Date(leave.endDate).toLocaleDateString()}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm font-medium">{leaveDays} day{leaveDays > 1 ? 's' : ''}</span>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm text-gray-600 max-w-xs truncate" title={leave.reason}>
                              {leave.reason}
                            </p>
                          </TableCell>
                          <TableCell>
                            <Badge className={statusInfo.className}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {statusInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-gray-500">
                              {new Date(leave.createdAt).toLocaleDateString()}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            {leave.status === "pending" && (
                              <div className="flex space-x-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => approveLeave.mutate(leave.id)}
                                  disabled={approveLeave.isPending || rejectLeave.isPending}
                                >
                                  <CheckCircle className="w-3 h-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => rejectLeave.mutate(leave.id)}
                                  disabled={approveLeave.isPending || rejectLeave.isPending}
                                >
                                  <XCircle className="w-3 h-3" />
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              
              {filteredLeaves.length === 0 && (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No requests found</h3>
                  <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
