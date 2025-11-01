import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { BarChart3, Users } from "lucide-react";
import Home from "@/pages/home";
import Statistics from "@/pages/statistics";
import NotFound from "@/pages/not-found";

function Navigation() {
  const [location] = useLocation();
  
  return (
    <nav className="border-b bg-card print:hidden">
      <div className="container mx-auto px-6 py-3">
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant={location === "/" ? "default" : "ghost"}
            size="default"
            data-testid="nav-link-patients"
          >
            <Link href="/">
              <Users className="h-4 w-4 mr-2" />
              Pacientët
            </Link>
          </Button>
          <Button
            asChild
            variant={location === "/statistics" ? "default" : "ghost"}
            size="default"
            data-testid="nav-link-statistics"
          >
            <Link href="/statistics">
              <BarChart3 className="h-4 w-4 mr-2" />
              Statistika
            </Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}

function Router() {
  return (
    <>
      <Navigation />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/statistics" component={Statistics} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
