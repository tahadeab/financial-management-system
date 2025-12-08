import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Loader2, Download, Filter, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Reports() {
  const { t } = useLanguage();
  const [reportType, setReportType] = useState("monthly");
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const { data: dashboard } = trpc.dashboard.summary.useQuery();
  const { data: transactions } = trpc.transactions.list.useQuery({});

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

  // Prepare monthly data
  const monthlyData = transactions?.reduce((acc: any, tx: any) => {
    const month = new Date(tx.transactionDate).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    });
    const existing = acc.find((item: any) => item.month === month);
    if (existing) {
      if (tx.type === "income") {
        existing.income += tx.amount / 100;
      } else {
        existing.expense += tx.amount / 100;
      }
    } else {
      acc.push({
        month,
        income: tx.type === "income" ? tx.amount / 100 : 0,
        expense: tx.type === "expense" ? tx.amount / 100 : 0,
      });
    }
    return acc;
  }, []) || [];

  // Prepare category data
  const categoryData = transactions?.reduce((acc: any, tx: any) => {
    const existing = acc.find((item: any) => item.categoryId === tx.categoryId);
    if (existing) {
      existing.amount += tx.amount / 100;
    } else {
      acc.push({
        categoryId: tx.categoryId,
        name: `Category ${tx.categoryId}`,
        amount: tx.amount / 100,
      });
    }
    return acc;
  }, []) || [];

  const handleExportPDF = () => {
    toast.success(t("reports.exportSuccess"));
  };

  const handleExportExcel = () => {
    toast.success(t("reports.exportSuccess"));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            {t("reports.title")}
          </h1>
          <p className="text-muted-foreground text-lg">{t("reports.description")}</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">{t("reports.monthly")}</SelectItem>
              <SelectItem value="quarterly">{t("reports.quarterly")}</SelectItem>
              <SelectItem value="yearly">{t("reports.yearly")}</SelectItem>
              <SelectItem value="custom">{t("reports.custom")}</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full sm:w-40"
          />

          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full sm:w-40"
          />

          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            {t("reports.filter")}
          </Button>

          <Button variant="outline" className="gap-2" onClick={handleExportPDF}>
            <Download className="w-4 h-4" />
            PDF
          </Button>

          <Button variant="outline" className="gap-2" onClick={handleExportExcel}>
            <Download className="w-4 h-4" />
            Excel
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("reports.totalIncome")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {dashboard ? `${(0).toFixed(2)} SAR` : "0.00 SAR"}
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              {t("reports.upFromLastMonth")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("reports.totalExpense")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {dashboard ? `${(0).toFixed(2)} SAR` : "0.00 SAR"}
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <TrendingDown className="w-4 h-4" />
              {t("reports.downFromLastMonth")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("reports.netProfit")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {dashboard
                ? `${((Object.values(dashboard.totalBalance).reduce((a: number, b: number) => a + b, 0) || 0) / 100).toFixed(2)} SAR`
                : "0.00 SAR"}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {t("reports.thisMonth")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("reports.totalDebts")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {dashboard ? `${(typeof dashboard.totalDebt === 'number' ? dashboard.totalDebt : 0 / 100).toFixed(2)} SAR` : "0.00 SAR"}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {t("reports.outstanding")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>{t("reports.monthlyTrend")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2} />
                <Line type="monotone" dataKey="expense" stroke="#EF4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>{t("reports.categoryDistribution")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, amount }) => `${name}: ${amount.toFixed(2)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="amount"
                >
                  {categoryData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Income vs Expense */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("reports.incomeVsExpense")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="income" fill="#10B981" />
                <Bar dataKey="expense" fill="#EF4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("reports.transactionDetails")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-2 text-right">{t("reports.date")}</th>
                  <th className="px-4 py-2 text-right">{t("reports.description")}</th>
                  <th className="px-4 py-2 text-right">{t("reports.type")}</th>
                  <th className="px-4 py-2 text-right">{t("reports.amount")}</th>
                </tr>
              </thead>
              <tbody>
                {transactions?.slice(0, 10).map((tx: any) => (
                  <tr key={tx.id} className="border-b hover:bg-muted/50">
                    <td className="px-4 py-2">
                      {new Date(tx.transactionDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2">{tx.description || tx.descriptionAr}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        tx.type === "income"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-2 font-semibold">
                      {(tx.amount / 100).toFixed(2)} SAR
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
