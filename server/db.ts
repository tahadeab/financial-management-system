import { eq, and, gte, lte, desc, asc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  accounts,
  categories,
  transactions,
  debts,
  debtPayments,
  invoices,
  budgets,
  settings,
  auditLogs,
  userProfiles,
  passwordHistory,
  twoFactorAuth,
  backupCodes,
  loginAttempts,
  trustedDevices,
  sessionManagement,
  securityEvents,
  InsertUserProfile,
  InsertPasswordHistoryEntry,
  InsertTwoFactorAuth,
  InsertBackupCode,
  InsertLoginAttempt,
  InsertTrustedDevice,
  InsertSessionManagement,
  InsertSecurityEvent,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USER OPERATIONS ====================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (user.language !== undefined) {
      values.language = user.language;
      updateSet.language = user.language;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ==================== ACCOUNT OPERATIONS ====================

export async function createAccount(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(accounts).values({
    userId,
    nameAr: data.nameAr,
    nameEn: data.nameEn,
    type: data.type,
    initialBalance: data.initialBalance || 0,
    currentBalance: data.initialBalance || 0,
    currency: data.currency || "SAR",
    isActive: true,
    notes: data.notes,
  });

  return result;
}

export async function getAccountsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(accounts)
    .where(eq(accounts.userId, userId))
    .orderBy(desc(accounts.createdAt));
}

export async function getAccountById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(accounts)
    .where(and(eq(accounts.id, id), eq(accounts.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateAccount(id: number, userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(accounts)
    .set({
      nameAr: data.nameAr,
      nameEn: data.nameEn,
      type: data.type,
      currentBalance: data.currentBalance,
      currency: data.currency,
      isActive: data.isActive,
      notes: data.notes,
      updatedAt: new Date(),
    })
    .where(and(eq(accounts.id, id), eq(accounts.userId, userId)));
}

export async function deleteAccount(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .delete(accounts)
    .where(and(eq(accounts.id, id), eq(accounts.userId, userId)));
}

// ==================== CATEGORY OPERATIONS ====================

export async function createCategory(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(categories).values({
    userId,
    nameAr: data.nameAr,
    nameEn: data.nameEn,
    type: data.type,
    colorCode: data.colorCode || "#3B82F6",
    icon: data.icon || "folder",
    isActive: true,
  });
}

export async function getCategoriesByUserId(userId: number, type?: string) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(categories.userId, userId)];
  if (type) {
    conditions.push(eq(categories.type, type as any));
  }

  return await db
    .select()
    .from(categories)
    .where(and(...conditions))
    .orderBy(desc(categories.createdAt));
}

export async function getCategoryById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(categories)
    .where(and(eq(categories.id, id), eq(categories.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateCategory(id: number, userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(categories)
    .set({
      nameAr: data.nameAr,
      nameEn: data.nameEn,
      type: data.type,
      colorCode: data.colorCode,
      icon: data.icon,
      isActive: data.isActive,
      updatedAt: new Date(),
    })
    .where(and(eq(categories.id, id), eq(categories.userId, userId)));
}

export async function deleteCategory(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .delete(categories)
    .where(and(eq(categories.id, id), eq(categories.userId, userId)));
}

// ==================== TRANSACTION OPERATIONS ====================

export async function createTransaction(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(transactions).values({
    userId,
    accountId: data.accountId,
    categoryId: data.categoryId,
    type: data.type,
    amount: data.amount,
    description: data.description,
    descriptionAr: data.descriptionAr,
    transactionDate: new Date(data.transactionDate),
    paymentMethod: data.paymentMethod,
    referenceNumber: data.referenceNumber,
    attachmentUrl: data.attachmentUrl,
    notes: data.notes,
    isReconciled: false,
  });
}

export async function getTransactionsByUserId(
  userId: number,
  filters?: { startDate?: Date; endDate?: Date; accountId?: number; categoryId?: number }
) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(transactions.userId, userId)];

  if (filters?.startDate) {
    conditions.push(gte(transactions.transactionDate, filters.startDate));
  }
  if (filters?.endDate) {
    conditions.push(lte(transactions.transactionDate, filters.endDate));
  }
  if (filters?.accountId) {
    conditions.push(eq(transactions.accountId, filters.accountId));
  }
  if (filters?.categoryId) {
    conditions.push(eq(transactions.categoryId, filters.categoryId));
  }

  return await db
    .select()
    .from(transactions)
    .where(and(...conditions))
    .orderBy(desc(transactions.transactionDate));
}

export async function getTransactionById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateTransaction(id: number, userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(transactions)
    .set({
      accountId: data.accountId,
      categoryId: data.categoryId,
      type: data.type,
      amount: data.amount,
      description: data.description,
      descriptionAr: data.descriptionAr,
      transactionDate: new Date(data.transactionDate),
      paymentMethod: data.paymentMethod,
      referenceNumber: data.referenceNumber,
      attachmentUrl: data.attachmentUrl,
      notes: data.notes,
      isReconciled: data.isReconciled,
      updatedAt: new Date(),
    })
    .where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
}

export async function deleteTransaction(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .delete(transactions)
    .where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
}

// ==================== DEBT OPERATIONS ====================

export async function createDebt(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(debts).values({
    userId,
    creditorNameAr: data.creditorNameAr,
    creditorNameEn: data.creditorNameEn,
    type: data.type,
    totalAmount: data.totalAmount,
    paidAmount: 0,
    remainingAmount: data.totalAmount,
    dueDate: data.dueDate ? new Date(data.dueDate) : null,
    interestRate: data.interestRate || 0,
    status: "pending",
    description: data.description,
    descriptionAr: data.descriptionAr,
    contactInfo: data.contactInfo,
  });
}

export async function getDebtsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(debts)
    .where(eq(debts.userId, userId))
    .orderBy(desc(debts.createdAt));
}

export async function getDebtById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(debts)
    .where(and(eq(debts.id, id), eq(debts.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateDebt(id: number, userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(debts)
    .set({
      creditorNameAr: data.creditorNameAr,
      creditorNameEn: data.creditorNameEn,
      type: data.type,
      totalAmount: data.totalAmount,
      paidAmount: data.paidAmount,
      remainingAmount: data.remainingAmount,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      interestRate: data.interestRate,
      status: data.status,
      description: data.description,
      descriptionAr: data.descriptionAr,
      contactInfo: data.contactInfo,
      updatedAt: new Date(),
    })
    .where(and(eq(debts.id, id), eq(debts.userId, userId)));
}

export async function deleteDebt(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .delete(debts)
    .where(and(eq(debts.id, id), eq(debts.userId, userId)));
}

// ==================== DEBT PAYMENT OPERATIONS ====================

export async function createDebtPayment(userId: number, debtId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(debtPayments).values({
    debtId,
    userId,
    amount: data.amount,
    paymentDate: new Date(data.paymentDate),
    paymentMethod: data.paymentMethod,
    referenceNumber: data.referenceNumber,
    notes: data.notes,
  });
}

export async function getDebtPaymentsByDebtId(debtId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(debtPayments)
    .where(and(eq(debtPayments.debtId, debtId), eq(debtPayments.userId, userId)))
    .orderBy(desc(debtPayments.paymentDate));
}

// ==================== INVOICE OPERATIONS ====================

export async function createInvoice(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(invoices).values({
    userId,
    invoiceNumber: data.invoiceNumber,
    vendorNameAr: data.vendorNameAr,
    vendorNameEn: data.vendorNameEn,
    invoiceDate: new Date(data.invoiceDate),
    dueDate: data.dueDate ? new Date(data.dueDate) : null,
    totalAmount: data.totalAmount,
    taxAmount: data.taxAmount || 0,
    discountAmount: data.discountAmount || 0,
    status: "pending",
    fileUrl: data.fileUrl,
    fileName: data.fileName,
    fileType: data.fileType,
    description: data.description,
    descriptionAr: data.descriptionAr,
    linkedTransactionId: data.linkedTransactionId,
    linkedDebtId: data.linkedDebtId,
  });
}

export async function getInvoicesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.invoiceDate));
}

export async function getInvoiceById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateInvoice(id: number, userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(invoices)
    .set({
      invoiceNumber: data.invoiceNumber,
      vendorNameAr: data.vendorNameAr,
      vendorNameEn: data.vendorNameEn,
      invoiceDate: new Date(data.invoiceDate),
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      totalAmount: data.totalAmount,
      taxAmount: data.taxAmount,
      discountAmount: data.discountAmount,
      status: data.status,
      description: data.description,
      descriptionAr: data.descriptionAr,
      linkedTransactionId: data.linkedTransactionId,
      linkedDebtId: data.linkedDebtId,
      updatedAt: new Date(),
    })
    .where(and(eq(invoices.id, id), eq(invoices.userId, userId)));
}

export async function deleteInvoice(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .delete(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.userId, userId)));
}

