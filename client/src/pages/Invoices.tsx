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
import { Loader2, Plus, Edit2, Trash2, Search, Download, Eye } from "lucide-react";
import { toast } from "sonner";
import { InvoiceImportHandler } from "@/components/InvoiceImportHandler";

const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

interface InvoiceForm {
  invoiceNumber: string;
  vendorNameAr: string;
  vendorNameEn: string;
  totalAmount: number;
  taxAmount: number;
  invoiceDate: string;
  dueDate: string;
  status: "pending" | "approved" | "rejected" | "paid";
  description: string;
  descriptionAr: string;
  fileUrl: string;
}

export default function Invoices() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected" | "paid">("all");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<InvoiceForm>({
    invoiceNumber: "",
    vendorNameAr: "",
    vendorNameEn: "",
    totalAmount: 0,
    taxAmount: 0,
    invoiceDate: new Date().toISOString().split("T")[0],
    dueDate: new Date().toISOString().split("T")[0],
    status: "pending",
    description: "",
    descriptionAr: "",
    fileUrl: "",
  });

  const { data: invoices, isLoading, refetch } = trpc.invoices.list.useQuery(undefined);

  const createMutation = trpc.invoices.create.useMutation({
    onSuccess: () => {
      toast.success(t("invoices.created"));
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.invoices.update.useMutation({
    onSuccess: () => {
      toast.success(t("invoices.updated"));
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.invoices.delete.useMutation({
    onSuccess: () => {
      toast.success(t("invoices.deleted"));
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      invoiceNumber: "",
      vendorNameAr: "",
      vendorNameEn: "",
      totalAmount: 0,
      taxAmount: 0,
      invoiceDate: new Date().toISOString().split("T")[0],
      dueDate: new Date().toISOString().split("T")[0],
      status: "pending",
      description: "",
      descriptionAr: "",
      fileUrl: "",
    });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleSubmit = async () => {
    if (!formData.invoiceNumber || !formData.vendorNameAr || formData.totalAmount <= 0) {
      toast.error(t("invoices.requiredFields"));
      return;
    }

    // Validate dates
    const invoiceDateObj = new Date(formData.invoiceDate);
    if (isNaN(invoiceDateObj.getTime())) {
      toast.error(t("invoices.invalidDate"));
      return;
    }

    // Validate URL if provided
    if (formData.fileUrl && !isValidUrl(formData.fileUrl)) {
      toast.error(t("invoices.invalidUrl"));
      return;
    }

    const payload = {
      ...formData,
      fileName: `invoice_${formData.invoiceNumber}.pdf`,
      fileType: 'application/pdf',
      totalAmount: Math.round(formData.totalAmount * 100),
      taxAmount: Math.round(formData.taxAmount * 100),
      invoiceDate: invoiceDateObj.toISOString(),
      dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined,
      fileUrl: formData.fileUrl || 'https://example.com/invoice.pdf',
    };

    if (editingId) {
      await updateMutation.mutateAsync({
        id: editingId,
        ...payload,
      } as any);
    } else {
      await createMutation.mutateAsync(payload as any);
    }
  };

  const handleEdit = (invoice: any) => {
    setFormData({
      invoiceNumber: invoice.invoiceNumber,
      vendorNameAr: invoice.vendorNameAr,
      vendorNameEn: invoice.vendorNameEn,
      totalAmount: invoice.totalAmount / 100,
      taxAmount: invoice.taxAmount / 100,
      invoiceDate: new Date(invoice.invoiceDate).toISOString().split("T")[0],
      dueDate: invoice.dueDate ? new Date(invoice.dueDate).toISOString().split("T")[0] : "",
      status: invoice.status,
      description: invoice.description || "",
      descriptionAr: invoice.descriptionAr || "",
      fileUrl: invoice.fileUrl || "",
    });
    setEditingId(invoice.id);
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm(t("invoices.confirmDelete"))) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const filteredInvoices = invoices?.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.vendorNameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.vendorNameEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || inv.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "text-green-600 bg-green-50";
      case "approved":
        return "text-blue-600 bg-blue-50";
      case "pending":
        return "text-yellow-600 bg-yellow-50";
      case "rejected":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="space-y-6">
      {/* Import Handler */}
      <InvoiceImportHandler />

      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            {t("invoices.title")}
          </h1>
          <p className="text-muted-foreground text-lg">{t("invoices.description")}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("invoices.search")}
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
              <SelectItem value="all">{t("invoices.allStatuses")}</SelectItem>
              <SelectItem value="pending">{t("invoices.pending")}</SelectItem>
              <SelectItem value="approved">{t("invoices.approved")}</SelectItem>
              <SelectItem value="rejected">{t("invoices.rejected")}</SelectItem>
              <SelectItem value="paid">{t("invoices.paid")}</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {t("invoices.add")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? t("invoices.edit") : t("invoices.add")}
                </DialogTitle>
                <DialogDescription>
                  {t("invoices.formDescription")}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Invoice Number */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.invoiceNumber")}</label>
                  <Input
                    value={formData.invoiceNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, invoiceNumber: e.target.value })
                    }
                    placeholder="INV-001"
                  />
                </div>

                {/* Vendor Name Arabic */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.vendorNameAr")}</label>
                  <Input
                    value={formData.vendorNameAr}
                    onChange={(e) =>
                      setFormData({ ...formData, vendorNameAr: e.target.value })
                    }
                    placeholder="اسم البائع بالعربية"
                    dir="rtl"
                  />
                </div>

                {/* Vendor Name English */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.vendorNameEn")}</label>
                  <Input
                    value={formData.vendorNameEn}
                    onChange={(e) =>
                      setFormData({ ...formData, vendorNameEn: e.target.value })
                    }
                    placeholder="Vendor name in English"
                  />
                </div>

                {/* Total Amount */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.totalAmount")}</label>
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

                {/* Tax Amount */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.taxAmount")}</label>
                  <Input
                    type="number"
                    value={formData.taxAmount}
                    onChange={(e) =>
                      setFormData({ ...formData, taxAmount: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                {/* Invoice Date */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.invoiceDate")}</label>
                  <Input
                    type="date"
                    value={formData.invoiceDate}
                    onChange={(e) =>
                      setFormData({ ...formData, invoiceDate: e.target.value })
                    }
                  />
                </div>

                {/* Due Date */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.dueDate")}</label>
                  <Input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.status")}</label>
                  <Select value={formData.status} onValueChange={(value: any) =>
                    setFormData({ ...formData, status: value })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">{t("invoices.pending")}</SelectItem>
                      <SelectItem value="approved">{t("invoices.approved")}</SelectItem>
                      <SelectItem value="rejected">{t("invoices.rejected")}</SelectItem>
                      <SelectItem value="paid">{t("invoices.paid")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Description Arabic */}
                <div>
                  <label className="text-sm font-semibold">{t("invoices.descriptionAr")}</label>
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
                  <label className="text-sm font-semibold">{t("invoices.description")}</label>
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

      {/* Invoices Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin w-8 h-8 text-primary" />
        </div>
      ) : filteredInvoices && filteredInvoices.length > 0 ? (
        <div className="overflow-x-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted border-b">
                  <tr>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("invoices.invoiceNumber")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("invoices.vendor")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("invoices.amount")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("invoices.date")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("invoices.status")}</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium">{inv.invoiceNumber}</td>
                      <td className="px-6 py-4 text-sm">{inv.vendorNameAr}</td>
                      <td className="px-6 py-4 text-sm font-semibold">
                        {(inv.totalAmount / 100).toFixed(2)} SAR
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {new Date(inv.invoiceDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(inv.status)}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(inv)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(inv.id)}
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
            <p className="text-muted-foreground text-lg">{t("invoices.empty")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
