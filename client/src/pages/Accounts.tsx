import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Accounts() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nameAr: "",
    nameEn: "",
    type: "bank" as const,
    initialBalance: 0,
    currency: "SAR",
    notes: "",
  });

  const { data: accounts, isLoading, refetch } = trpc.accounts.list.useQuery();
  const createMutation = trpc.accounts.create.useMutation();
  const updateMutation = trpc.accounts.update.useMutation();
  const deleteMutation = trpc.accounts.delete.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...formData,
        });
        toast.success(t("messages.updateSuccess"));
      } else {
        await createMutation.mutateAsync(formData);
        toast.success(t("messages.addSuccess"));
      }

      setOpen(false);
      setEditingId(null);
      setFormData({
        nameAr: "",
        nameEn: "",
        type: "bank",
        initialBalance: 0,
        currency: "SAR",
        notes: "",
      });
      refetch();
    } catch (error) {
      toast.error(t("messages.errorOccurred"));
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm(t("messages.confirmDelete"))) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success(t("messages.deleteSuccess"));
        refetch();
      } catch (error) {
        toast.error(t("messages.errorOccurred"));
      }
    }
  };

  const handleEdit = (account: any) => {
    setEditingId(account.id);
    setFormData({
      nameAr: account.nameAr,
      nameEn: account.nameEn,
      type: account.type,
      initialBalance: account.initialBalance,
      currency: account.currency,
      notes: account.notes || "",
    });
    setOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{t("accounts.title")}</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingId(null)}>
              <Plus className="mr-2" size={16} />
              {t("accounts.addAccount")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingId ? t("accounts.editAccount") : t("accounts.addAccount")}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>{t("accounts.accountName")} (AR)</Label>
                <Input
                  value={formData.nameAr}
                  onChange={(e) =>
                    setFormData({ ...formData, nameAr: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label>{t("accounts.accountName")} (EN)</Label>
                <Input
                  value={formData.nameEn}
                  onChange={(e) =>
                    setFormData({ ...formData, nameEn: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label>{t("accounts.accountType")}</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank">{t("accounts.bank")}</SelectItem>
                    <SelectItem value="cash">{t("accounts.cash")}</SelectItem>
                    <SelectItem value="credit_card">
                      {t("accounts.creditCard")}
                    </SelectItem>
                    <SelectItem value="wallet">{t("accounts.wallet")}</SelectItem>
                    <SelectItem value="other">{t("accounts.other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("accounts.initialBalance")}</Label>
                <Input
                  type="number"
                  value={formData.initialBalance}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      initialBalance: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label>{t("accounts.currency")}</Label>
                <Input
                  value={formData.currency}
                  onChange={(e) =>
                    setFormData({ ...formData, currency: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>{t("common.notes")}</Label>
                <Input
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                />
              </div>
              <Button type="submit" className="w-full">
                {t("common.save")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {accounts && accounts.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>{t("accounts.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("accounts.accountName")}</TableHead>
                    <TableHead>{t("accounts.accountType")}</TableHead>
                    <TableHead>{t("accounts.currentBalance")}</TableHead>
                    <TableHead>{t("accounts.currency")}</TableHead>
                    <TableHead>{t("common.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.map((account: any) => (
                    <TableRow key={account.id}>
                      <TableCell>{account.nameAr}</TableCell>
                      <TableCell>{account.type}</TableCell>
                      <TableCell>
                        {(account.currentBalance / 100).toFixed(2)}
                      </TableCell>
                      <TableCell>{account.currency}</TableCell>
                      <TableCell className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(account)}
                        >
                          <Edit2 size={16} />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(account.id)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{t("messages.noData")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-500">{t("messages.emptyList")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
