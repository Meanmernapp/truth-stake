import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertTriangle, AlignLeft, Check, X, ExternalLink, 
  MessageSquare, Quote, FileText, Eye
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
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

export default function ModQueueTab({ pendingItems }: ModQueueTabProps) {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [moderationNote, setModerationNote] = useState("");
  const [selectedItem, setSelectedItem] = useState<ModQueueItem | null>(null);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  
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
                  <AlertTriangle className="mx-auto h-8 w-8 text-gray-400" />
                  <h3 className="mt-2 text-lg font-medium">No pending items</h3>
                  <p className="text-gray-500">
                    There are no items requiring moderation in this category.
                  </p>
                </div>
              ) : (
                filterItemsByType(tabValue).map(item => (
                  <Card key={`${item.type}-${item.id}`} className="overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="mb-1 flex items-center gap-1">
                          {getTypeIcon(item.type)}
                          <span className="capitalize">{item.type}</span>
                        </Badge>
                        
                        {item.type === "report" && (
                          <Badge variant="destructive">Reported Content</Badge>
                        )}
                      </div>
                      <CardTitle className="text-base line-clamp-1">
                        {item.type === "citation" ? item.sourceUrl : item.content.split(' ').slice(0, 6).join(' ') + '...'}
                      </CardTitle>
                      <CardDescription className="flex items-center justify-between">
                        <span>By {item.authorName}</span>
                        {item.debateTitle && (
                          <Badge variant="outline" className="ml-auto">
                            {item.debateTitle}
                          </Badge>
                        )}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="mb-3">
                        <div className="text-sm text-gray-600 line-clamp-3">
                          {item.content}
                        </div>
                        
                        {item.reason && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-100 rounded-sm">
                            <p className="text-xs font-medium text-red-700">Reason for review:</p>
                            <p className="text-xs text-red-600">{item.reason}</p>
                          </div>
                        )}
                      </div>
                      
                      {item.type === "citation" && item.sourceUrl && (
                        <a 
                          href={item.sourceUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs text-blue-600 hover:underline flex items-center mb-2"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Verify Source
                        </a>
                      )}
                      
                      {item.debateId && (
                        <a 
                          href={`/debate/${item.debateId}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs text-blue-600 hover:underline flex items-center mb-2"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View in Debate
                        </a>
                      )}
                      
                      <div className="flex justify-end gap-2 mt-2">
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => confirmModeration(item, "reject")}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm"
                          onClick={() => confirmModeration(item, "approve")}
                        >
                          <Check className="h-4 w-4 mr-1" />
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