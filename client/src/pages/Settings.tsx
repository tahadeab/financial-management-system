import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Settings() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{t("settings.title")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("messages.noData")}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">{t("messages.emptyList")}</p>
        </CardContent>
      </Card>
    </div>
  );
}