// ==================== BUDGET OPERATIONS ====================

export async function createBudget(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(budgets).values({
    userId,
    categoryId: data.categoryId,
    amount: data.amount,
    period: data.period || "monthly",
    startDate: new Date(data.startDate),
    endDate: data.endDate ? new Date(data.endDate) : null,
    alertThreshold: data.alertThreshold || 80,
    isActive: true,
  });
}

export async function getBudgetsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(budgets)
    .where(eq(budgets.userId, userId))
    .orderBy(desc(budgets.createdAt));
}

// ==================== SETTINGS OPERATIONS ====================

export async function getSettingsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(settings)
    .where(eq(settings.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createOrUpdateSettings(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getSettingsByUserId(userId);

  if (existing) {
    return await db
      .update(settings)
      .set({
        language: data.language,
        theme: data.theme,
        currency: data.currency,
        dateFormat: data.dateFormat,
        timeFormat: data.timeFormat,
        decimalPlaces: data.decimalPlaces,
        notificationsEnabled: data.notificationsEnabled,
        autoBackup: data.autoBackup,
        updatedAt: new Date(),
      })
      .where(eq(settings.userId, userId));
  } else {
    return await db.insert(settings).values({
      userId,
      language: data.language || "ar",
      theme: data.theme || "auto",
      currency: data.currency || "SAR",
      dateFormat: data.dateFormat || "DD/MM/YYYY",
      timeFormat: data.timeFormat || "HH:mm",
      decimalPlaces: data.decimalPlaces || 2,
      notificationsEnabled: data.notificationsEnabled !== false,
      autoBackup: data.autoBackup !== false,
    });
  }
}

// ==================== AUDIT LOG OPERATIONS ====================

export async function createAuditLog(userId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(auditLogs).values({
    userId,
    action: data.action,
    entityType: data.entityType,
    entityId: data.entityId,
    oldValues: data.oldValues ? JSON.stringify(data.oldValues) : null,
    newValues: data.newValues ? JSON.stringify(data.newValues) : null,
    ipAddress: data.ipAddress,
    userAgent: data.userAgent,
  });
}

// ==================== STATISTICS & REPORTING ====================

export async function getMonthlyExpensesSummary(userId: number, year: number, month: number) {
  const db = await getDb();
  if (!db) return [];

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);

  return await db
    .select({
      categoryId: transactions.categoryId,
      totalAmount: sql`SUM(${transactions.amount})`.as("totalAmount"),
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        eq(transactions.type, "expense"),
        gte(transactions.transactionDate, startDate),
        lte(transactions.transactionDate, endDate)
      )
    )
    .groupBy(transactions.categoryId);
}

export async function getWeeklyExpensesSummary(userId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select({
      categoryId: transactions.categoryId,
      totalAmount: sql`SUM(${transactions.amount})`.as("totalAmount"),
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        eq(transactions.type, "expense"),
        gte(transactions.transactionDate, startDate),
        lte(transactions.transactionDate, endDate)
      )
    )
    .groupBy(transactions.categoryId);
}

export async function getTotalBalance(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select({
      total: sql`SUM(${accounts.currentBalance})`.as("total"),
    })
    .from(accounts)
    .where(eq(accounts.userId, userId));

  return result[0]?.total || 0;
}

export async function getTotalDebt(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select({
      total: sql`SUM(${debts.remainingAmount})`.as("total"),
    })
    .from(debts)
    .where(eq(debts.userId, userId));

  return result[0]?.total || 0;
}


// ==================== USER PROFILE OPERATIONS ====================

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);

  return result[0] || null;
}

