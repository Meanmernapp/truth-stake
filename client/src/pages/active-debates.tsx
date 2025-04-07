import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Debate } from "@shared/schema";
import { formatDate, timeRemaining, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardFooter, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, Users, DollarSign, ChevronRight } from "lucide-react";

export default function ActiveDebates() {
  const { data: debates, isLoading, error } = useQuery({
    queryKey: ["/api/debates?active=true"],
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-primary">Active Debates</h1>
        <Link href="/create-debate">
          <a className="bg-secondary hover:bg-blue-600 text-white px-4 py-2 rounded-md">
            Start a Debate
          </a>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="flex justify-between">
                  <div className="h-6 bg-gray-200 rounded w-24"></div>
                  <div className="h-6 bg-gray-200 rounded w-32"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-full mt-2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <div className="flex space-x-4">
                  <div className="h-6 bg-gray-200 rounded w-24"></div>
                  <div className="h-6 bg-gray-200 rounded w-24"></div>
                  <div className="h-6 bg-gray-200 rounded w-24"></div>
                </div>
                <div className="h-6 bg-gray-200 rounded w-16"></div>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-8 text-accent">
          <p>Error loading debates. Please try again later.</p>
        </div>
      ) : debates && debates.length > 0 ? (
        <div className="space-y-4">
          {debates.map((debate: Debate) => (
            <Link key={debate.id} href={`/debates/${debate.id}`}>
              <a className="block">
                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <Badge variant="secondary" className="uppercase">{debate.category}</Badge>
                      <div className="text-sm font-medium text-secondary">
                        {timeRemaining(new Date(debate.endTime))}
                      </div>
                    </div>
                    <CardTitle className="text-primary mt-2">{debate.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 line-clamp-2">{debate.description}</p>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <div className="flex space-x-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <CalendarDays className="h-4 w-4 mr-1" />
                        {formatDate(new Date(debate.createdAt))}
                      </div>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {debate.argumentsCount} arguments
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        {formatCurrency(debate.totalStake)}
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </CardFooter>
                </Card>
              </a>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <h3 className="text-xl font-semibold text-primary mb-2">No active debates found</h3>
          <p className="text-gray-600 mb-6">Be the first to start an interesting debate!</p>
          <Link href="/create-debate">
            <a className="bg-secondary hover:bg-blue-600 text-white px-6 py-2 rounded-md">
              Create a Debate
            </a>
          </Link>
        </div>
      )}
    </div>
  );
}
