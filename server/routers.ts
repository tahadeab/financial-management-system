import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { exportRouter } from "./export-router";
import { notificationsRouter } from "./notifications-router";
import { profileRouter } from "./profile-router";

// ==================== VALIDATION SCHEMAS ====================

const accountSchema = z.object({
  nameAr: z.string().min(1, "Arabic name is required"),
  nameEn: z.string().min(1, "English name is required"),
  type: z.enum(["bank", "cash", "credit_card", "wallet", "other"]),
  initialBalance: z.number().int().default(0),
  currency: z.string().length(3).default("SAR"),
  notes: z.string().optional(),
});

const categorySchema = z.object({
  nameAr: z.string().min(1, "Arabic name is required"),
  nameEn: z.string().min(1, "English name is required"),
  type: z.enum(["expense", "income"]),
  colorCode: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  icon: z.string().optional(),
});

const transactionSchema = z.object({
  accountId: z.number().int().positive(),
  categoryId: z.number().int().positive(),
  type: z.enum(["expense", "income", "transfer"]),
  amount: z.number().int().positive(),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
  transactionDate: z.string().datetime(),
  paymentMethod: z.enum(["cash", "card", "bank_transfer", "check", "other"]),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

const debtSchema = z.object({
  creditorNameAr: z.string().min(1),
  creditorNameEn: z.string().min(1),
  type: z.enum(["payable", "receivable"]),
  totalAmount: z.number().int().positive(),
  dueDate: z.string().datetime().optional(),
  interestRate: z.number().optional(),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
  contactInfo: z.string().optional(),
});

const debtPaymentSchema = z.object({
  amount: z.number().int().positive(),
  paymentDate: z.string().datetime(),
  paymentMethod: z.enum(["cash", "card", "bank_transfer", "check", "other"]),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1),
  vendorNameAr: z.string().min(1),
  vendorNameEn: z.string().min(1),
  invoiceDate: z.string().datetime(),
  dueDate: z.string().datetime().optional(),
  totalAmount: z.number().int().positive(),
  taxAmount: z.number().int().optional(),
  discountAmount: z.number().int().optional(),
  fileUrl: z.string().url(),
  fileName: z.string().min(1),
  fileType: z.string().min(1),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
});

const settingsSchema = z.object({
  language: z.enum(["ar", "en"]),
  theme: z.enum(["light", "dark", "auto"]),
  currency: z.string().length(3),
  dateFormat: z.string(),
  timeFormat: z.string(),
  decimalPlaces: z.number().int().min(0).max(4),
  notificationsEnabled: z.boolean(),
  autoBackup: z.boolean(),
});

// ==================== ACCOUNT ROUTER ====================

const accountRouter = router({
  create: protectedProcedure
    .input(accountSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createAccount(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create account",
        });
      }
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getAccountsByUserId(ctx.user.id);
  }),

  get: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const account = await db.getAccountById(input.id, ctx.user.id);
      if (!account) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Account not found",
        });
      }
      return account;
    }),

  update: protectedProcedure
    .input(z.object({ id: z.number().int(), ...accountSchema.shape }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const account = await db.getAccountById(id, ctx.user.id);
      if (!account) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Account not found",
        });
      }
      await db.updateAccount(id, ctx.user.id, data);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const account = await db.getAccountById(input.id, ctx.user.id);
      if (!account) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Account not found",
        });
      }
      await db.deleteAccount(input.id, ctx.user.id);
      return { success: true };
    }),
});

// ==================== CATEGORY ROUTER ====================

const categoryRouter = router({
  create: protectedProcedure
    .input(categorySchema)
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createCategory(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create category",
        });
      }
    }),

  list: protectedProcedure
    .input(z.object({ type: z.enum(["expense", "income"]).optional() }))
    .query(async ({ ctx, input }) => {
      return await db.getCategoriesByUserId(ctx.user.id, input.type);
    }),

  get: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const category = await db.getCategoryById(input.id, ctx.user.id);
      if (!category) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Category not found",
        });
      }
      return category;
    }),

  update: protectedProcedure
    .input(z.object({ id: z.number().int(), ...categorySchema.shape }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const category = await db.getCategoryById(id, ctx.user.id);
      if (!category) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Category not found",
        });
      }
      await db.updateCategory(id, ctx.user.id, data);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const category = await db.getCategoryById(input.id, ctx.user.id);
      if (!category) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Category not found",
        });
      }
      await db.deleteCategory(input.id, ctx.user.id);
      return { success: true };
    }),
});

// ==================== TRANSACTION ROUTER ====================

