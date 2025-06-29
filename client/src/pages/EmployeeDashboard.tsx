import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Clock, 
  TrendingUp, 
  Calendar, 
  CalendarPlus,
  BarChart3,
  MapPin
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { shiftApi, leaveApi, performanceApi } from "@/lib/api";

export default function EmployeeDashboard() {
  const { user } = useAuth();

  const { data: myShifts, isLoading: shiftsLoading } = useQuery({
    queryKey: ["/api/shifts/employee", user?.id],
    queryFn: () => shiftApi.getByEmployee(user!.id),
  });

  const { data: myLeaves, isLoading: leavesLoading } = useQuery({
    queryKey: ["/api/leave-requests/employee", user?.id],
    queryFn: () => leaveApi.getByEmployee(user!.id),
  });

  const { data: myPerformance, isLoading: performanceLoading } = useQuery({
    queryKey: ["/api/performance/employee", user?.id],
    queryFn: () => performanceApi.getByEmployee(user!.id),
  });

  // Calculate stats
  const thisWeekShifts = myShifts?.filter(shift => {
    const shiftDate = new Date(shift.startTime);
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    return shiftDate >= weekStart && shiftDate < weekEnd;
  }) || [];

  const thisWeekHours = thisWeekShifts.reduce((total, shift) => {
    const start = new Date(shift.startTime);
    const end = new Date(shift.endTime);
    return total + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  }, 0);

  const avgPerformance = myPerformance?.length > 0 
    ? myPerformance.reduce((sum, log) => sum + (log.productivityScore || 0), 0) / myPerformance.length
    : 0;

  const leaveBalance = 20 - (myLeaves?.filter(leave => 
    leave.status === "approved" && 
    new Date(leave.endDate) >= new Date(new Date().getFullYear(), 0, 1)
  ).reduce((total, leave) => {
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return total + days;
  }, 0) || 0);

  const getShiftStatus = (shift: any) => {
    const now = new Date();
    const shiftStart = new Date(shift.startTime);
    const shiftEnd = new Date(shift.endTime);

    if (now < shiftStart) {
      return { label: "Upcoming", className: "bg-blue-100 text-blue-800" };
    } else if (now >= shiftStart && now <= shiftEnd) {
      return { label: "In Progress", className: "bg-green-100 text-green-800" };
    } else {
      return { label: "Completed", className: "bg-gray-100 text-gray-800" };
    }
  };

  const getLeaveStatus = (status: string) => {
    switch (status) {
      case "approved":
        return { label: "Approved", className: "bg-green-100 text-green-800" };
      case "rejected":
        return { label: "Rejected", className: "bg-red-100 text-red-800" };
      default:
        return { label: "Pending", className: "bg-yellow-100 text-yellow-800" };
    }
  };

  if (shiftsLoading || leavesLoading || performanceLoading) {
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
        <div className="flex items-center">
          <Avatar className="w-16 h-16 mr-4">
            <AvatarFallback className="text-lg">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome, {user?.firstName}!
            </h1>
            <p className="text-gray-600 mt-1">
              {user?.position} • {user?.department}
            </p>
          </div>
        </div>
      </div>

      {/* Employee Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Hours This Week</p>
                <p className="text-2xl font-bold text-blue-700 mt-1">
                  {thisWeekHours.toFixed(1)}
                </p>
              </div>
              <Clock className="text-blue-500 w-8 h-8" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Performance Score</p>
                <p className="text-2xl font-bold text-green-700 mt-1">
                  {avgPerformance.toFixed(0)}
                </p>
              </div>
              <TrendingUp className="text-green-500 w-8 h-8" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Leave Balance</p>
                <p className="text-2xl font-bold text-orange-700 mt-1">
                  {leaveBalance}
                </p>
              </div>
              <Calendar className="text-orange-500 w-8 h-8" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employee Schedule & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Schedule */}
        <Card>
          <CardHeader>
            <CardTitle>My Schedule</CardTitle>
            <CardDescription>Your upcoming shifts and work schedule</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {myShifts?.slice(0, 5).map((shift) => {
              const statusInfo = getShiftStatus(shift);
              return (
                <div key={shift.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">
                      {new Date(shift.startTime).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                    <p className="text-sm text-gray-600 flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {new Date(shift.startTime).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      })} - {new Date(shift.endTime).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                      })}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {shift.location === "remote" ? "Remote Work" : "Office"}
                    </p>
                  </div>
                  <Badge className={statusInfo.className}>
                    {statusInfo.label}
                  </Badge>
                </div>
              );
            })}
            {(!myShifts || myShifts.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">
                No upcoming shifts scheduled.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions & Leave Requests */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" variant="outline">
                <CalendarPlus className="w-4 h-4 mr-3" />
                Request Time Off
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Clock className="w-4 h-4 mr-3" />
                Clock In/Out
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <BarChart3 className="w-4 h-4 mr-3" />
                View Performance
              </Button>
            </CardContent>
          </Card>

          {/* Recent Leave Requests */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Leave Requests</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {myLeaves?.slice(0, 3).map((leave) => {
                const statusInfo = getLeaveStatus(leave.status);
                return (
                  <div key={leave.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-600">{leave.reason}</p>
                    </div>
                    <Badge className={statusInfo.className}>
                      {statusInfo.label}
                    </Badge>
                  </div>
                );
              })}
              {(!myLeaves || myLeaves.length === 0) && (
                <p className="text-sm text-gray-500 text-center py-4">
                  No leave requests found.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
