import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingUp, TrendingDown, AlertCircle, DollarSign } from "lucide-react";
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

export default function Dashboard() {
  const { t, isRTL } = useLanguage();
  const { data: summary, isLoading } = trpc.dashboard.summary.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  // Sample data for charts
  const monthlyData = [
    { name: "يناير", income: 4000, expense: 2400 },
    { name: "فبراير", income: 3000, expense: 1398 },
    { name: "مارس", income: 2000, expense: 9800 },
    { name: "أبريل", income: 2780, expense: 3908 },
    { name: "مايو", income: 1890, expense: 4800 },
    { name: "يونيو", income: 2390, expense: 3800 },
  ];

  const categoryData = [
    { name: "الغذاء", value: 400, color: "#3B82F6" },
    { name: "النقل", value: 300, color: "#10B981" },
    { name: "الترفيه", value: 200, color: "#F59E0B" },
    { name: "الصحة", value: 200, color: "#EF4444" },
    { name: "أخرى", value: 100, color: "#8B5CF6" },
  ];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          {t("dashboard.title")}
        </h1>
        <p className="text-muted-foreground text-lg">{t("dashboard.welcome")}</p>
      </div>

      {/* Key Metrics - Visual Hierarchy */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Balance - Primary Metric */}
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-muted-foreground">
                {t("dashboard.totalBalance")}
              </CardTitle>
              <div className="p-2 bg-primary/10 rounded-lg">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-foreground">
                {summary?.totalBalance ? ((summary.totalBalance as number) / 100).toFixed(2) : "0.00"}{" "}
                <span className="text-lg text-muted-foreground">SAR</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span>+12.5% من الشهر الماضي</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Debt - Warning Metric */}
        <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-transparent hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-muted-foreground">
                {t("dashboard.totalDebt")}
              </CardTitle>
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-red-600">
                {summary?.totalDebt ? ((summary.totalDebt as number) / 100).toFixed(2) : "0.00"}{" "}
                <span className="text-lg text-red-400">SAR</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-red-600">
                <TrendingDown className="w-4 h-4" />
                <span>3 ديون مستحقة</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Accounts Count - Secondary Metric */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-transparent hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              {t("dashboard.accountsCount")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-blue-600">
                {summary?.accountsCount || 0}
              </div>
              <p className="text-xs text-muted-foreground">حسابات نشطة</p>
            </div>
          </CardContent>
        </Card>

        {/* Overdue Debts - Alert Metric */}
        <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-transparent hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              {t("dashboard.overdueDebts")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-orange-600">
                {summary?.overdueDebts || 0}
              </div>
              <p className="text-xs text-muted-foreground">بحاجة إلى متابعة</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section - Data Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Income vs Expense */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-1 h-6 bg-primary rounded-full" />
              الدخل مقابل النفقات الشهرية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData} layout={isRTL ? "vertical" : "horizontal"}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type={isRTL ? "category" : "number"} />
                <YAxis type={isRTL ? "number" : "category"} />
                <Tooltip />
                <Legend />
                <Bar dataKey="income" fill="#10B981" name="الدخل" />
                <Bar dataKey="expense" fill="#EF4444" name="النفقات" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Expense Categories Distribution */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-1 h-6 bg-green-500 rounded-full" />
              توزيع النفقات حسب الفئات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Trend Analysis */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-1 h-6 bg-blue-500 rounded-full" />
            اتجاه الرصيد خلال الستة أشهر الماضية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="income"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ fill: "#10B981", r: 5 }}
                activeDot={{ r: 7 }}
                name="الدخل"
              />
              <Line
                type="monotone"
                dataKey="expense"
                stroke="#EF4444"
                strokeWidth={2}
                dot={{ fill: "#EF4444", r: 5 }}
                activeDot={{ r: 7 }}
                name="النفقات"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-1 h-6 bg-purple-500 rounded-full" />
            آخر المعاملات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex items-center justify-between p-4 bg-muted rounded-lg hover:bg-muted/80 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">معاملة #{item}</p>
                    <p className="text-sm text-muted-foreground">قبل {item} أيام</p>
                  </div>
                </div>
                <p className="font-bold text-green-600">+500 SAR</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
