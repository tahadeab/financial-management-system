import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { Loader2, Save, Bell, Lock, Eye, Globe, Palette } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { data: user } = trpc.auth.me.useQuery();

  const [settings, setSettings] = useState({
    companyNameAr: "اسم الشركة",
    companyNameEn: "Company Name",
    currency: "SAR",
    fiscalYearStart: "01-01",
    enableNotifications: true,
    enableTwoFactor: false,
    emailNotifications: true,
    smsNotifications: false,
    autoBackup: true,
    backupFrequency: "weekly",
    language: language,
    theme: theme,
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success(t("settings.saved"));
      setLanguage(settings.language);
    } catch (error) {
      toast.error(t("settings.error"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          {t("settings.title")}
        </h1>
        <p className="text-muted-foreground text-lg">{t("settings.description")}</p>
      </div>

      {/* Company Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            {t("settings.companySettings")}
          </CardTitle>
          <CardDescription>{t("settings.companySettingsDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">{t("settings.companyNameAr")}</label>
              <Input
                value={settings.companyNameAr}
                onChange={(e) =>
                  setSettings({ ...settings, companyNameAr: e.target.value })
                }
                placeholder="اسم الشركة بالعربية"
                dir="rtl"
              />
            </div>
            <div>
              <label className="text-sm font-semibold">{t("settings.companyNameEn")}</label>
              <Input
                value={settings.companyNameEn}
                onChange={(e) =>
                  setSettings({ ...settings, companyNameEn: e.target.value })
                }
                placeholder="Company name in English"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">{t("settings.currency")}</label>
              <Select value={settings.currency} onValueChange={(value) =>
                setSettings({ ...settings, currency: value })
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SAR">SAR - السعودية</SelectItem>
                  <SelectItem value="AED">AED - الإمارات</SelectItem>
                  <SelectItem value="EGP">EGP - مصر</SelectItem>
                  <SelectItem value="USD">USD - أمريكا</SelectItem>
                  <SelectItem value="EUR">EUR - أوروبا</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-semibold">{t("settings.fiscalYearStart")}</label>
              <Input
                type="text"
                value={settings.fiscalYearStart}
                onChange={(e) =>
                  setSettings({ ...settings, fiscalYearStart: e.target.value })
                }
                placeholder="MM-DD"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            {t("settings.appearance")}
          </CardTitle>
          <CardDescription>{t("settings.appearanceDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">{t("settings.language")}</label>
              <Select value={settings.language} onValueChange={(value: any) =>
                setSettings({ ...settings, language: value as 'ar' | 'en' })
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ar">العربية</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-semibold">{t("settings.theme")}</label>
              <Select value={theme} onValueChange={toggleTheme}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">{t("settings.light")}</SelectItem>
                  <SelectItem value="dark">{t("settings.dark")}</SelectItem>
                  <SelectItem value="system">{t("settings.system")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            {t("settings.notifications")}
          </CardTitle>
          <CardDescription>{t("settings.notificationsDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">{t("settings.enableNotifications")}</p>
              <p className="text-sm text-muted-foreground">{t("settings.enableNotificationsDesc")}</p>
            </div>
            <Switch
              checked={settings.enableNotifications}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, enableNotifications: checked })
              }
            />
          </div>

          {settings.enableNotifications && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{t("settings.emailNotifications")}</p>
                  <p className="text-sm text-muted-foreground">{t("settings.emailNotificationsDesc")}</p>
                </div>
                <Switch
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, emailNotifications: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{t("settings.smsNotifications")}</p>
                  <p className="text-sm text-muted-foreground">{t("settings.smsNotificationsDesc")}</p>
                </div>
                <Switch
                  checked={settings.smsNotifications}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, smsNotifications: checked })
                  }
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            {t("settings.security")}
          </CardTitle>
          <CardDescription>{t("settings.securityDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">{t("settings.twoFactor")}</p>
              <p className="text-sm text-muted-foreground">{t("settings.twoFactorDesc")}</p>
            </div>
            <Switch
              checked={settings.enableTwoFactor}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, enableTwoFactor: checked })
              }
            />
          </div>

          <div className="border-t pt-4">
            <p className="font-semibold mb-3">{t("settings.changePassword")}</p>
            <Button variant="outline">{t("settings.changePassword")}</Button>
          </div>
        </CardContent>
      </Card>

      {/* Backup Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            {t("settings.backup")}
          </CardTitle>
          <CardDescription>{t("settings.backupDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">{t("settings.autoBackup")}</p>
              <p className="text-sm text-muted-foreground">{t("settings.autoBackupDesc")}</p>
            </div>
            <Switch
              checked={settings.autoBackup}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, autoBackup: checked })
              }
            />
          </div>

          {settings.autoBackup && (
            <div>
              <label className="text-sm font-semibold">{t("settings.backupFrequency")}</label>
              <Select value={settings.backupFrequency} onValueChange={(value) =>
                setSettings({ ...settings, backupFrequency: value })
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">{t("settings.daily")}</SelectItem>
                  <SelectItem value="weekly">{t("settings.weekly")}</SelectItem>
                  <SelectItem value="monthly">{t("settings.monthly")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="border-t pt-4">
            <p className="font-semibold mb-3">{t("settings.manualBackup")}</p>
            <Button variant="outline">{t("settings.backupNow")}</Button>
          </div>
        </CardContent>
      </Card>

      {/* User Account */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.account")}</CardTitle>
          <CardDescription>{t("settings.accountDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold">{t("settings.name")}</label>
              <Input value={user?.name || ""} disabled />
            </div>
            <div>
              <label className="text-sm font-semibold">{t("settings.email")}</label>
              <Input value={user?.email || ""} disabled />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button variant="outline">{t("common.cancel")}</Button>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
          <Save className="w-4 h-4" />
          {t("common.save")}
        </Button>
      </div>
    </div>
  );
}
