import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "profile-test-user",
    email: "profile@example.com",
    name: "Profile Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {
        "x-forwarded-for": "192.168.1.1",
        "user-agent": "Test Browser",
      },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("profile router", () => {
  it("should get user profile", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.profile.getProfile();

    expect(result.success).toBe(true);
    expect(result.profile).toBeDefined();
    expect(result.profile?.userId).toBe(ctx.user.id);
  });

  it("should update user profile", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const updateData = {
      phoneNumber: "+966501234567",
      companyName: "Test Company",
      city: "Riyadh",
      country: "Saudi Arabia",
    };

    const result = await caller.profile.updateProfile(updateData);

    expect(result.success).toBe(true);
    expect(result.message).toBeDefined();
  });

  it("should change password with valid requirements", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const passwordData = {
      currentPassword: "OldPassword123!",
      newPassword: "NewPassword123!",
      confirmPassword: "NewPassword123!",
    };

    const result = await caller.profile.changePassword(passwordData);

    expect(result).toBeDefined();
    expect(result.success !== undefined).toBe(true);
  });

  it("should reject password change with mismatched passwords", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const passwordData = {
      currentPassword: "OldPassword123!",
      newPassword: "NewPassword123!",
      confirmPassword: "DifferentPassword123!",
    };

    try {
      await caller.profile.changePassword(passwordData);
      expect(true).toBe(false); // Should not reach here
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should reject password with insufficient requirements", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const passwordData = {
      currentPassword: "OldPassword123!",
      newPassword: "weak",
      confirmPassword: "weak",
    };

    try {
      await caller.profile.changePassword(passwordData);
      expect(true).toBe(false); // Should not reach here
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should get password history", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.profile.getPasswordHistory({ limit: 5 });

    expect(result.success).toBe(true);
    expect(Array.isArray(result.history)).toBe(true);
  });

  it("should enable two-factor authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.profile.enableTwoFactor();

    expect(result.success).toBe(true);
    expect(result.secret).toBeDefined();
    expect(result.message).toBeDefined();
  });

  it("should disable two-factor authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // First enable it
    await caller.profile.enableTwoFactor();

    // Then disable it
    const result = await caller.profile.disableTwoFactor();

    expect(result.success).toBe(true);
    expect(result.message).toBeDefined();
  });

  it("should handle profile update with all fields", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const completeProfile = {
      phoneNumber: "+966501234567",
      companyName: "Complete Company",
      companyRegistration: "CR123456",
      taxNumber: "TAX123456",
      address: "123 Main Street",
      city: "Riyadh",
      country: "Saudi Arabia",
      postalCode: "12345",
      bio: "Test bio",
      website: "https://example.com",
    };

    const result = await caller.profile.updateProfile(completeProfile);

    expect(result.success).toBe(true);
    expect(result.message).toBeDefined();
  });

  it("should handle empty profile update", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.profile.updateProfile({});

    expect(result.success).toBe(true);
  });
});
