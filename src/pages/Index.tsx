import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Users, DollarSign, Wallet, TrendingUp, ShoppingCart, Wrench, Bot } from "lucide-react";
import Dashboard from "./Dashboard";
import StudentFees from "./StudentFees";
import StaffPayroll from "./StaffPayroll";
import BudgetAllocation from "./BudgetAllocation";
import Expenses from "./Expenses";
import Vendors from "./Vendors";
import Maintenance from "./Maintenance";
import AIAssistant from "./AIAssistant";

const Index = () => {
  const location = useLocation();
  const [currentPage, setCurrentPage] = useState("dashboard");

  const navigation = [
    { name: "Dashboard", icon: Home, id: "dashboard" },
    { name: "Student Fees", icon: Users, id: "student-fees" },
    { name: "Staff Payroll", icon: DollarSign, id: "staff-payroll" },
    { name: "Budget Allocation", icon: Wallet, id: "budget" },
    { name: "Expenses", icon: TrendingUp, id: "expenses" },
    { name: "Vendors", icon: ShoppingCart, id: "vendors" },
    { name: "Maintenance", icon: Wrench, id: "maintenance" },
    { name: "AI Assistant", icon: Bot, id: "ai-assistant" },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;
      case "student-fees":
        return <StudentFees />;
      case "staff-payroll":
        return <StaffPayroll />;
      case "budget":
        return <BudgetAllocation />;
      case "expenses":
        return <Expenses />;
      case "vendors":
        return <Vendors />;
      case "maintenance":
        return <Maintenance />;
      case "ai-assistant":
        return <AIAssistant />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white">
        <div className="p-6">
          <h1 className="text-2xl font-bold">College Finance</h1>
          <p className="text-sm text-gray-400 mt-1">Management System</p>
        </div>
        <nav className="mt-6">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center space-x-3 px-6 py-3 text-left transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-gray-800">
              {navigation.find((n) => n.id === currentPage)?.name || "Dashboard"}
            </h2>
            <p className="text-sm text-gray-500">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </header>
        <div className="p-8">{renderPage()}</div>
      </main>
    </div>
  );
};

export default Index;
