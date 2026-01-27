import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Copy, Download, AlertCircle, CheckCircle2, Shield, Key } from "lucide-react";
import { toast } from "sonner";

export function TwoFactorAuthSettings() {
  const { t, language } = useLanguage();
  const [showSetupDialog, setShowSetupDialog] = useState(false);
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [showBackupCodesDialog, setShowBackupCodesDialog] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);

  // Queries
  const { data: twoFaStatus, isLoading: statusLoading, refetch: refetchStatus } = trpc.twoFactorAuth.getStatus.useQuery();
  const { data: backupCodes, isLoading: codesLoading } = trpc.twoFactorAuth.getBackupCodes.useQuery();
  const { data: loginAttempts, isLoading: attemptsLoading } = trpc.twoFactorAuth.getLoginAttempts.useQuery({ limit: 5 });

  // Mutations
  const generateSecretMutation = trpc.twoFactorAuth.generateSecret.useMutation({
    onSuccess: (data) => {
      setQrCode(data.qrCode);
      setSecret(data.secret);
    },
    onError: () => {
      toast.error(t("twoFactorAuth.setupFailed"));
    },
  });

  const verifyMutation = trpc.twoFactorAuth.verify.useMutation({
    onSuccess: () => {
      toast.success(t("twoFactorAuth.setupSuccess"));
      setShowSetupDialog(false);
      setVerificationCode("");
      setQrCode(null);
      setSecret(null);
      refetchStatus();
    },
    onError: () => {
      toast.error(t("twoFactorAuth.invalidCode"));
    },
  });

  const disableMutation = trpc.twoFactorAuth.disable.useMutation({
    onSuccess: () => {
      toast.success(t("twoFactorAuth.disableSuccess"));
      setShowDisableDialog(false);
      refetchStatus();
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const handleGenerateSecret = async () => {
    generateSecretMutation.mutate();
  };

  const handleVerify = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error(t("twoFactorAuth.invalidCode"));
      return;
    }
    setIsVerifying(true);
    try {
      verifyMutation.mutate({ code: verificationCode });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDisable = async () => {
    disableMutation.mutate({ password: "" });
  };

  const handleCopyBackupCodes = () => {
    if (backupCodes) {
      const codesText = backupCodes.map((c) => c.code).join("\n");
      navigator.clipboard.writeText(codesText);
      toast.success(t("twoFactorAuth.copyBackupCodes"));
    }
  };

  const handleDownloadBackupCodes = () => {
    if (backupCodes) {
      const codesText = backupCodes.map((c) => c.code).join("\n");
      const element = document.createElement("a");
      element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(codesText));
      element.setAttribute("download", "backup-codes.txt");
      element.style.display = "none";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success(t("twoFactorAuth.downloadBackupCodes"));
    }
  };

  if (statusLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 2FA Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            {t("twoFactorAuth.title")}
          </CardTitle>
          <CardDescription>{t("twoFactorAuth.description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-3">
              {twoFaStatus?.isEnabled ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-semibold">{t("twoFactorAuth.enabled")}</p>
                    <p className="text-sm text-muted-foreground">
                      {t("twoFactorAuth.verifiedAt")}: {twoFaStatus?.verifiedAt ? new Date(twoFaStatus.verifiedAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US") : "-"}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <div>
                    <p className="font-semibold">{t("twoFactorAuth.disabled")}</p>
                    <p className="text-sm text-muted-foreground">{t("twoFactorAuth.setupDescription")}</p>
                  </div>
                </>
              )}
            </div>
            {twoFaStatus?.isEnabled ? (
              <Button variant="destructive" onClick={() => setShowDisableDialog(true)}>
                {t("twoFactorAuth.disable")}
              </Button>
            ) : (
              <Button onClick={() => setShowSetupDialog(true)}>
                {t("twoFactorAuth.enable")}
              </Button>
            )}
          </div>

          {/* Backup Codes Section */}
          {twoFaStatus?.isEnabled && backupCodes && backupCodes.length > 0 && (
            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Key className="w-4 h-4" />
                {t("twoFactorAuth.backupCodes")}
              </h3>
              <Alert className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {t("twoFactorAuth.backupCodesDescription")}
                </AlertDescription>
              </Alert>
              <div className="space-y-2 mb-4">
                {backupCodes.map((code, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <code className="font-mono text-sm">{code.code}</code>
                    <Badge variant={code.isUsed ? "secondary" : "default"}>
                      {code.isUsed ? "Used" : "Available"}
                    </Badge>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyBackupCodes} className="gap-2">
                  <Copy className="w-4 h-4" />
                  {t("twoFactorAuth.copyBackupCodes")}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownloadBackupCodes} className="gap-2">
                  <Download className="w-4 h-4" />
                  {t("twoFactorAuth.downloadBackupCodes")}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Login Attempts */}
      {!attemptsLoading && loginAttempts && loginAttempts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("twoFactorAuth.loginAttempts")}</CardTitle>
            <CardDescription>Recent login activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loginAttempts.map((attempt, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">{attempt.email}</p>
                    <p className="text-xs text-muted-foreground">{attempt.ipAddress}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs">{new Date(attempt.attemptedAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US")}</p>
                    <Badge variant={attempt.success ? "default" : "destructive"} className="mt-1">
                      {attempt.success ? "Success" : "Failed"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Setup Dialog */}
      <Dialog open={showSetupDialog} onOpenChange={setShowSetupDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("twoFactorAuth.setup")}</DialogTitle>
            <DialogDescription>{t("twoFactorAuth.setupDescription")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {!qrCode ? (
              <Button onClick={handleGenerateSecret} disabled={generateSecretMutation.isPending} className="w-full gap-2">
                {generateSecretMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                {t("twoFactorAuth.scanQRCode")}
              </Button>
            ) : (
              <>
                <div className="flex justify-center p-4 bg-muted rounded-lg">
                  <img src={qrCode} alt="QR Code" className="w-48 h-48" />
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {t("twoFactorAuth.setupDescription")}
                  </AlertDescription>
                </Alert>

                <div>
                  <label className="text-sm font-semibold">{t("twoFactorAuth.verificationCode")}</label>
                  <Input
                    type="text"
                    placeholder="000000"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    maxLength={6}
                    className="text-center text-2xl tracking-widest"
                  />
                </div>

                {secret && (
                  <Alert>
                    <AlertDescription className="text-xs">
                      <p className="font-semibold mb-2">Manual Entry Key:</p>
                      <code className="break-all">{secret}</code>
                    </AlertDescription>
                  </Alert>
                )}
              </>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSetupDialog(false)}>
              {t("common.cancel")}
            </Button>
            {qrCode && (
              <Button onClick={handleVerify} disabled={isVerifying || verificationCode.length !== 6} className="gap-2">
                {isVerifying && <Loader2 className="w-4 h-4 animate-spin" />}
                {t("twoFactorAuth.verifyCode")}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Disable Dialog */}
      <Dialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("twoFactorAuth.disable")}</DialogTitle>
          </DialogHeader>

          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {t("twoFactorAuth.confirmDisable")}
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDisableDialog(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={handleDisable} disabled={disableMutation.isPending} className="gap-2">
              {disableMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {t("twoFactorAuth.disable")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
