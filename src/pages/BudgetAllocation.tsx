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

const BudgetAllocation = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    department: "",
    financial_year: "",
    allocated_amount: "",
    used_amount: "",
    status: "",
  });

  const { data: budgets = [] } = useQuery({
    queryKey: ["budgets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("budget_allocation")
        .select("*")
        .order("budget_id", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const remaining = Number(data.allocated_amount) - Number(data.used_amount);
      const { error } = await supabase.from("budget_allocation").insert([{
        ...data,
        allocated_amount: Number(data.allocated_amount),
        used_amount: Number(data.used_amount),
        remaining_amount: remaining,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      toast.success("Budget created successfully");
      setOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const remaining = Number(data.allocated_amount) - Number(data.used_amount);
      const { error } = await supabase
        .from("budget_allocation")
        .update({
          ...data,
          allocated_amount: Number(data.allocated_amount),
          used_amount: Number(data.used_amount),
          remaining_amount: remaining,
        })
        .eq("budget_id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      toast.success("Budget updated successfully");
      setOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("budget_allocation")
        .delete()
        .eq("budget_id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      toast.success("Budget deleted successfully");
    },
  });

  const resetForm = () => {
    setFormData({
      department: "",
      financial_year: "",
      allocated_amount: "",
      used_amount: "",
      status: "",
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

  const handleEdit = (budget: any) => {
    setFormData({
      department: budget.department || "",
      financial_year: budget.financial_year || "",
      allocated_amount: budget.allocated_amount?.toString() || "",
      used_amount: budget.used_amount?.toString() || "",
      status: budget.status || "",
    });
    setEditingId(budget.budget_id);
    setOpen(true);
  };

  const totalAllocated = budgets.reduce((sum, b) => sum + (Number(b.allocated_amount) || 0), 0);
  const totalUsed = budgets.reduce((sum, b) => sum + (Number(b.used_amount) || 0), 0);
  const totalRemaining = budgets.reduce((sum, b) => sum + (Number(b.remaining_amount) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Budget Allocation</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Budget
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Edit Budget" : "Add Budget"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
                  <label className="text-sm font-medium">Financial Year</label>
                  <Input
                    value={formData.financial_year}
                    onChange={(e) =>
                      setFormData({ ...formData, financial_year: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Allocated Amount</label>
                  <Input
                    type="number"
                    value={formData.allocated_amount}
                    onChange={(e) =>
                      setFormData({ ...formData, allocated_amount: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Used Amount</label>
                  <Input
                    type="number"
                    value={formData.used_amount}
                    onChange={(e) =>
                      setFormData({ ...formData, used_amount: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Input
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    required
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

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Allocated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalAllocated.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Used</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalUsed.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Remaining</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRemaining.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Budget ID</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Financial Year</TableHead>
                <TableHead>Allocated</TableHead>
                <TableHead>Used</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {budgets.map((budget) => (
                <TableRow key={budget.budget_id}>
                  <TableCell>{budget.budget_id}</TableCell>
                  <TableCell>{budget.department}</TableCell>
                  <TableCell>{budget.financial_year}</TableCell>
                  <TableCell>₹{Number(budget.allocated_amount).toLocaleString()}</TableCell>
                  <TableCell>₹{Number(budget.used_amount).toLocaleString()}</TableCell>
                  <TableCell>₹{Number(budget.remaining_amount).toLocaleString()}</TableCell>
                  <TableCell>{budget.status}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(budget)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMutation.mutate(budget.budget_id)}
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

export default BudgetAllocation;