const transactionRouter = router({
  create: protectedProcedure
    .input(transactionSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createTransaction(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create transaction",
        });
      }
    }),

  list: protectedProcedure
    .input(
      z.object({
        startDate: z.string().datetime().optional(),
        endDate: z.string().datetime().optional(),
        accountId: z.number().int().optional(),
        categoryId: z.number().int().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const filters = {
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        endDate: input.endDate ? new Date(input.endDate) : undefined,
        accountId: input.accountId,
        categoryId: input.categoryId,
      };
      return await db.getTransactionsByUserId(ctx.user.id, filters);
    }),

  get: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const transaction = await db.getTransactionById(input.id, ctx.user.id);
      if (!transaction) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Transaction not found",
        });
      }
      return transaction;
    }),

  update: protectedProcedure
    .input(z.object({ id: z.number().int(), ...transactionSchema.shape }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const transaction = await db.getTransactionById(id, ctx.user.id);
      if (!transaction) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Transaction not found",
        });
      }
      await db.updateTransaction(id, ctx.user.id, data);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const transaction = await db.getTransactionById(input.id, ctx.user.id);
      if (!transaction) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Transaction not found",
        });
      }
      await db.deleteTransaction(input.id, ctx.user.id);
      return { success: true };
    }),
});

// ==================== DEBT ROUTER ====================

const debtRouter = router({
  create: protectedProcedure
    .input(debtSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createDebt(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create debt",
        });
      }
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getDebtsByUserId(ctx.user.id);
  }),

  get: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const debt = await db.getDebtById(input.id, ctx.user.id);
      if (!debt) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Debt not found",
        });
      }
      return debt;
    }),

  update: protectedProcedure
    .input(z.object({ id: z.number().int(), ...debtSchema.shape }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const debt = await db.getDebtById(id, ctx.user.id);
      if (!debt) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Debt not found",
        });
      }
      await db.updateDebt(id, ctx.user.id, data);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const debt = await db.getDebtById(input.id, ctx.user.id);
      if (!debt) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Debt not found",
        });
      }
      await db.deleteDebt(input.id, ctx.user.id);
      return { success: true };
    }),

  addPayment: protectedProcedure
    .input(z.object({ debtId: z.number().int(), ...debtPaymentSchema.shape }))
    .mutation(async ({ ctx, input }) => {
      const { debtId, ...paymentData } = input;
      const debt = await db.getDebtById(debtId, ctx.user.id);
      if (!debt) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Debt not found",
        });
      }

      try {
        await db.createDebtPayment(ctx.user.id, debtId, paymentData);

        // Update debt status
        const newPaidAmount = debt.paidAmount + paymentData.amount;
        const newRemainingAmount = debt.totalAmount - newPaidAmount;
        let newStatus = debt.status;

        if (newRemainingAmount === 0) {
          newStatus = "paid";
        } else if (newRemainingAmount > 0) {
          newStatus = "partial";
        }

        await db.updateDebt(debtId, ctx.user.id, {
          ...debt,
          paidAmount: newPaidAmount,
          remainingAmount: newRemainingAmount,
          status: newStatus,
        });

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to add payment",
        });
      }
    }),

  getPayments: protectedProcedure
    .input(z.object({ debtId: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const debt = await db.getDebtById(input.debtId, ctx.user.id);
      if (!debt) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Debt not found",
        });
      }
      return await db.getDebtPaymentsByDebtId(input.debtId, ctx.user.id);
    }),
});

// ==================== INVOICE ROUTER ====================

const invoiceRouter = router({
  create: protectedProcedure
    .input(invoiceSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createInvoice(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create invoice",
        });
      }
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getInvoicesByUserId(ctx.user.id);
  }),

  get: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.id, ctx.user.id);
      if (!invoice) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invoice not found",
        });
      }
      return invoice;
    }),

  update: protectedProcedure
    .input(z.object({ id: z.number().int(), ...invoiceSchema.shape }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const invoice = await db.getInvoiceById(id, ctx.user.id);
      if (!invoice) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invoice not found",
        });
      }
      await db.updateInvoice(id, ctx.user.id, data);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const invoice = await db.getInvoiceById(input.id, ctx.user.id);
      if (!invoice) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invoice not found",
        });
      }
      await db.deleteInvoice(input.id, ctx.user.id);
      return { success: true };
    }),
});

// ==================== SETTINGS ROUTER ====================

const settingsRouter = router({
  get: protectedProcedure.query(async ({ ctx }) => {
    return await db.getSettingsByUserId(ctx.user.id);
  }),

  update: protectedProcedure
    .input(settingsSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        await db.createOrUpdateSettings(ctx.user.id, input);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update settings",
        });
      }
    }),
});