export async function createOrUpdateUserProfile(userId: number, profile: Partial<InsertUserProfile>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const existing = await getUserProfile(userId);

  if (existing) {
    await db
      .update(userProfiles)
      .set({
        ...profile,
        updatedAt: new Date(),
      })
      .where(eq(userProfiles.userId, userId));
  } else {
    await db.insert(userProfiles).values({
      userId,
      ...profile,
    });
  }
}

export async function updateUserProfilePicture(userId: number, pictureUrl: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await createOrUpdateUserProfile(userId, {
    profilePicture: pictureUrl,
  });
}

// ==================== PASSWORD HISTORY OPERATIONS ====================

export async function addPasswordHistory(
  userId: number,
  passwordHash: string,
  ipAddress?: string,
  userAgent?: string,
  changedBy: "user" | "admin" = "user"
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.insert(passwordHistory).values({
    userId,
    passwordHash,
    ipAddress,
    userAgent,
    changedBy,
  });
}

export async function getPasswordHistory(userId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(passwordHistory)
    .where(eq(passwordHistory.userId, userId))
    .orderBy(desc(passwordHistory.changedAt))
    .limit(limit);

  return result;
}

export async function getRecentPasswordChanges(userId: number, days = 30) {
  const db = await getDb();
  if (!db) return [];

  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() - days);

  const result = await db
    .select()
    .from(passwordHistory)
    .where(
      and(
        eq(passwordHistory.userId, userId),
        gte(passwordHistory.changedAt, dateLimit)
      )
    )
    .orderBy(desc(passwordHistory.changedAt));

  return result;
}

