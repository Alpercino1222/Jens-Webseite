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

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={QuoteRequest} />
      <Route path={"/impressum"} component={Impressum} />
      <Route path={"/datenschutz"} component={Datenschutz} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/dashboard/:id"} component={RequestDetail} />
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
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
