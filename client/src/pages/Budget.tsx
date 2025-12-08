import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, Edit2, Trash2, Search, TrendingUp, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface Budget {
  id: number;
  categoryAr: string;
  categoryEn: string;
  budgetAmount: number;
  spent: number;
  month: string;
  year: number;
}

interface BudgetForm {
  categoryAr: string;
  categoryEn: string;
  budgetAmount: number;
  month: string;
  year: number;
}

export default function Budget() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [formData, setFormData] = useState<BudgetForm>({
    categoryAr: "",
    categoryEn: "",
    budgetAmount: 0,
    month: new Date().toISOString().split("T")[0].substring(0, 7),
    year: new Date().getFullYear(),
  });

  const resetForm = () => {
    setFormData({
      categoryAr: "",
      categoryEn: "",
      budgetAmount: 0,
      month: new Date().toISOString().split("T")[0].substring(0, 7),
      year: new Date().getFullYear(),
    });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleSubmit = async () => {
    if (!formData.categoryAr || !formData.categoryEn || formData.budgetAmount <= 0) {
      toast.error(t("budget.requiredFields"));
      return;
    }

    if (editingId) {
      setBudgets(
        budgets.map((b) =>
          b.id === editingId ? { ...b, ...formData } : b
        )
      );
      toast.success(t("budget.updated"));
    } else {
      setBudgets([
        ...budgets,
        {
          id: Date.now(),
          ...formData,
          spent: 0,
        },
      ]);
      toast.success(t("budget.created"));
    }
    resetForm();
  };

  const handleEdit = (budget: Budget) => {
    setFormData({
      categoryAr: budget.categoryAr,
      categoryEn: budget.categoryEn,
      budgetAmount: budget.budgetAmount,
      month: budget.month,
      year: budget.year,
    });
    setEditingId(budget.id);
    setIsOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm(t("budget.confirmDelete"))) {
      setBudgets(budgets.filter((b) => b.id !== id));
      toast.success(t("budget.deleted"));
    }
  };

  const filteredBudgets = budgets.filter((b) => {
    const matchesSearch =
      b.categoryAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.categoryEn.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getBudgetStatus = (budget: Budget) => {
    const percentage = (budget.spent / budget.budgetAmount) * 100;
    if (percentage > 100) return "exceeded";
    if (percentage > 80) return "warning";
    return "ok";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "exceeded":
        return "text-red-600 bg-red-50";
      case "warning":
        return "text-yellow-600 bg-yellow-50";
      case "ok":
        return "text-green-600 bg-green-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const chartData = filteredBudgets.map((b) => ({
    category: b.categoryAr,
    budget: b.budgetAmount,
    spent: b.spent,
  }));

  const totalBudget = filteredBudgets.reduce((sum, b) => sum + b.budgetAmount, 0);
  const totalSpent = filteredBudgets.reduce((sum, b) => sum + b.spent, 0);
  const remainingBudget = totalBudget - totalSpent;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            {t("budget.title")}
          </h1>
          <p className="text-muted-foreground text-lg">{t("budget.description")}</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t("budget.totalBudget")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {totalBudget.toFixed(2)} SAR
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t("budget.totalSpent")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {totalSpent.toFixed(2)} SAR
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t("budget.remaining")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${remainingBudget >= 0 ? "text-green-600" : "text-red-600"}`}>
                {remainingBudget.toFixed(2)} SAR
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t("budget.utilization")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : "0"}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("budget.search")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {t("budget.addBudget")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? t("budget.editBudget") : t("budget.addBudget")}
                </DialogTitle>
                <DialogDescription>
                  {t("budget.formDescription")}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Category Arabic */}
                <div>
                  <label className="text-sm font-semibold">{t("budget.categoryAr")}</label>
                  <Input
                    value={formData.categoryAr}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryAr: e.target.value })
                    }
                    placeholder="الفئة بالعربية"
                    dir="rtl"
                  />
                </div>

                {/* Category English */}
                <div>
                  <label className="text-sm font-semibold">{t("budget.categoryEn")}</label>
                  <Input
                    value={formData.categoryEn}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryEn: e.target.value })
                    }
                    placeholder="Category in English"
                  />
                </div>

                {/* Budget Amount */}
                <div>
                  <label className="text-sm font-semibold">{t("budget.budgetAmount")}</label>
                  <Input
                    type="number"
                    value={formData.budgetAmount}
                    onChange={(e) =>
                      setFormData({ ...formData, budgetAmount: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Month */}
                <div>
                  <label className="text-sm font-semibold">{t("budget.month")}</label>
                  <Input
                    type="month"
                    value={formData.month}
                    onChange={(e) =>
                      setFormData({ ...formData, month: e.target.value })
                    }
                  />
                </div>

                {/* Year */}
                <div>
                  <label className="text-sm font-semibold">{t("budget.year")}</label>
                  <Input
                    type="number"
                    value={formData.year}
                    onChange={(e) =>
                      setFormData({ ...formData, year: parseInt(e.target.value) || new Date().getFullYear() })
                    }
                    placeholder="2024"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={resetForm}
                    className="flex-1"
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    className="flex-1"
                  >
                    {t("common.save")}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Chart */}
      {filteredBudgets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("budget.budgetVsSpent")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="budget" fill="#3B82F6" />
                <Bar dataKey="spent" fill="#F59E0B" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Budgets Table */}
      {filteredBudgets.length > 0 ? (
        <div className="overflow-x-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted border-b">
                  <tr>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("budget.category")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("budget.budgetAmount")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("budget.spent")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("budget.remaining")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("budget.utilization")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBudgets.map((budget) => {
                    const percentage = (budget.spent / budget.budgetAmount) * 100;
                    const status = getBudgetStatus(budget);
                    return (
                      <tr key={budget.id} className="border-b hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium">{budget.categoryAr}</td>
                        <td className="px-6 py-4 text-sm font-semibold">
                          {budget.budgetAmount.toFixed(2)} SAR
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {budget.spent.toFixed(2)} SAR
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold">
                          {(budget.budgetAmount - budget.spent).toFixed(2)} SAR
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-full bg-gray-200 rounded-full h-2 max-w-xs">
                              <div
                                className={`h-2 rounded-full transition-all ${
                                  status === "exceeded"
                                    ? "bg-red-600"
                                    : status === "warning"
                                    ? "bg-yellow-600"
                                    : "bg-green-600"
                                }`}
                                style={{ width: `${Math.min(percentage, 100)}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold whitespace-nowrap">
                              {percentage.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(budget)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(budget.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground text-lg">{t("budget.empty")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
