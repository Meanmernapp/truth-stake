import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertTriangle, AlignLeft, Check, X, ExternalLink, MessageSquare, 
  Quote, FileText, Eye, Shield, User, Calendar, Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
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

interface ModQueueItem {
  id: number;
  type: "argument" | "citation" | "debate" | "report";
  content: string;
  authorId: number;
  authorName: string;
  dateCreated: string;
  reason?: string;
  reporterId?: number;
  reporterName?: string;
  status: "pending" | "approved" | "rejected";
  debateId?: number;
  debateTitle?: string;
  sourceUrl?: string;
  relevantText?: string;
}

interface ModQueueTabProps {
  pendingItems: ModQueueItem[];
}

export default function ModQueueTab({ pendingItems = [] }: ModQueueTabProps) {
  const [selectedItem, setSelectedItem] = useState<ModQueueItem | null>(null);
  const [moderationNote, setModerationNote] = useState("");
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [activeTab, setActiveTab] = useState<string>("all");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Handle moderation item
  const moderationMutation = useMutation({
    mutationFn: async ({ id, type, action, note }: { id: number, type: string, action: string, note: string }) => {
      return apiRequest("POST", `/api/admin/moderation/${type}/${id}/${action}`, { note });
    },
    onSuccess: () => {
      toast({
        title: `Item ${action === "approve" ? "approved" : "rejected"}`,
        description: "The moderation action has been applied successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/moderation/pending'] });
      setSelectedItem(null);
      setModerationNote("");
      setAction(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process moderation action",
        variant: "destructive",
      });
    },
  });
  
  const handleModerateItem = () => {
    if (selectedItem && action) {
      moderationMutation.mutate({
        id: selectedItem.id,
        type: selectedItem.type,
        action: action,
        note: moderationNote
      });
    }
  };
  
  const confirmModeration = (item: ModQueueItem, action: "approve" | "reject") => {
    setSelectedItem(item);
    setAction(action);
  };
  
  // Filter items by type for tabs
  const filterItemsByType = (type: string): ModQueueItem[] => {
    if (type === "all") return pendingItems;
    return pendingItems.filter(item => item.type === type);
  };
  
  const getTypeIcon = (type: string) => {
    switch (type) {
      case "argument":
        return <MessageSquare className="h-4 w-4" />;
      case "citation":
        return <Quote className="h-4 w-4" />;
      case "debate":
        return <FileText className="h-4 w-4" />;
      case "report":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };
  
  // Stats for tab counts
  const counts = {
    all: pendingItems.length,
    argument: pendingItems.filter(item => item.type === "argument").length,
    citation: pendingItems.filter(item => item.type === "citation").length,
    debate: pendingItems.filter(item => item.type === "debate").length,
    report: pendingItems.filter(item => item.type === "report").length
  };
  
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Moderation Queue</h3>
      <p className="text-gray-500">Review and moderate content submitted by users.</p>
      
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 mb-6">
          <TabsTrigger value="all" className="flex items-center justify-between">
            <span>All</span>
            {counts.all > 0 && (
              <Badge variant={counts.all > 5 ? "destructive" : "secondary"} className="ml-2">
                {counts.all}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="argument" className="flex items-center justify-between">
            <span>Arguments</span>
            {counts.argument > 0 && (
              <Badge variant="secondary" className="ml-2">{counts.argument}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="citation" className="flex items-center justify-between">
            <span>Citations</span>
            {counts.citation > 0 && (
              <Badge variant="secondary" className="ml-2">{counts.citation}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="debate" className="flex items-center justify-between">
            <span>Debates</span>
            {counts.debate > 0 && (
              <Badge variant="secondary" className="ml-2">{counts.debate}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="report" className="flex items-center justify-between">
            <span>Reports</span>
            {counts.report > 0 && (
              <Badge variant="secondary" className="ml-2">{counts.report}</Badge>
            )}
          </TabsTrigger>
        </TabsList>
        
        {/* Tab content - same component used for all tabs, just with filtered data */}
        {["all", "argument", "citation", "debate", "report"].map(tabValue => (
          <TabsContent key={tabValue} value={tabValue} className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filterItemsByType(tabValue).length === 0 ? (
                <div className="col-span-full py-12 text-center">
                  <Shield className="mx-auto h-8 w-8 text-gray-400" />
                  <h3 className="mt-2 text-lg font-medium">No pending items</h3>
                  <p className="text-gray-500">
                    There are no items requiring moderation in this category.
                  </p>
                </div>
              ) : (
                filterItemsByType(tabValue).map(item => (
                  <Card key={`${item.type}-${item.id}`} className="overflow-hidden">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="flex items-center gap-1">
                          {getTypeIcon(item.type)}
                          <span className="capitalize">{item.type}</span>
                        </Badge>
                        
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="h-3 w-3 mr-1" />
                          <span>{item.dateCreated}</span>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium line-clamp-1">{item.content.split(' ').slice(0, 6).join(' ') + '...'}</h4>
                        <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                          <User className="h-3 w-3" />
                          <span>By {item.authorName}</span>
                        </div>
                        {item.debateTitle && (
                          <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                            <FileText className="h-3 w-3" />
                            <span>In: {item.debateTitle}</span>
                          </div>
                        )}
                      </div>
                      
                      {item.reason && (
                        <div className="p-2 bg-amber-50 border border-amber-100 rounded-sm text-xs">
                          <p className="font-medium text-amber-700">Flagged because:</p>
                          <p className="text-amber-800">{item.reason}</p>
                        </div>
                      )}
                      
                      <div className="flex justify-end gap-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => confirmModeration(item, "reject")}
                        >
                          <X className="h-3.5 w-3.5 mr-1" />
                          Reject
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-green-600 border-green-200 hover:bg-green-50"
                          onClick={() => confirmModeration(item, "approve")}
                        >
                          <Check className="h-3.5 w-3.5 mr-1" />
                          Approve
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
      
      {/* Moderation confirmation dialog */}
      <AlertDialog open={selectedItem !== null} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {action === "approve" ? "Approve Content" : "Reject Content"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {action === "approve" 
                ? "This will approve the content and make it visible to users."
                : "This will reject the content and hide it from public view."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="py-4">
            <h4 className="text-sm font-medium mb-2">Add a moderation note (optional):</h4>
            <Textarea
              placeholder="Explain why you're taking this action..."
              value={moderationNote}
              onChange={(e) => setModerationNote(e.target.value)}
              rows={3}
            />
          </div>
          
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleModerateItem}
              className={action === "reject" ? "bg-red-600 hover:bg-red-700" : undefined}
            >
              {action === "approve" ? "Approve" : "Reject"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}