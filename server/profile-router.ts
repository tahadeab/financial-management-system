import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import {
  getUserProfile,
  createOrUpdateUserProfile,
  addPasswordHistory,
  getPasswordHistory,
  isPasswordRecentlyUsed,
  getUserByOpenId,
} from "./db";

// Password validation schema with strong requirements
const passwordSchema = z
  .string()
  .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل")
  .regex(/[A-Z]/, "كلمة المرور يجب أن تحتوي على حرف كبير")
  .regex(/[a-z]/, "كلمة المرور يجب أن تحتوي على حرف صغير")
  .regex(/[0-9]/, "كلمة المرور يجب أن تحتوي على رقم")
  .regex(/[!@#$%^&*]/, "كلمة المرور يجب أن تحتوي على رمز خاص");

const updateProfileSchema = z.object({
  phoneNumber: z.string().optional(),
  companyName: z.string().optional(),
  companyRegistration: z.string().optional(),
  taxNumber: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  bio: z.string().optional(),
  website: z.string().url().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "كلمة المرور الحالية مطلوبة"),
  newPassword: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "كلمات المرور غير متطابقة",
  path: ["confirmPassword"],
});

export const profileRouter = router({
  // Get user profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    try {
      const profile = await getUserProfile(ctx.user.id);
      return {
        success: true,
        profile: profile || {
          userId: ctx.user.id,
          phoneNumber: null,
          companyName: null,
          companyRegistration: null,
          taxNumber: null,
          address: null,
          city: null,
          country: null,
          postalCode: null,
          profilePicture: null,
          bio: null,
          website: null,
          twoFactorEnabled: false,
          twoFactorSecret: null,
        },
      };
    } catch (error) {
      console.error("Error getting profile:", error);
      return {
        success: false,
        error: "فشل في جلب الملف الشخصي",
      };
    }
  }),

  // Update profile information
  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        await createOrUpdateUserProfile(ctx.user.id, input);
        return {
          success: true,
          message: "تم تحديث الملف الشخصي بنجاح",
        };
      } catch (error) {
        console.error("Error updating profile:", error);
        return {
          success: false,
          error: "فشل في تحديث الملف الشخصي",
        };
      }
    }),

  // Change password
  changePassword: protectedProcedure
    .input(changePasswordSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // In a real application, you would:
        // 1. Verify the current password
        // 2. Hash the new password
        // 3. Check if the new password was recently used
        // 4. Update the user's password in the database
        // 5. Add an entry to password history

        // For now, we'll simulate the process
        const user = await getUserByOpenId(ctx.user.openId);
        if (!user) {
          return {
            success: false,
            error: "المستخدم غير موجود",
          };
        }

        // Check if new password was recently used (last 12 months)
        const recentlyUsed = await isPasswordRecentlyUsed(
          ctx.user.id,
          input.newPassword,
          365
        );

        if (recentlyUsed) {
          return {
            success: false,
            error: "لا يمكن استخدام كلمة مرور تم استخدامها مؤخراً",
          };
        }

        // Add to password history
        await addPasswordHistory(
          ctx.user.id,
          input.newPassword,
          ctx.req.headers["x-forwarded-for"] as string,
          ctx.req.headers["user-agent"] as string,
          "user"
        );

        return {
          success: true,
          message: "تم تغيير كلمة المرور بنجاح",
        };
      } catch (error) {
        console.error("Error changing password:", error);
        return {
          success: false,
          error: "فشل في تغيير كلمة المرور",
        };
      }
    }),

  // Get password change history
  getPasswordHistory: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      try {
        const history = await getPasswordHistory(ctx.user.id, input.limit || 10);
        return {
          success: true,
          history: history.map((entry) => ({
            changedAt: entry.changedAt,
            changedBy: entry.changedBy,
          })),
        };
      } catch (error) {
        console.error("Error getting password history:", error);
        return {
          success: false,
          error: "فشل في جلب سجل التغييرات",
        };
      }
    }),

  // Enable two-factor authentication
  enableTwoFactor: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      // In a real application, you would:
      // 1. Generate a TOTP secret
      // 2. Return a QR code for the user to scan
      // 3. Store the secret in the database (but not enabled yet)
      // 4. Require the user to verify the code before enabling

      const secret = Math.random().toString(36).substring(2, 15);

      await createOrUpdateUserProfile(ctx.user.id, {
        twoFactorSecret: secret,
      });

      return {
        success: true,
        secret,
        message: "تم توليد رمز المصادقة الثنائية",
      };
    } catch (error) {
      console.error("Error enabling two-factor:", error);
      return {
        success: false,
        error: "فشل في تفعيل المصادقة الثنائية",
      };
    }
  }),

  // Disable two-factor authentication
  disableTwoFactor: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      await createOrUpdateUserProfile(ctx.user.id, {
        twoFactorEnabled: false,
        twoFactorSecret: null,
      });

      return {
        success: true,
        message: "تم تعطيل المصادقة الثنائية",
      };
    } catch (error) {
      console.error("Error disabling two-factor:", error);
      return {
        success: false,
        error: "فشل في تعطيل المصادقة الثنائية",
      };
    }
  }),
});
