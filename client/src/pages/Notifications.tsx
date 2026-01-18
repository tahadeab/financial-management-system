import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, AlertTriangle, Info, CheckCircle2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Notifications() {
  const { t, language } = useLanguage();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filter, setFilter] = useState<"all" | "warning" | "error" | "info">("all");

  // Fetch all notifications
  const { data: notificationsData, isLoading } = trpc.notifications.getAllNotifications.useQuery();

  useEffect(() => {
    if (notificationsData?.notifications) {
      setNotifications(notificationsData.notifications);
    }
  }, [notificationsData]);

  // Filter notifications
  const filteredNotifications =
    filter === "all"
      ? notifications
      : notifications.filter((n) => n.severity === filter);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case "info":
        return <Info className="w-5 h-5 text-blue-500" />;
      default:
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800";
      case "warning":
        return "bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800";
      case "info":
        return "bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800";
      default:
        return "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800";
    }
  };

  const handleDismiss = (notificationId: string) => {
    setNotifications(notifications.filter((n) => n.id !== notificationId));
    toast.success(language === "ar" ? "تم حذف التنبيه" : "Notification dismissed");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {language === "ar" ? "التنبيهات والإشعارات" : "Notifications"}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          {language === "ar"
            ? "إدارة جميع التنبيهات والتنبيهات المهمة"
            : "Manage all important alerts and reminders"}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {language === "ar" ? "إجمالي التنبيهات" : "Total"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notificationsData?.count || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600 dark:text-red-400">
              {language === "ar" ? "أخطاء" : "Errors"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {notificationsData?.summary?.errors || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
              {language === "ar" ? "تحذيرات" : "Warnings"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {notificationsData?.summary?.warnings || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {language === "ar" ? "معلومات" : "Info"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {notificationsData?.summary?.info || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          onClick={() => setFilter("all")}
        >
          {language === "ar" ? "الكل" : "All"}
        </Button>
        <Button
          variant={filter === "error" ? "default" : "outline"}
          onClick={() => setFilter("error")}
          className={filter === "error" ? "bg-red-600 hover:bg-red-700" : ""}
        >
          {language === "ar" ? "أخطاء" : "Errors"}
        </Button>
        <Button
          variant={filter === "warning" ? "default" : "outline"}
          onClick={() => setFilter("warning")}
          className={filter === "warning" ? "bg-yellow-600 hover:bg-yellow-700" : ""}
        >
          {language === "ar" ? "تحذيرات" : "Warnings"}
        </Button>
        <Button
          variant={filter === "info" ? "default" : "outline"}
          onClick={() => setFilter("info")}
          className={filter === "info" ? "bg-blue-600 hover:bg-blue-700" : ""}
        >
          {language === "ar" ? "معلومات" : "Info"}
        </Button>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">
              {language === "ar" ? "جاري التحميل..." : "Loading..."}
            </p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <CheckCircle2 className="w-12 h-12 mx-auto text-green-500 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                {language === "ar"
                  ? "لا توجد تنبيهات جديدة"
                  : "No notifications at this time"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`border-l-4 ${getSeverityColor(notification.severity)}`}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    {getSeverityIcon(notification.severity)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {notification.title}
                        </h3>
                        <Badge
                          variant={
                            notification.severity === "error"
                              ? "destructive"
                              : notification.severity === "warning"
                                ? "secondary"
                                : "default"
                          }
                        >
                          {language === "ar"
                            ? notification.severity === "error"
                              ? "خطأ"
                              : notification.severity === "warning"
                                ? "تحذير"
                                : "معلومة"
                            : notification.severity === "error"
                              ? "Error"
                              : notification.severity === "warning"
                                ? "Warning"
                                : "Info"}
                        </Badge>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">
                        {notification.message}
                      </p>
                      {notification.timestamp && (
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                          {new Date(notification.timestamp).toLocaleString(
                            language === "ar" ? "ar-SA" : "en-US"
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDismiss(notification.id)}
                    className="text-gray-500 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Action Buttons */}
      {filteredNotifications.length > 0 && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setNotifications([])}
          >
            {language === "ar" ? "حذف الكل" : "Clear All"}
          </Button>
        </div>
      )}
    </div>
  );
}
