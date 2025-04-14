import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQueryFn, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Debate } from "@shared/schema";
import { 
  Search, Filter, ArrowUp, ArrowDown, MoreHorizontal, 
  Edit, Trash2, Eye, ArrowUpDown, Check, Ban, Calendar
} from "lucide-react";
import { format } from "date-fns";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function DebatesTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [debateToDelete, setDebateToDelete] = useState<number | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch all debates
  const { data: debates = [], isLoading } = useQuery({
    queryKey: ['/api/debates'],
    queryFn: getQueryFn<Debate[]>({ on401: "throw" }),
  });
  
  // Delete debate mutation
  const deleteDebateMutation = useMutation({
    mutationFn: async (debateId: number) => {
      return apiRequest("DELETE", `/api/admin/debates/${debateId}`);
    },
    onSuccess: () => {
      toast({
        title: "Debate deleted",
        description: "The debate has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/debates'] });
      setDebateToDelete(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete debate",
        variant: "destructive",
      });
    },
  });
  
  // Update debate status mutation
  const updateDebateStatusMutation = useMutation({
    mutationFn: async ({ debateId, status }: { debateId: number, status: string }) => {
      return apiRequest("PATCH", `/api/admin/debates/${debateId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Status updated",
        description: "Debate status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/debates'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update debate status",
        variant: "destructive",
      });
    },
  });
  
  // Filter and sort debates
  const filteredDebates = debates
    .filter(debate => {
      const matchesSearch = searchQuery === "" || 
        debate.title.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === null || debate.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const fieldA = a[sortField as keyof Debate];
      const fieldB = b[sortField as keyof Debate];
      
      if (fieldA < fieldB) return sortDirection === "asc" ? -1 : 1;
      if (fieldA > fieldB) return sortDirection === "asc" ? 1 : -1;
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
  
  const confirmDeleteDebate = (debateId: number) => {
    setDebateToDelete(debateId);
  };
  
  const handleDeleteDebate = () => {
    if (debateToDelete !== null) {
      deleteDebateMutation.mutate(debateToDelete);
    }
  };
  
  const handleStatusChange = (debateId: number, status: string) => {
    updateDebateStatusMutation.mutate({ debateId, status });
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="success" className="capitalize">Active</Badge>;
      case "completed":
        return <Badge variant="secondary" className="capitalize">Completed</Badge>;
      case "pending":
        return <Badge variant="outline" className="capitalize">Pending</Badge>;
      case "locked":
        return <Badge variant="destructive" className="capitalize">Locked</Badge>;
      case "suspended":
        return <Badge variant="destructive" className="capitalize">Suspended</Badge>;
      default:
        return <Badge variant="outline" className="capitalize">{status}</Badge>;
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="search"
              placeholder="Search debates..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <Select 
            value={statusFilter || ""} 
            onValueChange={(value) => setStatusFilter(value || null)}
          >
            <SelectTrigger className="w-[140px]">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <span>{statusFilter || "All Status"}</span>
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="locked">Locked</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Button>
            Create New Debate
          </Button>
        </div>
      </div>
      
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead 
                className="w-[300px] cursor-pointer hover:bg-gray-100" 
                onClick={() => handleSort("title")}
              >
                <div className="flex items-center">
                  Title
                  {sortField === "title" && (
                    sortDirection === "asc" ? <ArrowUp className="ml-1 h-4 w-4" /> : <ArrowDown className="ml-1 h-4 w-4" />
                  )}
                  {sortField !== "title" && <ArrowUpDown className="ml-1 h-4 w-4 opacity-30" />}
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-gray-100" 
                onClick={() => handleSort("status")}
              >
                <div className="flex items-center">
                  Status
                  {sortField === "status" && (
                    sortDirection === "asc" ? <ArrowUp className="ml-1 h-4 w-4" /> : <ArrowDown className="ml-1 h-4 w-4" />
                  )}
                  {sortField !== "status" && <ArrowUpDown className="ml-1 h-4 w-4 opacity-30" />}
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-gray-100" 
                onClick={() => handleSort("createdAt")}
              >
                <div className="flex items-center">
                  Created
                  {sortField === "createdAt" && (
                    sortDirection === "asc" ? <ArrowUp className="ml-1 h-4 w-4" /> : <ArrowDown className="ml-1 h-4 w-4" />
                  )}
                  {sortField !== "createdAt" && <ArrowUpDown className="ml-1 h-4 w-4 opacity-30" />}
                </div>
              </TableHead>
              <TableHead>Arguments</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredDebates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                  No debates found
                </TableCell>
              </TableRow>
            ) : (
              filteredDebates.map((debate) => (
                <TableRow key={debate.id}>
                  <TableCell className="font-medium">{debate.title}</TableCell>
                  <TableCell>{getStatusBadge(debate.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-gray-500" />
                      <span>{format(new Date(debate.createdAt), "MMM d, yyyy")}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Badge variant="outline" className="bg-blue-50">Pro: {debate.proponentCount || 0}</Badge>
                      <Badge variant="outline" className="bg-red-50">Con: {debate.opponentCount || 0}</Badge>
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
                        <DropdownMenuItem onClick={() => window.location.href = `/debate/${debate.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Moderation</DropdownMenuLabel>
                        {debate.status !== "active" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(debate.id, "active")}>
                            <Check className="mr-2 h-4 w-4 text-green-600" />
                            Activate
                          </DropdownMenuItem>
                        )}
                        {debate.status !== "locked" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(debate.id, "locked")}>
                            <Ban className="mr-2 h-4 w-4 text-amber-600" />
                            Lock
                          </DropdownMenuItem>
                        )}
                        {debate.status !== "suspended" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(debate.id, "suspended")}>
                            <Ban className="mr-2 h-4 w-4 text-red-600" />
                            Suspend
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600" 
                          onClick={() => confirmDeleteDebate(debate.id)}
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
      
      <AlertDialog open={debateToDelete !== null} onOpenChange={(open) => !open && setDebateToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the debate
              and all associated arguments and citations.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteDebate}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}