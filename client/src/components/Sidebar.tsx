import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Brain,
  LayoutDashboard, 
  Calendar, 
  Users, 
  Watch, 
  BarChart3, 
  Bot,
  LogOut
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navigation = [
    { 
      name: "Dashboard", 
      href: user?.role === "admin" ? "/dashboard" : "/employee", 
      icon: LayoutDashboard,
      current: location === "/dashboard" || location === "/employee"
    },
    ...(user?.role === "admin" ? [
      { 
        name: "Smart Scheduling", 
        href: "/scheduling", 
        icon: Calendar,
        current: location === "/scheduling"
      },
      { 
        name: "Employees", 
        href: "/employees", 
        icon: Users,
        current: location === "/employees"
      },
      { 
        name: "Leave Management", 
        href: "/leave-management", 
        icon: Watch,
        current: location === "/leave-management"
      },
      { 
        name: "Analytics", 
        href: "/analytics", 
        icon: BarChart3,
        current: location === "/analytics"
      },
      { 
        name: "AI Insights", 
        href: "/ai-insights", 
        icon: Bot,
        current: location === "/ai-insights"
      },
    ] : []),
  ];

  return (
    <aside className="hidden lg:flex lg:flex-shrink-0">
      <div className="flex flex-col w-64 bg-white border-r border-gray-200">
        {/* Logo */}
        <div className="flex items-center h-16 px-6 bg-primary text-primary-foreground">
          <div className="flex items-center">
            <Brain className="w-8 h-8 mr-3" />
            <span className="text-xl font-bold">Smart Workforce AI</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href}>
                <a className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                  item.current
                    ? "text-primary bg-primary/10"
                    : "text-gray-700 hover:bg-gray-100"
                }`}>
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </a>
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center">
            <Avatar className="w-10 h-10">
              <AvatarFallback>
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-gray-700">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500">
                {user?.role === "admin" ? "Administrator" : user?.position || "Employee"}
              </p>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={logout}
              className="ml-2"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
