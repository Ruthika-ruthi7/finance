import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

const StaffPayroll = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    staff_name: "",
    department: "",
    role: "",
    base_salary: "",
    allowance: "",
    deduction: "",
    payment_date: "",
  });

  const { data: payroll = [] } = useQuery({
    queryKey: ["staff-payroll"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff_payroll")
        .select("*")
        .order("staff_id", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const netSalary = Number(data.base_salary) + Number(data.allowance) - Number(data.deduction);
      const { error } = await supabase.from("staff_payroll").insert([{
        ...data,
        net_salary: netSalary,
        base_salary: Number(data.base_salary),
        allowance: Number(data.allowance),
        deduction: Number(data.deduction),
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-payroll"] });
      toast.success("Payroll record created successfully");
      setOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const netSalary = Number(data.base_salary) + Number(data.allowance) - Number(data.deduction);
      const { error } = await supabase
        .from("staff_payroll")
        .update({
          ...data,
          net_salary: netSalary,
          base_salary: Number(data.base_salary),
          allowance: Number(data.allowance),
          deduction: Number(data.deduction),
        })
        .eq("staff_id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-payroll"] });
      toast.success("Payroll record updated successfully");
      setOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("staff_payroll")
        .delete()
        .eq("staff_id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-payroll"] });
      toast.success("Payroll record deleted successfully");
    },
  });

  const resetForm = () => {
    setFormData({
      staff_name: "",
      department: "",
      role: "",
      base_salary: "",
      allowance: "",
      deduction: "",
      payment_date: "",
    });
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (record: any) => {
    setFormData({
      staff_name: record.staff_name || "",
      department: record.department || "",
      role: record.role || "",
      base_salary: record.base_salary?.toString() || "",
      allowance: record.allowance?.toString() || "",
      deduction: record.deduction?.toString() || "",
      payment_date: record.payment_date || "",
    });
    setEditingId(record.staff_id);
    setOpen(true);
  };

  const totalPayroll = payroll.reduce((sum, p) => sum + (Number(p.net_salary) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Staff Payroll Management</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Payroll
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Edit Payroll" : "Add Payroll"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Staff Name</label>
                  <Input
                    value={formData.staff_name}
                    onChange={(e) =>
                      setFormData({ ...formData, staff_name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Department</label>
                  <Input
                    value={formData.department}
                    onChange={(e) =>
                      setFormData({ ...formData, department: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Role</label>
                  <Input
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Base Salary</label>
                  <Input
                    type="number"
                    value={formData.base_salary}
                    onChange={(e) =>
                      setFormData({ ...formData, base_salary: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Allowance</label>
                  <Input
                    type="number"
                    value={formData.allowance}
                    onChange={(e) =>
                      setFormData({ ...formData, allowance: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Deduction</label>
                  <Input
                    type="number"
                    value={formData.deduction}
                    onChange={(e) =>
                      setFormData({ ...formData, deduction: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Payment Date</label>
                  <Input
                    type="date"
                    value={formData.payment_date}
                    onChange={(e) =>
                      setFormData({ ...formData, payment_date: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingId ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Monthly Payroll</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalPayroll.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{payroll.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Base Salary</TableHead>
                <TableHead>Allowance</TableHead>
                <TableHead>Deduction</TableHead>
                <TableHead>Net Salary</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payroll.map((record) => (
                <TableRow key={record.staff_id}>
                  <TableCell>{record.staff_id}</TableCell>
                  <TableCell>{record.staff_name}</TableCell>
                  <TableCell>{record.department}</TableCell>
                  <TableCell>{record.role}</TableCell>
                  <TableCell>₹{Number(record.base_salary).toLocaleString()}</TableCell>
                  <TableCell>₹{Number(record.allowance).toLocaleString()}</TableCell>
                  <TableCell>₹{Number(record.deduction).toLocaleString()}</TableCell>
                  <TableCell>₹{Number(record.net_salary).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(record)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMutation.mutate(record.staff_id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffPayroll;
