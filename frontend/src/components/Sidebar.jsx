import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Settings, 
  ClipboardList, 
  ArrowRightLeft, 
  LogOut,
  UserPlus,
  Users,
  BookOpen,
  Film,
  CalendarDays,
  FileText,
  Search,
  BookMarked,
  RotateCcw,
  IndianRupee
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/utils";

const SidebarItem = ({ to, icon: Icon, label, active }) => (
  <Link
    to={to}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
      active 
        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "" : "group-hover:scale-110 transition-transform")} />
    <span className="font-medium">{label}</span>
  </Link>
);

const Sidebar = () => {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuGroups = [
    {
      title: "Main",
      items: [
        { to: "/", icon: LayoutDashboard, label: "Dashboard" }
      ]
    },
    {
      title: "Transactions",
      items: [
        { to: "/transactions/availability", icon: Search, label: "Availability" },
        { to: "/transactions/issue", icon: BookMarked, label: "Issue Book" },
        { to: "/transactions/return", icon: RotateCcw, label: "Return Book" },
        { to: "/transactions/fine", icon: IndianRupee, label: "Pay Fine" },
      ]
    },
    {
      title: "Reports",
      items: [
        { to: "/reports/books", icon: BookOpen, label: "Books Master" },
        { to: "/reports/movies", icon: Film, label: "Movies Master" },
        { to: "/reports/memberships", icon: Users, label: "Memberships" },
        { to: "/reports/active-issues", icon: CalendarDays, label: "Active Issues" },
        { to: "/reports/overdue", icon: ClipboardList, label: "Overdue Returns" },
        { to: "/reports/requests", icon: FileText, label: "Issue Requests" },
      ]
    }
  ];

  if (isAdmin) {
    menuGroups.push({
      title: "Maintenance",
      items: [
        { to: "/maintenance/membership", icon: UserPlus, label: "Membership" },
        { to: "/maintenance/products", icon: BookOpen, label: "Books/Movies" },
        { to: "/maintenance/users", icon: Settings, label: "User Management" },
      ]
    });
  }

  return (
    <aside className="w-64 h-screen glass border-r flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
          LibMS
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-8 py-4">
        {menuGroups.map((group, idx) => (
          <div key={idx} className="space-y-2">
            <h2 className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {group.title}
            </h2>
            <div className="space-y-1">
              {group.items.map((item) => (
                <SidebarItem 
                  key={item.to} 
                  {...item} 
                  active={location.pathname === item.to} 
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-4">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            {user?.name?.[0] || "U"}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
