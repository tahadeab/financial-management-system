import { protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const notificationsRouter = router({
  /**
   * Get due debts notifications
   */
  getDueDebtsNotifications: protectedProcedure.query(async ({ ctx }) => {
    try {
      const debts = await db.getDebtsByUserId(ctx.user!.id);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Filter debts that are due soon (within 7 days)
      const dueDebts = debts.filter((d: any) => {
        if (!d.dueDate) return false;
        const dueDate = new Date(d.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntilDue >= 0 && daysUntilDue <= 7;
      });

      return {
        success: true,
        notifications: dueDebts.map((d: any) => ({
          id: `debt-${d.id}`,
          type: "debt_due",
          title: "دين مستحق قريباً",
          message: `الدين "${d.creditorNameAr || d.creditorNameEn}" بقيمة ${d.totalAmount} SAR سيستحق قريباً`,
          severity: "warning",
          data: {
            debtId: d.id,
            amount: d.totalAmount,
            dueDate: d.dueDate,
          },
        })),
        count: dueDebts.length,
      };
    } catch (error) {
      throw new Error(`Failed to get due debts notifications: ${error}`);
    }
  }),

  /**
   * Get budget exceeded notifications
   */
  getBudgetExceededNotifications: protectedProcedure.query(async ({ ctx }) => {
    try {
      const transactions = await db.getTransactionsByUserId(ctx.user!.id);
      const categories = await db.getCategoriesByUserId(ctx.user!.id);

      // Get current month transactions
      const today = new Date();
      const currentMonth = today.getMonth() + 1;
      const currentYear = today.getFullYear();

      const monthTransactions = transactions.filter((t: any) => {
        const date = new Date(t.transactionDate);
        return date.getMonth() + 1 === currentMonth && date.getFullYear() === currentYear;
      });

      // Group by category and check if exceeded (assuming 1000 SAR budget per category)
      const budgetLimit = 1000;
      const notifications: any[] = [];

      categories.forEach((cat: any) => {
        const categoryTransactions = monthTransactions.filter(
          (t: any) => t.categoryId === cat.id && t.type === "expense"
        );
        const total = categoryTransactions.reduce((sum: number, t: any) => sum + t.amount, 0);

        if (total > budgetLimit) {
          notifications.push({
            id: `budget-${cat.id}`,
            type: "budget_exceeded",
            title: "الميزانية تم تجاوزها",
            message: `فئة "${cat.nameAr || cat.nameEn}" تجاوزت الميزانية بمبلغ ${total - budgetLimit} SAR`,
            severity: "error",
            data: {
              categoryId: cat.id,
              spent: total,
              limit: budgetLimit,
              exceeded: total - budgetLimit,
            },
          });
        }
      });

      return {
        success: true,
        notifications,
        count: notifications.length,
      };
    } catch (error) {
      throw new Error(`Failed to get budget exceeded notifications: ${error}`);
    }
  }),

  /**
   * Get low balance notifications
   */
  getLowBalanceNotifications: protectedProcedure.query(async ({ ctx }) => {
    try {
      const accounts = await db.getAccountsByUserId(ctx.user!.id);
      const lowBalanceThreshold = 500; // SAR

      const notifications = accounts
        .filter((a: any) => (a.balance || 0) < lowBalanceThreshold)
        .map((a: any) => ({
          id: `balance-${a.id}`,
          type: "low_balance",
          title: "رصيد منخفض",
          message: `حسابك "${a.nameAr || a.nameEn}" الرصيد الحالي ${a.balance || 0} SAR`,
          severity: "info",
          data: {
            accountId: a.id,
            balance: a.balance || 0,
            threshold: lowBalanceThreshold,
          },
        }));

      return {
        success: true,
        notifications,
        count: notifications.length,
      };
    } catch (error) {
      throw new Error(`Failed to get low balance notifications: ${error}`);
    }
  }),

  /**
   * Get all notifications
   */
  getAllNotifications: protectedProcedure.query(async ({ ctx }) => {
    try {
      const dueDebtsResult = await db.getDebtsByUserId(ctx.user!.id);
      const transactionsResult = await db.getTransactionsByUserId(ctx.user!.id);
      const accountsResult = await db.getAccountsByUserId(ctx.user!.id);
      const categoriesResult = await db.getCategoriesByUserId(ctx.user!.id);

      const allNotifications: any[] = [];

      // Due debts
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const dueDebts = dueDebtsResult.filter((d: any) => {
        if (!d.dueDate) return false;
        const dueDate = new Date(d.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntilDue >= 0 && daysUntilDue <= 7;
      });

      dueDebts.forEach((d: any) => {
        allNotifications.push({
          id: `debt-${d.id}`,
          type: "debt_due",
          title: "دين مستحق قريباً",
          message: `الدين "${d.creditorNameAr || d.creditorNameEn}" بقيمة ${d.totalAmount} SAR سيستحق قريباً`,
          severity: "warning",
          timestamp: new Date().toISOString(),
        });
      });

      // Low balance
      const lowBalanceThreshold = 500;
      accountsResult
        .filter((a: any) => (a.balance || 0) < lowBalanceThreshold)
        .forEach((a: any) => {
          allNotifications.push({
            id: `balance-${a.id}`,
            type: "low_balance",
            title: "رصيد منخفض",
            message: `حسابك "${a.nameAr || a.nameEn}" الرصيد الحالي ${a.balance || 0} SAR`,
            severity: "info",
            timestamp: new Date().toISOString(),
          });
        });

      return {
        success: true,
        notifications: allNotifications,
        count: allNotifications.length,
        summary: {
          warnings: allNotifications.filter((n) => n.severity === "warning").length,
          errors: allNotifications.filter((n) => n.severity === "error").length,
          info: allNotifications.filter((n) => n.severity === "info").length,
        },
      };
    } catch (error) {
      throw new Error(`Failed to get all notifications: ${error}`);
    }
  }),

  /**
   * Mark notification as read
   */
  markAsRead: protectedProcedure
    .input(
      z.object({
        notificationId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // In a real app, this would update a notifications table
        // For now, we just return success
        return {
          success: true,
          message: "Notification marked as read",
        };
      } catch (error) {
        throw new Error(`Failed to mark notification as read: ${error}`);
      }
    }),
});