// ==================== DASHBOARD ROUTER ====================

const dashboardRouter = router({
  summary: protectedProcedure.query(async ({ ctx }) => {
    const totalBalance = await db.getTotalBalance(ctx.user.id);
    const totalDebt = await db.getTotalDebt(ctx.user.id);
    const accounts = await db.getAccountsByUserId(ctx.user.id);
    const debts = await db.getDebtsByUserId(ctx.user.id);

    return {
      totalBalance,
      totalDebt,
      accountsCount: accounts.length,
      debtsCount: debts.length,
      overdueDebts: debts.filter((d) => d.status === "overdue").length,
    };
  }),

  monthlyExpenses: protectedProcedure
    .input(
      z.object({
        year: z.number().int().min(2000),
        month: z.number().int().min(1).max(12),
      })
    )
    .query(async ({ ctx, input }) => {
      return await db.getMonthlyExpensesSummary(ctx.user.id, input.year, input.month);
    }),

  weeklyExpenses: protectedProcedure
    .input(
      z.object({
        startDate: z.string().datetime(),
        endDate: z.string().datetime(),
      })
    )
    .query(async ({ ctx, input }) => {
      return await db.getWeeklyExpensesSummary(
        ctx.user.id,
        new Date(input.startDate),
        new Date(input.endDate)
      );
    }),
});

// ==================== TWO-FACTOR AUTHENTICATION ROUTER ====================

const twoFactorAuthRouter = router({
  generateSecret: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const speakeasy = require("speakeasy");
      const qrcode = require("qrcode");

      const secret = speakeasy.generateSecret({
        name: `Financial Management (${ctx.user.email})`,
        issuer: "Financial Management System",
        length: 32,
      });

      await db.setupTwoFactorAuth(ctx.user.id, secret.base32);
      const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);

      return {
        secret: secret.base32,
        qrCode: qrCodeUrl,
      };
    } catch (error) {
      console.error("[2FA] Failed to generate secret:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to generate 2FA secret",
      });
    }
  }),

  verify: protectedProcedure
    .input(
      z.object({
        code: z.string().length(6).regex(/^\d{6}$/),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const speakeasy = require("speakeasy");
        const twoFaConfig = await db.getTwoFactorAuth(ctx.user.id);

        if (!twoFaConfig) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "2FA not configured",
          });
        }

        const verified = speakeasy.totp.verify({
          secret: twoFaConfig.secret,
          encoding: "base32",
          token: input.code,
          window: 2,
        });

        if (!verified) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid verification code",
          });
        }

        await db.enableTwoFactorAuth(ctx.user.id);

        const backupCodes = Array.from({ length: 10 }, () =>
          Math.random().toString(36).substring(2, 10).toUpperCase()
        );
        await db.addBackupCodes(ctx.user.id, backupCodes);

        return {
          success: true,
          backupCodes,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[2FA] Verification failed:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Verification failed",
        });
      }
    }),

  disable: protectedProcedure
    .input(
      z.object({
        password: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        await db.disableTwoFactorAuth(ctx.user.id);
        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[2FA] Disable failed:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to disable 2FA",
        });
      }
    }),

  getStatus: protectedProcedure.query(async ({ ctx }) => {
    try {
      const twoFaConfig = await db.getTwoFactorAuth(ctx.user.id);
      return {
        isEnabled: twoFaConfig?.isEnabled || false,
        method: twoFaConfig?.method || "totp",
        verifiedAt: twoFaConfig?.verifiedAt,
      };
    } catch (error) {
      console.error("[2FA] Failed to get status:", error);
      return {
        isEnabled: false,
        method: "totp",
        verifiedAt: null,
      };
    }
  }),

  getBackupCodes: protectedProcedure.query(async ({ ctx }) => {
    try {
      const codes = await db.getBackupCodes(ctx.user.id);
      return codes.map((c) => ({
        code: c.code,
        isUsed: c.isUsed,
        usedAt: c.usedAt,
      }));
    } catch (error) {
      console.error("[2FA] Failed to get backup codes:", error);
      return [];
    }
  }),

  useBackupCode: protectedProcedure
    .input(
      z.object({
        code: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const success = await db.useBackupCode(ctx.user.id, input.code);
        if (!success) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid or already used backup code",
          });
        }
        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[2FA] Backup code usage failed:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to use backup code",
        });
      }
    }),

  getLoginAttempts: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(100).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        return await db.getLoginAttempts(ctx.user.id, input.limit);
      } catch (error) {
        console.error("[2FA] Failed to get login attempts:", error);
        return [];
      }
    }),
});

