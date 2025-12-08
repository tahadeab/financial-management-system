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
import { Loader2, Plus, Edit2, Trash2, Search, DollarSign, Users } from "lucide-react";
import { toast } from "sonner";

interface Employee {
  id: number;
  nameAr: string;
  nameEn: string;
  position: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  taxRate: number;
  startDate: string;
  status: "active" | "inactive" | "on_leave";
}

interface PayrollForm {
  nameAr: string;
  nameEn: string;
  position: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  taxRate: number;
  startDate: string;
  status: "active" | "inactive" | "on_leave";
}

export default function Payroll() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive" | "on_leave">("all");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [formData, setFormData] = useState<PayrollForm>({
    nameAr: "",
    nameEn: "",
    position: "",
    baseSalary: 0,
    allowances: 0,
    deductions: 0,
    taxRate: 0,
    startDate: new Date().toISOString().split("T")[0],
    status: "active",
  });

  const resetForm = () => {
    setFormData({
      nameAr: "",
      nameEn: "",
      position: "",
      baseSalary: 0,
      allowances: 0,
      deductions: 0,
      taxRate: 0,
      startDate: new Date().toISOString().split("T")[0],
      status: "active",
    });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleSubmit = async () => {
    if (!formData.nameAr || !formData.nameEn || formData.baseSalary <= 0) {
      toast.error(t("payroll.requiredFields"));
      return;
    }

    if (editingId) {
      setEmployees(
        employees.map((emp) =>
          emp.id === editingId ? { ...emp, ...formData } : emp
        )
      );
      toast.success(t("payroll.updated"));
    } else {
      setEmployees([
        ...employees,
        {
          id: Date.now(),
          ...formData,
        },
      ]);
      toast.success(t("payroll.created"));
    }
    resetForm();
  };

  const handleEdit = (employee: Employee) => {
    setFormData({
      nameAr: employee.nameAr,
      nameEn: employee.nameEn,
      position: employee.position,
      baseSalary: employee.baseSalary,
      allowances: employee.allowances,
      deductions: employee.deductions,
      taxRate: employee.taxRate,
      startDate: employee.startDate,
      status: employee.status,
    });
    setEditingId(employee.id);
    setIsOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm(t("payroll.confirmDelete"))) {
      setEmployees(employees.filter((emp) => emp.id !== id));
      toast.success(t("payroll.deleted"));
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.nameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || emp.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const calculateNetSalary = (emp: Employee) => {
    const gross = emp.baseSalary + emp.allowances;
    const tax = (gross * emp.taxRate) / 100;
    const net = gross - emp.deductions - tax;
    return net;
  };

  const totalPayroll = filteredEmployees.reduce((sum, emp) => sum + calculateNetSalary(emp), 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-600 bg-green-50";
      case "inactive":
        return "text-red-600 bg-red-50";
      case "on_leave":
        return "text-yellow-600 bg-yellow-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            {t("payroll.title")}
          </h1>
          <p className="text-muted-foreground text-lg">{t("payroll.description")}</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="w-4 h-4" />
                {t("payroll.totalEmployees")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{filteredEmployees.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                {t("payroll.totalPayroll")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {totalPayroll.toFixed(2)} SAR
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t("payroll.averageSalary")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {filteredEmployees.length > 0
                  ? (totalPayroll / filteredEmployees.length).toFixed(2)
                  : "0.00"}{" "}
                SAR
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("payroll.search")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("payroll.allStatuses")}</SelectItem>
              <SelectItem value="active">{t("payroll.active")}</SelectItem>
              <SelectItem value="inactive">{t("payroll.inactive")}</SelectItem>
              <SelectItem value="on_leave">{t("payroll.onLeave")}</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {t("payroll.addEmployee")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? t("payroll.editEmployee") : t("payroll.addEmployee")}
                </DialogTitle>
                <DialogDescription>
                  {t("payroll.formDescription")}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Name Arabic */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.nameAr")}</label>
                  <Input
                    value={formData.nameAr}
                    onChange={(e) =>
                      setFormData({ ...formData, nameAr: e.target.value })
                    }
                    placeholder="اسم الموظف بالعربية"
                    dir="rtl"
                  />
                </div>

                {/* Name English */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.nameEn")}</label>
                  <Input
                    value={formData.nameEn}
                    onChange={(e) =>
                      setFormData({ ...formData, nameEn: e.target.value })
                    }
                    placeholder="Employee name in English"
                  />
                </div>

                {/* Position */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.position")}</label>
                  <Input
                    value={formData.position}
                    onChange={(e) =>
                      setFormData({ ...formData, position: e.target.value })
                    }
                    placeholder="المنصب"
                  />
                </div>

                {/* Base Salary */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.baseSalary")}</label>
                  <Input
                    type="number"
                    value={formData.baseSalary}
                    onChange={(e) =>
                      setFormData({ ...formData, baseSalary: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Allowances */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.allowances")}</label>
                  <Input
                    type="number"
                    value={formData.allowances}
                    onChange={(e) =>
                      setFormData({ ...formData, allowances: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Deductions */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.deductions")}</label>
                  <Input
                    type="number"
                    value={formData.deductions}
                    onChange={(e) =>
                      setFormData({ ...formData, deductions: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Tax Rate */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.taxRate")} (%)</label>
                  <Input
                    type="number"
                    value={formData.taxRate}
                    onChange={(e) =>
                      setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Start Date */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.startDate")}</label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="text-sm font-semibold">{t("payroll.status")}</label>
                  <Select value={formData.status} onValueChange={(value: any) =>
                    setFormData({ ...formData, status: value })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t("payroll.active")}</SelectItem>
                      <SelectItem value="inactive">{t("payroll.inactive")}</SelectItem>
                      <SelectItem value="on_leave">{t("payroll.onLeave")}</SelectItem>
                    </SelectContent>
                  </Select>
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

      {/* Employees Table */}
      {filteredEmployees.length > 0 ? (
        <div className="overflow-x-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted border-b">
                  <tr>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("payroll.name")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("payroll.position")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("payroll.baseSalary")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("payroll.netSalary")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("payroll.status")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium">{emp.nameAr}</td>
                      <td className="px-6 py-4 text-sm">{emp.position}</td>
                      <td className="px-6 py-4 text-sm font-semibold">
                        {emp.baseSalary.toFixed(2)} SAR
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-green-600">
                        {calculateNetSalary(emp).toFixed(2)} SAR
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(emp.status)}`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(emp)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(emp.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground text-lg">{t("payroll.empty")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
