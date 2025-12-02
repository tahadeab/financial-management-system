// Bilingual support for Arabic and English
// This module provides translation strings and language utilities

export type Language = "ar" | "en";

export const translations = {
  ar: {
    // Navigation
    nav: {
      dashboard: "لوحة التحكم",
      accounts: "الحسابات",
      categories: "الفئات",
      transactions: "المعاملات",
      debts: "الديون",
      invoices: "الفواتير",
      reports: "التقارير",
      settings: "الإعدادات",
      logout: "تسجيل الخروج",
    },

    // Common
    common: {
      add: "إضافة",
      edit: "تعديل",
      delete: "حذف",
      save: "حفظ",
      cancel: "إلغاء",
      search: "بحث",
      filter: "تصفية",
      export: "تصدير",
      import: "استيراد",
      loading: "جاري التحميل...",
      error: "خطأ",
      success: "نجح",
      confirm: "تأكيد",
      close: "إغلاق",
      back: "رجوع",
      next: "التالي",
      previous: "السابق",
      from: "من",
      to: "إلى",
      total: "الإجمالي",
      amount: "المبلغ",
      date: "التاريخ",
      description: "الوصف",
      notes: "ملاحظات",
      status: "الحالة",
      action: "الإجراء",
      actions: "الإجراءات",
    },

    // Dashboard
    dashboard: {
      title: "لوحة التحكم",
      welcome: "أهلا وسهلا",
      totalBalance: "إجمالي الرصيد",
      totalDebt: "إجمالي الديون",
      accountsCount: "عدد الحسابات",
      debtsCount: "عدد الديون",
      overdueDebts: "الديون المستحقة",
      monthlyExpenses: "النفقات الشهرية",
      weeklyExpenses: "النفقات الأسبوعية",
      recentTransactions: "آخر المعاملات",
      expensesByCategory: "النفقات حسب الفئة",
      incomeByCategory: "الإيرادات حسب الفئة",
    },

    // Accounts
    accounts: {
      title: "الحسابات",
      addAccount: "إضافة حساب",
      editAccount: "تعديل الحساب",
      deleteAccount: "حذف الحساب",
      accountName: "اسم الحساب",
      accountType: "نوع الحساب",
      initialBalance: "الرصيد الأولي",
      currentBalance: "الرصيد الحالي",
      currency: "العملة",
      bank: "بنك",
      cash: "نقد",
      creditCard: "بطاقة ائتمان",
      wallet: "محفظة",
      other: "أخرى",
      active: "نشط",
      inactive: "غير نشط",
    },

    // Categories
    categories: {
      title: "الفئات",
      addCategory: "إضافة فئة",
      editCategory: "تعديل الفئة",
      deleteCategory: "حذف الفئة",
      categoryName: "اسم الفئة",
      categoryType: "نوع الفئة",
      expense: "نفقة",
      income: "إيراد",
      color: "اللون",
      icon: "الرمز",
    },

    // Transactions
    transactions: {
      title: "المعاملات",
      addTransaction: "إضافة معاملة",
      editTransaction: "تعديل المعاملة",
      deleteTransaction: "حذف المعاملة",
      transactionType: "نوع المعاملة",
      amount: "المبلغ",
      account: "الحساب",
      category: "الفئة",
      paymentMethod: "طريقة الدفع",
      transactionDate: "تاريخ المعاملة",
      referenceNumber: "رقم المرجع",
      cash: "نقد",
      card: "بطاقة",
      bankTransfer: "تحويل بنكي",
      check: "شيك",
      transfer: "تحويل",
      reconciled: "تم التسوية",
      notReconciled: "لم يتم التسوية",
    },

    // Debts
    debts: {
      title: "الديون",
      addDebt: "إضافة دين",
      editDebt: "تعديل الدين",
      deleteDebt: "حذف الدين",
      creditorName: "اسم الدائن",
      debtType: "نوع الدين",
      payable: "دين مستحق الدفع",
      receivable: "دين مستحق التحصيل",
      totalAmount: "المبلغ الإجمالي",
      paidAmount: "المبلغ المدفوع",
      remainingAmount: "المبلغ المتبقي",
      dueDate: "تاريخ الاستحقاق",
      interestRate: "معدل الفائدة",
      status: "الحالة",
      pending: "قيد الانتظار",
      partial: "دفع جزئي",
      paid: "مدفوع",
      overdue: "متأخر",
      cancelled: "ملغى",
      addPayment: "إضافة دفعة",
      paymentHistory: "سجل الدفعات",
      contactInfo: "معلومات الاتصال",
    },

    // Invoices
    invoices: {
      title: "الفواتير",
      addInvoice: "إضافة فاتورة",
      editInvoice: "تعديل الفاتورة",
      deleteInvoice: "حذف الفاتورة",
      invoiceNumber: "رقم الفاتورة",
      vendorName: "اسم المورد",
      invoiceDate: "تاريخ الفاتورة",
      dueDate: "تاريخ الاستحقاق",
      totalAmount: "المبلغ الإجمالي",
      taxAmount: "مبلغ الضريبة",
      discountAmount: "مبلغ الخصم",
      uploadFile: "رفع الملف",
      file: "الملف",
      status: "الحالة",
      draft: "مسودة",
      pending: "قيد الانتظار",
      approved: "موافق عليه",
      paid: "مدفوع",
      rejected: "مرفوض",
      linkTransaction: "ربط مع معاملة",
      linkDebt: "ربط مع دين",
    },

    // Reports
    reports: {
      title: "التقارير",
      monthlyReport: "التقرير الشهري",
      weeklyReport: "التقرير الأسبوعي",
      annualReport: "التقرير السنوي",
      expenseReport: "تقرير النفقات",
      incomeReport: "تقرير الإيرادات",
      debtReport: "تقرير الديون",
      generateReport: "إنشاء تقرير",
      exportPDF: "تصدير PDF",
      exportExcel: "تصدير Excel",
    },

    // Settings
    settings: {
      title: "الإعدادات",
      language: "اللغة",
      theme: "المظهر",
      currency: "العملة",
      dateFormat: "صيغة التاريخ",
      timeFormat: "صيغة الوقت",
      notifications: "الإخطارات",
      autoBackup: "النسخ الاحتياطي التلقائي",
      light: "فاتح",
      dark: "داكن",
      auto: "تلقائي",
      enableNotifications: "تفعيل الإخطارات",
      disableNotifications: "تعطيل الإخطارات",
      enableAutoBackup: "تفعيل النسخ الاحتياطي التلقائي",
      disableAutoBackup: "تعطيل النسخ الاحتياطي التلقائي",
    },

    // Messages
    messages: {
      confirmDelete: "هل أنت متأكد من رغبتك في حذف هذا العنصر؟",
      deleteSuccess: "تم الحذف بنجاح",
      addSuccess: "تمت الإضافة بنجاح",
      updateSuccess: "تم التحديث بنجاح",
      errorOccurred: "حدث خطأ ما",
      requiredField: "هذا الحقل مطلوب",
      invalidInput: "إدخال غير صحيح",
      noData: "لا توجد بيانات",
      loadingData: "جاري تحميل البيانات...",
      emptyList: "القائمة فارغة",
      selectItem: "يرجى تحديد عنصر",
    },
  },

  en: {
    // Navigation
    nav: {
      dashboard: "Dashboard",
      accounts: "Accounts",
      categories: "Categories",
      transactions: "Transactions",
      debts: "Debts",
      invoices: "Invoices",
      reports: "Reports",
      settings: "Settings",
      logout: "Logout",
    },

    // Common
    common: {
      add: "Add",
      edit: "Edit",
      delete: "Delete",
      save: "Save",
      cancel: "Cancel",
      search: "Search",
      filter: "Filter",
      export: "Export",
      import: "Import",
      loading: "Loading...",
      error: "Error",
      success: "Success",
      confirm: "Confirm",
      close: "Close",
      back: "Back",
      next: "Next",
      previous: "Previous",
      from: "From",
      to: "To",
      total: "Total",
      amount: "Amount",
      date: "Date",
      description: "Description",
      notes: "Notes",
      status: "Status",
      action: "Action",
      actions: "Actions",
    },

    // Dashboard
    dashboard: {
      title: "Dashboard",
      welcome: "Welcome",
      totalBalance: "Total Balance",
      totalDebt: "Total Debt",
      accountsCount: "Number of Accounts",
      debtsCount: "Number of Debts",
      overdueDebts: "Overdue Debts",
      monthlyExpenses: "Monthly Expenses",
      weeklyExpenses: "Weekly Expenses",
      recentTransactions: "Recent Transactions",
      expensesByCategory: "Expenses by Category",
      incomeByCategory: "Income by Category",
    },

    // Accounts
    accounts: {
      title: "Accounts",
      addAccount: "Add Account",
      editAccount: "Edit Account",
      deleteAccount: "Delete Account",
      accountName: "Account Name",
      accountType: "Account Type",
      initialBalance: "Initial Balance",
      currentBalance: "Current Balance",
      currency: "Currency",
      bank: "Bank",
      cash: "Cash",
      creditCard: "Credit Card",
      wallet: "Wallet",
      other: "Other",
      active: "Active",
      inactive: "Inactive",
    },

    // Categories
    categories: {
      title: "Categories",
      addCategory: "Add Category",
      editCategory: "Edit Category",
      deleteCategory: "Delete Category",
      categoryName: "Category Name",
      categoryType: "Category Type",
      expense: "Expense",
      income: "Income",
      color: "Color",
      icon: "Icon",
    },

    // Transactions
    transactions: {
      title: "Transactions",
      addTransaction: "Add Transaction",
      editTransaction: "Edit Transaction",
      deleteTransaction: "Delete Transaction",
      transactionType: "Transaction Type",
      amount: "Amount",
      account: "Account",
      category: "Category",
      paymentMethod: "Payment Method",
      transactionDate: "Transaction Date",
      referenceNumber: "Reference Number",
      cash: "Cash",
      card: "Card",
      bankTransfer: "Bank Transfer",
      check: "Check",
      transfer: "Transfer",
      reconciled: "Reconciled",
      notReconciled: "Not Reconciled",
    },

    // Debts
    debts: {
      title: "Debts",
      addDebt: "Add Debt",
      editDebt: "Edit Debt",
      deleteDebt: "Delete Debt",
      creditorName: "Creditor Name",
      debtType: "Debt Type",
      payable: "Payable Debt",
      receivable: "Receivable Debt",
      totalAmount: "Total Amount",
      paidAmount: "Paid Amount",
      remainingAmount: "Remaining Amount",
      dueDate: "Due Date",
      interestRate: "Interest Rate",
      status: "Status",
      pending: "Pending",
      partial: "Partial Payment",
      paid: "Paid",
      overdue: "Overdue",
      cancelled: "Cancelled",
      addPayment: "Add Payment",
      paymentHistory: "Payment History",
      contactInfo: "Contact Information",
    },

    // Invoices
    invoices: {
      title: "Invoices",
      addInvoice: "Add Invoice",
      editInvoice: "Edit Invoice",
      deleteInvoice: "Delete Invoice",
      invoiceNumber: "Invoice Number",
      vendorName: "Vendor Name",
      invoiceDate: "Invoice Date",
      dueDate: "Due Date",
      totalAmount: "Total Amount",
      taxAmount: "Tax Amount",
      discountAmount: "Discount Amount",
      uploadFile: "Upload File",
      file: "File",
      status: "Status",
      draft: "Draft",
      pending: "Pending",
      approved: "Approved",
      paid: "Paid",
      rejected: "Rejected",
      linkTransaction: "Link with Transaction",
      linkDebt: "Link with Debt",
    },

    // Reports
    reports: {
      title: "Reports",
      monthlyReport: "Monthly Report",
      weeklyReport: "Weekly Report",
      annualReport: "Annual Report",
      expenseReport: "Expense Report",
      incomeReport: "Income Report",
      debtReport: "Debt Report",
      generateReport: "Generate Report",
      exportPDF: "Export to PDF",
      exportExcel: "Export to Excel",
    },

    // Settings
    settings: {
      title: "Settings",
      language: "Language",
      theme: "Theme",
      currency: "Currency",
      dateFormat: "Date Format",
      timeFormat: "Time Format",
      notifications: "Notifications",
      autoBackup: "Auto Backup",
      light: "Light",
      dark: "Dark",
      auto: "Auto",
      enableNotifications: "Enable Notifications",
      disableNotifications: "Disable Notifications",
      enableAutoBackup: "Enable Auto Backup",
      disableAutoBackup: "Disable Auto Backup",
    },

    // Messages
    messages: {
      confirmDelete: "Are you sure you want to delete this item?",
      deleteSuccess: "Deleted successfully",
      addSuccess: "Added successfully",
      updateSuccess: "Updated successfully",
      errorOccurred: "An error occurred",
      requiredField: "This field is required",
      invalidInput: "Invalid input",
      noData: "No data available",
      loadingData: "Loading data...",
      emptyList: "List is empty",
      selectItem: "Please select an item",
    },
  },
};

export type TranslationKey = keyof typeof translations.ar;

export function getTranslation(language: Language, key: string): string {
  const keys = key.split(".");
  let value: any = translations[language];

  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = value[k];
    } else {
      return key; // Return the key if translation not found
    }
  }

  return typeof value === "string" ? value : key;
}

export function isRTL(language: Language): boolean {
  return language === "ar";
}

export function getLanguageDirection(language: Language): "rtl" | "ltr" {
  return isRTL(language) ? "rtl" : "ltr";
}
