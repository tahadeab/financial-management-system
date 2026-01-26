import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Lock, User, Shield, Eye, EyeOff } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const isArabic = language === "ar";

  // Queries and Mutations
  const { data: profileData, isLoading: profileLoading } = trpc.profile.getProfile.useQuery();
  const { data: passwordHistory } = trpc.profile.getPasswordHistory.useQuery({ limit: 5 });
  const updateProfileMutation = trpc.profile.updateProfile.useMutation();
  const changePasswordMutation = trpc.profile.changePassword.useMutation();
  const enableTwoFactorMutation = trpc.profile.enableTwoFactor.useMutation();
  const disableTwoFactorMutation = trpc.profile.disableTwoFactor.useMutation();

  // Form states
  const [personalInfo, setPersonalInfo] = useState({
    phoneNumber: profileData?.profile?.phoneNumber || "",
    companyName: profileData?.profile?.companyName || "",
    companyRegistration: profileData?.profile?.companyRegistration || "",
    taxNumber: profileData?.profile?.taxNumber || "",
    address: profileData?.profile?.address || "",
    city: profileData?.profile?.city || "",
    country: profileData?.profile?.country || "",
    postalCode: profileData?.profile?.postalCode || "",
    bio: profileData?.profile?.bio || "",
    website: profileData?.profile?.website || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Handlers
  const handlePersonalInfoChange = (field: string, value: string) => {
    setPersonalInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdateProfile = async () => {
    try {
      const result = await updateProfileMutation.mutateAsync(personalInfo);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error(isArabic ? "فشل في تحديث الملف الشخصي" : "Failed to update profile");
    }
  };

  const handleChangePassword = async () => {
    try {
      const result = await changePasswordMutation.mutateAsync(passwordForm);
      if (result.success) {
        toast.success(result.message);
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error(isArabic ? "فشل في تغيير كلمة المرور" : "Failed to change password");
    }
  };

  const handleEnableTwoFactor = async () => {
    try {
      const result = await enableTwoFactorMutation.mutateAsync();
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error(isArabic ? "فشل في تفعيل المصادقة الثنائية" : "Failed to enable two-factor");
    }
  };

  const handleDisableTwoFactor = async () => {
    try {
      const result = await disableTwoFactorMutation.mutateAsync();
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error(isArabic ? "فشل في تعطيل المصادقة الثنائية" : "Failed to disable two-factor");
    }
  };

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {isArabic ? "الملف الشخصي" : "My Profile"}
          </h1>
          <p className="text-gray-500">
            {isArabic ? "إدارة معلوماتك الشخصية وإعدادات الأمان" : "Manage your personal information and security settings"}
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personal" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">{isArabic ? "البيانات الشخصية" : "Personal Info"}</span>
            </TabsTrigger>
            <TabsTrigger value="password" className="flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span className="hidden sm:inline">{isArabic ? "كلمة المرور" : "Password"}</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">{isArabic ? "الأمان" : "Security"}</span>
            </TabsTrigger>
          </TabsList>

          {/* Personal Information Tab */}
          <TabsContent value="personal" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{isArabic ? "البيانات الشخصية" : "Personal Information"}</CardTitle>
                <CardDescription>
                  {isArabic ? "تحديث معلومات حسابك الشخصية" : "Update your personal account information"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* User Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>{isArabic ? "الاسم" : "Name"}</Label>
                    <Input value={user?.name || ""} disabled className="bg-gray-100" />
                  </div>
                  <div>
                    <Label>{isArabic ? "البريد الإلكتروني" : "Email"}</Label>
                    <Input value={user?.email || ""} disabled className="bg-gray-100" />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-4">
                    {isArabic ? "معلومات الاتصال" : "Contact Information"}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>{isArabic ? "رقم الهاتف" : "Phone Number"}</Label>
                      <Input
                        value={personalInfo.phoneNumber}
                        onChange={(e) => handlePersonalInfoChange("phoneNumber", e.target.value)}
                        placeholder={isArabic ? "أدخل رقم الهاتف" : "Enter phone number"}
                      />
                    </div>
                    <div>
                      <Label>{isArabic ? "الموقع الإلكتروني" : "Website"}</Label>
                      <Input
                        value={personalInfo.website}
                        onChange={(e) => handlePersonalInfoChange("website", e.target.value)}
                        placeholder={isArabic ? "https://example.com" : "https://example.com"}
                        type="url"
                      />
                    </div>
                  </div>
                </div>

                {/* Company Information */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-4">
                    {isArabic ? "معلومات الشركة" : "Company Information"}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>{isArabic ? "اسم الشركة" : "Company Name"}</Label>
                      <Input
                        value={personalInfo.companyName}
                        onChange={(e) => handlePersonalInfoChange("companyName", e.target.value)}
                        placeholder={isArabic ? "أدخل اسم الشركة" : "Enter company name"}
                      />
                    </div>
                    <div>
                      <Label>{isArabic ? "رقم التسجيل" : "Registration Number"}</Label>
                      <Input
                        value={personalInfo.companyRegistration}
                        onChange={(e) => handlePersonalInfoChange("companyRegistration", e.target.value)}
                        placeholder={isArabic ? "أدخل رقم التسجيل" : "Enter registration number"}
                      />
                    </div>
                    <div>
                      <Label>{isArabic ? "رقم الضريبة" : "Tax Number"}</Label>
                      <Input
                        value={personalInfo.taxNumber}
                        onChange={(e) => handlePersonalInfoChange("taxNumber", e.target.value)}
                        placeholder={isArabic ? "أدخل رقم الضريبة" : "Enter tax number"}
                      />
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-4">
                    {isArabic ? "معلومات العنوان" : "Address Information"}
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <Label>{isArabic ? "العنوان" : "Address"}</Label>
                      <Input
                        value={personalInfo.address}
                        onChange={(e) => handlePersonalInfoChange("address", e.target.value)}
                        placeholder={isArabic ? "أدخل العنوان" : "Enter address"}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>{isArabic ? "المدينة" : "City"}</Label>
                        <Input
                          value={personalInfo.city}
                          onChange={(e) => handlePersonalInfoChange("city", e.target.value)}
                          placeholder={isArabic ? "المدينة" : "City"}
                        />
                      </div>
                      <div>
                        <Label>{isArabic ? "الدولة" : "Country"}</Label>
                        <Input
                          value={personalInfo.country}
                          onChange={(e) => handlePersonalInfoChange("country", e.target.value)}
                          placeholder={isArabic ? "الدولة" : "Country"}
                        />
                      </div>
                      <div>
                        <Label>{isArabic ? "الرمز البريدي" : "Postal Code"}</Label>
                        <Input
                          value={personalInfo.postalCode}
                          onChange={(e) => handlePersonalInfoChange("postalCode", e.target.value)}
                          placeholder={isArabic ? "الرمز البريدي" : "Postal code"}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div className="border-t pt-4">
                  <Label>{isArabic ? "السيرة الذاتية" : "Bio"}</Label>
                  <textarea
                    value={personalInfo.bio}
                    onChange={(e) => handlePersonalInfoChange("bio", e.target.value)}
                    placeholder={isArabic ? "أخبرنا عن نفسك" : "Tell us about yourself"}
                    className="w-full p-2 border rounded-md"
                    rows={4}
                  />
                </div>

                {/* Save Button */}
                <Button
                  onClick={handleUpdateProfile}
                  disabled={updateProfileMutation.isPending}
                  className="w-full"
                >
                  {updateProfileMutation.isPending
                    ? isArabic ? "جاري التحديث..." : "Updating..."
                    : isArabic ? "حفظ التغييرات" : "Save Changes"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Password Tab */}
          <TabsContent value="password" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{isArabic ? "تغيير كلمة المرور" : "Change Password"}</CardTitle>
                <CardDescription>
                  {isArabic ? "تحديث كلمة المرور الخاصة بك بانتظام" : "Update your password regularly for security"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Password Requirements */}
                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <p className="font-semibold mb-2 text-sm">
                    {isArabic ? "متطلبات كلمة المرور:" : "Password Requirements:"}
                  </p>
                  <ul className="text-sm space-y-1">
                    <li>✓ {isArabic ? "8 أحرف على الأقل" : "At least 8 characters"}</li>
                    <li>✓ {isArabic ? "حرف كبير واحد على الأقل" : "At least one uppercase letter"}</li>
                    <li>✓ {isArabic ? "حرف صغير واحد على الأقل" : "At least one lowercase letter"}</li>
                    <li>✓ {isArabic ? "رقم واحد على الأقل" : "At least one number"}</li>
                    <li>✓ {isArabic ? "رمز خاص واحد على الأقل" : "At least one special character (!@#$%^&*)"}</li>
                  </ul>
                </div>

                {/* Current Password */}
                <div>
                  <Label>{isArabic ? "كلمة المرور الحالية" : "Current Password"}</Label>
                  <div className="relative">
                    <Input
                      type={showPasswords.current ? "text" : "password"}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                      placeholder={isArabic ? "أدخل كلمة المرور الحالية" : "Enter current password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords((prev) => ({ ...prev, current: !prev.current }))}
                      className="absolute right-3 top-3"
                    >
                      {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <Label>{isArabic ? "كلمة المرور الجديدة" : "New Password"}</Label>
                  <div className="relative">
                    <Input
                      type={showPasswords.new ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                      placeholder={isArabic ? "أدخل كلمة المرور الجديدة" : "Enter new password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords((prev) => ({ ...prev, new: !prev.new }))}
                      className="absolute right-3 top-3"
                    >
                      {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <Label>{isArabic ? "تأكيد كلمة المرور" : "Confirm Password"}</Label>
                  <div className="relative">
                    <Input
                      type={showPasswords.confirm ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder={isArabic ? "أعد إدخال كلمة المرور" : "Re-enter password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                      className="absolute right-3 top-3"
                    >
                      {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Change Password Button */}
                <Button
                  onClick={handleChangePassword}
                  disabled={changePasswordMutation.isPending}
                  className="w-full"
                >
                  {changePasswordMutation.isPending
                    ? isArabic ? "جاري التغيير..." : "Changing..."
                    : isArabic ? "تغيير كلمة المرور" : "Change Password"}
                </Button>
              </CardContent>
            </Card>

            {/* Password History */}
            {passwordHistory?.history && passwordHistory.history.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>{isArabic ? "سجل التغييرات" : "Change History"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {passwordHistory.history.map((entry, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm">
                          {new Date(entry.changedAt).toLocaleDateString(isArabic ? "ar-SA" : "en-US")}
                        </span>
                        <span className="text-xs text-gray-500">
                          {entry.changedBy === "user" 
                            ? (isArabic ? "من قبل المستخدم" : "By user")
                            : (isArabic ? "من قبل الإدارة" : "By admin")}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{isArabic ? "إعدادات الأمان" : "Security Settings"}</CardTitle>
                <CardDescription>
                  {isArabic ? "تحسين أمان حسابك" : "Enhance your account security"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Two-Factor Authentication */}
                <div className="border p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">
                        {isArabic ? "المصادقة الثنائية" : "Two-Factor Authentication"}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {isArabic 
                          ? "أضف طبقة أمان إضافية لحسابك"
                          : "Add an extra layer of security to your account"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {profileData?.profile?.twoFactorEnabled ? (
                        <Button
                          variant="destructive"
                          onClick={handleDisableTwoFactor}
                          disabled={disableTwoFactorMutation.isPending}
                        >
                          {isArabic ? "تعطيل" : "Disable"}
                        </Button>
                      ) : (
                        <Button
                          onClick={handleEnableTwoFactor}
                          disabled={enableTwoFactorMutation.isPending}
                        >
                          {isArabic ? "تفعيل" : "Enable"}
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-green-50 rounded text-sm">
                    {profileData?.profile?.twoFactorEnabled
                      ? isArabic ? "✓ المصادقة الثنائية مفعلة" : "✓ Two-factor authentication is enabled"
                      : isArabic ? "✗ المصادقة الثنائية غير مفعلة" : "✗ Two-factor authentication is disabled"}
                  </div>
                </div>

                {/* Login Activity */}
                <div className="border p-4 rounded-lg">
                  <h3 className="font-semibold mb-4">
                    {isArabic ? "آخر تسجيل دخول" : "Last Login"}
                  </h3>
                  <div className="text-sm">
                    <p>{new Date(user?.lastSignedIn || "").toLocaleString(isArabic ? "ar-SA" : "en-US")}</p>
                  </div>
                </div>

                {/* Account Status */}
                <div className="border p-4 rounded-lg">
                  <h3 className="font-semibold mb-4">
                    {isArabic ? "حالة الحساب" : "Account Status"}
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">{isArabic ? "الدور:" : "Role:"}</span>
                      <span className="ms-2 px-2 py-1 bg-blue-100 rounded text-blue-800">
                        {user?.role === "admin" ? (isArabic ? "مسؤول" : "Administrator") : (isArabic ? "مستخدم" : "User")}
                      </span>
                    </p>
                    <p>
                      <span className="font-medium">{isArabic ? "تاريخ الإنشاء:" : "Created:"}</span>
                      <span className="ms-2">{new Date(user?.createdAt || "").toLocaleDateString(isArabic ? "ar-SA" : "en-US")}</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
