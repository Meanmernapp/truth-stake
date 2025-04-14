import { useState } from "react";
import { ChevronDown, ChevronUp, Search, Check, AlertTriangle, BookOpen, ExternalLink, List, Grid3X3, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import CitationCard from "./citation-card";
import { Citation } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface CitationPanelProps {
  citations: Citation[];
  isOpen: boolean;
  onToggle: () => void;
}

export default function CitationPanel({ 
  citations, 
  isOpen, 
  onToggle 
}: CitationPanelProps) {
  const [highlightedCitationId, setHighlightedCitationId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  
  // Filter citations based on search query and status filter
  const filteredCitations = citations.filter(citation => {
    const matchesSearch = searchQuery.trim() === "" || 
      citation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      citation.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      citation.source.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === null || citation.verificationStatus === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Get statistics for citations
  const getCitationStats = () => {
    const total = citations.length;
    const verified = citations.filter(c => c.verificationStatus === "verified").length;
    const disputed = citations.filter(c => c.verificationStatus === "disputed").length;
    const pending = citations.filter(c => c.verificationStatus === "pending").length;
    
    return { total, verified, disputed, pending };
  };
  
  const stats = getCitationStats();
  
  const handleFilterByStatus = (status: string | null) => {
    setStatusFilter(status === statusFilter ? null : status);
  };
  
  const getStatusBadgeVariant = (status: string | null) => {
    if (status === statusFilter) {
      return status === "verified" ? "success" : 
             status === "disputed" ? "destructive" : 
             status === "pending" ? "secondary" : "outline";
    }
    return "outline";
  };

  return (
    <div className={cn(
      "fixed bottom-0 w-full border-t border-gray-200 bg-white shadow-lg transition-all duration-300",
      isOpen ? "h-[60vh]" : "h-12"
    )}>
      <div className="container mx-auto h-full flex flex-col">
        <div className="py-3 px-4 flex justify-between items-center border-b border-gray-100">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-primary">Citations & References</h3>
            <Badge variant="outline" className="ml-2">{citations.length}</Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              className={cn(
                "p-1.5 rounded-md text-gray-500 hover:bg-gray-100 transition-colors", 
                viewMode === "grid" && "bg-gray-100 text-primary"
              )}
              onClick={() => setViewMode("grid")}
              title="Grid view"
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            
            <button 
              className={cn(
                "p-1.5 rounded-md text-gray-500 hover:bg-gray-100 transition-colors", 
                viewMode === "list" && "bg-gray-100 text-primary"
              )}
              onClick={() => setViewMode("list")}
              title="List view"
            >
              <List className="h-4 w-4" />
            </button>
            
            <button className="text-gray-500 ml-2" onClick={onToggle}>
              {isOpen ? <ChevronDown className="h-6 w-6" /> : <ChevronUp className="h-6 w-6" />}
            </button>
          </div>
        </div>
        
        {isOpen && (
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search citations..."
                  className="pl-9 w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto">
                <span className="text-sm text-gray-500 whitespace-nowrap">Filter:</span>
                <Badge 
                  variant={getStatusBadgeVariant("verified")} 
                  className="cursor-pointer flex items-center gap-1"
                  onClick={() => handleFilterByStatus("verified")}
                >
                  <Check className="h-3 w-3" />
                  <span>Verified ({stats.verified})</span>
                </Badge>
                
                <Badge 
                  variant={getStatusBadgeVariant("disputed")} 
                  className="cursor-pointer flex items-center gap-1"
                  onClick={() => handleFilterByStatus("disputed")}
                >
                  <AlertTriangle className="h-3 w-3" />
                  <span>Disputed ({stats.disputed})</span>
                </Badge>
                
                <Badge 
                  variant={getStatusBadgeVariant("pending")} 
                  className="cursor-pointer flex items-center gap-1"
                  onClick={() => handleFilterByStatus("pending")}
                >
                  <span>Pending ({stats.pending})</span>
                </Badge>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {filteredCitations.length > 0 ? (
                <div className={cn(
                  viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3"
                )}>
                  {filteredCitations.map((citation, index) => (
                    <CitationCard 
                      key={citation.id} 
                      citation={citation}
                      index={index + 1}
                      isHighlighted={citation.id === highlightedCitationId}
                      onHighlight={() => setHighlightedCitationId(citation.id)}
                      viewMode={viewMode}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 px-4">
                  {searchQuery || statusFilter ? (
                    <div>
                      <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                        <Search className="h-6 w-6 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800">No matching citations found</h3>
                      <p className="text-gray-500 mt-1">Try adjusting your search or filters</p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => {
                          setSearchQuery("");
                          setStatusFilter(null);
                        }}
                      >
                        Clear filters
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                        <BookOpen className="h-6 w-6 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800">No citations available</h3>
                      <p className="text-gray-500 mt-1">This debate has no citations or references yet</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
