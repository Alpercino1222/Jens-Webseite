import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import QuoteRequest from "./pages/QuoteRequest";
import Impressum from "./pages/Impressum";
import Datenschutz from "./pages/Datenschutz";
import { Dashboard } from "./pages/Dashboard";
import { RequestDetail } from "./pages/RequestDetail";
import { TeamManagement } from "./pages/TeamManagement";
import { AdminTransfer } from "./pages/AdminTransfer";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { InvoicesPage } from "./pages/Invoices";
import { InvoiceArchivePage } from "./pages/InvoiceArchive";
import { CookieBanner } from "./components/CookieBanner";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={QuoteRequest} />
      <Route path={"/impressum"} component={Impressum} />
      <Route path={"/datenschutz"} component={Datenschutz} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/dashboard/:id"} component={RequestDetail} />
      <Route path={"/team-management"} component={TeamManagement} />
      <Route path={"/transfer-admin"} component={AdminTransfer} />
      <Route path={"/invoices"} component={InvoicesPage} />
      <Route path={"/invoices/archive"} component={InvoiceArchivePage} />
      <Route path={"/login"} component={Login} />
      <Route path={"/register"} component={Register} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
          <CookieBanner />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
