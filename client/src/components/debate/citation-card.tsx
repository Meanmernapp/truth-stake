import { ExternalLink, MoreVertical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Citation } from "@shared/schema";
import { cn } from "@/lib/utils";

interface CitationCardProps {
  citation: Citation;
  index: number;
  isHighlighted: boolean;
  onHighlight: () => void;
}

export default function CitationCard({ 
  citation, 
  index,
  isHighlighted,
  onHighlight
}: CitationCardProps) {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "verified": return "success";
      case "disputed": return "disputed";
      case "pending": return "pending";
      default: return "pending";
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
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        );
      case "disputed":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  return (
    <div 
      className={cn(
        "bg-neutral rounded-lg p-3 flex flex-col transition-all duration-300",
        isHighlighted && "ring-2 ring-secondary ring-offset-2"
      )}
      onClick={onHighlight}
    >
      <div className="flex items-start mb-2">
        <span className="bg-secondary text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center mr-2 flex-shrink-0">[{index}]</span>
        <h4 className="font-semibold text-primary">{citation.title}</h4>
      </div>
      
      <p className="text-sm text-gray-600 mb-2">
        {citation.description}
        {citation.verificationStatus === "disputed" && citation.disputeReason && (
          <span className="text-accent font-semibold"> {citation.disputeReason}</span>
        )}
      </p>
      
      <div className="mt-auto">
        {citation.url && (
          <a 
            href={citation.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-xs text-secondary hover:underline flex items-center"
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
        
        <button className="text-gray-500 hover:text-secondary">
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
