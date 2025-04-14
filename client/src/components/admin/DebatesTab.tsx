import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQueryFn, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Debate } from "@shared/schema";
import { formatDate, truncateText } from "@/lib/utils";
import { 
  Search, 
  Tag, 
  Calendar, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Flag,
  Trash2,
  ArrowUpDown,
  Plus,
  Lock,
  Unlock,
  CheckCircle,
  XCircle
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function DebatesTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [debateToDelete, setDebateToDelete] = useState<number | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch debates
  const { data: debates = [], isLoading } = useQuery({
    queryKey: ['/api/debates'],
    queryFn: getQueryFn<Debate[]>({ on401: "returnNull" }),
  });
  
  // Delete debate mutation
  const deleteDebateMutation = useMutation({
    mutationFn: async (debateId: number) => {
      return apiRequest("DELETE", `/api/debates/${debateId}`);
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
      return apiRequest("PATCH", `/api/debates/${debateId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Status updated",
        description: "The debate status has been updated successfully.",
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
  
  // Filter debates
  const filteredDebates = debates
    .filter(debate => {
      // Search filter
      const matchesSearch = searchQuery === "" || 
        debate.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        debate.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Status filter
      const matchesStatus = !statusFilter || debate.status === statusFilter;
      
      // Category filter
      const matchesCategory = !categoryFilter || debate.category === categoryFilter;
      
      return matchesSearch && matchesStatus && matchesCategory;
    })
    .sort((a, b) => {
      const fieldA = a[sortField as keyof Debate];
      const fieldB = b[sortField as keyof Debate];
      
      // Handle null/undefined values
      if (fieldA === null || fieldA === undefined) return sortDirection === "asc" ? -1 : 1;
      if (fieldB === null || fieldB === undefined) return sortDirection === "asc" ? 1 : -1;
      
      if (sortField === "createdAt" || sortField === "endTime") {
        return sortDirection === "asc" 
          ? new Date(fieldA as string).getTime() - new Date(fieldB as string).getTime()
          : new Date(fieldB as string).getTime() - new Date(fieldA as string).getTime();
      }
      
      // String comparison for other fields
      if (String(fieldA) < String(fieldB)) return sortDirection === "asc" ? -1 : 1;
      if (String(fieldA) > String(fieldB)) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  
  // Sort handler
  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };
  
  // Delete confirmation
  const confirmDeleteDebate = (debateId: number) => {
    setDebateToDelete(debateId);
  };
  
  const handleDeleteDebate = () => {
    if (debateToDelete !== null) {
      deleteDebateMutation.mutate(debateToDelete);
    }
  };
  
  // Status update handler
  const handleStatusChange = (debateId: number, status: string) => {
    updateDebateStatusMutation.mutate({ debateId, status });
  };
  
  // Unique categories
  const categories = Array.from(new Set(debates.map(debate => debate.category)));
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-lg font-semibold">Debate Management</h3>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Debate
        </Button>
      </div>
      
      {/* Filters */}
      <div className="flex flex-wrap gap-4">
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
              <Tag className="h-4 w-4" />
              <span>{statusFilter || "All Status"}</span>
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
        
        <Select 
          value={categoryFilter || ""} 
          onValueChange={(value) => setCategoryFilter(value || null)}
        >
          <SelectTrigger className="w-[140px]">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              <span>{categoryFilter || "All Categories"}</span>
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Categories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {/* Debates Table */}
      {isLoading ? (
        <div className="rounded-md border p-8 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredDebates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center pt-6 pb-8">
            <h3 className="text-lg font-medium text-gray-700 mb-1">No Debates Found</h3>
            <p className="text-sm text-gray-500 text-center max-w-sm">
              No debates match your current filters. Try adjusting your search criteria.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-100" 
                  onClick={() => handleSort("title")}
                >
                  <div className="flex items-center">
                    Title
                    <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                  </div>
                </TableHead>
                <TableHead>Category</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-100" 
                  onClick={() => handleSort("createdAt")}
                >
                  <div className="flex items-center">
                    Created
                    <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                  </div>
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Arguments</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDebates.map((debate) => (
                <TableRow key={debate.id}>
                  <TableCell>
                    <div className="font-medium">{truncateText(debate.title, 60)}</div>
                    <div className="text-xs text-gray-500 mt-1">{truncateText(debate.description, 80)}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {debate.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-3.5 w-3.5 mr-1" />
                      {formatDate(new Date(debate.createdAt))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={
                        debate.status === "active" ? "success" :
                        debate.status === "completed" ? "default" :
                        debate.status === "suspended" ? "destructive" : "secondary"
                      }
                      className="capitalize"
                    >
                      {debate.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {debate.argumentsCount || (debate.proponentCount + debate.opponentCount)}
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
                        <DropdownMenuItem onClick={() => window.location.href = `/debates/${debate.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Debate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => window.location.href = `/admin/edit-debate/${debate.id}`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Debate
                        </DropdownMenuItem>
                        
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Status</DropdownMenuLabel>
                        {debate.status !== "active" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(debate.id, "active")}>
                            <Unlock className="mr-2 h-4 w-4 text-green-600" />
                            Set as Active
                          </DropdownMenuItem>
                        )}
                        {debate.status !== "completed" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(debate.id, "completed")}>
                            <CheckCircle className="mr-2 h-4 w-4 text-blue-600" />
                            Mark as Completed
                          </DropdownMenuItem>
                        )}
                        {debate.status !== "suspended" && (
                          <DropdownMenuItem onClick={() => handleStatusChange(debate.id, "suspended")}>
                            <Lock className="mr-2 h-4 w-4 text-red-600" />
                            Suspend Debate
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => window.location.href = `/admin/reports?debateId=${debate.id}`}>
                          <Flag className="mr-2 h-4 w-4 text-amber-600" />
                          View Reports
                        </DropdownMenuItem>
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
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      
      {/* Delete confirmation dialog */}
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