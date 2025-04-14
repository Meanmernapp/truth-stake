import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQueryFn, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertTriangle, MessageSquare, Shield, Check, X, 
  ExternalLink, Calendar, User, FileText, MoreHorizontal, Eye, Flag,
  Search
} from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

interface Report {
  id: number;
  type: "debate" | "argument" | "citation" | "user";
  targetId: number;
  targetTitle: string;
  targetLink: string;
  reporterId: number;
  reporterName: string;
  reason: string;
  details: string;
  status: "pending" | "resolved" | "dismissed";
  createdAt: Date;
  resolvedAt?: Date;
  moderatorId?: number;
  moderatorNote?: string;
}

export default function ReportsTab() {
  const [reportFilter, setReportFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [moderatorNote, setModeratorNote] = useState("");
  const [actionType, setActionType] = useState<"resolve" | "dismiss" | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch reports
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['/api/admin/reports', statusFilter],
    queryFn: getQueryFn<Report[]>({ on401: "throw" }),
  });
  
  // Update report status mutation
  const updateReportMutation = useMutation({
    mutationFn: async ({ 
      reportId, 
      status, 
      note 
    }: { 
      reportId: number, 
      status: string, 
      note: string 
    }) => {
      return apiRequest("PATCH", `/api/admin/reports/${reportId}/status`, { status, note });
    },
    onSuccess: () => {
      toast({
        title: `Report ${actionType === "resolve" ? "resolved" : "dismissed"}`,
        description: `The report has been ${actionType === "resolve" ? "resolved" : "dismissed"} successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/reports'] });
      setSelectedReport(null);
      setModeratorNote("");
      setActionType(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update report status",
        variant: "destructive",
      });
    },
  });
  
  // Filter and sort reports
  const filteredReports = reports
    .filter(report => {
      const matchesType = !reportFilter || report.type === reportFilter;
      const matchesStatus = report.status === statusFilter;
      const matchesSearch = !searchQuery || 
        report.targetTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.reporterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.reason.toLowerCase().includes(searchQuery.toLowerCase());
        
      return matchesType && matchesStatus && matchesSearch;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  const handleReportAction = (report: Report, action: "resolve" | "dismiss") => {
    setSelectedReport(report);
    setActionType(action);
    setModeratorNote("");
  };
  
  const submitReportAction = () => {
    if (selectedReport && actionType) {
      updateReportMutation.mutate({
        reportId: selectedReport.id,
        status: actionType === "resolve" ? "resolved" : "dismissed",
        note: moderatorNote
      });
    }
  };
  
  const getReportTypeBadge = (type: string) => {
    switch (type) {
      case "debate":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700">Debate</Badge>;
      case "argument":
        return <Badge variant="outline" className="bg-green-50 text-green-700">Argument</Badge>;
      case "citation":
        return <Badge variant="outline" className="bg-purple-50 text-purple-700">Citation</Badge>;
      case "user":
        return <Badge variant="outline" className="bg-orange-50 text-orange-700">User</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };
  
  const getReportStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-amber-50 text-amber-700">Pending</Badge>;
      case "resolved":
        return <Badge variant="outline" className="bg-green-50 text-green-700">Resolved</Badge>;
      case "dismissed":
        return <Badge variant="outline" className="bg-gray-50 text-gray-700">Dismissed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-lg font-semibold">
          Content Reports
          <span className="ml-2 text-sm font-normal text-gray-500">
            ({reports.filter(r => r.status === "pending").length} pending)
          </span>
        </h3>
        
        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full sm:w-auto">
          <TabsList>
            <TabsTrigger value="pending" className="flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Pending</span>
              {reports.filter(r => r.status === "pending").length > 0 && (
                <Badge variant="secondary" className="ml-1">{reports.filter(r => r.status === "pending").length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="resolved">Resolved</TabsTrigger>
            <TabsTrigger value="dismissed">Dismissed</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            type="search"
            placeholder="Search reports..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <Select 
          value={reportFilter || ""} 
          onValueChange={(value) => setReportFilter(value || null)}
        >
          <SelectTrigger className="w-[140px]">
            <div className="flex items-center gap-2">
              <Flag className="h-4 w-4" />
              <span>{reportFilter ? `${reportFilter.charAt(0).toUpperCase() + reportFilter.slice(1)}s` : "All Types"}</span>
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Types</SelectItem>
            <SelectItem value="debate">Debates</SelectItem>
            <SelectItem value="argument">Arguments</SelectItem>
            <SelectItem value="citation">Citations</SelectItem>
            <SelectItem value="user">Users</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Reports Table */}
      {isLoading ? (
        <div className="rounded-md border p-8 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredReports.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center pt-6 pb-8">
            <Shield className="h-12 w-12 text-gray-300 mb-3" />
            <h3 className="text-lg font-medium text-gray-700 mb-1">No Reports Found</h3>
            <p className="text-sm text-gray-500 text-center max-w-sm">
              {statusFilter === "pending" 
                ? "There are no pending reports that need your attention."
                : `No ${statusFilter} reports match your current filters.`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead className="w-[350px]">Reported Content</TableHead>
                <TableHead>Reporter</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    {getReportTypeBadge(report.type)}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium line-clamp-1">{report.targetTitle}</div>
                    <a 
                      href={report.targetLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs text-blue-600 hover:underline flex items-center mt-1"
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      View {report.type}
                    </a>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-1 text-sm">
                      <User className="h-3.5 w-3.5 text-gray-500" />
                      <span>{report.reporterName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[200px] truncate text-sm">{report.reason}</div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-1 text-sm">
                      <Calendar className="h-3.5 w-3.5 text-gray-500" />
                      <span>{format(new Date(report.createdAt), "MMM d, yyyy")}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {statusFilter === "pending" ? (
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => handleReportAction(report, "dismiss")}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Dismiss
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-green-600 border-green-200 hover:bg-green-50"
                          onClick={() => handleReportAction(report, "resolve")}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Resolve
                        </Button>
                      </div>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => window.open(report.targetLink, '_blank')}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Content
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setSelectedReport(report)}>
                            <FileText className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          {report.status === "dismissed" && (
                            <DropdownMenuItem onClick={() => handleReportAction(report, "resolve")}>
                              <Check className="mr-2 h-4 w-4 text-green-600" />
                              Mark as Resolved
                            </DropdownMenuItem>
                          )}
                          {report.status === "resolved" && (
                            <DropdownMenuItem onClick={() => handleReportAction(report, "dismiss")}>
                              <X className="mr-2 h-4 w-4 text-gray-600" />
                              Mark as Dismissed
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      
      {/* Report Action Dialog */}
      <Dialog open={selectedReport !== null && actionType !== null} onOpenChange={(open) => !open && setSelectedReport(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === "resolve" ? "Resolve Report" : "Dismiss Report"}
            </DialogTitle>
            <DialogDescription>
              {actionType === "resolve" 
                ? "Resolving confirms the report was valid and action was taken."
                : "Dismissing indicates the report was reviewed but no action was needed."}
            </DialogDescription>
          </DialogHeader>
          
          {selectedReport && (
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <div className="grid grid-cols-[120px_1fr] gap-1 text-sm">
                  <div className="font-medium text-gray-500">Type:</div>
                  <div>{getReportTypeBadge(selectedReport.type)}</div>
                  
                  <div className="font-medium text-gray-500">Content:</div>
                  <div>{selectedReport.targetTitle}</div>
                  
                  <div className="font-medium text-gray-500">Reported by:</div>
                  <div>{selectedReport.reporterName}</div>
                  
                  <div className="font-medium text-gray-500">Reason:</div>
                  <div>{selectedReport.reason}</div>
                </div>
                
                {selectedReport.details && (
                  <div className="mt-2 p-3 bg-gray-50 rounded-md text-sm">
                    <p className="font-medium text-gray-500 mb-1">Additional details:</p>
                    <p className="text-gray-700">{selectedReport.details}</p>
                  </div>
                )}
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Moderator notes
                  <span className="text-gray-400 font-normal ml-1">(optional)</span>
                </label>
                <Textarea
                  placeholder={`Add notes about why you're ${actionType === "resolve" ? "resolving" : "dismissing"} this report...`}
                  value={moderatorNote}
                  onChange={(e) => setModeratorNote(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}
          
          <DialogFooter className="flex items-center">
            <Button variant="outline" onClick={() => setSelectedReport(null)}>
              Cancel
            </Button>
            <Button 
              onClick={submitReportAction}
              variant={actionType === "resolve" ? "default" : "outline"}
              className={actionType === "dismiss" ? "border-red-200 text-red-600 hover:bg-red-50" : ""}
            >
              {actionType === "resolve" ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Resolve Report
                </>
              ) : (
                <>
                  <X className="mr-2 h-4 w-4" />
                  Dismiss Report
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Report Details Dialog */}
      <Dialog open={selectedReport !== null && actionType === null} onOpenChange={(open) => !open && setSelectedReport(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Details</DialogTitle>
          </DialogHeader>
          
          {selectedReport && (
            <div className="py-4 space-y-4">
              <div className="grid grid-cols-[120px_1fr] gap-2 text-sm">
                <div className="font-medium text-gray-500">Status:</div>
                <div>{getReportStatusBadge(selectedReport.status)}</div>
                
                <div className="font-medium text-gray-500">Type:</div>
                <div>{getReportTypeBadge(selectedReport.type)}</div>
                
                <div className="font-medium text-gray-500">Content:</div>
                <div className="break-all">
                  {selectedReport.targetTitle}
                  <a 
                    href={selectedReport.targetLink} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-blue-600 hover:underline flex items-center mt-1"
                  >
                    <ExternalLink className="h-3 w-3 mr-1" />
                    View {selectedReport.type}
                  </a>
                </div>
                
                <div className="font-medium text-gray-500">Reported by:</div>
                <div>{selectedReport.reporterName}</div>
                
                <div className="font-medium text-gray-500">Date:</div>
                <div>{format(new Date(selectedReport.createdAt), "MMM d, yyyy HH:mm")}</div>
                
                <div className="font-medium text-gray-500">Reason:</div>
                <div>{selectedReport.reason}</div>
              </div>
              
              {selectedReport.details && (
                <div className="mt-2 p-3 bg-gray-50 rounded-md text-sm">
                  <p className="font-medium text-gray-500 mb-1">Additional details:</p>
                  <p className="text-gray-700">{selectedReport.details}</p>
                </div>
              )}
              
              {selectedReport.status !== "pending" && selectedReport.moderatorNote && (
                <div className="mt-2 p-3 bg-blue-50 rounded-md text-sm">
                  <p className="font-medium text-blue-700 mb-1">Moderator notes:</p>
                  <p className="text-blue-800">{selectedReport.moderatorNote}</p>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter className="flex items-center">
            <Button variant="outline" onClick={() => setSelectedReport(null)}>
              Close
            </Button>
            {selectedReport && selectedReport.status === "dismissed" && (
              <Button onClick={() => handleReportAction(selectedReport, "resolve")}>
                <Check className="mr-2 h-4 w-4" />
                Mark as Resolved
              </Button>
            )}
            {selectedReport && selectedReport.status === "resolved" && (
              <Button 
                variant="outline" 
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => handleReportAction(selectedReport, "dismiss")}
              >
                <X className="mr-2 h-4 w-4" />
                Mark as Dismissed
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}