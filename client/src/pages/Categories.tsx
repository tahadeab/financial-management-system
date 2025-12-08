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
import { Loader2, Plus, Edit2, Trash2, Search } from "lucide-react";
import { toast } from "sonner";

interface CategoryForm {
  nameAr: string;
  nameEn: string;
  type: "income" | "expense";
  colorCode: string;
  icon: string;
}

const COLORS = [
  "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6",
  "#EC4899", "#14B8A6", "#F97316", "#06B6D4", "#84CC16",
];

const ICONS = ["💰", "🏦", "🛒", "🚗", "🏥", "🎓", "🎮", "🏠", "📱", "✈️"];

export default function Categories() {
  const { t, isRTL } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CategoryForm>({
    nameAr: "",
    nameEn: "",
    type: "expense",
    colorCode: COLORS[0],
    icon: ICONS[0],
  });

  const { data: categories, isLoading, refetch } = trpc.categories.list.useQuery({});
  const createMutation = trpc.categories.create.useMutation({
    onSuccess: () => {
      toast.success(t("categories.created"));
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.categories.update.useMutation({
    onSuccess: () => {
      toast.success(t("categories.updated"));
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.categories.delete.useMutation({
    onSuccess: () => {
      toast.success(t("categories.deleted"));
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      nameAr: "",
      nameEn: "",
      type: "expense",
      colorCode: COLORS[0],
      icon: ICONS[0],
    });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleSubmit = async () => {
    if (!formData.nameAr || !formData.nameEn) {
      toast.error(t("categories.nameRequired"));
      return;
    }

    if (editingId) {
      await updateMutation.mutateAsync({
        id: editingId,
        ...formData,
      });
    } else {
      await createMutation.mutateAsync(formData);
    }
  };

  const handleEdit = (category: any) => {
    setFormData({
      nameAr: category.nameAr,
      nameEn: category.nameEn,
      type: category.type,
      colorCode: category.colorCode,
      icon: category.icon,
    });
    setEditingId(category.id);
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm(t("categories.confirmDelete"))) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const filteredCategories = categories?.filter((cat) => {
    const matchesSearch =
      cat.nameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cat.nameEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || cat.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            {t("categories.title")}
          </h1>
          <p className="text-muted-foreground text-lg">{t("categories.description")}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("categories.search")}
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
              <SelectItem value="all">{t("categories.all")}</SelectItem>
              <SelectItem value="income">{t("categories.income")}</SelectItem>
              <SelectItem value="expense">{t("categories.expense")}</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {t("categories.add")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? t("categories.edit") : t("categories.add")}
                </DialogTitle>
                <DialogDescription>
                  {t("categories.formDescription")}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Arabic Name */}
                <div>
                  <label className="text-sm font-semibold">{t("categories.nameAr")}</label>
                  <Input
                    value={formData.nameAr}
                    onChange={(e) =>
                      setFormData({ ...formData, nameAr: e.target.value })
                    }
                    placeholder="مثال: الغذاء"
                    dir="rtl"
                  />
                </div>

                {/* English Name */}
                <div>
                  <label className="text-sm font-semibold">{t("categories.nameEn")}</label>
                  <Input
                    value={formData.nameEn}
                    onChange={(e) =>
                      setFormData({ ...formData, nameEn: e.target.value })
                    }
                    placeholder="Example: Food"
                  />
                </div>

                {/* Type */}
                <div>
                  <label className="text-sm font-semibold">{t("categories.type")}</label>
                  <Select value={formData.type} onValueChange={(value: any) =>
                    setFormData({ ...formData, type: value as "income" | "expense" })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">{t("categories.income")}</SelectItem>
                      <SelectItem value="expense">{t("categories.expense")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Color */}
                <div>
                  <label className="text-sm font-semibold">{t("categories.color")}</label>
                  <div className="flex gap-2 flex-wrap">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => setFormData({ ...formData, colorCode: color })}
                        className={`w-8 h-8 rounded-lg transition-all ${
                          formData.colorCode === color ? "ring-2 ring-offset-2 ring-primary" : ""
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                {/* Icon */}
                <div>
                  <label className="text-sm font-semibold">{t("categories.icon")}</label>
                  <div className="flex gap-2 flex-wrap">
                    {ICONS.map((icon) => (
                      <button
                        key={icon}
                        onClick={() => setFormData({ ...formData, icon })}
                        className={`w-8 h-8 text-lg flex items-center justify-center rounded-lg transition-all ${
                          formData.icon === icon
                            ? "bg-primary text-white ring-2 ring-offset-2 ring-primary"
                            : "bg-muted hover:bg-muted/80"
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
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

      {/* Categories Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin w-8 h-8 text-primary" />
        </div>
      ) : filteredCategories && filteredCategories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((category) => (
            <Card
              key={category.id}
              className="hover:shadow-lg transition-all hover:-translate-y-1"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${category.colorCode}20` }}
                  >
                    {category.icon}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(category)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">{t("categories.nameAr")}</p>
                  <p className="font-semibold text-lg">{category.nameAr}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("categories.nameEn")}</p>
                  <p className="font-semibold">{category.nameEn}</p>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: category.colorCode }}
                  />
                  <span className="text-sm font-medium">
                    {category.type === "income" ? t("categories.income") : t("categories.expense")}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground text-lg">{t("categories.empty")}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