export async function isPasswordRecentlyUsed(userId: number, passwordHash: string, days = 12) {
  const db = await getDb();
  if (!db) return false;

  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() - days);

  const result = await db
    .select()
    .from(passwordHistory)
    .where(
      and(
        eq(passwordHistory.userId, userId),
        eq(passwordHistory.passwordHash, passwordHash),
        gte(passwordHistory.changedAt, dateLimit)
      )
    )
    .limit(1);

  return result.length > 0;
}


// ==================== TWO-FACTOR AUTHENTICATION OPERATIONS ====================

export async function setupTwoFactorAuth(userId: number, secret: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.insert(twoFactorAuth).values({
      userId,
      secret,
      isEnabled: false,
      method: "totp",
    }).onDuplicateKeyUpdate({
      set: { secret, updatedAt: new Date() },
    });
  } catch (error) {
    console.error("[Database] Failed to setup 2FA:", error);
    throw error;
  }
}

export async function enableTwoFactorAuth(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(twoFactorAuth)
      .set({
        isEnabled: true,
        verifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(twoFactorAuth.userId, userId));
  } catch (error) {
    console.error("[Database] Failed to enable 2FA:", error);
    throw error;
  }
}

export async function disableTwoFactorAuth(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(twoFactorAuth)
      .set({
        isEnabled: false,
        updatedAt: new Date(),
      })
      .where(eq(twoFactorAuth.userId, userId));

    // Delete backup codes when disabling 2FA
    await db.delete(backupCodes).where(eq(backupCodes.userId, userId));
  } catch (error) {
    console.error("[Database] Failed to disable 2FA:", error);
    throw error;
  }
}

export async function getTwoFactorAuth(userId: number) {
  const db = await getDb();
  if (!db) {
    return null;
  }

  try {
    const result = await db.select().from(twoFactorAuth)
      .where(eq(twoFactorAuth.userId, userId))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get 2FA:", error);
    return null;
  }
}

export async function addBackupCodes(userId: number, codes: string[]): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    // Delete existing codes
    await db.delete(backupCodes).where(eq(backupCodes.userId, userId));

    // Insert new codes
    const backupCodeRecords = codes.map(code => ({
      userId,
      code,
      isUsed: false,
    }));

    await db.insert(backupCodes).values(backupCodeRecords);
  } catch (error) {
    console.error("[Database] Failed to add backup codes:", error);
    throw error;
  }
}

