import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  datetime,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  language: mysqlEnum("language", ["ar", "en"]).default("ar").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Accounts table - stores financial accounts (Bank, Cash, etc.)
 */
export const accounts = mysqlTable("accounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["bank", "cash", "credit_card", "wallet", "other"]).notNull(),
  initialBalance: int("initialBalance").default(0).notNull(), // in cents
  currentBalance: int("currentBalance").default(0).notNull(), // in cents
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Account = typeof accounts.$inferSelect;
export type InsertAccount = typeof accounts.$inferInsert;

/**
 * Categories table - stores expense/income categories
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["expense", "income"]).notNull(),
  colorCode: varchar("colorCode", { length: 7 }).default("#3B82F6").notNull(),
  icon: varchar("icon", { length: 50 }).default("folder").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Transactions table - stores all financial transactions
 */
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  accountId: int("accountId").notNull(),
  categoryId: int("categoryId").notNull(),
  type: mysqlEnum("type", ["expense", "income", "transfer"]).notNull(),
  amount: int("amount").notNull(), // in cents
  description: text("description"),
  descriptionAr: text("descriptionAr"),
  transactionDate: datetime("transactionDate").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "card", "bank_transfer", "check", "other"]).notNull(),
  referenceNumber: varchar("referenceNumber", { length: 100 }),
  attachmentUrl: text("attachmentUrl"),
  notes: text("notes"),
  isReconciled: boolean("isReconciled").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

/**
 * Debts table - stores debt information
 */
