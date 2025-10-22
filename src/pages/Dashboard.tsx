import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { DollarSign, Users, TrendingUp, AlertCircle } from "lucide-react";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

const Dashboard = () => {
  const { data: fees } = useQuery({
    queryKey: ["student-fees"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_fess")
        .select("*");
      if (error) throw error;
      return data;
    },
  });

  const { data: budgets } = useQuery({
    queryKey: ["budgets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("budget_allocation")
        .select("*");
      if (error) throw error;
      return data;
    },
  });

  // Calculate metrics
  const totalFees = fees?.reduce((sum, fee) => sum + (Number(fee.total_fee) || 0), 0) || 0;
  const paidFees = fees?.reduce((sum, fee) => sum + (Number(fee.paid_amount) || 0), 0) || 0;
  const pendingFees = fees?.reduce((sum, fee) => sum + (Number(fee.pending_amount) || 0), 0) || 0;

  const feesByDepartment = fees?.reduce((acc: any, fee) => {
    const dept = fee.department || "Unknown";
    if (!acc[dept]) acc[dept] = 0;
    acc[dept] += Number(fee.total_fee) || 0;
    return acc;
  }, {}) || {};

  const departmentData = Object.entries(feesByDepartment).map(([name, value]) => ({
    name,
    value: value as number,
  }));

  const paymentStatusData = [
    {
      name: "Paid",
      value: fees?.filter((f) => f.payment_status === "Paid").length || 0,
    },
    {
      name: "Partial",
      value: fees?.filter((f) => f.payment_status === "Partially Paid").length || 0,
    },
    {
      name: "Pending",
      value: fees?.filter((f) => f.payment_status === "Pending").length || 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to College Finance Management System</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Fees Collected</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{paidFees.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">from {fees?.length || 0} students</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Fees</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{pendingFees.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">to be collected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fees?.length || 0}</div>
            <p className="text-xs text-muted-foreground">enrolled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalFees > 0 ? Math.round((paidFees / totalFees) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">of total fees</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Fees by Department</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={departmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" name="Total Fees (₹)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={paymentStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {paymentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
