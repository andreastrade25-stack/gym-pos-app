import { useState } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import MembershipPOS from "./pages/MembershipPOS";
import VisitCheckIn from "./pages/VisitCheckIn";
import FoodBeveragePOS from "./pages/FoodBeveragePOS";
import StaffManagement from "./pages/StaffManagement";
import CategoryManagement from "./pages/CategoryManagement";
import {
  LayoutDashboard,
  CreditCard,
  UserCheck,
  Coffee,
  Users,
  FolderOpen,
  LogOut,
  Menu,
  X,
  Dumbbell,
} from "lucide-react";
import { cn } from "./lib/utils";

interface Staff {
  id: number;
  name: string;
  email: string;
  role: string;
}

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/membership", label: "Membership POS", icon: CreditCard },
  { path: "/checkin", label: "Visit Check-In", icon: UserCheck },
  { path: "/fnb", label: "Food & Beverage", icon: Coffee },
  { path: "/staff", label: "Staff Management", icon: Users },
  { path: "/categories", label: "Categories", icon: FolderOpen },
];

export default function App() {
  const [staff, setStaff] = useState<Staff | null>(() => {
    const saved = sessionStorage.getItem("staff");
    return saved ? JSON.parse(saved) : null;
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = (s: Staff) => {
    setStaff(s);
    sessionStorage.setItem("staff", JSON.stringify(s));
    navigate("/dashboard");
  };

  const handleLogout = () => {
    setStaff(null);
    sessionStorage.removeItem("staff");
    navigate("/login");
  };

  if (!staff) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r transform transition-transform lg:translate-x-0 lg:static lg:z-auto",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center gap-3 px-6 py-5 border-b">
          <div className="p-2 bg-primary rounded-lg">
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg">Gym POS</h1>
            <p className="text-xs text-muted-foreground">Staff Panel</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1 p-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const isAdminOnly = item.path === "/staff";
            if (isAdminOnly && staff.role === "staff") return null;

            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors text-left",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
              {staff.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{staff.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{staff.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 border-b bg-white flex items-center px-4 gap-4 lg:px-6">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <h2 className="font-semibold">
            {navItems.find((n) => n.path === location.pathname)?.label || "Dashboard"}
          </h2>
          <div className="ml-auto text-sm text-muted-foreground">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Routes>
            <Route path="/dashboard" element={<Dashboard staff={staff} />} />
            <Route path="/membership" element={<MembershipPOS staff={staff} />} />
            <Route path="/checkin" element={<VisitCheckIn staff={staff} />} />
            <Route path="/fnb" element={<FoodBeveragePOS staff={staff} />} />
            <Route path="/staff" element={<StaffManagement staff={staff} />} />
            <Route path="/categories" element={<CategoryManagement />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
