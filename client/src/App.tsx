import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "./hooks/use-auth";
import { MobileLayout } from "./components/layout/mobile-layout";

// Pages
import Home from "@/pages/home";
import LogMeal from "@/pages/log-meal";
import DietPlan from "@/pages/diet-plan";
import ChefAI from "@/pages/chef-ai";
import Profile from "@/pages/profile";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import NotFound from "@/pages/not-found";

function AuthenticatedApp() {
  return (
    <MobileLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/log-meal" component={LogMeal} />
        <Route path="/diet-plan" component={DietPlan} />
        <Route path="/chef-ai" component={ChefAI} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </MobileLayout>
  );
}

function UnauthenticatedApp() {
  return (
    <div className="mobile-container">
      <Switch>
        <Route path="/" component={Login} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route component={Login} />
      </Switch>
    </div>
  );
}

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="mobile-container flex items-center justify-center min-h-screen">
        <div className="loading-shimmer w-32 h-8 rounded-lg"></div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        {user ? <AuthenticatedApp /> : <UnauthenticatedApp />}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
