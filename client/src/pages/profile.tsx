import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'wouter';
import type { User as UserType } from '@shared/schema';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import { AddFundsButton } from '@/components/payments';
import { Loader2, Award, Bookmark, User as UserIcon, Coins } from 'lucide-react';

export default function ProfilePage() {
  const params = useParams();
  const userId = parseInt(params.id || '0');
  const [amountToAdd, setAmountToAdd] = useState(10);

  const { data: user, isLoading } = useQuery<UserType>({ 
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId
  });

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (!user) {
    return (
      <div className="container mx-auto py-8">
        <h1 className="text-2xl font-bold mb-4">User Not Found</h1>
        <p>The requested user profile could not be found.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="grid gap-8 md:grid-cols-[300px_1fr]">
        {/* User info sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="bg-primary/10 p-3 rounded-full">
                  <UserIcon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle>{user.username}</CardTitle>
                  <CardDescription>Member since {new Date(user.createdAt).toLocaleDateString()}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Balance</span>
                </div>
                <span className="font-bold">{formatCurrency(user.balance)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Reputation</span>
                </div>
                <span className="font-bold">{user.reputation}</span>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-4">
              <div className="grid grid-cols-2 gap-2 w-full">
                <Select 
                  value={amountToAdd.toString()} 
                  onValueChange={(value) => setAmountToAdd(parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Amount" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">$10</SelectItem>
                    <SelectItem value="20">$20</SelectItem>
                    <SelectItem value="50">$50</SelectItem>
                    <SelectItem value="100">$100</SelectItem>
                  </SelectContent>
                </Select>
                <AddFundsButton 
                  userId={user.id} 
                  amount={amountToAdd} 
                  className="w-full"
                />
              </div>
            </CardFooter>
          </Card>
        </div>

        {/* Main content */}
        <div className="space-y-6">
          <Tabs defaultValue="debates">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="debates">My Debates</TabsTrigger>
              <TabsTrigger value="arguments">My Arguments</TabsTrigger>
              <TabsTrigger value="saves">Saved Debates</TabsTrigger>
            </TabsList>
            <TabsContent value="debates" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bookmark className="h-5 w-5" />
                    My Debates
                  </CardTitle>
                  <CardDescription>
                    Debates you've created or participated in
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Placeholder for debates - would be implemented with actual data */}
                  <div className="text-center py-8 text-muted-foreground">
                    <p>You haven't participated in any debates yet.</p>
                    <Button className="mt-4" variant="outline">
                      Find a Debate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="arguments" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Arguments</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Placeholder for arguments - would be implemented with actual data */}
                  <div className="text-center py-8 text-muted-foreground">
                    <p>You haven't made any arguments yet.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="saves" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Saved Debates</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Placeholder for saved debates - would be implemented with actual data */}
                  <div className="text-center py-8 text-muted-foreground">
                    <p>You haven't saved any debates yet.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="grid gap-8 md:grid-cols-[300px_1fr]">
        {/* Sidebar skeleton */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            </CardContent>
            <CardFooter>
              <Skeleton className="h-10 w-full" />
            </CardFooter>
          </Card>
        </div>

        {/* Main content skeleton */}
        <div className="space-y-6">
          <Skeleton className="h-10 w-full" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}