import { ExternalLink, MoreVertical, Check, AlertTriangle, Clock, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Citation } from "@shared/schema";
import { cn } from "@/lib/utils";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CitationCardProps {
  citation: Citation;
  index: number;
  isHighlighted: boolean;
  onHighlight: () => void;
  viewMode?: "grid" | "list";
}

export default function CitationCard({ 
  citation, 
  index,
  isHighlighted,
  onHighlight,
  viewMode = "grid"
}: CitationCardProps) {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "verified": return "success";
      case "disputed": return "destructive";
      case "pending": return "secondary";
      default: return "secondary";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "verified": return "Verified";
      case "disputed": return "Disputed";
      case "pending": return "Pending";
      default: return "Pending";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <Check className="h-3.5 w-3.5 mr-1" />;
      case "disputed":
        return <AlertTriangle className="h-3.5 w-3.5 mr-1" />;
      default:
        return <Clock className="h-3.5 w-3.5 mr-1" />;
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified": return "text-green-600 bg-green-50 border-green-200";
      case "disputed": return "text-red-600 bg-red-50 border-red-200";
      case "pending": return "text-blue-600 bg-blue-50 border-blue-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  // For grid view (card style)
  if (viewMode === "grid") {
    return (
      <div 
        className={cn(
          "rounded-lg p-4 flex flex-col transition-all duration-300 border cursor-pointer hover:shadow-md",
          isHighlighted ? "ring-2 ring-secondary ring-offset-2" : "border-gray-200",
          citation.verificationStatus === "verified" ? "bg-green-50/30" :
          citation.verificationStatus === "disputed" ? "bg-red-50/30" : "bg-white"
        )}
        onClick={onHighlight}
      >
        <div className="flex items-start mb-3">
          <span className="bg-secondary text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center mr-2 flex-shrink-0">[{index}]</span>
          <h4 className="font-semibold text-primary">{citation.title}</h4>
        </div>
        
        <p className="text-sm text-gray-600 mb-3 line-clamp-3">
          {citation.description}
          {citation.verificationStatus === "disputed" && citation.disputeReason && (
            <span className="text-red-600 font-semibold mt-1 block"> {citation.disputeReason}</span>
          )}
        </p>
        
        <div className="mt-auto">
          {citation.url && (
            <a 
              href={citation.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-xs text-secondary hover:underline flex items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="h-4 w-4 mr-1" />
              View Source
            </a>
          )}
        </div>
        
        <div className="mt-2 flex items-center justify-between">
          <Badge 
            variant={getStatusVariant(citation.verificationStatus)} 
            className="flex items-center"
          >
            {getStatusIcon(citation.verificationStatus)}
            {getStatusLabel(citation.verificationStatus)}
          </Badge>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <button className="text-gray-500 hover:text-secondary p-1 rounded-full hover:bg-gray-100">
                <MoreVertical className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Citation Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Copy Citation</DropdownMenuItem>
              <DropdownMenuItem>Share Citation</DropdownMenuItem>
              <DropdownMenuItem>Report Issue</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  }
  
  // For list view (row style)
  return (
    <div 
      className={cn(
        "rounded-lg p-3 border flex flex-col sm:flex-row items-start sm:items-center gap-3 transition-all duration-300 cursor-pointer hover:shadow-sm",
        isHighlighted ? "ring-2 ring-secondary ring-offset-2" : "border-gray-200",
        citation.verificationStatus === "verified" ? "bg-green-50/30" :
        citation.verificationStatus === "disputed" ? "bg-red-50/30" : "bg-white"
      )}
      onClick={onHighlight}
    >
      <div className="flex items-center gap-3">
        <span className="bg-secondary text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0">[{index}]</span>
        
        <Badge 
          variant={getStatusVariant(citation.verificationStatus)} 
          className="flex items-center sm:hidden"
        >
          {getStatusIcon(citation.verificationStatus)}
          {getStatusLabel(citation.verificationStatus)}
        </Badge>
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-primary truncate">{citation.title}</h4>
        <p className="text-sm text-gray-600 line-clamp-1">
          {citation.description}
        </p>
        <div className="flex items-center gap-2 mt-1 text-xs">
          <span className="text-gray-500">Source:</span>
          <span className="font-medium truncate">{citation.source}</span>
          {citation.url && (
            <a 
              href={citation.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-secondary hover:underline flex items-center ml-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1" />
              View
            </a>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-2 ml-auto self-end sm:self-center">
        <Badge 
          variant={getStatusVariant(citation.verificationStatus)} 
          className="hidden sm:flex items-center"
        >
          {getStatusIcon(citation.verificationStatus)}
          {getStatusLabel(citation.verificationStatus)}
        </Badge>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <button className="text-gray-500 hover:text-secondary p-1 rounded-full hover:bg-gray-100">
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Citation Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Copy Citation</DropdownMenuItem>
            <DropdownMenuItem>Share Citation</DropdownMenuItem>
            <DropdownMenuItem>Report Issue</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
