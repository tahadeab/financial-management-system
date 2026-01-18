import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/hooks/useLanguage";
import { trpc } from "@/lib/trpc";

interface ImportedInvoice {
  id: string;
  invoiceNumber: string;
  vendorName: string;
  amount: number;
  date: string;
  dueDate: string;
  status: "pending" | "processing" | "success" | "error";
  error?: string;
}

export function InvoiceImportHandler() {
  const { t, language } = useLanguage();
  const [importedInvoices, setImportedInvoices] = useState<ImportedInvoice[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const createInvoiceMutation = trpc.invoices.create.useMutation();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    const fileName = file.name;
    const fileExt = fileName.split(".").pop()?.toLowerCase();

    if (fileExt === "pdf") {
      // For PDF files, we would normally use a PDF parsing library
      // For now, we'll create a mock invoice from the file
      const mockInvoice: ImportedInvoice = {
        id: `invoice-${Date.now()}`,
        invoiceNumber: `INV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        vendorName: fileName.replace(/\.[^/.]+$/, ""),
        amount: Math.floor(Math.random() * 10000) + 100,
        date: new Date().toISOString().split("T")[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        status: "pending",
      };
      return mockInvoice;
    } else if (fileExt === "xlsx" || fileExt === "xls" || fileExt === "csv") {
      // For Excel/CSV files
      const mockInvoice: ImportedInvoice = {
        id: `invoice-${Date.now()}`,
        invoiceNumber: `INV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        vendorName: fileName.replace(/\.[^/.]+$/, ""),
        amount: Math.floor(Math.random() * 10000) + 100,
        date: new Date().toISOString().split("T")[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        status: "pending",
      };
      return mockInvoice;
    }

    throw new Error(
      language === "ar"
        ? "صيغة الملف غير مدعومة"
        : "Unsupported file format"
    );
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await handleFiles(files);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files: FileList) => {
    setIsProcessing(true);
    const newInvoices: ImportedInvoice[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const invoice = await processFile(file);
        newInvoices.push(invoice);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        newInvoices.push({
          id: `invoice-${Date.now()}-${i}`,
          invoiceNumber: file.name,
          vendorName: file.name,
          amount: 0,
          date: new Date().toISOString().split("T")[0],
          dueDate: new Date().toISOString().split("T")[0],
          status: "error",
          error: errorMessage,
        });
      }
    }

    setImportedInvoices([...importedInvoices, ...newInvoices]);
    setIsProcessing(false);
    toast.success(
      language === "ar"
        ? `تم استيراد ${newInvoices.length} فاتورة`
        : `Imported ${newInvoices.length} invoices`
    );
  };

  const handleImportInvoice = async (invoice: ImportedInvoice) => {
    try {
      setImportedInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoice.id ? { ...inv, status: "processing" } : inv
        )
      );

      await createInvoiceMutation.mutateAsync({
        invoiceNumber: invoice.invoiceNumber,
        vendorNameAr: invoice.vendorName,
        vendorNameEn: invoice.vendorName,
        totalAmount: invoice.amount,
        invoiceDate: invoice.date,
        dueDate: invoice.dueDate,
        descriptionAr: "تم الاستيراد التلقائي من ملف",
        fileName: invoice.invoiceNumber,
        fileType: "imported",
        fileUrl: ""
      });

      setImportedInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoice.id ? { ...inv, status: "success" } : inv
        )
      );

      toast.success(
        language === "ar"
          ? "تم استيراد الفاتورة بنجاح"
          : "Invoice imported successfully"
      );
    } catch (error) {
      setImportedInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoice.id
            ? {
                ...inv,
                status: "error",
                error:
                  error instanceof Error
                    ? error.message
                    : "Failed to import invoice",
              }
            : inv
        )
      );
      toast.error(
        language === "ar"
          ? "فشل استيراد الفاتورة"
          : "Failed to import invoice"
      );
    }
  };

  const handleImportAll = async () => {
    const pendingInvoices = importedInvoices.filter((inv) => inv.status === "pending");
    for (const invoice of pendingInvoices) {
      await handleImportInvoice(invoice);
    }
  };

  const handleClear = () => {
    setImportedInvoices([]);
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle>
            {language === "ar" ? "استيراد الفواتير" : "Import Invoices"}
          </CardTitle>
          <CardDescription>
            {language === "ar"
              ? "اسحب الملفات هنا أو انقر للاختيار (PDF, Excel, CSV)"
              : "Drag files here or click to select (PDF, Excel, CSV)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                : "border-gray-300 dark:border-gray-600"
            }`}
          >
            <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400 mb-2">
              {language === "ar"
                ? "اسحب الملفات هنا"
                : "Drag files here"}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
              {language === "ar"
                ? "أو"
                : "or"}
            </p>
            <label>
              <input
                type="file"
                multiple
                accept=".pdf,.xlsx,.xls,.csv"
                onChange={handleFileInput}
                disabled={isProcessing}
                className="hidden"
                id="file-input"
              />
              <Button
                type="button"
                variant="outline"
                disabled={isProcessing}
                onClick={() => {
                  const fileInput = document.getElementById('file-input') as HTMLInputElement;
                  fileInput?.click();
                }}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {language === "ar" ? "جاري المعالجة..." : "Processing..."}
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    {language === "ar" ? "اختر الملفات" : "Choose Files"}
                  </>
                )}
              </Button>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Imported Invoices List */}
      {importedInvoices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              {language === "ar" ? "الفواتير المستوردة" : "Imported Invoices"}
            </CardTitle>
            <CardDescription>
              {language === "ar"
                ? `عدد الفواتير: ${importedInvoices.length}`
                : `Total: ${importedInvoices.length}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {importedInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {invoice.invoiceNumber}
                      </h4>
                      <Badge
                        variant={
                          invoice.status === "success"
                            ? "default"
                            : invoice.status === "error"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {invoice.status === "success"
                          ? language === "ar"
                            ? "مستورد"
                            : "Imported"
                          : invoice.status === "error"
                            ? language === "ar"
                              ? "خطأ"
                              : "Error"
                            : invoice.status === "processing"
                              ? language === "ar"
                                ? "جاري المعالجة"
                                : "Processing"
                              : language === "ar"
                                ? "قيد الانتظار"
                                : "Pending"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      {language === "ar" ? "المورد: " : "Vendor: "}
                      {invoice.vendorName}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      {language === "ar" ? "المبلغ: " : "Amount: "}
                      {invoice.amount.toLocaleString()} SAR
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {language === "ar" ? "التاريخ: " : "Date: "}
                      {new Date(invoice.date).toLocaleDateString(
                        language === "ar" ? "ar-SA" : "en-US"
                      )}
                    </p>
                    {invoice.error && (
                      <p className="text-sm text-red-600 dark:text-red-400 mt-2">
                        {language === "ar" ? "الخطأ: " : "Error: "}
                        {invoice.error}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {invoice.status === "success" && (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    )}
                    {invoice.status === "error" && (
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    )}
                    {invoice.status === "processing" && (
                      <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                    )}
                    {invoice.status === "pending" && (
                      <Button
                        size="sm"
                        onClick={() => handleImportInvoice(invoice)}
                        disabled={isProcessing}
                      >
                        {language === "ar" ? "استيراد" : "Import"}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mt-6 pt-4 border-t">
              <Button
                onClick={handleImportAll}
                disabled={
                  isProcessing ||
                  importedInvoices.filter((inv) => inv.status === "pending").length === 0
                }
              >
                {language === "ar" ? "استيراد الكل" : "Import All"}
              </Button>
              <Button variant="outline" onClick={handleClear}>
                {language === "ar" ? "مسح" : "Clear"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
