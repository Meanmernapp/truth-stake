import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQueryFn, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { User } from "@shared/schema";
import { formatCurrency } from "@/lib/utils";
import { 
  Search, 
  MoreHorizontal, 
  Edit, 
  DollarSign, 
  Trash2, 
  Ban, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown,
  Award,
  UserCheck,
  Shield
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function UsersTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState("username");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [userToUpdate, setUserToUpdate] = useState<User | null>(null);
  const [adjustmentType, setAdjustmentType] = useState<"balance" | "reputation">("balance");
  const [adjustmentAmount, setAdjustmentAmount] = useState<number>(0);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Mock user data - this would normally come from your API
  const mockUsers: User[] = [
    {
      id: 1,
      username: "JohnDebater",
      email: "john@example.com",
      password: "",
      role: "admin",
      status: "active",
      balance: 125.5,
      reputation: 87,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      username: "SarahArguer",
      email: "sarah@example.com",
      password: "",
      role: "moderator",
      status: "active",
      balance: 250.75,
      reputation: 145,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: 3,
      username: "DebateMaster",
      email: "master@example.com",
      password: "",
      role: "user",
      status: "active",
      balance: 50.25,
      reputation: 112,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: 4,
      username: "LogicalThinker",
      email: "logic@example.com",
      password: "",
      role: "user",
      status: "suspended",
      balance: 10.0,
      reputation: 15,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    },
  ];
  
  // Fetch users query - using mock data for now
  const { data: users = mockUsers, isLoading } = useQuery({
    queryKey: ['/api/users'],
    queryFn: () => mockUsers,
    // In a real app, use getQueryFn<User[]>({ on401: "throw" }),
  });
  
  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: number) => {
      return apiRequest("DELETE", `/api/users/${userId}`);
    },
    onSuccess: () => {
      toast({
        title: "User deleted",
        description: "The user has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      setUserToDelete(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete user",
        variant: "destructive",
      });
    },
  });
  
  // Update user status mutation
  const updateUserStatusMutation = useMutation({
    mutationFn: async ({ userId, status }: { userId: number, status: string }) => {
      return apiRequest("PATCH", `/api/users/${userId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Status updated",
        description: "The user status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user status",
        variant: "destructive",
      });
    },
  });
  
  // Update user role mutation
  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: number, role: string }) => {
      return apiRequest("PATCH", `/api/users/${userId}/role`, { role });
    },
    onSuccess: () => {
      toast({
        title: "Role updated",
        description: "The user role has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user role",
        variant: "destructive",
      });
    },
  });
  
  // Adjust user balance/reputation mutation
  const adjustUserMutation = useMutation({
    mutationFn: async ({ userId, type, amount }: { userId: number, type: string, amount: number }) => {
      return apiRequest("POST", `/api/users/${userId}/adjust`, { type, amount });
    },
    onSuccess: () => {
      toast({
        title: "Adjustment applied",
        description: `User ${adjustmentType} has been adjusted successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      setUserToUpdate(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || `Failed to adjust user ${adjustmentType}`,
        variant: "destructive",
      });
    },
  });
  
  // Filter and sort users
  const filteredUsers = users
    .filter(user => {
      return searchQuery === "" || 
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.email && user.email.toLowerCase().includes(searchQuery.toLowerCase()));
    })
    .sort((a, b) => {
      const fieldA = a[sortField as keyof User];
      const fieldB = b[sortField as keyof User];
      
      // Handle null/undefined values
      if (fieldA === null || fieldA === undefined) return sortDirection === "asc" ? -1 : 1;
      if (fieldB === null || fieldB === undefined) return sortDirection === "asc" ? 1 : -1;
      
      // Safe comparison
      if (String(fieldA) < String(fieldB)) return sortDirection === "asc" ? -1 : 1;
      if (String(fieldA) > String(fieldB)) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  
  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };
  
  const confirmDeleteUser = (userId: number) => {
    setUserToDelete(userId);
  };
  
  const handleDeleteUser = () => {
    if (userToDelete !== null) {
      deleteUserMutation.mutate(userToDelete);
    }
  };
  
  const handleUserStatusChange = (userId: number, status: string) => {
    updateUserStatusMutation.mutate({ userId, status });
  };
  
  const handleUserRoleChange = (userId: number, role: string) => {
    updateUserRoleMutation.mutate({ userId, role });
  };
  
  const openAdjustmentDialog = (user: User, type: "balance" | "reputation") => {
    setUserToUpdate(user);
    setAdjustmentType(type);
    setAdjustmentAmount(0);
  };
  
  const handleAdjustment = () => {
    if (userToUpdate && adjustmentAmount !== 0) {
      adjustUserMutation.mutate({ 
        userId: userToUpdate.id, 
        type: adjustmentType, 
        amount: adjustmentAmount 
      });
    }
  };
  
  const getUserRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge variant="destructive" className="capitalize">Admin</Badge>;
      case "moderator":
        return <Badge variant="secondary" className="capitalize">Moderator</Badge>;
      default:
        return <Badge variant="outline" className="capitalize">{role}</Badge>;
    }
  };
  
  const getInitials = (username: string) => {
    return username.slice(0, 2).toUpperCase();
  };
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="search"
              placeholder="Search users..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>
      
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead 
                className="w-[200px] cursor-pointer hover:bg-gray-100" 
                onClick={() => handleSort("username")}
              >
                <div className="flex items-center">
                  Username
                  {sortField === "username" && (
                    sortDirection === "asc" ? <ArrowUp className="ml-1 h-4 w-4" /> : <ArrowDown className="ml-1 h-4 w-4" />
                  )}
                  {sortField !== "username" && <ArrowUpDown className="ml-1 h-4 w-4 opacity-30" />}
                </div>
              </TableHead>
              <TableHead>Email</TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-gray-100" 
                onClick={() => handleSort("role")}
              >
                <div className="flex items-center">
                  Role
                  {sortField === "role" && (
                    sortDirection === "asc" ? <ArrowUp className="ml-1 h-4 w-4" /> : <ArrowDown className="ml-1 h-4 w-4" />
                  )}
                  {sortField !== "role" && <ArrowUpDown className="ml-1 h-4 w-4 opacity-30" />}
                </div>
              </TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Reputation</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-8 w-8 bg-primary text-white">
                        <AvatarFallback>{getInitials(user.username)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{user.username}</span>
                    </div>
                  </TableCell>
                  <TableCell>{user.email || "—"}</TableCell>
                  <TableCell>{getUserRoleBadge(user.role)}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <DollarSign className="h-3.5 w-3.5 text-green-600 mr-1" />
                      {formatCurrency(user.balance)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Award className="h-3.5 w-3.5 text-amber-500 mr-1" />
                      {user.reputation} pts
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openAdjustmentDialog(user, "balance")}>
                          <DollarSign className="mr-2 h-4 w-4 text-green-600" />
                          Adjust Balance
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openAdjustmentDialog(user, "reputation")}>
                          <Award className="mr-2 h-4 w-4 text-amber-500" />
                          Adjust Reputation
                        </DropdownMenuItem>
                        
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Role</DropdownMenuLabel>
                        {user.role !== "user" && (
                          <DropdownMenuItem onClick={() => handleUserRoleChange(user.id, "user")}>
                            <UserCheck className="mr-2 h-4 w-4" />
                            Make Regular User
                          </DropdownMenuItem>
                        )}
                        {user.role !== "moderator" && (
                          <DropdownMenuItem onClick={() => handleUserRoleChange(user.id, "moderator")}>
                            <Shield className="mr-2 h-4 w-4 text-blue-600" />
                            Make Moderator
                          </DropdownMenuItem>
                        )}
                        {user.role !== "admin" && (
                          <DropdownMenuItem onClick={() => handleUserRoleChange(user.id, "admin")}>
                            <Shield className="mr-2 h-4 w-4 text-red-600" />
                            Make Admin
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Status</DropdownMenuLabel>
                        {user.status !== "active" && (
                          <DropdownMenuItem onClick={() => handleUserStatusChange(user.id, "active")}>
                            <UserCheck className="mr-2 h-4 w-4 text-green-600" />
                            Activate
                          </DropdownMenuItem>
                        )}
                        {user.status !== "suspended" && (
                          <DropdownMenuItem onClick={() => handleUserStatusChange(user.id, "suspended")}>
                            <Ban className="mr-2 h-4 w-4 text-red-600" />
                            Suspend
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600" 
                          onClick={() => confirmDeleteUser(user.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Deletion confirmation dialog */}
      <AlertDialog open={userToDelete !== null} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the user
              account and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteUser}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Adjustment dialog */}
      <Dialog open={userToUpdate !== null} onOpenChange={(open) => !open && setUserToUpdate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {adjustmentType === "balance" ? "Adjust User Balance" : "Adjust User Reputation"}
            </DialogTitle>
            <DialogDescription>
              {userToUpdate && (
                <div className="pt-2">
                  <p>User: <span className="font-medium">{userToUpdate.username}</span></p>
                  <p className="mt-1">
                    Current {adjustmentType}: 
                    <span className="font-medium ml-1">
                      {adjustmentType === "balance" 
                        ? formatCurrency(userToUpdate.balance) 
                        : `${userToUpdate.reputation} points`}
                    </span>
                  </p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={adjustmentAmount.toString()}
                onChange={(e) => setAdjustmentAmount(parseFloat(e.target.value) || 0)}
                className="text-right"
              />
              <span className="text-gray-500 w-24">
                {adjustmentType === "balance" ? "dollars" : "points"}
              </span>
            </div>
            
            <p className="text-sm text-gray-500 mt-2">
              {adjustmentAmount > 0 
                ? `Add ${adjustmentAmount} ${adjustmentType === "balance" ? "dollars" : "points"}`
                : adjustmentAmount < 0 
                  ? `Remove ${Math.abs(adjustmentAmount)} ${adjustmentType === "balance" ? "dollars" : "points"}`
                  : "Enter a positive or negative value"}
            </p>
          </div>
          
          <DialogFooter className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setUserToUpdate(null)}>
              Cancel
            </Button>
            <Button onClick={handleAdjustment} disabled={adjustmentAmount === 0}>
              Apply Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}