import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Loader2, Smartphone, Globe, AlertTriangle, Clock, Trash2, LogOut, Shield, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export function SecurityDashboard() {
  const { t, language } = useLanguage();
  const [showRemoveDeviceDialog, setShowRemoveDeviceDialog] = useState(false);
  const [showTerminateSessionDialog, setShowTerminateSessionDialog] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState<number | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [showAllDevices, setShowAllDevices] = useState(false);
  const [showAllSessions, setShowAllSessions] = useState(false);
  const [showAllEvents, setShowAllEvents] = useState(false);

  // Queries
  const { data: trustedDevices, isLoading: devicesLoading, refetch: refetchDevices } = trpc.securityDashboard.getTrustedDevices.useQuery();
  const { data: activeSessions, isLoading: sessionsLoading, refetch: refetchSessions } = trpc.securityDashboard.getActiveSessions.useQuery();
  const { data: securityEvents, isLoading: eventsLoading, refetch: refetchEvents } = trpc.securityDashboard.getSecurityEvents.useQuery({ limit: 50 });
  const { data: loginHistory, isLoading: historyLoading } = trpc.securityDashboard.getLoginHistory.useQuery({ limit: 20 });
  const { data: unresolvedEvents } = trpc.securityDashboard.getUnresolvedSecurityEvents.useQuery();

  // Mutations
  const removeDeviceMutation = trpc.securityDashboard.removeTrustedDevice.useMutation({
    onSuccess: () => {
      toast.success(t("securityDashboard.deviceRemoved"));
      setShowRemoveDeviceDialog(false);
      setSelectedDeviceId(null);
      refetchDevices();
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const removeAllDevicesMutation = trpc.securityDashboard.removeAllTrustedDevices.useMutation({
    onSuccess: () => {
      toast.success(t("securityDashboard.allDevicesRemoved"));
      refetchDevices();
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const terminateSessionMutation = trpc.securityDashboard.terminateSession.useMutation({
    onSuccess: () => {
      toast.success(t("securityDashboard.sessionTerminated"));
      setShowTerminateSessionDialog(false);
      setSelectedSessionId(null);
      refetchSessions();
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const terminateAllSessionsMutation = trpc.securityDashboard.terminateAllSessions.useMutation({
    onSuccess: () => {
      toast.success(t("securityDashboard.allSessionsTerminated"));
      refetchSessions();
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const handleRemoveDevice = () => {
    if (selectedDeviceId) {
      removeDeviceMutation.mutate({ deviceId: selectedDeviceId });
    }
  };

  const handleTerminateSession = () => {
    if (selectedSessionId) {
      terminateSessionMutation.mutate({ sessionId: selectedSessionId });
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "destructive";
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      case "low":
        return "default";
      default:
        return "default";
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case "login_success":
        return "✅";
      case "login_failed":
        return "❌";
      case "device_added":
        return "📱";
      case "device_removed":
        return "🗑️";
      case "session_terminated":
        return "🔴";
      case "suspicious_activity":
        return "⚠️";
      default:
        return "📋";
    }
  };

  const displayedDevices = showAllDevices ? trustedDevices : trustedDevices?.slice(0, 5);
  const displayedSessions = showAllSessions ? activeSessions : activeSessions?.slice(0, 5);
  const displayedEvents = showAllEvents ? securityEvents : securityEvents?.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          {t("securityDashboard.title")}
        </h1>
        <p className="text-muted-foreground text-lg">{t("securityDashboard.description")}</p>
      </div>

      {/* Security Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("securityDashboard.trustedDevices")}</p>
                <p className="text-3xl font-bold">{trustedDevices?.length || 0}</p>
              </div>
              <Smartphone className="w-10 h-10 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("securityDashboard.activeSessions")}</p>
                <p className="text-3xl font-bold">{activeSessions?.length || 0}</p>
              </div>
              <Globe className="w-10 h-10 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("securityDashboard.unresolvedAlerts")}</p>
                <p className="text-3xl font-bold">{unresolvedEvents?.length || 0}</p>
              </div>
              <AlertTriangle className="w-10 h-10 text-red-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="devices" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="devices">{t("securityDashboard.devices")}</TabsTrigger>
          <TabsTrigger value="sessions">{t("securityDashboard.sessions")}</TabsTrigger>
          <TabsTrigger value="events">{t("securityDashboard.events")}</TabsTrigger>
          <TabsTrigger value="history">{t("securityDashboard.loginHistory")}</TabsTrigger>
        </TabsList>

        {/* Trusted Devices Tab */}
        <TabsContent value="devices">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                {t("securityDashboard.trustedDevices")}
              </CardTitle>
              <CardDescription>{t("securityDashboard.devicesDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {devicesLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : displayedDevices && displayedDevices.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {displayedDevices.map((device) => (
                      <div key={device.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition">
                        <div className="flex-1">
                          <p className="font-semibold">{device.deviceName}</p>
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p>📱 {device.deviceType} • {device.browser}</p>
                            <p>🖥️ {device.operatingSystem}</p>
                            <p>🌐 {device.ipAddress}</p>
                            <p>⏰ {new Date(device.lastUsedAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US")}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={device.isTrusted ? "default" : "secondary"}>
                            {device.isTrusted ? t("securityDashboard.trusted") : t("securityDashboard.pending")}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedDeviceId(device.id);
                              setShowRemoveDeviceDialog(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {trustedDevices && trustedDevices.length > 5 && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowAllDevices(!showAllDevices)}
                    >
                      {showAllDevices ? t("common.showLess") : t("common.showMore")}
                    </Button>
                  )}

                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={() => removeAllDevicesMutation.mutate()}
                    disabled={removeAllDevicesMutation.isPending}
                  >
                    {removeAllDevicesMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    {t("securityDashboard.removeAllDevices")}
                  </Button>
                </>
              ) : (
                <p className="text-center text-muted-foreground py-8">{t("securityDashboard.noDevices")}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Active Sessions Tab */}
        <TabsContent value="sessions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                {t("securityDashboard.activeSessions")}
              </CardTitle>
              <CardDescription>{t("securityDashboard.sessionsDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {sessionsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : displayedSessions && displayedSessions.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {displayedSessions.map((session) => (
                      <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition">
                        <div className="flex-1">
                          <p className="font-semibold">{session.browser}</p>
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p>🖥️ {session.operatingSystem}</p>
                            <p>🌐 {session.ipAddress}</p>
                            {session.location && <p>📍 {session.location}</p>}
                            <p>⏰ {new Date(session.lastActivityAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US")}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant="default">{t("securityDashboard.active")}</Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedSessionId(session.sessionId);
                              setShowTerminateSessionDialog(true);
                            }}
                          >
                            <LogOut className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {activeSessions && activeSessions.length > 5 && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowAllSessions(!showAllSessions)}
                    >
                      {showAllSessions ? t("common.showLess") : t("common.showMore")}
                    </Button>
                  )}

                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={() => terminateAllSessionsMutation.mutate()}
                    disabled={terminateAllSessionsMutation.isPending}
                  >
                    {terminateAllSessionsMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    {t("securityDashboard.terminateAllSessions")}
                  </Button>
                </>
              ) : (
                <p className="text-center text-muted-foreground py-8">{t("securityDashboard.noSessions")}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Events Tab */}
        <TabsContent value="events">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                {t("securityDashboard.securityEvents")}
              </CardTitle>
              <CardDescription>{t("securityDashboard.eventsDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {eventsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : displayedEvents && displayedEvents.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {displayedEvents.map((event) => (
                      <div key={event.id} className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-lg">{getEventIcon(event.eventType)}</span>
                            <p className="font-semibold capitalize">{event.eventType.replace(/_/g, " ")}</p>
                            <Badge variant={getSeverityColor(event.severity)}>
                              {event.severity.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{event.description}</p>
                          <div className="text-xs text-muted-foreground mt-2 space-y-1">
                            {event.ipAddress && <p>🌐 {event.ipAddress}</p>}
                            {event.deviceName && <p>📱 {event.deviceName}</p>}
                            <p>⏰ {new Date(event.createdAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US")}</p>
                          </div>
                        </div>
                        <Badge variant={event.isResolved ? "secondary" : "default"}>
                          {event.isResolved ? t("securityDashboard.resolved") : t("securityDashboard.unresolved")}
                        </Badge>
                      </div>
                    ))}
                  </div>

                  {securityEvents && securityEvents.length > 5 && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowAllEvents(!showAllEvents)}
                    >
                      {showAllEvents ? t("common.showLess") : t("common.showMore")}
                    </Button>
                  )}
                </>
              ) : (
                <p className="text-center text-muted-foreground py-8">{t("securityDashboard.noEvents")}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Login History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                {t("securityDashboard.loginHistory")}
              </CardTitle>
              <CardDescription>{t("securityDashboard.historyDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {historyLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : loginHistory && loginHistory.length > 0 ? (
                <div className="space-y-3">
                  {loginHistory.map((attempt, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">{attempt.success ? "✅" : "❌"}</span>
                          <p className="font-semibold">{attempt.email || "Unknown"}</p>
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p>🌐 {attempt.ipAddress}</p>
                          {attempt.failureReason && <p>⚠️ {attempt.failureReason}</p>}
                          <p>⏰ {new Date(attempt.attemptedAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US")}</p>
                        </div>
                      </div>
                      <Badge variant={attempt.success ? "default" : "destructive"}>
                        {attempt.success ? t("securityDashboard.success") : t("securityDashboard.failed")}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">{t("securityDashboard.noHistory")}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Remove Device Dialog */}
      <Dialog open={showRemoveDeviceDialog} onOpenChange={setShowRemoveDeviceDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("securityDashboard.removeDevice")}</DialogTitle>
          </DialogHeader>

          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {t("securityDashboard.removeDeviceWarning")}
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRemoveDeviceDialog(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveDevice}
              disabled={removeDeviceMutation.isPending}
              className="gap-2"
            >
              {removeDeviceMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {t("securityDashboard.removeDevice")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Terminate Session Dialog */}
      <Dialog open={showTerminateSessionDialog} onOpenChange={setShowTerminateSessionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("securityDashboard.terminateSession")}</DialogTitle>
          </DialogHeader>

          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {t("securityDashboard.terminateSessionWarning")}
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTerminateSessionDialog(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleTerminateSession}
              disabled={terminateSessionMutation.isPending}
              className="gap-2"
            >
              {terminateSessionMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {t("securityDashboard.terminateSession")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
