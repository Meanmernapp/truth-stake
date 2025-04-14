import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Header from "@/components/layout/header";
import Home from "@/pages/home";
import Debate from "@/pages/debate";
import CreateDebate from "@/pages/create-debate";
import ActiveDebates from "@/pages/active-debates";
import Rankings from "@/pages/rankings";
import HowItWorks from "@/pages/how-it-works";
import Profile from "@/pages/profile";
import AdminDashboard from "@/pages/admin";

function Router() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/debates/:id" component={Debate} />
          <Route path="/create-debate" component={CreateDebate} />
          <Route path="/active-debates" component={ActiveDebates} />
          <Route path="/rankings" component={Rankings} />
          <Route path="/how-it-works" component={HowItWorks} />
          <Route path="/profile/:id" component={Profile} />
          <Route path="/admin" component={AdminDashboard} />
          <Route component={NotFound} />
        </Switch>
      </div>
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
    </QueryClientProvider>
  );
}

export default App;
