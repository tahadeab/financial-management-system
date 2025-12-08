import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Edit2, Trash2, Search, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface DebtForm {
  creditorNameAr: string;
  creditorNameEn: string;
  type: "payable" | "receivable";
  totalAmount: number;
  dueDate: string;
  interestRate: number;
  description: string;
  descriptionAr: string;
  contactInfo: string;
}

export default function Debts() {
  const { t, isRTL } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "payable" | "receivable">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "partial" | "paid" | "overdue">("all");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<DebtForm>({
    creditorNameAr: "",
    creditorNameEn: "",
    type: "payable",
    totalAmount: 0,
    dueDate: new Date().toISOString().split("T")[0],
    interestRate: 0,
    description: "",
    descriptionAr: "",
    contactInfo: "",
  });

  const { data: debts, isLoading, refetch } = trpc.debts.list.useQuery(undefined);

  const createMutation = trpc.debts.create.useMutation({
    onSuccess: () => {
      toast.success(t("debts.created"));
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.debts.update.useMutation({
    onSuccess: () => {
      toast.success(t("debts.updated"));
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.debts.delete.useMutation({
    onSuccess: () => {
      toast.success(t("debts.deleted"));
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      creditorNameAr: "",
      creditorNameEn: "",
      type: "payable",
      totalAmount: 0,
      dueDate: new Date().toISOString().split("T")[0],
      interestRate: 0,
      description: "",
      descriptionAr: "",
      contactInfo: "",
    });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleSubmit = async () => {
    if (!formData.creditorNameAr || !formData.creditorNameEn || formData.totalAmount <= 0) {
      toast.error(t("debts.requiredFields"));
      return;
    }

    const payload = {
      ...formData,
      totalAmount: Math.round(formData.totalAmount * 100),
      interestRate: Math.round(formData.interestRate * 100),
      dueDate: new Date(formData.dueDate).toISOString(),
    };

    if (editingId) {
      await updateMutation.mutateAsync({
        id: editingId,
        ...payload,
      });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleEdit = (debt: any) => {
    setFormData({
      creditorNameAr: debt.creditorNameAr,
      creditorNameEn: debt.creditorNameEn,
      type: debt.type,
      totalAmount: debt.totalAmount / 100,
      dueDate: new Date(debt.dueDate).toISOString().split("T")[0],
      interestRate: debt.interestRate / 100,
      description: debt.description || "",
      descriptionAr: debt.descriptionAr || "",
      contactInfo: debt.contactInfo || "",
    });
    setEditingId(debt.id);
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm(t("debts.confirmDelete"))) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const filteredDebts = debts?.filter((debt) => {
    const matchesSearch =
      debt.creditorNameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      debt.creditorNameEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || debt.type === filterType;
    const matchesStatus = filterStatus === "all" || debt.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "text-green-600 bg-green-50";
      case "pending":
        return "text-red-600 bg-red-50";
      case "partial":
        return "text-yellow-600 bg-yellow-50";
      case "overdue":
        return "text-red-700 bg-red-100";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusIcon = (status: string) => {
    return status === "paid" ? (
      <CheckCircle2 className="w-5 h-5 text-green-600" />
    ) : (
      <AlertCircle className="w-5 h-5 text-red-600" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            {t("debts.title")}
          </h1>
          <p className="text-muted-foreground text-lg">{t("debts.description")}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("debts.search")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("debts.allTypes")}</SelectItem>
              <SelectItem value="payable">{t("debts.payable")}</SelectItem>
              <SelectItem value="receivable">{t("debts.receivable")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("debts.allStatuses")}</SelectItem>
              <SelectItem value="pending">{t("debts.pending")}</SelectItem>
              <SelectItem value="partial">{t("debts.partial")}</SelectItem>
              <SelectItem value="paid">{t("debts.paid")}</SelectItem>
              <SelectItem value="overdue">{t("debts.overdue")}</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {t("debts.add")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? t("debts.edit") : t("debts.add")}
                </DialogTitle>
                <DialogDescription>
                  {t("debts.formDescription")}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Type */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.type")}</label>
                  <Select value={formData.type} onValueChange={(value: any) =>
                    setFormData({ ...formData, type: value })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="payable">{t("debts.payable")}</SelectItem>
                      <SelectItem value="receivable">{t("debts.receivable")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Creditor Name Arabic */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.creditorNameAr")}</label>
                  <Input
                    value={formData.creditorNameAr}
                    onChange={(e) =>
                      setFormData({ ...formData, creditorNameAr: e.target.value })
                    }
                    placeholder="اسم الدائن بالعربية"
                    dir="rtl"
                  />
                </div>

                {/* Creditor Name English */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.creditorNameEn")}</label>
                  <Input
                    value={formData.creditorNameEn}
                    onChange={(e) =>
                      setFormData({ ...formData, creditorNameEn: e.target.value })
                    }
                    placeholder="Creditor name in English"
                  />
                </div>

                {/* Total Amount */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.totalAmount")}</label>
                  <Input
                    type="number"
                    value={formData.totalAmount}
                    onChange={(e) =>
                      setFormData({ ...formData, totalAmount: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Due Date */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.dueDate")}</label>
                  <Input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                  />
                </div>

                {/* Interest Rate */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.interestRate")}</label>
                  <Input
                    type="number"
                    value={formData.interestRate}
                    onChange={(e) =>
                      setFormData({ ...formData, interestRate: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Contact Info */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.contactInfo")}</label>
                  <Input
                    value={formData.contactInfo}
                    onChange={(e) =>
                      setFormData({ ...formData, contactInfo: e.target.value })
                    }
                    placeholder="رقم الهاتف أو البريد الإلكتروني"
                  />
                </div>

                {/* Description Arabic */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.descriptionAr")}</label>
                  <Input
                    value={formData.descriptionAr}
                    onChange={(e) =>
                      setFormData({ ...formData, descriptionAr: e.target.value })
                    }
                    placeholder="وصف بالعربية"
                    dir="rtl"
                  />
                </div>

                {/* Description English */}
                <div>
                  <label className="text-sm font-semibold">{t("debts.description")}</label>
                  <Input
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Description in English"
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
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="flex-1"
                  >
                    {(createMutation.isPending || updateMutation.isPending) && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    {t("common.save")}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Debts Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin w-8 h-8 text-primary" />
        </div>
      ) : filteredDebts && filteredDebts.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredDebts.map((debt) => (
            <Card key={debt.id} className="hover:shadow-lg transition-all">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{debt.creditorNameAr}</h3>
                    <p className="text-sm text-muted-foreground">{debt.creditorNameEn}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(debt)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(debt.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Amount Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{t("debts.totalAmount")}</p>
                    <p className="font-semibold text-lg">{(debt.totalAmount / 100).toFixed(2)} SAR</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("debts.remaining")}</p>
                    <p className="font-semibold text-lg text-red-600">{(debt.remainingAmount / 100).toFixed(2)} SAR</p>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="flex items-center gap-2">
                  {getStatusIcon(debt.status)}
                  <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(debt.status)}`}>
                    {debt.status}
                  </span>
                </div>

                {/* Due Date */}
                {debt.dueDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("debts.dueDate")}</p>
                    <p className="font-medium">{new Date(debt.dueDate).toLocaleDateString()}</p>
                  </div>
                )}

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between mb-2">
                    <p className="text-sm font-medium">{t("debts.paymentProgress")}</p>
                    <p className="text-sm font-semibold">
                      {Math.round(((debt.totalAmount - debt.remainingAmount) / debt.totalAmount) * 100)}%
                    </p>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.round(((debt.totalAmount - debt.remainingAmount) / debt.totalAmount) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground text-lg">{t("debts.empty")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
