import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Wand2, 
  Plus, 
  Calendar as CalendarIcon, 
  Clock,
  MapPin,
  Filter
} from "lucide-react";
import { shiftApi, employeeApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function Scheduling() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [filterLocation, setFilterLocation] = useState<string>("all");
  const { toast } = useToast();

  const { data: employees, isLoading: employeesLoading } = useQuery({
    queryKey: ["/api/employees"],
    queryFn: () => employeeApi.getAll(),
  });

  const startDate = new Date(selectedDate);
  startDate.setDate(startDate.getDate() - startDate.getDay()); // Start of week
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6); // End of week

  const { data: weekShifts, isLoading: shiftsLoading } = useQuery({
    queryKey: ["/api/shifts/range", startDate.toISOString(), endDate.toISOString()],
    queryFn: () => shiftApi.getByDateRange(startDate.toISOString(), endDate.toISOString()),
  });

  const autoGenerateMutation = useMutation({
    mutationFn: () => shiftApi.autoGenerate(startDate.toISOString()),
    onSuccess: (data) => {
      toast({
        title: "Schedule Generated",
        description: `Successfully created ${data.count} shifts for the week.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shifts/range"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate schedule. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getEmployeeShifts = (employeeId: number) => {
    return weekShifts?.filter(shift => shift.employeeId === employeeId) || [];
  };

  const getShiftForDay = (employeeId: number, dayIndex: number) => {
    const dayDate = new Date(startDate);
    dayDate.setDate(dayDate.getDate() + dayIndex);
    const dayStart = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate());
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    return weekShifts?.find(shift => 
      shift.employeeId === employeeId &&
      new Date(shift.startTime) >= dayStart &&
      new Date(shift.startTime) < dayEnd
    );
  };

  const formatShiftTime = (shift: any) => {
    const start = new Date(shift.startTime);
    const end = new Date(shift.endTime);
    return `${start.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      hour12: true 
    })}-${end.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      hour12: true 
    })}`;
  };

  const getShiftBadge = (shift: any) => {
    if (!shift) return <Badge variant="outline" className="text-xs">Off</Badge>;
    
    if (shift.location === "remote") {
      return <Badge className="bg-green-100 text-green-800 text-xs">Remote</Badge>;
    } else if (shift.location === "office") {
      return <Badge className="bg-blue-100 text-blue-800 text-xs">{formatShiftTime(shift)}</Badge>;
    }
    return <Badge variant="outline" className="text-xs">{formatShiftTime(shift)}</Badge>;
  };

  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const filteredEmployees = employees?.filter(emp => {
    if (filterLocation === "all") return true;
    const hasLocationShift = getEmployeeShifts(emp.id).some(shift => shift.location === filterLocation);
    return hasLocationShift;
  }) || [];

  if (employeesLoading || shiftsLoading) {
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
          <h1 className="text-3xl font-bold text-gray-900">Smart Scheduling</h1>
          <p className="text-gray-600 mt-1">
            AI-powered workforce scheduling and management
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add Shift
          </Button>
          <Button 
            onClick={() => autoGenerateMutation.mutate()}
            disabled={autoGenerateMutation.isPending}
          >
            <Wand2 className="w-4 h-4 mr-2" />
            {autoGenerateMutation.isPending ? "Generating..." : "Auto-Generate"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Calendar Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <CalendarIcon className="w-5 h-5 mr-2" />
                Week Selection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Location</label>
                  <Select value={filterLocation} onValueChange={setFilterLocation}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      <SelectItem value="office">Office</SelectItem>
                      <SelectItem value="remote">Remote</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Week Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Week Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Shifts</span>
                  <span className="font-medium">{weekShifts?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">On-Site</span>
                  <span className="font-medium">
                    {weekShifts?.filter(s => s.location === "office").length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Remote</span>
                  <span className="font-medium">
                    {weekShifts?.filter(s => s.location === "remote").length || 0}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Schedule Grid */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    Week of {startDate.toLocaleDateString('en-US', { 
                      month: 'long', 
                      day: 'numeric', 
                      year: 'numeric' 
                    })}
                  </CardTitle>
                  <CardDescription>
                    {filteredEmployees.length} employees • {weekShifts?.length || 0} shifts scheduled
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-48">Employee</TableHead>
                      {weekDays.map((day, index) => (
                        <TableHead key={day} className="text-center min-w-24">
                          <div>
                            <div className="font-medium">{day}</div>
                            <div className="text-xs text-gray-500">
                              {new Date(startDate.getTime() + index * 24 * 60 * 60 * 1000).getDate()}
                            </div>
                          </div>
                        </TableHead>
                      ))}
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEmployees.map((employee) => (
                      <TableRow key={employee.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center">
                            <Avatar className="w-8 h-8 mr-3">
                              <AvatarFallback>
                                {employee.firstName[0]}{employee.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-gray-900">
                                {employee.firstName} {employee.lastName}
                              </p>
                              <p className="text-xs text-gray-500">{employee.position}</p>
                            </div>
                          </div>
                        </TableCell>
                        {weekDays.map((_, dayIndex) => {
                          const shift = getShiftForDay(employee.id, dayIndex);
                          return (
                            <TableCell key={dayIndex} className="text-center">
                              {getShiftBadge(shift)}
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-center">
                          <Button variant="ghost" size="sm">
                            <Plus className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
