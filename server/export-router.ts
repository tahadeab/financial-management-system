import { protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const exportRouter = router({
  /**
   * Get transactions for export
   */
  getTransactionsForExport: protectedProcedure
    .input(
      z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        accountId: z.number().optional(),
        categoryId: z.number().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        // Get transactions based on filters
        const transactions = await db.getTransactionsByUserId(ctx.user!.id);

        // Filter transactions
        let filtered: any[] = transactions;
        if (input.startDate) {
          filtered = filtered.filter(
            (t: any) => new Date(t.transactionDate) >= new Date(input.startDate!)
          );
        }
        if (input.endDate) {
          filtered = filtered.filter(
            (t: any) => new Date(t.transactionDate) <= new Date(input.endDate!)
          );
        }
        if (input.accountId) {
          filtered = filtered.filter((t: any) => t.accountId === input.accountId);
        }
        if (input.categoryId) {
          filtered = filtered.filter((t: any) => t.categoryId === input.categoryId);
        }

        // Prepare data for export
        const exportData = filtered.map((t: any) => ({
          date: new Date(t.transactionDate).toLocaleDateString("ar-SA"),
          description: t.descriptionEn || t.descriptionAr || "",
          amount: t.amount,
          type: t.type,
          account: t.accountId,
          category: t.categoryId,
        }));

        return {
          success: true,
          data: exportData,
          count: exportData.length,
        };
      } catch (error) {
        throw new Error(`Failed to get transactions for export: ${error}`);
      }
    }),

  /**
   * Get financial summary for report
   */
  getFinancialSummary: protectedProcedure
    .input(
      z.object({
        month: z.number().min(1).max(12),
        year: z.number().min(2000),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        const transactions = await db.getTransactionsByUserId(ctx.user!.id);

        // Filter by month and year
        const filtered = transactions.filter((t: any) => {
          const date = new Date(t.transactionDate);
          return date.getMonth() + 1 === input.month && date.getFullYear() === input.year;
        });

        // Calculate summary
        const income = filtered
          .filter((t: any) => t.type === "income")
          .reduce((sum: number, t: any) => sum + t.amount, 0);
        const expenses = filtered
          .filter((t: any) => t.type === "expense")
          .reduce((sum: number, t: any) => sum + t.amount, 0);
        const balance = income - expenses;

        return {
          success: true,
          summary: {
            income,
            expenses,
            balance,
            transactionCount: filtered.length,
            month: input.month,
            year: input.year,
          },
          transactions: filtered.map((t: any) => ({
            date: new Date(t.transactionDate).toLocaleDateString("ar-SA"),
            description: t.descriptionEn || t.descriptionAr || "",
            amount: t.amount,
            type: t.type === "income" ? "دخل" : "نفقة",
          })),
        };
      } catch (error) {
        throw new Error(`Failed to get financial summary: ${error}`);
      }
    }),

  /**
   * Get debts report data
   */
  getDebtsReport: protectedProcedure.query(async ({ ctx }) => {
    try {
      const debts = await db.getDebtsByUserId(ctx.user!.id);

      const payable = debts
        .filter((d: any) => d.type === "payable")
        .reduce((sum: number, d: any) => sum + d.totalAmount, 0);
      const receivable = debts
        .filter((d: any) => d.type === "receivable")
        .reduce((sum: number, d: any) => sum + d.totalAmount, 0);

      return {
        success: true,
        summary: {
          payable,
          receivable,
          total: payable + receivable,
          count: debts.length,
        },
        debts: debts.map((d: any) => ({
          date: d.dueDate ? new Date(d.dueDate).toLocaleDateString("ar-SA") : "N/A",
          creditor: d.creditorNameEn || d.creditorNameAr || "",
          amount: d.totalAmount,
          type: d.type === "payable" ? "مستحق" : "مستحقات",
          status: d.status || "pending",
        })),
      };
    } catch (error) {
      throw new Error(`Failed to get debts report: ${error}`);
    }
  }),

  /**
   * Get accounts summary
   */
  getAccountsSummary: protectedProcedure.query(async ({ ctx }) => {
    try {
      const accounts = await db.getAccountsByUserId(ctx.user!.id);

      const totalBalance = accounts.reduce((sum: number, a: any) => sum + (a.balance || 0), 0);

      return {
        success: true,
        summary: {
          totalBalance,
          accountCount: accounts.length,
        },
        accounts: accounts.map((a: any) => ({
          name: a.nameEn || a.nameAr || "",
          type: a.type,
          balance: a.balance || 0,
          currency: a.currency || "SAR",
        })),
      };
    } catch (error) {
      throw new Error(`Failed to get accounts summary: ${error}`);
    }
  }),

  /**
   * Get categories breakdown
   */
  getCategoriesBreakdown: protectedProcedure
    .input(
      z.object({
        month: z.number().min(1).max(12).optional(),
        year: z.number().min(2000).optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        const transactions = await db.getTransactionsByUserId(ctx.user!.id);
        const categories = await db.getCategoriesByUserId(ctx.user!.id);

        // Filter by month and year if provided
        let filtered = transactions;
        if (input.month && input.year) {
          filtered = transactions.filter((t: any) => {
            const date = new Date(t.transactionDate);
            return date.getMonth() + 1 === input.month && date.getFullYear() === input.year;
          });
        }

        // Group by category
        const breakdown: any = {};
        filtered.forEach((t: any) => {
          const category = categories.find((c: any) => c.id === t.categoryId);
          const categoryName = category?.nameEn || category?.nameAr || "Unknown";
          if (!breakdown[categoryName]) {
            breakdown[categoryName] = 0;
          }
          breakdown[categoryName] += t.amount;
        });

        return {
          success: true,
          breakdown,
          total: Object.values(breakdown).reduce((sum: number, val: any) => sum + val, 0),
        };
      } catch (error) {
        throw new Error(`Failed to get categories breakdown: ${error}`);
      }
    }),
});