export const debts = mysqlTable("debts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  creditorNameAr: varchar("creditorNameAr", { length: 255 }).notNull(),
  creditorNameEn: varchar("creditorNameEn", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["payable", "receivable"]).notNull(),
  totalAmount: int("totalAmount").notNull(), // in cents
  paidAmount: int("paidAmount").default(0).notNull(), // in cents
  remainingAmount: int("remainingAmount").notNull(), // in cents
  dueDate: datetime("dueDate"),
  interestRate: int("interestRate").default(0), // percentage * 100 (e.g., 5.5% = 550)
  status: mysqlEnum("status", ["pending", "partial", "paid", "overdue", "cancelled"]).default("pending").notNull(),
  description: text("description"),
  descriptionAr: text("descriptionAr"),
  contactInfo: varchar("contactInfo", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Debt = typeof debts.$inferSelect;
export type InsertDebt = typeof debts.$inferInsert;

/**
 * Debt Payments table - tracks payments made on debts
 */
export const debtPayments = mysqlTable("debtPayments", {
  id: int("id").autoincrement().primaryKey(),
  debtId: int("debtId").notNull(),
  userId: int("userId").notNull(),
  amount: int("amount").notNull(), // in cents
  paymentDate: datetime("paymentDate").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "card", "bank_transfer", "check", "other"]).notNull(),
  referenceNumber: varchar("referenceNumber", { length: 100 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DebtPayment = typeof debtPayments.$inferSelect;
export type InsertDebtPayment = typeof debtPayments.$inferInsert;

/**
 * Invoices table - stores uploaded invoice information
 */
export const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  invoiceNumber: varchar("invoiceNumber", { length: 100 }).notNull(),
  vendorNameAr: varchar("vendorNameAr", { length: 255 }).notNull(),
  vendorNameEn: varchar("vendorNameEn", { length: 255 }).notNull(),
  invoiceDate: timestamp("invoiceDate").notNull(),
  dueDate: timestamp("dueDate"),
  totalAmount: int("totalAmount").notNull(), // in cents
  taxAmount: int("taxAmount").default(0), // in cents
  discountAmount: int("discountAmount").default(0), // in cents
  status: mysqlEnum("status", ["draft", "pending", "approved", "paid", "rejected"]).default("pending").notNull(),
  fileUrl: varchar("fileUrl", { length: 2048 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileType: varchar("fileType", { length: 20 }).notNull(), // pdf, xlsx, jpg, etc.
  description: text("description"),
  descriptionAr: text("descriptionAr"),
  linkedTransactionId: int("linkedTransactionId"),
  linkedDebtId: int("linkedDebtId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;

/**
 * Budget table - stores budget planning information
 */
export const budgets = mysqlTable("budgets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  categoryId: int("categoryId").notNull(),
  amount: int("amount").notNull(), // in cents
  period: mysqlEnum("period", ["monthly", "quarterly", "yearly"]).default("monthly").notNull(),
  startDate: datetime("startDate").notNull(),
  endDate: datetime("endDate"),
  alertThreshold: int("alertThreshold").default(80), // percentage
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Budget = typeof budgets.$inferSelect;
export type InsertBudget = typeof budgets.$inferInsert;

/**
 * Audit Log table - tracks all important actions for security
 */
export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 50 }).notNull(),
  entityId: int("entityId"),
  oldValues: text("oldValues"), // JSON
  newValues: text("newValues"), // JSON
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

/**
 * Settings table - stores user preferences and settings
 */
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  language: mysqlEnum("language", ["ar", "en"]).default("ar").notNull(),
  theme: mysqlEnum("theme", ["light", "dark", "auto"]).default("auto").notNull(),
  currency: varchar("currency", { length: 3 }).default("SAR").notNull(),
  dateFormat: varchar("dateFormat", { length: 20 }).default("DD/MM/YYYY").notNull(),
  timeFormat: varchar("timeFormat", { length: 20 }).default("HH:mm").notNull(),
  decimalPlaces: int("decimalPlaces").default(2).notNull(),
  notificationsEnabled: boolean("notificationsEnabled").default(true).notNull(),
  autoBackup: boolean("autoBackup").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = typeof settings.$inferInsert;

/**
 * User Profile table - stores extended user profile information
 */
export const userProfiles = mysqlTable("userProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  phoneNumber: varchar("phoneNumber", { length: 20 }),
  companyName: varchar("companyName", { length: 255 }),
  companyRegistration: varchar("companyRegistration", { length: 100 }),
  taxNumber: varchar("taxNumber", { length: 50 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  country: varchar("country", { length: 100 }),
  postalCode: varchar("postalCode", { length: 20 }),
  profilePicture: text("profilePicture"),
  bio: text("bio"),
  website: varchar("website", { length: 255 }),
  twoFactorEnabled: boolean("twoFactorEnabled").default(false).notNull(),
  twoFactorSecret: varchar("twoFactorSecret", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

/**
 * Password History table - stores password change history for security
 */
export const passwordHistory = mysqlTable("passwordHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  changedAt: timestamp("changedAt").defaultNow().notNull(),
  changedBy: varchar("changedBy", { length: 50 }).default("user").notNull(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
});

export type PasswordHistoryEntry = typeof passwordHistory.$inferSelect;
export type InsertPasswordHistoryEntry = typeof passwordHistory.$inferInsert;


/**
 * Two-Factor Authentication table - stores 2FA settings and secrets
 */
export const twoFactorAuth = mysqlTable("twoFactorAuth", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  secret: varchar("secret", { length: 255 }).notNull(),
  isEnabled: boolean("isEnabled").default(false).notNull(),
  method: mysqlEnum("method", ["totp", "sms", "email"]).default("totp").notNull(),
  verifiedAt: timestamp("verifiedAt"),
  backupCodesUsed: int("backupCodesUsed").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type TwoFactorAuth = typeof twoFactorAuth.$inferSelect;
export type InsertTwoFactorAuth = typeof twoFactorAuth.$inferInsert;

/**
 * Backup Codes table - stores backup codes for 2FA recovery
 */
export const backupCodes = mysqlTable("backupCodes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  isUsed: boolean("isUsed").default(false).notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type BackupCode = typeof backupCodes.$inferSelect;
export type InsertBackupCode = typeof backupCodes.$inferInsert;

/**
 * Login Attempts table - tracks login attempts for security monitoring
 */
export const loginAttempts = mysqlTable("loginAttempts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  email: varchar("email", { length: 320 }),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull(),
  userAgent: text("userAgent"),
  success: boolean("success").default(false).notNull(),
  failureReason: varchar("failureReason", { length: 255 }),
  twoFactorVerified: boolean("twoFactorVerified").default(false).notNull(),
  attemptedAt: timestamp("attemptedAt").defaultNow().notNull(),
});
export type LoginAttempt = typeof loginAttempts.$inferSelect;
export type InsertLoginAttempt = typeof loginAttempts.$inferInsert;

/**
 * Trusted Devices table - stores devices that users have marked as trusted
 */
export const trustedDevices = mysqlTable("trustedDevices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  deviceName: varchar("deviceName", { length: 255 }).notNull(),
  deviceType: mysqlEnum("deviceType", ["desktop", "mobile", "tablet", "other"]).default("desktop").notNull(),
  fingerprint: varchar("fingerprint", { length: 255 }).notNull().unique(),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull(),
  userAgent: text("userAgent"),
  browser: varchar("browser", { length: 100 }),
  operatingSystem: varchar("operatingSystem", { length: 100 }),
  lastUsedAt: timestamp("lastUsedAt").defaultNow().notNull(),
  isTrusted: boolean("isTrusted").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type TrustedDevice = typeof trustedDevices.$inferSelect;
export type InsertTrustedDevice = typeof trustedDevices.$inferInsert;

/**
 * Session Management table - tracks active sessions for security
 */
export const sessionManagement = mysqlTable("sessionManagement", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sessionId: varchar("sessionId", { length: 255 }).notNull().unique(),
  deviceId: int("deviceId"),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull(),
  userAgent: text("userAgent"),
  browser: varchar("browser", { length: 100 }),
  operatingSystem: varchar("operatingSystem", { length: 100 }),
  location: varchar("location", { length: 255 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  isActive: boolean("isActive").default(true).notNull(),
  lastActivityAt: timestamp("lastActivityAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
});
export type SessionManagement = typeof sessionManagement.$inferSelect;
export type InsertSessionManagement = typeof sessionManagement.$inferInsert;

/**
 * Security Events table - logs security-related events
 */
export const securityEvents = mysqlTable("securityEvents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  eventType: mysqlEnum("eventType", [
    "login_success",
    "login_failed",
    "login_2fa_failed",
    "device_added",
    "device_removed",
    "device_trusted",
    "device_untrusted",
    "session_terminated",
    "suspicious_activity",
    "password_changed",
    "2fa_enabled",
    "2fa_disabled",
  ]).notNull(),
  severity: mysqlEnum("severity", ["low", "medium", "high", "critical"]).default("low").notNull(),
  description: text("description"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  deviceName: varchar("deviceName", { length: 255 }),
  isResolved: boolean("isResolved").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type SecurityEvent = typeof securityEvents.$inferSelect;
export type InsertSecurityEvent = typeof securityEvents.$inferInsert;