// ==================== MAIN ROUTER ====================

// ==================== SECURITY DASHBOARD ROUTER ====================

const securityDashboardRouter = router({
  // Trusted Devices
  getTrustedDevices: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await db.getTrustedDevices(ctx.user.id);
    } catch (error) {
      console.error("[Security] Failed to get trusted devices:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to get trusted devices",
      });
    }
  }),

  removeTrustedDevice: protectedProcedure
    .input(z.object({ deviceId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.removeTrustedDevice(ctx.user.id, input.deviceId);
        await db.recordSecurityEvent({
          userId: ctx.user.id,
          eventType: "device_removed",
          severity: "medium",
          description: `Device removed from trusted devices`,
          ipAddress: ctx.req.ip,
          userAgent: ctx.req.headers["user-agent"],
        });
        return { success: true };
      } catch (error) {
        console.error("[Security] Failed to remove trusted device:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to remove trusted device",
        });
      }
    }),

  removeAllTrustedDevices: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      await db.removeAllTrustedDevices(ctx.user.id);
      await db.recordSecurityEvent({
        userId: ctx.user.id,
        eventType: "device_removed",
        severity: "high",
        description: `All trusted devices removed`,
        ipAddress: ctx.req.ip,
        userAgent: ctx.req.headers["user-agent"],
      });
      return { success: true };
    } catch (error) {
      console.error("[Security] Failed to remove all trusted devices:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to remove all trusted devices",
      });
    }
  }),

  // Active Sessions
  getActiveSessions: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await db.getActiveSessions(ctx.user.id);
    } catch (error) {
      console.error("[Security] Failed to get active sessions:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to get active sessions",
      });
    }
  }),

  terminateSession: protectedProcedure
    .input(z.object({ sessionId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.terminateSession(ctx.user.id, input.sessionId);
        await db.recordSecurityEvent({
          userId: ctx.user.id,
          eventType: "session_terminated",
          severity: "medium",
          description: `Session terminated`,
          ipAddress: ctx.req.ip,
          userAgent: ctx.req.headers["user-agent"],
        });
        return { success: true };
      } catch (error) {
        console.error("[Security] Failed to terminate session:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to terminate session",
        });
      }
    }),

  terminateAllSessions: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      await db.terminateAllSessions(ctx.user.id);
      await db.recordSecurityEvent({
        userId: ctx.user.id,
        eventType: "session_terminated",
        severity: "high",
        description: `All sessions terminated`,
        ipAddress: ctx.req.ip,
        userAgent: ctx.req.headers["user-agent"],
      });
      return { success: true };
    } catch (error) {
      console.error("[Security] Failed to terminate all sessions:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to terminate all sessions",
      });
    }
  }),

  // Security Events
  getSecurityEvents: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(50) }))
    .query(async ({ ctx, input }) => {
      try {
        return await db.getSecurityEvents(ctx.user.id, input.limit);
      } catch (error) {
        console.error("[Security] Failed to get security events:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get security events",
        });
      }
    }),

  getUnresolvedSecurityEvents: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await db.getUnresolvedSecurityEvents(ctx.user.id);
    } catch (error) {
      console.error("[Security] Failed to get unresolved events:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to get unresolved events",
      });
    }
  }),

  markEventAsResolved: protectedProcedure
    .input(z.object({ eventId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await db.markSecurityEventAsResolved(input.eventId);
        return { success: true };
      } catch (error) {
        console.error("[Security] Failed to mark event as resolved:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to mark event as resolved",
        });
      }
    }),

  getHighSeverityEvents: protectedProcedure
    .input(z.object({ days: z.number().int().min(1).default(7) }))
    .query(async ({ ctx, input }) => {
      try {
        return await db.getHighSeverityEvents(ctx.user.id, input.days);
      } catch (error) {
        console.error("[Security] Failed to get high severity events:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get high severity events",
        });
      }
    }),

  // Login History
  getLoginHistory: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(20) }))
    .query(async ({ ctx, input }) => {
      try {
        return await db.getLoginAttempts(ctx.user.id, input.limit);
      } catch (error) {
        console.error("[Security] Failed to get login history:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get login history",
        });
      }
    }),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  accounts: accountRouter,
  categories: categoryRouter,
  transactions: transactionRouter,
  debts: debtRouter,
  invoices: invoiceRouter,
  settings: settingsRouter,
  dashboard: dashboardRouter,
  export: exportRouter,
  notifications: notificationsRouter,
  profile: profileRouter,
  twoFactorAuth: twoFactorAuthRouter,
  securityDashboard: securityDashboardRouter,
});

export type AppRouter = typeof appRouter;
