import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import Categories from "./pages/Categories";
import Transactions from "./pages/Transactions";
import Debts from "./pages/Debts";
import Invoices from "./pages/Invoices";
import Payroll from "./pages/Payroll";
import Budget from "./pages/Budget";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import SecurityDashboardPage from "./pages/SecurityDashboard";

function Router() {
  return (
    <Switch>
      <Route path={"/"}>
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      </Route>
      <Route path={"/accounts"}>
        <DashboardLayout>
          <Accounts />
        </DashboardLayout>
      </Route>
      <Route path={"/categories"}>
        <DashboardLayout>
          <Categories />
        </DashboardLayout>
      </Route>
      <Route path={"/transactions"}>
        <DashboardLayout>
          <Transactions />
        </DashboardLayout>
      </Route>
      <Route path={"/debts"}>
        <DashboardLayout>
          <Debts />
        </DashboardLayout>
      </Route>
      <Route path={"/invoices"}>
        <DashboardLayout>
          <Invoices />
        </DashboardLayout>
      </Route>
      <Route path={"/payroll"}>
        <DashboardLayout>
          <Payroll />
        </DashboardLayout>
      </Route>
      <Route path={"/budget"}>
        <DashboardLayout>
          <Budget />
        </DashboardLayout>
      </Route>
      <Route path={"/reports"}>
        <DashboardLayout>
          <Reports />
        </DashboardLayout>
      </Route>
      <Route path="/settings">
        <DashboardLayout>
          <Settings />
        </DashboardLayout>
      </Route>
      <Route path="/notifications">
        <DashboardLayout>
          <Notifications />
        </DashboardLayout>
      </Route>
      <Route path="/security">
        <DashboardLayout>
          <SecurityDashboardPage />
        </DashboardLayout>
      </Route>
      <Route path="/profile">
        <DashboardLayout>
          <Profile />
        </DashboardLayout>
      </Route>
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ThemeProvider defaultTheme="system" switchable>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