export async function getBackupCodes(userId: number) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    return await db.select().from(backupCodes)
      .where(and(
        eq(backupCodes.userId, userId),
        eq(backupCodes.isUsed, false)
      ));
  } catch (error) {
    console.error("[Database] Failed to get backup codes:", error);
    return [];
  }
}

export async function useBackupCode(userId: number, code: string): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    return false;
  }

  try {
    await db.update(backupCodes)
      .set({
        isUsed: true,
        usedAt: new Date(),
      })
      .where(and(
        eq(backupCodes.userId, userId),
        eq(backupCodes.code, code),
        eq(backupCodes.isUsed, false)
      ));

    // Verify the code was actually updated
    const result = await db.select().from(backupCodes)
      .where(and(
        eq(backupCodes.userId, userId),
        eq(backupCodes.code, code),
        eq(backupCodes.isUsed, true)
      ));

    return result.length > 0;
  } catch (error) {
    console.error("[Database] Failed to use backup code:", error);
    return false;
  }
}

export async function recordLoginAttempt(
  userId: number | undefined,
  email: string | undefined,
  ipAddress: string,
  userAgent: string | undefined,
  success: boolean,
  failureReason?: string,
  twoFactorVerified: boolean = false
): Promise<void> {
  const db = await getDb();
  if (!db) {
    return;
  }

  try {
    await db.insert(loginAttempts).values({
      userId,
      email,
      ipAddress,
      userAgent,
      success,
      failureReason,
      twoFactorVerified,
    });
  } catch (error) {
    console.error("[Database] Failed to record login attempt:", error);
  }
}

export async function getLoginAttempts(userId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    return await db.select().from(loginAttempts)
      .where(eq(loginAttempts.userId, userId))
      .orderBy(desc(loginAttempts.attemptedAt))
      .limit(limit);
  } catch (error) {
    console.error("[Database] Failed to get login attempts:", error);
    return [];
  }
}

export async function getRecentFailedAttempts(ipAddress: string, minutes: number = 15): Promise<number> {
  const db = await getDb();
  if (!db) {
    return 0;
  }

  try {
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
    const result = await db.select({ count: sql<number>`COUNT(*)` })
      .from(loginAttempts)
      .where(and(
        eq(loginAttempts.ipAddress, ipAddress),
        eq(loginAttempts.success, false),
        gte(loginAttempts.attemptedAt, cutoffTime)
      ));

    return result[0]?.count || 0;
  } catch (error) {
    console.error("[Database] Failed to get failed attempts:", error);
    return 0;
  }
}

// This is a placeholder - will be replaced with proper function

// ==================== TRUSTED DEVICES OPERATIONS ====================

export async function addTrustedDevice(device: InsertTrustedDevice): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.insert(trustedDevices).values(device);
  } catch (error) {
    console.error("[Database] Failed to add trusted device:", error);
    throw error;
  }
}

export async function getTrustedDevices(userId: number) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    return await db.select().from(trustedDevices)
      .where(eq(trustedDevices.userId, userId))
      .orderBy(desc(trustedDevices.lastUsedAt));
  } catch (error) {
    console.error("[Database] Failed to get trusted devices:", error);
    return [];
  }
}

export async function getTrustedDevice(userId: number, fingerprint: string) {
  const db = await getDb();
  if (!db) {
    return null;
  }

  try {
    const result = await db.select().from(trustedDevices)
      .where(and(
        eq(trustedDevices.userId, userId),
        eq(trustedDevices.fingerprint, fingerprint)
      ))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get trusted device:", error);
    return null;
  }
}

export async function updateTrustedDeviceLastUsed(deviceId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(trustedDevices)
      .set({
        lastUsedAt: new Date(),
      })
      .where(eq(trustedDevices.id, deviceId));
  } catch (error) {
    console.error("[Database] Failed to update device last used:", error);
    throw error;
  }
}

