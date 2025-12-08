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
import { Loader2, Plus, Edit2, Trash2, Search, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { toast } from "sonner";

interface TransactionForm {
  accountId: number;
  categoryId: number;
  type: "income" | "expense" | "transfer";
  amount: number;
  description: string;
  descriptionAr: string;
  transactionDate: string;
  paymentMethod: "cash" | "card" | "bank_transfer" | "check" | "other";
  referenceNumber: string;
  notes: string;
}

export default function Transactions() {
  const { t, isRTL } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense" | "transfer">("all");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<TransactionForm>({
    accountId: 0,
    categoryId: 0,
    type: "expense",
    amount: 0,
    description: "",
    descriptionAr: "",
    transactionDate: new Date().toISOString().split("T")[0],
    paymentMethod: "cash",
    referenceNumber: "",
    notes: "",
  });

  const { data: transactions, isLoading, refetch } = trpc.transactions.list.useQuery({});
  const { data: accounts } = trpc.accounts.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery({});

  const createMutation = trpc.transactions.create.useMutation({
    onSuccess: () => {
      toast.success(t("transactions.created"));
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.transactions.update.useMutation({
    onSuccess: () => {
      toast.success(t("transactions.updated"));
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.transactions.delete.useMutation({
    onSuccess: () => {
      toast.success(t("transactions.deleted"));
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      accountId: 0,
      categoryId: 0,
      type: "expense",
      amount: 0,
      description: "",
      descriptionAr: "",
      transactionDate: new Date().toISOString().split("T")[0],
      paymentMethod: "cash",
      referenceNumber: "",
      notes: "",
    });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleSubmit = async () => {
    if (!formData.accountId || !formData.categoryId || formData.amount <= 0) {
      toast.error(t("transactions.requiredFields"));
      return;
    }

    const payload = {
      ...formData,
      amount: Math.round(formData.amount * 100),
      transactionDate: new Date(formData.transactionDate).toISOString(),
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

  const handleEdit = (transaction: any) => {
    setFormData({
      accountId: transaction.accountId,
      categoryId: transaction.categoryId,
      type: transaction.type,
      amount: transaction.amount / 100,
      description: transaction.description || "",
      descriptionAr: transaction.descriptionAr || "",
      transactionDate: new Date(transaction.transactionDate).toISOString().split("T")[0],
      paymentMethod: transaction.paymentMethod,
      referenceNumber: transaction.referenceNumber || "",
      notes: transaction.notes || "",
    });
    setEditingId(transaction.id);
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm(t("transactions.confirmDelete"))) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const filteredTransactions = transactions?.filter((tx) => {
    const matchesSearch =
      tx.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.descriptionAr?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || tx.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeIcon = (type: string) => {
    return type === "income" ? (
      <ArrowDownLeft className="w-5 h-5 text-green-600" />
    ) : (
      <ArrowUpRight className="w-5 h-5 text-red-600" />
    );
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "income":
        return "text-green-600 bg-green-50";
      case "expense":
        return "text-red-600 bg-red-50";
      case "transfer":
        return "text-blue-600 bg-blue-50";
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
            {t("transactions.title")}
          </h1>
          <p className="text-muted-foreground text-lg">{t("transactions.description")}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("transactions.search")}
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
              <SelectItem value="all">{t("transactions.all")}</SelectItem>
              <SelectItem value="income">{t("transactions.income")}</SelectItem>
              <SelectItem value="expense">{t("transactions.expense")}</SelectItem>
              <SelectItem value="transfer">{t("transactions.transfer")}</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {t("transactions.add")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? t("transactions.edit") : t("transactions.add")}
                </DialogTitle>
                <DialogDescription>
                  {t("transactions.formDescription")}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Type */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.type")}</label>
                  <Select value={formData.type} onValueChange={(value: any) =>
                    setFormData({ ...formData, type: value })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">{t("transactions.income")}</SelectItem>
                      <SelectItem value="expense">{t("transactions.expense")}</SelectItem>
                      <SelectItem value="transfer">{t("transactions.transfer")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Account */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.account")}</label>
                  <Select value={formData.accountId.toString()} onValueChange={(value) =>
                    setFormData({ ...formData, accountId: parseInt(value) })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts?.map((acc) => (
                        <SelectItem key={acc.id} value={acc.id.toString()}>
                          {acc.nameAr} ({acc.nameEn})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Category */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.category")}</label>
                  <Select value={formData.categoryId.toString()} onValueChange={(value) =>
                    setFormData({ ...formData, categoryId: parseInt(value) })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.nameAr} ({cat.nameEn})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Amount */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.amount")}</label>
                  <Input
                    type="number"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.date")}</label>
                  <Input
                    type="date"
                    value={formData.transactionDate}
                    onChange={(e) =>
                      setFormData({ ...formData, transactionDate: e.target.value })
                    }
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.paymentMethod")}</label>
                  <Select value={formData.paymentMethod} onValueChange={(value: any) =>
                    setFormData({ ...formData, paymentMethod: value })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">{t("transactions.cash")}</SelectItem>
                      <SelectItem value="card">{t("transactions.card")}</SelectItem>
                      <SelectItem value="bank_transfer">{t("transactions.bankTransfer")}</SelectItem>
                      <SelectItem value="check">{t("transactions.check")}</SelectItem>
                      <SelectItem value="other">{t("transactions.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Reference Number */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.referenceNumber")}</label>
                  <Input
                    value={formData.referenceNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, referenceNumber: e.target.value })
                    }
                    placeholder="TXN-001"
                  />
                </div>

                {/* Description Arabic */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.descriptionAr")}</label>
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
                  <label className="text-sm font-semibold">{t("transactions.description")}</label>
                  <Input
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Description in English"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="text-sm font-semibold">{t("transactions.notes")}</label>
                  <Input
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    placeholder={t("transactions.notesPlaceholder")}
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

      {/* Transactions Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin w-8 h-8 text-primary" />
        </div>
      ) : filteredTransactions && filteredTransactions.length > 0 ? (
        <div className="overflow-x-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted border-b">
                  <tr>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("transactions.date")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("transactions.description")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("transactions.category")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("transactions.amount")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("transactions.type")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 text-sm">
                        {new Date(tx.transactionDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm">{tx.description || tx.descriptionAr}</td>
                      <td className="px-6 py-4 text-sm">{tx.categoryId}</td>
                      <td className="px-6 py-4 text-sm font-semibold">
                        {(tx.amount / 100).toFixed(2)} SAR
                      </td>
                      <td className="px-6 py-4">
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-lg w-fit ${getTypeColor(tx.type)}`}>
                          {getTypeIcon(tx.type)}
                          <span className="text-sm font-medium">{tx.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(tx)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(tx.id)}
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
            <p className="text-muted-foreground text-lg">{t("transactions.empty")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
