import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Debate } from "@shared/schema";
import { formatDate, timeRemaining, truncateText } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: debates, isLoading, error } = useQuery({
    queryKey: ["/api/debates"],
    refetchInterval: false,
  });

  const navigateTo = (path: string) => {
    setLocation(path);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-primary mb-4">DebateStake</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          An AI-powered debate platform with monetary stakes tied to argument truthfulness and clarity
        </p>
        <div className="mt-6">
          <Button 
            onClick={() => navigateTo("/create-debate")}
            className="bg-secondary hover:bg-blue-600 text-white px-6 py-3 rounded-md mr-4"
          >
            Start a Debate
          </Button>
          <Button 
            variant="outline"
            onClick={() => navigateTo("/how-it-works")}
            className="border border-gray-300 text-primary px-6 py-3 rounded-md"
          >
            How it Works
          </Button>
        </div>
      </header>

      <section className="mb-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-primary">Active Debates</h2>
          <div 
            onClick={() => navigateTo("/active-debates")}
            className="text-secondary hover:underline flex items-center cursor-pointer"
          >
            View all <ArrowRight className="ml-1 h-4 w-4" />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-2">
                  <div className="h-6 bg-gray-200 rounded w-24 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-full"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </CardContent>
                <CardFooter className="justify-between">
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8 text-accent">
            <p>Error loading debates. Please try again later.</p>
          </div>
        ) : debates && Array.isArray(debates) && debates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {debates.slice(0, 6).map((debate: Debate) => (
              <div 
                key={debate.id} 
                onClick={() => navigateTo(`/debates/${debate.id}`)}
                className="cursor-pointer"
              >
                <Card className="h-full hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <Badge variant="secondary" className="w-fit mb-2 uppercase">{debate.category}</Badge>
                    <CardTitle className="text-primary">{debate.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>
                      {truncateText(debate.description, 120)}
                    </CardDescription>
                  </CardContent>
                  <CardFooter className="justify-between">
                    <div className="text-sm text-gray-500">
                      {formatDate(new Date(debate.createdAt))}
                    </div>
                    <div className="text-sm font-medium text-secondary">
                      {timeRemaining(new Date(debate.endTime))}
                    </div>
                  </CardFooter>
                </Card>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No active debates found. Start a new one!</p>
          </div>
        )}
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-bold text-primary mb-6">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-primary">1. Stake Your Claim</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Join a debate and stake real money on your arguments. The stronger and more truthful your argument, the more you stand to gain.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-secondary">2. AI Verification</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Our AI system analyzes your arguments for factual accuracy, logical coherence, and clarity, providing real-time feedback.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-success">3. Earn Rewards</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Verified arguments earn rewards, while misleading claims lose stake. Truth and clarity are directly tied to monetary incentives.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-primary mb-6">Featured Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {["POLITICS", "TECHNOLOGY", "SCIENCE", "ECONOMICS"].map((category) => (
            <Card key={category} className="text-center hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="py-6">
                <h3 className="text-primary font-bold">{category}</h3>
                <p className="text-sm text-gray-500 mt-2">Explore debates</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