export async function removeTrustedDevice(userId: number, deviceId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.delete(trustedDevices)
      .where(and(
        eq(trustedDevices.userId, userId),
        eq(trustedDevices.id, deviceId)
      ));
  } catch (error) {
    console.error("[Database] Failed to remove trusted device:", error);
    throw error;
  }
}

export async function removeAllTrustedDevices(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.delete(trustedDevices)
      .where(eq(trustedDevices.userId, userId));
  } catch (error) {
    console.error("[Database] Failed to remove all trusted devices:", error);
    throw error;
  }
}

// ==================== SESSION MANAGEMENT OPERATIONS ====================

export async function createSession(session: InsertSessionManagement): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.insert(sessionManagement).values(session);
  } catch (error) {
    console.error("[Database] Failed to create session:", error);
    throw error;
  }
}

export async function getActiveSessions(userId: number) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    return await db.select().from(sessionManagement)
      .where(and(
        eq(sessionManagement.userId, userId),
        eq(sessionManagement.isActive, true)
      ))
      .orderBy(desc(sessionManagement.lastActivityAt));
  } catch (error) {
    console.error("[Database] Failed to get active sessions:", error);
    return [];
  }
}

export async function getSession(userId: number, sessionId: string) {
  const db = await getDb();
  if (!db) {
    return null;
  }

  try {
    const result = await db.select().from(sessionManagement)
      .where(and(
        eq(sessionManagement.userId, userId),
        eq(sessionManagement.sessionId, sessionId)
      ))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get session:", error);
    return null;
  }
}

export async function updateSessionLastActivity(sessionId: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(sessionManagement)
      .set({
        lastActivityAt: new Date(),
      })
      .where(eq(sessionManagement.sessionId, sessionId));
  } catch (error) {
    console.error("[Database] Failed to update session activity:", error);
    throw error;
  }
}

export async function terminateSession(userId: number, sessionId: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(sessionManagement)
      .set({
        isActive: false,
      })
      .where(and(
        eq(sessionManagement.userId, userId),
        eq(sessionManagement.sessionId, sessionId)
      ));
  } catch (error) {
    console.error("[Database] Failed to terminate session:", error);
    throw error;
  }
}

export async function terminateAllSessions(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(sessionManagement)
      .set({
        isActive: false,
      })
      .where(eq(sessionManagement.userId, userId));
  } catch (error) {
    console.error("[Database] Failed to terminate all sessions:", error);
    throw error;
  }
}

// ==================== SECURITY EVENTS OPERATIONS ====================

export async function recordSecurityEvent(event: InsertSecurityEvent): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.insert(securityEvents).values(event);
  } catch (error) {
    console.error("[Database] Failed to record security event:", error);
    throw error;
  }
}

export async function getSecurityEvents(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    return await db.select().from(securityEvents)
      .where(eq(securityEvents.userId, userId))
      .orderBy(desc(securityEvents.createdAt))
      .limit(limit);
  } catch (error) {
    console.error("[Database] Failed to get security events:", error);
    return [];
  }
}

export async function getUnresolvedSecurityEvents(userId: number) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    return await db.select().from(securityEvents)
      .where(and(
        eq(securityEvents.userId, userId),
        eq(securityEvents.isResolved, false)
      ))
      .orderBy(desc(securityEvents.createdAt));
  } catch (error) {
    console.error("[Database] Failed to get unresolved security events:", error);
    return [];
  }
}

export async function markSecurityEventAsResolved(eventId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(securityEvents)
      .set({
        isResolved: true,
      })
      .where(eq(securityEvents.id, eventId));
  } catch (error) {
    console.error("[Database] Failed to mark event as resolved:", error);
    throw error;
  }
}

export async function getHighSeverityEvents(userId: number, days: number = 7) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return await db.select().from(securityEvents)
      .where(and(
        eq(securityEvents.userId, userId),
        gte(securityEvents.createdAt, cutoffDate),
        eq(securityEvents.isResolved, false)
      ))
      .orderBy(desc(securityEvents.createdAt));
  } catch (error) {
    console.error("[Database] Failed to get high severity events:", error);
    return [];
  }
}
